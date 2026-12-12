/**
 * @file outbox.cpp
 * @brief See outbox.h.
 *
 * Every change other than a plain append - dropping the sent line, deleting
 * the oldest lines together with storing the new one, discarding a partial
 * line - is one rewrite(): the new contents go to TMP_PATH, which is then
 * renamed over PATH. That is O(n) per change, which is fine: n is the
 * backlog, the backlog is normally 0 or 1, and the alternative — an offset
 * file that must stay consistent with the data file across power cuts — is
 * two things to keep in step instead of one.
 *
 * The rename replaces PATH atomically, so PATH is never missing, not even
 * for a moment. Traced from source (esp_littlefs 1.22.3, as locked in
 * dependencies.lock): managed_components/joltwallet__littlefs/src/
 * esp_littlefs.c:2405-2430, vfs_littlefs_rename(), refuses only while either
 * file is open (EBUSY) and otherwise calls lfs_rename(); src/littlefs/lfs.c:
 * 3986-4070, lfs_rename_(), accepts an existing destination of the same type
 * and drops it in the same lfs_dir_commit() that moves the source in
 * (LFS_TYPE_DELETE for the old entry, then CREATE and LFS_FROM_MOVE). The
 * littlefs README: "All POSIX operations, such as remove and rename, are
 * atomic, even in event of power-loss."
 *
 * This file does NOT use vmaas::fs::read_text_file (see storage.h), even
 * though config_store, activation and prices all do. That helper reads an
 * entire file into one caller-sized buffer and fails outright if the file
 * does not fit — correct for a config file with a known ceiling, wrong for a
 * queue that is meant to grow to MAX_BYTES and that must be read, appended
 * and trimmed one line at a time. So the I/O here is hand-rolled
 * fopen/fgets/fgetc/fputc on purpose. Do not "fix" this by swapping it for
 * read_text_file.
 */
#include "outbox.h"

#include <cstdio>
#include <cstring>

#include "esp_log.h"
#include "esp_random.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "nvs.h"
#include "nvs_flash.h"

namespace
{
    constexpr const char *TAG = "outbox";
    constexpr const char *PATH = "/storage/outbox.jsonl";
    constexpr const char *TMP_PATH = "/storage/outbox.tmp";
    constexpr const char *NVS_NS = "vmaas";
    constexpr const char *NVS_SEQ = "outbox_seq";
    constexpr const char *NVS_LEDGER = "outbox_ledger";
    constexpr size_t LEDGER_LEN = 8;

    uint32_t sequence = 0;
    char ledger_id[LEDGER_LEN + 1] = "";

    void generate_ledger()
    {
        static const char alphabet[] = "abcdefghijklmnopqrstuvwxyz0123456789";
        for (size_t i = 0; i < LEDGER_LEN; ++i) ledger_id[i] = alphabet[esp_random() % 36];
        ledger_id[LEDGER_LEN] = '\0';
    }

    /**
     * @brief Guards every access to PATH/TMP_PATH, created by begin().
     *
     * purchase_task calls append() from the main loop while its outbox
     * drain task (drain_task in purchase_task.cpp) calls peek()/drop_first()
     * from its own FreeRTOS task, deliberately, so a slow HTTPS POST cannot
     * stall a customer mid-payment.
     * Without this lock, drop_first()'s rewrite (read PATH, write TMP_PATH,
     * rename it over PATH) can interleave with a concurrent append(): the
     * drain task's rename can replace a file that append() just wrote a
     * brand-new, already-accepted, coin-backed sale into with a copy that
     * predates that sale. That sale — already reported durable to its
     * caller, already dispensed a product — would vanish with no trace. This
     * is normal concurrent operation, not a crash window, so the lock is not
     * optional.
     */
    SemaphoreHandle_t g_mutex = nullptr;

    /// Acquire g_mutex. Fails loudly instead of proceeding unlocked when
    /// begin() has not run yet (or its xSemaphoreCreateMutex() failed).
    bool lock()
    {
        if (g_mutex == nullptr)
        {
            ESP_LOGE(TAG, "called before begin() created the lock; refusing");
            return false;
        }
        return xSemaphoreTake(g_mutex, portMAX_DELAY) == pdTRUE;
    }

