#pragma once
/**
 * @file stock_store.h
 * @brief The machine's own unacknowledged sales, on flash.
 *
 * /storage/stock_sales.txt, one line each:
 *
 *   "<ledger> <sequence> <slot> <utc seconds or 0>"  a sale the ledger still lists
 *   "fold <slot> <count>"                            sales folded out of the list, per slot
 *   "upto <ledger> <sequence>"                       the newest folded sale of that ledger
 *
 * Written atomically after every change, so a power cut never loses a sale
 * the stock count depends on. The baseline lives in prices.json.
 *
 * A plain line format rather than JSON: reading it back needs only the file
 * buffer, not a parse tree several times its size, and this runs while the
 * heap is shared with Wi-Fi.
 *
 * Folding: vmaas::StockLedger lists at most STOCK_MAX_OWN_SALES sales and
 * drops them only for a new baseline, which a machine nobody edits never
 * gets, and a full list reads as sold out everywhere. So the moment the list
 * is full, its older half is folded into a count per slot. Those sales still
 * come off the stock, just without their sequence and time, until a baseline
 * counts every one of them; a baseline that counts only some still has all
 * of them subtracted, which can only undercount.
 *
 * Every ledger change goes through here so the folded counts stay with it.
 * Not thread-safe: the caller serialises every call (purchase_task holds its
 * price lock).
 */
#include "stock_ledger.h"

namespace stock_store
{
    enum class LoadResult
    {
        Absent,   ///< No file: nothing sold since the last baseline, or a fresh machine.
        Loaded,   ///< Every sale in the file is in the ledger.
        Failed,   ///< The file exists but could not be read back; the ledger is incomplete.
    };

    /// Replay the stored sales into @p ledger and restore the folded ones (call before set_baseline).
    LoadResult load(vmaas::StockLedger &ledger);
    /// Write @p ledger's own sales and the folded ones. False when the write failed.
    bool save(const vmaas::StockLedger &ledger);

    /// @p ledger.set_baseline(@p b), dropping the folded sales once @p b counts all of them.
    void set_baseline(vmaas::StockLedger &ledger, const vmaas::StockBaseline &b);
    /// @p ledger.record_sale(), then folding the list if that filled it.
    bool record_sale(vmaas::StockLedger &ledger, const char *ledger_id, uint32_t sequence, uint8_t slot, int64_t at);
    /// @p ledger.sold_out(), with the folded sales subtracted as well.
    bool sold_out(const vmaas::StockLedger &ledger, uint8_t slot);
}
