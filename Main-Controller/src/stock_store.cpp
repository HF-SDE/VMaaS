/**
 * @file stock_store.cpp
 * @brief See stock_store.h.
 */
#include "stock_store.h"

#include <cstdarg>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <new>

#include "esp_log.h"
#include "storage.h"

namespace
{
    constexpr const char *TAG = "stock_store";
    constexpr const char *PATH = "/storage/stock_sales.txt";
    /// Longest line save() writes: 16-char ledger, 10-digit sequence, 3-digit slot, 10-digit time, 3 spaces, newline.
    constexpr size_t MAX_ROW = 44;
    constexpr size_t MAX_ROWS = vmaas::STOCK_MAX_OWN_SALES + vmaas::STOCK_MAX_SLOTS + 1 + vmaas::STOCK_MAX_LEDGERS;
    constexpr size_t MAX_BYTES = MAX_ROWS * MAX_ROW + 1;

    /// Own sales folded out of the ledger, by slot number. [0] holds slots
    /// above STOCK_MAX_SLOTS, which count against every slot.
    uint32_t folded[vmaas::STOCK_MAX_SLOTS + 1] = {};
    /// The newest folded sale of each ledger.
    vmaas::StockAck folded_upto[vmaas::STOCK_MAX_LEDGERS] = {};
    uint8_t folded_ledgers = 0;

    /// The baseline last given to set_baseline(), which fold() gives back with
    /// raised acks. Heap, allocated once: static DRAM is full.
    vmaas::StockBaseline *baseline = nullptr;

    /// Index of @p ledger's entry in @p acks, or -1.
    int find_ack(const vmaas::StockAck *acks, uint8_t count, const char *ledger)
    {
        for (uint8_t i = 0; i < count && i < vmaas::STOCK_MAX_LEDGERS; ++i) {
            if (std::strcmp(acks[i].ledger, ledger) == 0) return i;
        }
        return -1;
    }

    /// Whether @p acks count sale @p sequence of @p ledger.
    bool acked(const vmaas::StockAck *acks, uint8_t count, const char *ledger, uint32_t sequence)
    {
        const int i = find_ack(acks, count, ledger);
        return i >= 0 && sequence <= acks[i].as_of_sequence;
    }

    /// Raise @p acks' entry for @p ledger to @p sequence, adding one if needed. False when there is no room.
    bool raise_ack(vmaas::StockAck *acks, uint8_t &count, const char *ledger, uint32_t sequence)
    {
        int i = find_ack(acks, count, ledger);
        if (i < 0)
        {
            if (count >= vmaas::STOCK_MAX_LEDGERS) return false;
            i = count++;
            std::snprintf(acks[i].ledger, sizeof(acks[i].ledger), "%s", ledger);
            acks[i].as_of_sequence = sequence;
        }
        if (sequence > acks[i].as_of_sequence) acks[i].as_of_sequence = sequence;
        return true;
    }

    /// Whether @p s still comes off its slot under @p b, by StockLedger::available()'s rule.
    bool subtracts(const vmaas::OwnSale &s, const vmaas::StockBaseline &b)
    {
        if (acked(b.acks, b.ack_count, s.ledger, s.sequence)) return false;
        for (uint8_t i = 0; i < b.slot_count && i < vmaas::STOCK_MAX_SLOTS; ++i)
        {
            if (b.slots[i].slot != s.slot) continue;
            const int64_t counted = b.slots[i].counted_at;
            return counted == 0 || s.at == 0 || s.at > counted;
        }
        return true; // Not in the baseline, so sold out anyway: counting it is the safe side.
    }