    void unlock()
    {
        xSemaphoreGive(g_mutex);
    }

    size_t file_size()
    {
        FILE *f = std::fopen(PATH, "rb");
        if (f == nullptr) return 0;
        std::fseek(f, 0, SEEK_END);
        const long n = std::ftell(f);
        std::fclose(f);
        return n > 0 ? static_cast<size_t>(n) : 0;
    }

    /**
     * @brief Put TMP_PATH back as PATH when PATH is missing and TMP_PATH is
     *        not.
     *
     * rewrite() renames over PATH, so it never leaves that state itself. A
     * firmware before it removed PATH first and then renamed TMP_PATH in,
     * and a power cut in between left PATH missing and TMP_PATH holding the
     * real, undelivered backlog - potentially days of it, since that is
     * exactly the outage this module exists to survive. A write to PATH
     * then would start a fresh queue and orphan every line in TMP_PATH, so
     * this runs before every write (see recover()), not only at boot.
     *
     * @return ESP_FAIL when TMP_PATH is there but could not be renamed: the
     *         caller must not write PATH then.
     */
    esp_err_t recover_orphaned_rewrite()
    {
        FILE *f = std::fopen(PATH, "rb");
        if (f != nullptr)
        {
            std::fclose(f);
            return ESP_OK;
        }

        FILE *tmp = std::fopen(TMP_PATH, "rb");
        if (tmp == nullptr) return ESP_OK;
        std::fclose(tmp);

        if (std::rename(TMP_PATH, PATH) != 0)
        {
            ESP_LOGE(TAG, "found an orphaned %s but could not rename it into place", TMP_PATH);
            return ESP_FAIL;
        }

        ESP_LOGW(TAG, "recovered an interrupted rewrite: %s -> %s", TMP_PATH, PATH);
        return ESP_OK;
    }

    /**
     * @brief Replace PATH with its bytes [@p from, @p to), followed by
     *        @p line and a newline unless @p line is nullptr.
     *
     * The one way PATH changes other than by a plain append. The new
     * contents are written to TMP_PATH and renamed over PATH, which replaces
     * it atomically (see the file comment): a power cut leaves the old queue
     * or the new one, never neither and never a mix. Any read or write
     * error, the close included, removes TMP_PATH and leaves PATH as it was.
     *
     * @param to End of the copied range; -1 copies to the end of PATH.
     */
    esp_err_t rewrite(long from, long to, const char *line, size_t len)
    {
        FILE *in = std::fopen(PATH, "rb");
        if (in == nullptr) return ESP_FAIL;

        FILE *out = std::fopen(TMP_PATH, "wb");
        if (out == nullptr || std::fseek(in, from, SEEK_SET) != 0)
        {
            std::fclose(in);
            if (out != nullptr) std::fclose(out);
            std::remove(TMP_PATH);
            ESP_LOGE(TAG, "could not start rewriting %s; it is left as it was", PATH);
            return ESP_FAIL;
        }

        bool ok = true;
        long pos = from;
        int c;
        while (ok && (to < 0 || pos < to) && (c = std::fgetc(in)) != EOF)
        {
            ok = std::fputc(c, out) == c;
            ++pos;
        }
        ok = ok && std::ferror(in) == 0 && (to < 0 || pos == to);
        if (ok && line != nullptr) {
            ok = std::fwrite(line, 1, len, out) == len && std::fputc('\n', out) == '\n';
        }
        std::fclose(in);

        // fclose() is what makes TMP_PATH durable on this VFS (see
        // append_impl()), so its result counts as much as the writes'.
        ok = std::fflush(out) == 0 && std::ferror(out) == 0 && ok;
        ok = std::fclose(out) == 0 && ok;

        if (!ok || std::rename(TMP_PATH, PATH) != 0)
        {
            std::remove(TMP_PATH);
            ESP_LOGE(TAG, "rewriting %s failed; it is left as it was", PATH);
            return ESP_FAIL;
        }

        return ESP_OK;
    }

