#pragma once
/**
 * @file prices.h
 * @brief Reads the machine's coin calibration and the backend's slot price
 *        table from LittleFS.
 *
 * Two files, one owner each:
 *
 * - /storage/prices.json is the backend's: a cache of
 *   MachineConfiguration.payload, fetched from GET /device/configuration and
 *   written only by merge_store(). Prices, settings, stock and wiring.
 *   Selling offline from the last known prices is deliberate: a coin cannot
 *   be rolled back, so payment must never wait on the network.
 * - /storage/cash.json is the machine's: the coin acceptor's calibration and
 *   the currency, as one JSON object at the top level (see parse_cash()). It
 *   ships in the filesystem image (Main-Controller/data/cash.json) and
 *   nothing on the machine writes it. A `cash` block in prices.json is
 *   ignored, so nothing the backend sends can change how a coin is valued.
 *
 * Every field is optional. Anything missing keeps the default already in the
 * struct the caller passed in, and a malformed prices.json leaves
 * Table::loaded false so no cash sale can happen — the machine falls back to
 * logging slot choices, which is what it did before this feature. A missing
 * or malformed cash.json keeps the defaults, which give no coin a value, and
 * is logged as an error.
 */
#include <cstddef>
#include <cstdint>

#include "coin_acceptor.h"
#include "purchase.h"
#include "stock_ledger.h"

namespace prices
{
    /// Highest slot number the table can hold. Slots are 1-based.
    constexpr uint8_t MAX_SLOT = 32;

    /**
     * @brief What the machine does while its queue of unsent sales is full.
     *
     * The owner's choice, settings.queueFullPolicy in the configuration.
     * `settings` is the backend's block of general machine settings, sent
     * whole on every publish. The queue (outbox.h) only fills on a machine
     * that has been offline a long time. A missing `settings` block or field
     * reads as KeepSelling, and so does a value this build does not know, so
     * a newer backend can never stop a machine that does not understand it.
     *
     * Firmware older than the policy stores `settings` and ignores it.
     */
    enum class QueueFullPolicy : uint8_t
    {
        /// "keep_selling": sell on; outbox::append() deletes the oldest
        /// unsent sale to make room for the new one.
        KeepSelling,
        /// "stop_selling": refuse to start a sale until there is room again,
        /// unless the customer has already put money in.
        StopSelling,
    };

    /// Everything but `currency` comes from prices.json; `currency` comes
    /// from cash.json. A field added here from cash.json must also be kept
    /// by apply_backend().
    struct Table
    {
        /// Index by slot number; 0 means "no price, not for sale".
        uint32_t by_slot[MAX_SLOT + 1] = {};
        /// From cash.json (load_cash()), never from prices.json.
        char     currency[8] = "DKK";
        QueueFullPolicy queue_full_policy = QueueFullPolicy::KeepSelling;
        bool     loaded = false;
    };

    /**
     * @brief Load the machine's /storage/cash.json over the given defaults.
     *
     * Fills the coin calibration, the payment settings and @p table's
     * currency, and nothing else in @p table. For boot only, before
     * config_sync starts: it shares a buffer with load() and load_stock().
     *
     * @return True when the file parsed. False, logged as an error, when it
     *         is missing or malformed: every argument is then left as it was,
     *         and the defaults give no coin a value.
     */
    bool load_cash(vmaas::CoinConfig &coin, vmaas::PurchaseConfig &purchase, Table &table);

    /**
     * @brief Parse cash.json's text over the given defaults.
     *
     * The body of load_cash(). The file is the calibration object itself,
     * not wrapped in a `cash` key: {"currency", "valueByPulses", "activeLow",
     * "minPulseMs", "trainGapMs", "paymentTimeoutMs", "hasInhibit"}, the
     * fields prices.json's `cash` block used to carry.
     *
     * @return True when it parsed. False leaves every argument untouched.
     */
    bool parse_cash(const char *json, vmaas::CoinConfig &coin, vmaas::PurchaseConfig &purchase, Table &table);

    /**
     * @brief Load /storage/prices.json into @p table: prices and settings.
     * @return True when the file parsed. False leaves @p table untouched
     *         except `loaded`, which stays false.
     */
    bool load(Table &table);

    /**
     * @brief Parse a configuration payload into @p table: prices and settings.
     *
     * The body of load(), reachable without going through flash first: this is
     * the same JSON, and config_sync has it in memory the moment
     * GET /device/configuration answers. Parsing before storing is also what
     * lets a malformed payload be rejected without overwriting a good file.
     * A `cash` block is ignored, so a payload is validated without one.
     *
     * @param json NUL-terminated MachineConfiguration.payload.
     * @return True when it parsed. False leaves @p table untouched except
     *         `loaded`, which stays false.
     */
    bool parse(const char *json, Table &table);

    /**
     * @brief Copy the backend's part of @p fresh into the live @p live.
     *
     * Everything prices.json supplies. @p live keeps its currency: that is
     * the machine's, from cash.json, and a table loaded from prices.json
     * alone carries only the default.
     */
    void apply_backend(Table &live, const Table &fresh);

    /**
     * @brief Merge a fetched payload into the cached one on flash.
     *
     * Merge and not replace, for the same reason parse() treats every field as
     * optional: a block the payload does not carry is not a block the platform
     * is asking to have cleared. The coin calibration is not in this file
     * (see load_cash()), so nothing merged here can change it.
     *
     * Top-level keys present in @p json replace their stored counterparts. An
     * empty object replaces nothing. Keys only in the stored file are kept.
     *
     * Kept here rather than in config_sync so the path stays private to the
     * one file that knows what lives at it.
     *
     * @return True once the merged document is on flash.
     */
    bool merge_store(const char *json);

    /**
     * @brief Copy the cached payload's `wiring` block out as JSON text.
     *
     * The block has config.json v2's shape ({version, motor, slots}), so the
     * text goes straight into vmaas::parse_slot_config().
     *
     * @return False when there is no file, it does not parse, or it has no
     *         non-empty `wiring` object (a machine never published with
     *         wiring), or @p out is too small. @p out is then empty.
     */
    bool read_wiring(char *out, size_t out_len);

    /**
     * @brief Read the payload's `stock` block into @p out.
     * @return False when there is no `stock` object or it is malformed
     *         (then @p out is untouched): the machine enforces no stock.
     */
    bool parse_stock(const char *json, vmaas::StockBaseline &out);

    /// parse_stock() on /storage/prices.json.
    bool load_stock(vmaas::StockBaseline &out);

    /// Largest payload the device will accept, in bytes. The response buffer
    /// the fetch reads into has to be at least this big for a configuration
    /// that fits on flash to also fit through the wire.
    constexpr size_t MAX_PAYLOAD = 4096;

    /// @return The price for @p slot in minor units, or 0 if it has none.
    uint32_t for_slot(const Table &table, uint8_t slot);
}