    /**
     * @brief Fold the older half of @p ledger's list into `folded`.
     *
     * The ledger drops own sales only for a baseline that counts them, so it
     * gets the last baseline again with its acks raised over the older half:
     * same quantities and count times, the newer half kept as it was.
     * Sequences rise with time within a ledger, so "up to the newest folded
     * sale" is the older half; whatever else the raised acks cover (a
     * sequence reused after a failed NVS write) is folded with it.
     *
     * set_baseline() would also lift mark_unreliable(), but every slot is
     * sold out while that is set, so no sale is recorded and nothing folded.
     */
    bool fold(vmaas::StockLedger &ledger)
    {
        if (baseline == nullptr) return false; // Nothing enforced yet.

        // Every raise has to fit before anything changes.
        vmaas::StockAck acks[vmaas::STOCK_MAX_LEDGERS];
        std::memcpy(acks, baseline->acks, sizeof(acks));
        uint8_t ack_count = baseline->ack_count;
        vmaas::StockAck upto[vmaas::STOCK_MAX_LEDGERS];
        std::memcpy(upto, folded_upto, sizeof(upto));
        uint8_t upto_count = folded_ledgers;
        const size_t n = ledger.own_sale_count() / 2;
        bool fits = true;
        for (size_t i = 0; i < n && fits; ++i)
        {
            const vmaas::OwnSale s = ledger.own_sale(i);
            fits = raise_ack(acks, ack_count, s.ledger, s.sequence) && raise_ack(upto, upto_count, s.ledger, s.sequence);
        }
        if (!fits)
        {
            ESP_LOGE(TAG, "own-sales list full and too many ledgers to fold it");
            return false;
        }

        for (size_t i = 0; i < ledger.own_sale_count(); ++i)
        {
            const vmaas::OwnSale s = ledger.own_sale(i);
            if (!acked(acks, ack_count, s.ledger, s.sequence)) continue;
            if (subtracts(s, *baseline)) ++folded[s.slot <= vmaas::STOCK_MAX_SLOTS ? s.slot : 0];
        }
        std::memcpy(folded_upto, upto, sizeof(upto));
        folded_ledgers = upto_count;

        // The same baseline with the raised acks, for this one call.
        vmaas::StockAck kept[vmaas::STOCK_MAX_LEDGERS];
        std::memcpy(kept, baseline->acks, sizeof(kept));
        const uint8_t kept_count = baseline->ack_count;
        std::memcpy(baseline->acks, acks, sizeof(acks));
        baseline->ack_count = ack_count;
        ledger.set_baseline(*baseline);
        std::memcpy(baseline->acks, kept, sizeof(kept));
        baseline->ack_count = kept_count;

        ESP_LOGW(TAG, "own-sales list full: folded the oldest %u into per-slot counts", static_cast<unsigned>(n));
        return true;
    }

    /// snprintf at @p pos and advance it. False when the text did not fit.
    __attribute__((format(printf, 4, 5))) bool put(char *buf, size_t cap, size_t &pos, const char *fmt, ...)
    {
        va_list args;
        va_start(args, fmt);
        const int n = std::vsnprintf(buf + pos, cap - pos, fmt, args);
        va_end(args);
        if (n < 0 || static_cast<size_t>(n) >= cap - pos) return false;
        pos += static_cast<size_t>(n);
        return true;
    }
}

namespace stock_store
{
    LoadResult load(vmaas::StockLedger &ledger)
    {
        char *buf = static_cast<char *>(std::malloc(MAX_BYTES));
        if (buf == nullptr)
        {
            ESP_LOGE(TAG, "no memory to read %s", PATH);
            return LoadResult::Failed;
        }

        const int n = vmaas::fs::read_text_file(PATH, buf, MAX_BYTES);
        if (n == -1)
        {
            std::free(buf);
            return LoadResult::Absent;
        }
        if (n < 0)
        {
            ESP_LOGE(TAG, "%s is unreadable or too large", PATH);
            std::free(buf);
            return LoadResult::Failed;
        }

        LoadResult result = LoadResult::Loaded;
        char *line = buf;
        while (line != nullptr && *line != '\0')
        {
            char *next = std::strchr(line, '\n');
            if (next != nullptr) *next++ = '\0';

            char l[vmaas::STOCK_LEDGER_MAX + 1] = {};
            unsigned long seq = 0, t = 0;
            unsigned slot = 0;
            bool ok;
            if (std::strncmp(line, "fold ", 5) == 0)
            {
                ok = std::sscanf(line + 5, "%u %lu", &slot, &t) == 2 && slot <= vmaas::STOCK_MAX_SLOTS;
                if (ok) folded[slot] += static_cast<uint32_t>(t);
            }
            else if (std::strncmp(line, "upto ", 5) == 0)
            {
                ok = std::sscanf(line + 5, "%16s %lu", l, &seq) == 2 &&
                     raise_ack(folded_upto, folded_ledgers, l, static_cast<uint32_t>(seq));
            }
            else
            {
                ok = std::sscanf(line, "%16s %lu %u %lu", l, &seq, &slot, &t) == 4 && slot != 0 && slot <= 255 &&
                     ledger.record_sale(l, static_cast<uint32_t>(seq), static_cast<uint8_t>(slot), static_cast<int64_t>(t));
            }

            if (!ok)
            {
                ESP_LOGE(TAG, "%s has an unusable line: \"%s\"", PATH, line);
                result = LoadResult::Failed;
            }
            line = next;
        }

        std::free(buf);
        return result;
    }