    /**
     * @brief Drop a trailing line with no newline on it.
     *
     * A power cut mid-append leaves exactly that, and so does an append
     * whose write failed. Keeping it would feed the backend a truncated
     * event, and the next append would be glued onto it; discarding it loses
     * one sale that was never durable in the first place.
     *
     * @return ESP_FAIL when the fragment is there but could not be removed:
     *         the caller must not append then.
     */
    esp_err_t discard_partial_line()
    {
        FILE *in = std::fopen(PATH, "rb");
        if (in == nullptr) return ESP_OK;

        std::fseek(in, 0, SEEK_END);
        const long size = std::ftell(in);
        if (size <= 0) { 
            std::fclose(in); 
            return ESP_OK; 
        }

        std::fseek(in, size - 1, SEEK_SET);
        const int last = std::fgetc(in);
        if (last == '\n')
        {
            std::fclose(in);
            return ESP_OK;
        }

        std::rewind(in);
        long keep = 0;
        long pos = 0;
        int c;
        while ((c = std::fgetc(in)) != EOF)
        {
            ++pos;
            if (c == '\n') keep = pos;
        }
        std::fclose(in);

        if (rewrite(0, keep, nullptr, 0) != ESP_OK) return ESP_FAIL;

        ESP_LOGW(TAG, "discarded a partial trailing line (%ld bytes lost)", size - keep);
        return ESP_OK;
    }

    /// begin()'s recovery, also run under the lock before every write, so a
    /// write never starts a fresh queue beside an orphaned TMP_PATH or lands
    /// on a fragment. A failure means the write must not happen.
    esp_err_t recover()
    {
        if (recover_orphaned_rewrite() != ESP_OK) return ESP_FAIL;
        return discard_partial_line();
    }

    /// Lines append() has deleted to make room since boot. Logged with each
    /// eviction, so a technician can see how much a long outage cost.
    size_t evicted_since_boot = 0;

    /**
     * @brief Remove the first line if it is still @p expected, the line the
     *        drain sent (no newline). See outbox::drop_first().
     */
    esp_err_t drop_first_impl(const char *expected)
    {
        if (recover() != ESP_OK) return ESP_FAIL;

        FILE *in = std::fopen(PATH, "rb");
        if (in == nullptr) return ESP_OK;   // nothing to drop

        char line[outbox::MAX_LINE];
        if (std::fgets(line, sizeof(line), in) == nullptr)
        {
            const bool empty = std::ferror(in) == 0;
            std::fclose(in);
            if (!empty) return ESP_FAIL;
            std::remove(PATH);   // empty: nothing in it to lose
            return ESP_OK;
        }
        const long next = std::ftell(in);
        std::fclose(in);

        char *nl = std::strchr(line, '\n');
        if (nl != nullptr) *nl = '\0';

        if (std::strcmp(line, expected) != 0)
        {
            // append() deleted the sent line while it was in flight. The
            // first line now was never sent: keep it.
            ESP_LOGW(TAG, "the sent line was already deleted to make room; keeping the next one");
            return ESP_OK;
        }

        return next > 0 ? rewrite(next, -1, nullptr, 0) : ESP_FAIL;
    }

    /**
     * @brief append_impl() on a full queue: delete the oldest lines and
     *        store @p line in one rewrite (see outbox.h).
     *
     * One line normally goes, as sale lines are about the same length. Each
     * one is logged before the rewrite, so its contents survive in the log;
     * whether it really went is logged after.
     */
    esp_err_t evict_and_append(const char *line, size_t len, size_t size)
    {
        FILE *in = std::fopen(PATH, "rb");
        if (in == nullptr) return ESP_FAIL;

        // Whole lines from the front, until the new one fits. A chunk that
        // does not end in a newline is part of a line, so it goes too.
        char old[outbox::MAX_LINE];
        size_t from = 0;
        unsigned count = 0;
        bool whole = true;
        while ((size - from + len + 1 > outbox::MAX_BYTES || !whole) &&
               std::fgets(old, sizeof(old), in) != nullptr)
        {
            const size_t n = std::strlen(old);
            from += n;
            whole = n > 0 && old[n - 1] == '\n';
            if (whole)
            {
                old[n - 1] = '\0';
                ++count;
            }
            ESP_LOGE(TAG, "queue is full: deleting the oldest unsent line to make room: %s", old);
        }
        const bool read_ok = std::ferror(in) == 0;
        std::fclose(in);

        if (!read_ok || !whole || size - from + len + 1 > outbox::MAX_BYTES ||
            rewrite(static_cast<long>(from), -1, line, len) != ESP_OK)
        {
            ESP_LOGE(TAG, "queue is full and could not be rewritten: nothing was deleted, and the new line is not stored");
            return ESP_FAIL;
        }

        evicted_since_boot += count;
        ESP_LOGE(TAG, "queue is full: deleted %u oldest unsent line(s) to make room (%u since boot)", count, static_cast<unsigned>(evicted_since_boot));
        return ESP_OK;
    }

