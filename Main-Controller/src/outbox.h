#pragma once
/**
 * @file outbox.h
 * @brief An append-only queue of device events on LittleFS.
 *
 * JSONL, one event per line. An array would have to be read, parsed, extended
 * and rewritten in full on every append — on flash, with a coin in someone's
 * hand. A line append is a line append, and a half-written last line after a
 * power cut is a local problem: begin() discards it and the rest of the queue
 * survives.
 *
 * append() returns only once the bytes are durable. A sale is appended once
 * the motor has answered, since its status is not known before.
 *
 * When the queue is full, append() deletes the oldest lines until the new
 * one fits, and logs each one it deletes. The newest sale is the one whose
 * product was just delivered and which the machine's own stock count relies
 * on; the oldest are the ones a machine offline that long has least chance
 * of delivering anyway. Because of that, drop_first() is told which line was
 * sent: append() may already have deleted it while it was being sent.
 *
 * Thread safety: begin() must run once, before any other call, from a single
 * task at startup - it creates the internal lock. After that, append(),
 * peek(), drop_first(), pending() and next_sequence() are all safe to call
 * from different tasks (purchase_task calls append() from the main loop while
 * its outbox drain task calls peek()/drop_first() from its own task, on
 * purpose, so an HTTPS POST cannot stall a customer mid-payment). A call made
 * before begin() has run fails rather than touching the file unlocked.
 */
#include <cstddef>
#include <cstdint>

#include "esp_err.h"

namespace outbox
{
    /// Longest line append() accepts, including the terminator. Larger than
    /// the 512-byte buffer format_sale_line fills, so a line that library
    /// accepts can never be one this queue refuses.
    constexpr size_t MAX_LINE = 600;
    /// Hard cap on the queue file. Past this, append() deletes the oldest
    /// lines to make room for the new one.
    constexpr size_t MAX_BYTES = 64 * 1024;

    /// Mount check, sequence counter restore, and partial-line recovery.
    /// Call once, from one task, before any other function in this file.
    esp_err_t begin();

    /// Append one line durably. When the queue is full, the oldest lines are
    /// deleted first, so a full queue never refuses a line.
    esp_err_t append(const char *line);

    /// Copy the oldest line into @p buf. False when the queue is empty, or
    /// when the oldest line does not fit in @p buf (never returns a
    /// truncated fragment).
    bool peek(char *buf, size_t buf_len);

    /// Remove the oldest line if it is still @p sent: the line peek() gave
    /// and the backend accepted. Call only after that. If append() deleted
    /// it in the meantime to make room, the oldest line now is one that was
    /// never sent, so it is kept and ESP_OK is returned.
    esp_err_t drop_first(const char *sent);

    /// Lines waiting to be sent.
    size_t pending();

    /// The next sequence number, monotonic across reboots when NVS is
    /// healthy (logged loudly and kept RAM-only when it is not - see
    /// outbox.cpp for why this module never erases NVS to recover).
    uint32_t next_sequence();

    /// This machine's sale ledger id: 8 chars [a-z0-9], created at random the
    /// first time the sequence counter starts (none in NVS) and kept in NVS
    /// next to it. A reset NVS starts a new ledger, so sequence numbers never
    /// have to be compared across a reset (spec: slot stock). Valid after
    /// begin(); never empty.
    const char *ledger();
}