    bool save(const vmaas::StockLedger &ledger)
    {
        const size_t cap = (ledger.own_sale_count() + vmaas::STOCK_MAX_SLOTS + 1 + folded_ledgers) * MAX_ROW + 1;
        char *buf = static_cast<char *>(std::malloc(cap));
        if (buf == nullptr)
        {
            ESP_LOGE(TAG, "no memory to write %s; own sales kept in RAM until the next save", PATH);
            return false;
        }

        size_t pos = 0;
        buf[0] = '\0';
        bool fits = true;
        for (size_t i = 0; i < ledger.own_sale_count() && fits; ++i)
        {
            const vmaas::OwnSale s = ledger.own_sale(i);
            fits = put(buf, cap, pos, "%s %lu %u %lu\n", s.ledger, static_cast<unsigned long>(s.sequence),
                       static_cast<unsigned>(s.slot), static_cast<unsigned long>(s.at));
        }
        for (size_t slot = 0; slot <= vmaas::STOCK_MAX_SLOTS && fits; ++slot)
        {
            if (folded[slot] == 0) continue;
            fits = put(buf, cap, pos, "fold %u %lu\n", static_cast<unsigned>(slot), static_cast<unsigned long>(folded[slot]));
        }
        for (uint8_t i = 0; i < folded_ledgers && fits; ++i)
        {
            fits = put(buf, cap, pos, "upto %s %lu\n", folded_upto[i].ledger,
                       static_cast<unsigned long>(folded_upto[i].as_of_sequence));
        }
        if (!fits)
        {
            std::free(buf);
            return false;
        }

        const bool ok = vmaas::fs::write_text_file(PATH, buf, pos);
        std::free(buf);
        if (!ok) ESP_LOGE(TAG, "could not write %s", PATH);
        return ok;
    }

    void set_baseline(vmaas::StockLedger &ledger, const vmaas::StockBaseline &b)
    {
        bool all_counted = true;
        for (uint8_t i = 0; i < folded_ledgers; ++i)
        {
            if (!acked(b.acks, b.ack_count, folded_upto[i].ledger, folded_upto[i].as_of_sequence)) all_counted = false;
        }
        if (all_counted)
        {
            std::memset(folded, 0, sizeof(folded));
            std::memset(folded_upto, 0, sizeof(folded_upto));
            folded_ledgers = 0;
        }

        ledger.set_baseline(b);

        if (baseline == nullptr) baseline = new (std::nothrow) vmaas::StockBaseline();
        if (baseline == nullptr)
        {
            ESP_LOGE(TAG, "no memory to keep the baseline; a full own-sales list cannot be folded");
            return;
        }
        *baseline = b;
        if (baseline->ack_count > vmaas::STOCK_MAX_LEDGERS) baseline->ack_count = vmaas::STOCK_MAX_LEDGERS;
        if (baseline->slot_count > vmaas::STOCK_MAX_SLOTS) baseline->slot_count = vmaas::STOCK_MAX_SLOTS;

        // A list that filled up with no baseline to fold against, or was stored full.
        if (ledger.own_sale_count() >= vmaas::STOCK_MAX_OWN_SALES) fold(ledger);
    }

    bool record_sale(vmaas::StockLedger &ledger, const char *ledger_id, uint32_t sequence, uint8_t slot, int64_t at)
    {
        const bool recorded = ledger.record_sale(ledger_id, sequence, slot, at);
        // At once, not before the next sale: a full list reads as sold out
        // everywhere. A refused sale has to keep it so, until a fresh baseline.
        if (recorded && ledger.own_sale_count() >= vmaas::STOCK_MAX_OWN_SALES) fold(ledger);
        return recorded;
    }

    bool sold_out(const vmaas::StockLedger &ledger, uint8_t slot)
    {
        if (ledger.sold_out(slot)) return true;
        if (!ledger.has_baseline()) return false;

        uint32_t gone = folded[0];
        if (slot >= 1 && slot <= vmaas::STOCK_MAX_SLOTS) gone += folded[slot];
        return ledger.available(slot) <= gone;
    }
}