    esp_err_t append_impl(const char *line, size_t len)
    {
        if (recover() != ESP_OK)
        {
            ESP_LOGE(TAG, "the queue could not be recovered; refusing to write to it");
            return ESP_FAIL;
        }

        const size_t size = file_size();
        if (size + len + 1 > outbox::MAX_BYTES) return evict_and_append(line, len, size);

        FILE *f = std::fopen(PATH, "ab");
        if (f == nullptr) return ESP_FAIL;

        const bool wrote = std::fwrite(line, 1, len, f) == len && std::fputc('\n', f) == '\n';

        // Durability before anything else happens. The caller must not send
        // RUN until this has returned ESP_OK.
        //
        // fflush() alone only leaves the vendored LittleFS VFS's own write
        // buffer; fclose() is what makes it durable here. Traced from
        // source: Main-Controller/managed_components/joltwallet__littlefs/
        // src/esp_littlefs.c:2171 has vfs_littlefs_close() call
        // lfs_file_close(), and src/littlefs/lfs.c:3247-3253 shows
        // lfs_file_close_() unconditionally calling lfs_file_sync_() before
        // it frees the file's buffers - so fclose() on this VFS always syncs
        // to physical flash, with no separate fsync() needed.
        const bool flushed = std::fflush(f) == 0 && std::ferror(f) == 0;
        const bool closed = std::fclose(f) == 0;

        if (!wrote || !flushed || !closed)
        {
            ESP_LOGE(TAG, "write failed; any partial line is discarded before the next write");
            return ESP_FAIL;
        }

        return ESP_OK;
    }

    bool peek_impl(char *buf, size_t buf_len)
    {
        buf[0] = '\0';

        FILE *f = std::fopen(PATH, "rb");
        if (f == nullptr) return false;

        const bool got = std::fgets(buf, static_cast<int>(buf_len), f) != nullptr;
        if (!got || buf[0] == '\0') { std::fclose(f); return false; }

        char *nl = std::strchr(buf, '\n');
        if (nl != nullptr)
        {
            *nl = '\0';
            std::fclose(f);
            return buf[0] != '\0';
        }

        ESP_LOGE(TAG, "oldest line does not fit in the %u-byte buffer given to peek(); refusing to return a truncated event", static_cast<unsigned>(buf_len));
        std::fclose(f);
        buf[0] = '\0';
        return false;
    }

    size_t pending_impl()
    {
        FILE *f = std::fopen(PATH, "rb");
        if (f == nullptr) return 0;

        size_t lines = 0;
        int c;
        while ((c = std::fgetc(f)) != EOF) {
            if (c == '\n') ++lines;
        }

        std::fclose(f);
        return lines;
    }
}

