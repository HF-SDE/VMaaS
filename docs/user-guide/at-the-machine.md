# At the Machine

What customers and technicians see and do at a VMaaS machine once it is running:
buying with coins, every message on the display, opening the front door, what
the machine does without a network, and how changes made in the admin app
reach it.

Bringing a machine onto Wi-Fi for the first time, the keypad layout and the
slot entry keys are covered in
[First-Time Machine Setup](../guides/first-time-setup.md). This guide picks up
where that one ends.

---

## Who can use this

Nobody logs in at the machine. What you can do there depends on what you know
or have.

| Who | What they can do at the machine |
| --- | --- |
| Any customer | Choose a slot, pay with coins, take the item. |
| Anyone who knows the door code | Open the front door from the keypad. |
| A technician with USB access to the controller | Change the door code, the timings and the coin table (see [Where the values come from](#where-the-values-come-from)). |

Changes in the admin app that reach the machine need these permissions:

| Change in the admin app | Permission | By default |
| --- | --- | --- |
| A slot's product, price or quantity, or confirming a slot's count | `slot:manage` | owner, admin, operator |
| A product's price | `product:write` | owner, admin |
| The slot layout and motor wiring | Super admin only | — |
| What every machine does when its sales queue is full (the organization's setting) | `tenant:manage` | owner |
| The same for one site, or for one machine | `site:write`, `machine:write` | owner, admin |
| Seeing the results (sales, alerts) | `sale:read`, `alert:read` | owner, admin, operator, viewer |
| Resolving an alert | `alert:resolve` | owner, admin, operator |

Roles can be edited, so your organization may differ. See
[Users and roles](users-and-roles.md).

---

## Buying an item

The machine works choose-then-pay: the customer picks a slot first, sees the
price, then inserts coins. It only takes coins. There are no card payments, and
the machine gives no change.

```mermaid
flowchart TD
    A([VMaaS: Pick Slot]) -- "type slot number, press #" --> B{Price and stock}
    B -- "no price" --> N[Not for sale<br/>4 s] --> A
    B -- "nothing left" --> S[Sold out<br/>4 s] --> A
    B -- "sales queue full,<br/>Stop selling, nothing paid yet" --> Q[OUT OF SERVICE<br/>sales queue full<br/>4 s] --> A
    B -- "ok" --> P[Slot 12  15.00kr<br/>Insert  15.00kr]
    P -- "coin" --> P
    P -- "# on empty entry,<br/>nothing paid yet" --> C[Cancelled<br/>2 s] --> A
    P -- "no coin for 60 s" --> T[Timed out<br/>4 s, money kept] --> A
    P -- "price covered" --> D[Paid, dispensing]
    D -- "motor finished" --> K[Take your item<br/>4 s] --> A
    D -- "motor refused,<br/>or 30 s passed" --> F[SLOT 12 FAILED<br/>contact operator<br/>4 s] --> A
```

### Step by step

![The display during a purchase](images/lcd-purchase.svg)

1. The idle screen reads `VMaaS: Pick Slot` with `> _` below it.
2. Type the slot number and press `#`. The keys work as described in
   [First-Time Machine Setup](../guides/first-time-setup.md#step-3-everyday-use):
   two digits at most, and a half-typed number is dropped after 10 seconds of
   no key presses.
3. The display shows the slot and its price on the top row, and the amount
   still missing on the bottom row, for example:

   ```
   Slot 12  15.00kr
   Insert  15.00kr
   ```

4. Insert coins. The `Insert` amount counts down with every coin the machine
   recognises.
5. When the price is covered, the coin slot closes and the bottom row changes
   to `Paid, dispensing` while the motor turns.
6. When the motor has finished, the bottom row reads `Take your item` for
   4 seconds. The machine then returns to `VMaaS: Pick Slot`.

A vend normally takes a couple of seconds. The machine has no sensor that sees
the item drop: `Take your item` means the motor completed its turn.

### Coins

- **Which coins work** is decided by how the coin acceptor is programmed and by
  the machine's coin table. The acceptor sends a number of pulses per coin, and
  the table turns pulses into an amount. As shipped, 1 pulse is 5.00, 2 pulses
  are 10.00 and 3 pulses are 20.00. The platform does not send coin values; they
  are set on the machine itself.
- **A coin the machine does not recognise** (a pulse count that is not in the
  table) is kept by the acceptor but adds no credit. The `Insert` amount does
  not change.
- **Amounts on the display** are always shown with two decimals and `kr`, such
  as `15.00kr`.

### Coin-slot blocking

Most machines have the coin acceptor's blocking line wired (this is the shipped
setting). Then:

- The coin slot is blocked while nobody has chosen a slot, so coins inserted at
  the idle screen are refused.
- It opens when a slot is chosen and closes again as soon as the price is
  covered. A customer can overpay by at most one coin.

On a machine **without** coin-slot blocking, a customer can insert coins
first. The display then shows the credit and asks for a slot:

```
Credit   10.00kr
Pick a slot
```

If the credit already covers the price of the slot they then choose, the item
is dispensed at once. Otherwise the display asks for the rest. Coins inserted
while the machine is dispensing are not credited.

### Change and overpayment

The machine cannot pay money back. If the coins inserted add up to more than
the price, the difference stays in the machine. The sale is booked at the
slot's price.

### Choosing another slot or cancelling

| What the customer does | What happens |
| --- | --- |
| Types a different slot number and presses `#` before paying in full | The new slot replaces the old one. Money already inserted counts toward the new slot. If it already covers the new price, the item is dispensed straight away. |
| Presses `#` on an empty entry before inserting any coin | The choice is cancelled. `Cancelled` shows for 2 seconds. |
| Presses `#` on an empty entry after inserting a coin | Nothing. Once money is in, the purchase cannot be cancelled, because coins cannot be handed back. |
| Presses `*` on an empty entry | On a machine with a door code (the shipped setting), this starts door-code entry and shows `Code: _`. Press `*` again to leave it. On a machine without a door code, `*` on an empty entry cancels like `#`. |

So `#` on an empty entry is the reliable way to back out of a slot choice.

### Timeouts

| Situation | Limit | What happens |
| --- | --- | --- |
| A half-typed slot number | 10 s without a key press | The digits are dropped and `> _` returns. |
| Waiting for payment | 60 s without a coin or a new slot choice | `Timed out` shows for 4 seconds, then the idle screen. **Any money already inserted stays in the machine and nothing is recorded**, because no item was dispensed. Typing digits does not restart this timer; a coin or a slot choice does. |
| Waiting for the motor | 30 s after payment | The machine tells the motor to stop and books the sale as failed (see below). |

### When the slot is empty or not for sale

Before it opens the coin slot, the machine checks the chosen slot. On a
machine set to **Stop selling**, it also checks its queue of unsent sales:

- `Not for sale` (4 seconds): the slot has no price. This happens when neither
  the slot nor its product has a price, when the price is 0, when the number
  typed is above 32 (a machine has at most 32 slots, numbered 1–32), or when
  the machine has not yet received a recent price change.
- `Sold out` (4 seconds): the machine's stock count for the slot is 0. See
  [Stock on the machine](#stock-on-the-machine).
- `OUT OF SERVICE` / `sales queue full` (4 seconds): the machine has been
  offline so long that its queue of unsent sales is full, and it is set to
  **Stop selling**. A customer who has already put money in is never stopped
  this way. See [When the sales queue is full](#when-the-sales-queue-is-full).

No money is taken in any of these cases, and nothing is recorded.

### When the motor fails

If the customer has paid in full but the item is not delivered, the display
shows:

```
SLOT 12 FAILED
contact operator
```

for 4 seconds, then returns to the idle screen. This happens when:

- the motor board refuses the request, for example because the slot is not in
  its wiring table or because it has no valid configuration,
- the motor board does not report back within 30 seconds (the machine then
  sends it a stop), or
- the request could not be sent to the motor board at all.

The machine books a **failed** sale at the full price. The slot's stock is not
reduced. The money stays in the machine.

### Refunds

The machine has no way to return coins, whether the customer overpaid, the
payment timed out or the vend failed. Compensating a customer is up to you;
failed sales are listed on the [Sales](sales.md) page so you can see them.

---

## Every message on the display

During normal operation the backlight is **white**. Only `MOTOR CONFIG ERR`
turns it **red**. On a machine with a single-colour display the text is the
same but the colour does not change.

"(unchanged)" in the top-row column means the top row keeps what it showed
before: usually `VMaaS: Pick Slot`, or the slot and price during a purchase.

| Top row | Bottom row | Colour | Meaning | How long |
| --- | --- | --- | --- | --- |
| `Starting up...` | `Please wait` | White | The machine is booting. | Until it is ready |
| `VMaaS: Pick Slot` | `> _` | White | Idle, waiting for a slot number. | — |
| `VMaaS: Pick Slot` | `> 12_` | White | A slot number is being typed. | Until `#`, or 10 s idle |
| `Slot 12  15.00kr` | `Insert  15.00kr` | White | Slot chosen; this much is still missing. | Until paid, cancelled or 60 s without a coin |
| `Credit   10.00kr` | `Pick a slot` | White | Coins came in before a slot was chosen. Only on machines without coin-slot blocking. | Until a slot is chosen or 60 s pass |
| (unchanged) | `Paid, dispensing` | White | Paid in full; the motor is turning. | Until the motor answers, at most 30 s |
| (unchanged) | `Take your item` | White | The motor finished. The sale is recorded as completed. | 4 s |
| `SLOT 12 FAILED` | `contact operator` | White | Paid, but the motor did not deliver. Recorded as a failed sale. | 4 s |
| (unchanged) | `Timed out` | White | No coin for 60 s. Inserted money is kept; nothing is recorded. | 4 s |
| (unchanged) | `Not for sale` | White | The slot has no price. | 4 s |
| (unchanged) | `Sold out` | White | The slot has no stock left. | 4 s |
| `OUT OF SERVICE` | `sales queue full` | White | The queue of unsent sales is full and the machine is set to **Stop selling**. No sale starts and no money is taken. See [When the sales queue is full](#when-the-sales-queue-is-full). | 4 s |
| (unchanged) | `Cancelled` | White | The slot choice was cancelled before any money went in. | 2 s |
| (unchanged) | `Slot 12 chosen` | White | Cash sales are off: the machine has no prices yet, or its coin input failed at start-up. The machine only notes the choice. See [Troubleshooting](#troubleshooting). | 2 s |
| `MACHINE FAULT` | `no sale recorded` | White | The motor answered but the sale could not be written to the machine's memory (a flash error). The item may have been delivered. A full sales queue does not cause this. | 4 s |
| (unchanged) | `Code: ***_` | White | A door code is being typed. Each digit shows as `*`. | Until `#`, or 15 s idle |
| (unchanged) | `Door released` | White | The door code was right and the lock was released. | 2 s |
| (unchanged) | `Door error` | White | The door code was right, but the lock could not be released. The door stays locked. | 2 s |
| (unchanged) | `Wrong code` | White | The door code did not match. | 2 s |
| `MOTOR CONFIG ERR` | `check slot config on Motorcontrol` (scrolls) | **Red** | The motor board has no valid slot configuration. Slot choices are ignored until it clears. A purchase nobody has paid into yet is cancelled, and on machines with coin-slot blocking no coins are taken meanwhile. | Until the motor board answers normally |

The screens you see while the machine is being set up (blue, amber and green)
are described in [First-Time Machine Setup](../guides/first-time-setup.md) and
in [Activation](#activation-entering-the-setup-code) below.

The display never shows whether the machine is online.

---

## Opening the front door

The front door has an electric lock that a technician releases from the keypad
with a service code. It is fail-secure: without power, during a restart and
while the machine boots, the door stays locked.

1. Make sure no slot number is half typed (the bottom row reads `> _`, or a
   purchase screen with no digits typed).
2. Press `*`. The bottom row shows `Code: _`.
3. Type the door code. Each digit shows as `*`. A code has at most 8 digits;
   extra digits are ignored.
4. Press `#`.
   - `Door released`: the lock is released for a short pulse, 500 ms by default,
     and then locks again by itself. Be ready to open the door as soon as you
     press `#`.
   - `Wrong code`: try again from step 2. There is no lockout after wrong
     attempts.
   - `Door error`: the code was right but the lock did not fire. See
     [Troubleshooting](#troubleshooting).

While typing the code, `*` deletes the last digit, and `*` on an empty code
leaves code entry. A half-typed code is dropped after 15 seconds without a key
press.

Good to know:

- The door code is set in the machine's own configuration file, not in the
  admin app. The shipped file sets it to `1234`; change it before the machine
  goes into service. A machine with no door code configured cannot be opened
  from the keypad at all.
- The code still works while `MOTOR CONFIG ERR` is shown, but the display does
  not confirm it.
- The machine reports every release (and every failed release) to the platform.
  The admin app does not show these records yet.
- The platform cannot open the door remotely.

---

## Stock on the machine

The machine keeps its own count of what is left in each slot, so it can say
`Sold out` even without a network.

- The count starts from the quantities in the admin app. Every time you change
  a slot's quantity or confirm its count, the new figures are sent to the
  machine (see [How changes reach the machine](#how-changes-from-the-admin-app-reach-the-machine)).
- Every completed sale lowers the machine's count for that slot straight away,
  online or not. Failed sales do not.
- Until the machine has received stock figures from the platform at least once,
  it does not enforce stock and never says `Sold out`.
- Once it has, a slot that is not in the admin app's layout, or whose quantity
  is 0, reads `Sold out`.

The count stays right however long the machine goes without a stock update, so
a machine nobody touches keeps selling until a slot is really empty. If the
machine cannot read its sales list back when it starts, every slot reads
`Sold out` until the next stock update arrives. Recording a restock or
confirming a count in the admin app clears it. See [Machines](machines.md).

---

## When the machine is offline

A machine without a network connection keeps selling. Payment never waits for
the network.

| What | Offline behaviour |
| --- | --- |
| Selling | Continues with the last prices and stock figures it received. |
| Stock | Counted down on the machine with every sale. |
| Sales | Each sale is saved in the machine's queue of unsent sales as soon as the motor has answered, and survives power cuts. |
| Door releases | Saved on the machine in a separate queue. |
| Wi-Fi | Reconnects by itself, retrying every few seconds at first and then about once a minute. No restart is needed. |
| Price, stock and setting changes made meanwhile | Delivered when the machine reconnects, if that is within 24 hours. Otherwise they arrive at the machine's next restart or with the next change you make. |

When the connection is back:

- **Sales** are sent oldest first, about one every 10 seconds. A backlog of 100
  sales takes around 17 minutes to empty. On a machine that is online the whole
  time, a sale normally reaches the platform within about 10 seconds.
- **Door releases** are sent in batches once the machine has a network and has
  set its clock.

Limits to keep in mind:

- The queue of unsent sales holds roughly 240 sales. What the machine does
  once it is full is a setting, see
  [When the sales queue is full](#when-the-sales-queue-is-full) below. Bring
  the machine back online well before that.
- The door-release queue holds 128 KB. If it fills, the oldest unsent records
  are dropped.

In the admin app, the machine shows as **Offline** about 45 seconds after it
loses its connection, and an Offline alert is raised. The alert closes by itself
when the machine connects again. See
[What you see in the admin app](#what-you-see-in-the-admin-app).

### When the sales queue is full

The queue only fills on a machine that has been offline for a long time: it
takes about 240 sales without a connection. A machine that is online sends
each sale within seconds, so its queue stays nearly empty.

What the machine does then is the setting **When the sales queue is full**.
The owner chooses it for the whole organization, and a site or a single
machine can have its own. See [Organization settings](organization-settings.md).

| Situation | **Keep selling** (the default) | **Stop selling** |
| --- | --- | --- |
| A customer picks a slot | The sale goes ahead as usual. | `OUT OF SERVICE` / `sales queue full` shows for 4 seconds, then the idle screen. No sale starts and no coin is taken. |
| The customer has already put money in | The sale goes ahead. | The sale goes ahead too. The machine cannot hand coins back, so it never refuses a customer who has paid. |
| A sale is stored in the full queue | The machine deletes the oldest unsent sale to make room. That sale never reaches VMaaS. | Only happens for a customer who had already paid. The oldest unsent sale is deleted to make room, as with **Keep selling**. |
| When it ends | Nothing changes at the machine. Once it is back online, the sales still in the queue are sent as usual. | The machine sells again by itself as soon as it is back online and has sent a few of its queued sales. No restart is needed. |

Under both settings the machine's own stock count still goes down with every
item it delivers, so `Sold out` stays right. A sale deleted from the queue,
though, is not on the [Sales](sales.md) page, and the quantity in the admin app
is not lowered for it. After a long offline period, count the machine's slots
and correct the quantities in the admin app. See
[Machines](machines.md#restock-a-slot-or-confirm-a-count).

A change to the setting travels like a price change (see the next section). A
machine that is offline only gets it when it reconnects, so changing the
setting does nothing for a machine whose queue is already full.

---

## How changes from the admin app reach the machine

The platform never pushes prices or stock directly. It sends the machine a short
"fetch your configuration" message, and the machine downloads the newest
version of its configuration. Because it always fetches the newest version, a
late or repeated message can never roll it back to an older one.

The machine then checks the configuration, stores it, applies it and reports
back. If the download fails on the network, it tries three times, 10 seconds
apart. The machine also fetches its configuration by itself every time it
starts, as soon as it has a network.

### What reaches the machine, and when it takes effect

| Change | How it is sent | When it takes effect on the machine |
| --- | --- | --- |
| A slot's price, the product in a slot, or a product's price | Automatically, when you save | For the next customer, within seconds. A customer who is already paying keeps the price they were shown. |
| A slot's quantity, a confirmed count | Automatically, when you save | Within seconds: `Sold out` follows the new figures. |
| Slot layout and motor wiring (steps per vend, motor pins) | Only when a super admin publishes the layout. See [Super admin](super-admin.md). | Prices and stock at once. The wiring is passed to the motor board as soon as no purchase is under way, and the machine reports success once the motor board has accepted it. |
| **When the sales queue is full**, for the organization, the machine's site or the machine | Automatically, when you save | Within seconds. It only changes anything while the queue is full. |
| Coin values, payment timeout, coin-slot blocking | Not from the admin app | Set in the machine's own `cash.json`; take effect after a restart. |
| Door code and timings | Not from the admin app | Set in the machine's own configuration file; take effect after a restart. |
| Product names and images | — | Never shown on the machine. The display shows only slot numbers and prices. |

Automatic sending only starts once the machine has had a configuration
published at least once. That happens on its own when the machine is
activated, as long as every slot in its layout has motor pins. If it did not,
price, stock and setting changes are saved in the admin app but not sent, with
no message about it, until a super admin publishes the layout.

### What you see when you save

When you save a change that reaches the machine, the admin app tells you what
happened:

| Message | Meaning |
| --- | --- |
| "Sending the update to {machine}…" | The machine is online and has been told to fetch. |
| "The update is live on {machine}." | The machine fetched and applied it. |
| "The update did not reach {machine}. See Alerts." | The machine reported a failure, or did not answer within 3 minutes. An Error alert is raised. |
| "{machine} is offline. It will be updated the next time it comes online." | The change is stored and waits for the machine. |

Every update carries the motor wiring, and the machine only reports back once
it has passed the wiring to the motor board, which waits for the machine to be
idle. If a customer is buying, the answer can take up to 2 minutes, so the admin
app waits 3 minutes before it reports a failure. If an alert is raised all the
same, it is closed automatically when the machine later reports success.

---

## Remote commands from the platform

The platform sends machines exactly one kind of command: **apply the newest
configuration**, described above. Any other command the machine receives is
treated the same way.

There is no remote door release, remote vend, remote restart or remote price
display. Everything else happens at the machine.

---

## Activation: entering the setup code

A new machine has to be activated once before it can sell. Activation links
it to your organization and gives it the certificate it uses to talk to the
platform. You get the eight-digit setup code in the admin app when you add the
machine; see [Machines](machines.md).

After the machine has joined Wi-Fi (green `WiFi connected`), it asks for the
code:

1. The top row reads `Setup code` and the bottom row `0 of 8`, on a white
   background.
2. Type the eight digits. The top row shows what you typed and the counter goes
   up. `*` deletes the last digit. A ninth digit is ignored.
3. Press `#` once all eight digits are in. The display turns amber and reads
   `Activating...`.
4. On success it turns green, shows `Activated` with the machine name for
   2 seconds, and the sales loop starts.

| Screen | Colour | Meaning | What to do |
| --- | --- | --- | --- |
| `Code rejected` / `5=retry` | Red | The platform refused the code: a typo, an expired code, or a code that has been tried too often. | Press `5` and type the code again. The field starts empty. |
| `Cannot reach API` / `5=retry` | Red | The machine could not reach the platform, or could not set its clock. The code itself is probably fine. | Check the network, then press `5`. The same code is sent again. |
| `Code expired` / `Claim again` | Red | Five codes in a row were refused. No key does anything on this screen. | Get a new setup code in the admin app (**New code**), then restart the machine and type the new code. |
| `No machine id` / `Reflash config` | Red | The machine's configuration file has no machine ID. No key does anything. | A technician must reflash the configuration file. |
| `No API address` / `Reflash config` | Red | The machine's configuration file has no platform address. No key does anything. | A technician must reflash the configuration file. |

A setup code is valid for 60 minutes by default.

If the machine already has Wi-Fi details stored but is not activated yet, it
shows an amber `Connecting...` while it tries that network. If it cannot
connect within 25 seconds, the normal setup screen opens.

### Certificate renewal

The machine's certificate is valid for 90 days by default. The machine renews
it on its own after two thirds of that time, which is 30 days before it would
expire, so roughly every 60 days.

- Renewal happens in the background while the machine keeps selling.
- Once the new certificate has arrived, the machine waits until no purchase is
  under way and then **restarts by itself**. You see `Starting up...` for a
  moment, and the machine may briefly show as Offline in the admin app.
- If it cannot reach the platform, it tries again every hour.

If a machine stays offline for so long that its certificate expires, it can no
longer connect at all. It keeps selling offline, but no sales reach the
platform until it has been activated again. Contact your platform
administrator.

---

## Where the values come from

For technicians. These are set in the machine's own files when it is flashed,
not in the admin app. Each falls back to a built-in default if the file does not
supply it (for the coin table, the default is that no coin is recognised), and
a change takes effect after a restart.

| Setting | Field | Value shipped |
| --- | --- | --- |
| Door code | `door.code` in `config.json` | `1234`. Digits only, at most 8. Empty (or missing) turns keypad release off. |
| How long the lock is released | `timings.door_unlock_ms` | 500 ms. Allowed 100–2000 ms. |
| How long a paid vend may take before it counts as failed | `timings.dispense_timeout_ms` | 30 000 ms. 0 turns the limit off. |
| Inactivity before a half-typed slot number is dropped | `timings.slot_entry_timeout_ms` | 10 000 ms |
| How long `Cancelled`, `Door released`, `Wrong code` and `Slot 12 chosen` stay up | `timings.slot_entry_result_hold_ms` | 2 000 ms |
| Coin values by pulse count | `valueByPulses` in `cash.json` | 1 pulse = 5.00, 2 = 10.00, 3 = 20.00 |
| Payment timeout | `paymentTimeoutMs` in `cash.json` | 60 000 ms |
| Coin-slot blocking wired | `hasInhibit` in `cash.json` | `true` |
| Currency code sent with each sale | `currency` in `cash.json` | `DKK` |

`prices.json` holds the slot prices, the stock and the
**When the sales queue is full** setting. It is replaced by the platform's
configuration once the machine receives it. The coin settings live in their
own file, `cash.json`, which nothing on the machine or the platform writes, so
nothing sent from the admin app can change how a coin is valued. A `cash`
block in an older `prices.json` is ignored.

Fixed in the firmware: the 4-second hold for purchase results, the 15-second
door-code timeout, the 10-second gap between sales sent to the platform, the
size of the queue of unsent sales (64 KB, roughly 240 sales), and prices for
slots 1–32 only.

---

## Troubleshooting

| What you see | What it means / what to do |
| --- | --- |
| `Sold out` on a slot that is full | The machine's count for the slot is 0. Correct the quantity or confirm the count in the admin app; an online machine picks it up within seconds. |
| Every slot shows `Sold out` | The machine could not read its own sales list when it started. Record a restock or confirm a count in the admin app to send fresh stock figures. |
| `Not for sale` | The slot has no price (neither the slot nor its product), the price is 0, the number typed is above 32 or is not a slot in the machine's layout, or the machine has not received the latest prices yet (for example because it is offline). |
| `Slot 12 chosen` and nothing else happens; coins are not credited | Cash sales are off. Either the machine has not received a price list yet (cash sales start by themselves once it has, with no restart), or the coin input failed at start-up (restart the machine). |
| A coin goes in but the `Insert` amount does not change | The coin's pulse count is not in the coin table, so it adds no credit. Check how the acceptor is programmed against `valueByPulses` in `cash.json`. The coin stays in the machine. |
| Coins are refused at the idle screen | Correct on machines with coin-slot blocking. Choose a slot first. |
| Coins are swallowed at the idle screen without credit | The machine is set up for coin-slot blocking (`hasInhibit` in `cash.json`), but the blocking line is not actually wired or working. Fix the wiring or change the setting. |
| `#` does nothing after a coin went in | Correct by design. A purchase with money in it cannot be cancelled. |
| `*` shows `Code: _` instead of cancelling | The machine has a door code, so `*` on an empty entry starts door-code entry. Press `*` again to leave it, and use `#` on an empty entry to cancel. |
| `Timed out` after the customer inserted coins | No coin and no slot choice for 60 seconds. The money stays in the machine and nothing is recorded. |
| `Paid, dispensing` for 30 seconds, then `SLOT 12 FAILED` | The motor board did not report back: no power, a loose cable between the boards, or a stuck motor. The sale is recorded as failed. |
| `SLOT 12 FAILED` straight after payment | The motor board refused the slot, usually because the slot is not in its wiring table. Ask a super admin to check and publish the layout. |
| The item came out but the sale shows as **Failed** | The vend took longer than the dispense timeout. Raise `timings.dispense_timeout_ms`. |
| `MOTOR CONFIG ERR`, red screen | The motor board has no valid slot configuration. If a layout has been published for the machine, it is re-sent to the motor board automatically (at most every 30 seconds) and the screen clears by itself. Otherwise ask a super admin to publish the layout, or fix the motor board's `config.json`. |
| `OUT OF SERVICE` / `sales queue full` | The machine has been offline so long that its queue of unsent sales is full, and it is set to **Stop selling**. Get it back online; it sells again by itself once it has sent a few queued sales. Changing the setting in the admin app does not reach an offline machine. See [When the sales queue is full](#when-the-sales-queue-is-full). |
| `MACHINE FAULT` / `no sale recorded` | The machine could not write the sale to its memory (a flash error). A full sales queue does not cause this. If it happens again, have a technician check the main controller. |
| `Door error` | The code was right but the lock relay could not be driven, usually because it failed to start at boot. The door stays locked. Check the relay wiring and restart the machine. |
| `Door released` but the door does not open | The relay fired. Check the lock's wiring and power. If the lock needs a longer pulse, raise `timings.door_unlock_ms` (2 000 ms at most). |
| `Wrong code` with the right code | The door code is set in the machine's configuration file and may differ from what you expect. The shipped code is `1234`. |
| The machine restarted by itself | Normal once every 60 days or so, after a certificate renewal. It waits until no purchase is under way. |
| The machine sells but shows **Offline** in the admin app | It is selling offline. Check the site's Wi-Fi. Sales are sent once it reconnects. |
| Sales appear in the admin app late, all at once | The machine was offline. The backlog is sent at about one sale every 10 seconds. |
| After a long offline period, the cash box holds more than the Sales page shows and the quantities in the admin app are too high | The sales queue was full and the machine was set to **Keep selling**, so it deleted its oldest unsent sales. They cannot be recovered. Count the slots and correct the quantities. See [When the sales queue is full](#when-the-sales-queue-is-full). |
| Alert "Configuration update did not reach the machine: no answer from the machine within 180 s" | The machine did not answer within 3 minutes, which is longer than a busy machine needs. Check its network. If it reports success later, the alert closes itself. |
| Alert "…: v5 prices applied, wiring pending, machine busy" | Prices are live. The wiring is passed to the motor board when the machine is idle. The full configuration is applied again at the next restart. |
| Alert "…: v5 wiring invalid" | The published layout fails the machine's checks. A super admin has to fix the layout and publish again. |
| Alert "…: fetch failed: …" or "…: backend answered 503" | The machine could not download its configuration after three tries. Check the network, then save the change again or restart the machine. |
| Saving a price or quantity shows no "Sending the update…" or "offline" message | Nothing was sent: the change matched what the machine already has, or the machine has never had a configuration published. In the second case a super admin has to publish its layout first. |
| `Code rejected`, `Code expired`, `Cannot reach API` | See [Activation](#activation-entering-the-setup-code). |

---

## What you see in the admin app

### Sales

Every paid vend becomes one row on the [Sales](sales.md) page:

![Sales from the machine on the Sales page](images/sales.png)

- **Completed** when the motor finished (`Take your item`), **Failed** when it
  did not (`SLOT 12 FAILED`). Both are booked at the slot's price.
- **Price** is what the machine charged. If the machine had not yet received a
  price change, the sale shows the price the customer actually paid.
- **Product** is the product assigned to the slot when the sale reaches the
  platform.
- **Date** is when the platform received the sale. **Completed** (hidden by
  default) is when the item was dispensed at the machine. After an offline
  period the two can be hours apart, and the sale counts on the day it arrived.
  If the machine sold before it had set its clock, the **Completed** time is
  only an estimate.

Nothing is recorded for a cancelled choice, `Not for sale`, `Sold out`, or a
payment that timed out. Overpayments and money from timed-out payments are in
the cash box but not on the Sales page, so the cash box can hold more than the
sales total. So is the money from sales the machine deleted from a full sales
queue under **Keep selling**: those sales never reach the platform. See
[When the sales queue is full](#when-the-sales-queue-is-full).

### Stock levels

Each **Completed** sale lowers the slot's quantity by one on the machine's page
(never below 0). **Failed** sales do not. If you counted or restocked the slot
after a sale happened but before the sale reached the platform, your count
already includes it and the quantity is not lowered again. A sale deleted from
a full sales queue never lowers it. See [Machines](machines.md).

### Status and alerts

The machine's **Online** / **Offline** status comes from its live connection to
the platform. Only two things at the machine raise alerts on the
[Machine alerts](machine-alerts.md) page:

| Alert | Type | When | Closes |
| --- | --- | --- | --- |
| "Machine went offline" (sometimes with a reason in brackets) | Offline | About 45 seconds after the machine loses its connection. | Automatically, when the machine connects again. |
| "Configuration update did not reach the machine: …" | Error | The machine reported that a configuration failed, or an online machine did not answer within 3 minutes. | Automatically, when a later configuration is applied successfully. |

Failed vends, motor errors, door releases, wrong door codes and a full sales
queue do not raise alerts. The machine never raises Tamper alerts.

---

## Related guides

- [First-Time Machine Setup](../guides/first-time-setup.md): Wi-Fi setup, the keypad and slot entry
- [Machines](machines.md): adding a machine, setup codes, slots and stock
- [Sales](sales.md): the sales page
- [Machine alerts](machine-alerts.md): the alerts page
- [Products](products.md): product prices
- [Organization settings](organization-settings.md): what a machine does when its sales queue is full
- [Super admin](super-admin.md): the machine layout editor and publishing
- [Users and roles](users-and-roles.md): permissions
- [User guide index](README.md)