namespace outbox
{
    esp_err_t begin()
    {
        if (g_mutex == nullptr) g_mutex = xSemaphoreCreateMutex();
        if (g_mutex == nullptr)
        {
            ESP_LOGE(TAG, "xSemaphoreCreateMutex failed; outbox is unusable");
            return ESP_ERR_NO_MEM;
        }

        esp_err_t nvs_err = nvs_flash_init();
        if (nvs_err != ESP_OK)
        {
            ESP_LOGW(TAG, "nvs_flash_init failed: %s; sequence will not persist across reboots, not erasing NVS to try to fix it (it also holds the device certificate)", esp_err_to_name(nvs_err));
        }

        if (!lock()) return ESP_FAIL;

        if (recover() != ESP_OK) {
            ESP_LOGE(TAG, "could not recover the queue file; every write retries first");
        }

        if (nvs_err == ESP_OK)
        {
            nvs_handle_t h;
            const esp_err_t err = nvs_open(NVS_NS, NVS_READWRITE, &h);
            if (err == ESP_OK)
            {
                if (nvs_get_u32(h, NVS_SEQ, &sequence) != ESP_OK) sequence = 0;

                size_t len = sizeof(ledger_id);
                if (nvs_get_str(h, NVS_LEDGER, ledger_id, &len) != ESP_OK || std::strlen(ledger_id) != LEDGER_LEN)
                {
                    generate_ledger();
                    if (nvs_set_str(h, NVS_LEDGER, ledger_id) != ESP_OK || nvs_commit(h) != ESP_OK) {
                        ESP_LOGE(TAG, "could not persist sale ledger %s; the next boot starts another one", ledger_id);
                    }
                    else {
                        ESP_LOGW(TAG, "new sale ledger %s", ledger_id);
                    }
                }
                nvs_close(h);
            }
            else
            {
                ESP_LOGW(TAG, "nvs_open failed: %s, sequence restarts at 0", esp_err_to_name(err));
            }
        }

        if (ledger_id[0] == '\0') generate_ledger();

        ESP_LOGI(TAG, "ready: %u pending, %u bytes, ledger %s, next sequence %lu", static_cast<unsigned>(pending_impl()), static_cast<unsigned>(file_size()), ledger_id, static_cast<unsigned long>(sequence));

        unlock();
        return ESP_OK;
    }

    /// Assumes the caller already holds g_mutex, like the *_impl() helpers
    /// above. Split out so next_sequence() can lock around it exactly once.
    uint32_t next_sequence_impl()
    {
        ++sequence;

        nvs_handle_t h;
        const esp_err_t open_err = nvs_open(NVS_NS, NVS_READWRITE, &h);
        if (open_err == ESP_OK)
        {
            const esp_err_t set_err = nvs_set_u32(h, NVS_SEQ, sequence);
            const esp_err_t commit_err = (set_err == ESP_OK) ? nvs_commit(h) : set_err;
            nvs_close(h);

            if (set_err != ESP_OK || commit_err != ESP_OK)
            {
                ESP_LOGE(TAG, "failed to persist sequence %lu (set: %s, commit: %s); an unclean reboot before the next successful persist will reuse this eventId", static_cast<unsigned long>(sequence), esp_err_to_name(set_err), esp_err_to_name(commit_err));

            }
        }
        else
        {
            ESP_LOGE(TAG, "nvs_open failed: %s; sequence %lu is not persisted", esp_err_to_name(open_err), static_cast<unsigned long>(sequence));
        }

        return sequence;
    }

    uint32_t next_sequence()
    {
        if (!lock()) return 0;
        const uint32_t result = next_sequence_impl();
        unlock();
        return result;
    }

    const char *ledger() { return ledger_id; }

    esp_err_t append(const char *line)
    {
        if (line == nullptr) return ESP_ERR_INVALID_ARG;

        const size_t len = std::strlen(line);
        if (len == 0 || len + 2 > MAX_LINE) return ESP_ERR_INVALID_SIZE;

        if (!lock()) return ESP_ERR_INVALID_STATE;
        const esp_err_t result = append_impl(line, len);
        unlock();
        return result;
    }

    bool has_room()
    {
        if (!lock()) return false;
        // append_impl() writes at most MAX_LINE - 1 bytes (text + newline),
        // so this leaves it nothing to delete.
        const bool room = file_size() + MAX_LINE <= MAX_BYTES;
        unlock();
        return room;
    }

    bool peek(char *buf, size_t buf_len)
    {
        if (buf == nullptr || buf_len == 0) return false;

        if (!lock()) { 
            buf[0] = '\0';
            return false; 
        }
        const bool result = peek_impl(buf, buf_len);
        unlock();
        return result;
    }

    esp_err_t drop_first(const char *sent)
    {
        if (sent == nullptr) return ESP_ERR_INVALID_ARG;
        if (!lock()) return ESP_ERR_INVALID_STATE;
        const esp_err_t result = drop_first_impl(sent);
        unlock();
        return result;
    }

    size_t pending()
    {
        if (!lock()) return 0;
        const size_t result = pending_impl();
        unlock();
        return result;
    }
}
