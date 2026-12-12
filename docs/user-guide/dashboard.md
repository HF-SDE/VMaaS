# Dashboard

The dashboard is the first page you see after you log in. It shows the state of
your whole organization on one page: open alerts, machines that need a visit,
slots that need restocking, and what your machines have earned.

---

## Who can use this

Every section of the dashboard is shown or hidden on its own, based on your
permissions. A section you may not see is left out. You get no error message.

| What you want to do | Permission needed | Default roles that have it |
| --- | --- | --- |
| Open the dashboard | Membership of the organization | owner, admin, operator, viewer |
| See the **Open alerts** figure and the **Needs attention** list | `alert:read` | owner, admin, operator, viewer |
| See **Machines online**, **Needs service**, **Slots to restock** and the **Restock queue** | `machine:read` | owner, admin, operator, viewer |
| See **Revenue today**, **Revenue · 30 days**, the **Sales** section and the **Sales map** | `sale:read` | owner, admin, operator, viewer |
| Resolve an alert from the **Needs attention** list | `alert:resolve` | owner, admin, operator |

- With the default roles, everyone sees the whole dashboard. Only a viewer has
  no **Resolve** button.
- Roles can be edited, so your organization may have set this up differently.
  See [Users and roles](users-and-roles.md).
- If you have none of `alert:read`, `machine:read` and `sale:read`, the page
  shows only the heading **Overview**.
- Platform super admins see everything, in every organization.
- Your organization needs an active subscription or trial. Without one you are
  sent to the billing pages instead (see [Getting started](getting-started.md)).
  Super admins are not affected.

---

## Open the dashboard

Click **Dashboard** at the top of the sidebar. The page is titled **Overview**.
You also get here from the **Home** link at the start of the breadcrumb trail,
and from the **Back to dashboard** button on the access-denied page.

![The dashboard](images/dashboard.png)

The page has four parts, from top to bottom:

1. A row of figures (the KPI cards).
2. **Needs attention** and **Restock queue**, side by side. On a phone they are
   stacked.
3. **Sales**: totals, a revenue chart and your top products.
4. **Sales map**.

Each part loads on its own. While a part is loading you see a grey placeholder,
or the text "Loading sales…" or "Loading the sales map…". If one part fails to
load, the others still work.

All amounts are in Danish kroner (DKK).

---

## The figures at the top

Each card shows one figure with a short explanation under it. Click a card to
open the page behind it.

| Card | Big figure | Line under it | Opens | Needs |
| --- | --- | --- | --- | --- |
| **Open alerts** | All alerts in your organization that nobody has resolved yet, of every type. | "*n* tamper · *n* offline · *n* error": the open alerts per alert type. | **Machine alerts** | `alert:read` |
| **Machines online** | Machines connected to the platform right now. | "of *n* machines": all your machines. If some have never connected, " · *n* never seen" is added. | **Machines** | `machine:read` |
| **Needs service** | Machines with the status **Offline** or **Error**. | "*n* offline · *n* error": the two numbers that make up the figure. | **Machines** | `machine:read` |
| **Slots to restock** | Slots that are at or below 20% of their capacity (at most 50, see [Restock queue](#restock-queue)). | "*n* empty": how many of them hold nothing. | **Machines** | `machine:read` |
| **Revenue today** | Money taken today by completed sales, in whole kroner, for example "DKK 1,235". | "*n* sales · 7-day trend", and a small chart of the last 7 days. | **Sales** | `sale:read` |
| **Revenue · 30 days** | Money taken by completed sales in the last 30 days, in whole kroner. | "*n* sales", and a small chart of the 30 days. | **Sales** | `sale:read` |

If a figure cannot be loaded, its card shows "—" and the line under it says
"Couldn't load alerts.", "Couldn't load machines.", "Couldn't load stock
levels." or "Couldn't load sales.".

### How machines are counted

A machine's status follows its live connection to the platform. Nobody sets it
by hand.

| Status | What it means | Counted in |
| --- | --- | --- |
| Online | The machine is connected right now. | **Machines online** |
| Offline | The machine was connected and the connection dropped. A machine that disconnects cleanly shows as offline at once. A machine that loses power or network shows as offline after about 45 seconds. | **Needs service** |
| Never seen | The machine has never connected since it was added, for example because it has not been set up yet. | Only the "never seen" note under **Machines online** |
| Error | A status the platform has room for, but does not set on its own today. It is normally 0. | **Needs service** |

- A machine that has never been set up is not counted in **Needs service**. It
  is not broken, it just has not been switched on yet. See
  [First-time machine setup](../guides/first-time-setup.md).
- Online + offline + error + never seen adds up to the total in "of *n*
  machines".
- The word "error" means two different things on this row. Under **Open
  alerts** it is the number of open alerts of the type **Error**. Under **Needs
  service** it is the number of machines with the status **Error**.

### How the sales figures are counted

Only **completed** sales count. Pending, failed and refunded sales are left out
of every figure on the dashboard.

| Figure | Time window |
| --- | --- |
| **Revenue today**, and the **Today** tile | Since midnight UTC today. In Denmark that is since 01:00, or 02:00 in summer time. |
| **Last 7 days** tile | The last 7 × 24 hours, up to now. |
| **Revenue · 30 days**, the **Last 30 days** tile, and **Top products** | Today and the 29 days before it, counted in UTC days. |
| The revenue chart | One point per UTC day for the same 30 days. A day with no sales shows as 0. |
| The small chart on **Revenue today** | The last 7 points of that chart: today and the 6 days before. |
| **Sales map** | The last 30 × 24 hours, up to now. |

A sale is dated by when the platform recorded it. A machine that is offline
keeps its sales and sends them when it is back online, so those sales count on
the day they reach the platform. A sale the machine deleted from a full sales
queue never counts; see
[At the machine](at-the-machine.md#when-the-sales-queue-is-full).

---

## Needs attention

This list is the queue of open alerts: alerts nobody has resolved yet. The
newest come first, by when they happened.

![The Needs attention list with Resolve buttons](images/dashboard-needs-attention.png)

Each row shows:

- The alert type in bold (**Tamper**, **Offline** or **Error**), the machine
  name and the site name.
- The alert message, on the line below.
- How long ago it happened: "just now", "5m ago", "3h ago" or "2d ago".
- A **Resolve** button, if you have `alert:resolve`.

Click the text of a row to open the **Machine alerts** page. The page shows the
full log. It is not filtered to the alert you clicked.

The list shows the first 5 alerts. Click **Show *n* more** to see the rest, and
**Show less** to fold it again.

| State | What you see |
| --- | --- |
| No open alerts | "Nothing needs attention right now." |
| The alerts could not be loaded | "Couldn't load alerts." in a red box |

The list holds at most the 50 newest open alerts. If more are open, the
**Open alerts** card still shows the real total. Resolve some, or use the
**Machine alerts** page to see them all.

For what each alert type means and what raises it, see
[Machine alerts](machine-alerts.md#alert-types).

---

## Resolve an alert

Resolving an alert marks it as dealt with. It leaves the **Needs attention**
list and the **Open alerts** figure, and it stays in the log on the **Machine
alerts** page with the status **Resolved**.

You can only resolve alerts from the dashboard. The **Machine alerts** page has
no resolve button.

1. Find the alert in the **Needs attention** list.
2. Click **Resolve**.
3. The row slides out of the list at once, and the button reads
   "Resolving…" while the platform saves it.
4. A message confirms "Alert resolved.". The dashboard reloads its figures, so
   **Open alerts** goes down by one.

Good to know:

- Resolving records the time. You cannot add a note, and you cannot reopen a
  resolved alert.
- Resolving does nothing on the machine itself. Fix the cause first, then
  resolve.
- **Offline** alerts resolve themselves when the machine connects again. You
  only need to resolve one yourself if you want it gone before that.
- **Error** alerts about a configuration update resolve themselves the next
  time an update reaches the machine. See
  [Machine alerts](machine-alerts.md#alert-types).
- If two people resolve the same alert at the same time, the second one gets the
  message "Someone already resolved that alert.". The alert is resolved either
  way.

---

## Restock queue

This list shows the slots that need a visit, emptiest first.

A slot is listed when its quantity is at or below 20% of its capacity. For
example, a slot with capacity 10 is listed at 2 or fewer, and a slot with
capacity 8 at 1 or fewer. A slot with capacity 0 is never listed. The list is
sorted by how full each slot is, so empty slots come first.

Each row shows:

- "*Machine* · slot *n* · *Product*". "No product" is shown if no product is
  assigned to the slot.
- The quantity and the capacity, for example "1/10". An empty slot shows
  "0/10 · empty" in red.
- A bar that shows how full the slot is.

Click a row to open that machine's page, where you can restock the slot. See
[Machines](machines.md).

The list shows the first 5 slots. Click **Show *n* more** to see the rest.

| State | What you see |
| --- | --- |
| No slot is low | "Every slot is stocked." |
| The stock levels could not be loaded | "Couldn't load stock levels." in a red box |

Good to know:

- The quantities are what the platform has on record. They go down by one with
  each completed sale a machine reports, and change when someone restocks or
  corrects a slot.
- The list holds at most 50 slots. The **Slots to restock** card counts the
  same list, so it never shows more than 50.

---

## Sales

The **Sales** section sums up what your machines earned. The note under the
heading says "Completed sales only — pending, failed and refunded sales are left
out." See [How the sales figures are counted](#how-the-sales-figures-are-counted)
for the time windows.

![The Sales section of the dashboard](images/dashboard-sales.png)

| Part | What it shows |
| --- | --- |
| **Today**, **Last 7 days**, **Last 30 days** | Three tiles, each with the revenue in whole kroner and the number of sales. |
| **Revenue · last 30 days** | A chart of the revenue per day. The labels along the bottom are month-day, for example "12-11". Point at the chart to see the exact amount for a day. |
| **Top products** | Up to 5 products with the highest revenue in the 30 days. Each row shows the product name, the number of sales and the revenue. |

- If nothing was sold in the 30 days, **Top products** says "No completed sales
  in this window."
- A sale with no product recorded counts in the revenue, but not in **Top
  products**.
- If the sales could not be loaded, the section shows "Couldn't load sales." in a
  red box.

For the full list of sales, with search and filters, open the [Sales](sales.md)
page.

---

## Sales map

The map is titled **Sales map · last 30 days**. The text under it reads "Every
sale where it was rung up. Each circle shows how many sales it holds and what
they earned."

![The sales map](images/dashboard-map.png)

What is on the map:

- Every completed sale in the last 30 × 24 hours, placed at the site of the
  machine that made it.
- Sales at a site with no location are left out. A site gets a location when
  you pick its address in the address search on the site form. See
  [Sites](sites.md). Because of this, the map can show fewer sales than the
  revenue figures.

How to read and use it:

- When the map opens, it zooms to fit all the sales.
- Sales close to each other are grouped in a circle. The circle shows the number
  of sales and, under it, their total in whole kroner, for example "1.235 kr.".
- Circles get bigger and darker as they hold more sales: under 10, 10 to 49, and
  50 or more.
- Sales at the same site share one position, so they stay together in one
  circle.
- Click a circle to zoom in on it.
- Use the **+** and **−** buttons in the bottom-right corner to zoom. You can also
  drag the map to move it.
- A sale on its own is shown as a small dot. Click it to see the product, the
  price, "*machine* · *site*" and the date and time of the sale. Close the box
  with its **×** button.
- "No product" in that box means no product is recorded for the sale, for
  example because the slot had no product assigned when the machine sold from
  it.

| State | What you see |
| --- | --- |
| No completed sales with a location in the last 30 days | "No sales to show on the map yet." |
| The sales could not be loaded | "Couldn't load the sales map." in a red box |

---

## What updates by itself

The dashboard does not update by itself. Every figure, list, chart and the map
are loaded when you open the page. Reload the page to see new alerts, sales and
stock levels. The one exception: after you resolve an alert, the dashboard
reloads its figures.

While you are logged in, the app keeps a live connection to the platform for
your active organization. It is used for two things:

- New alerts appear at once on the **Machine alerts** page. See
  [Machine alerts](machine-alerts.md#live-updates).
- After you change a price, stock or a machine setting, a message tells you
  whether the update reached each machine. This message can appear on any
  page, the dashboard included. See [Products](products.md#what-happens-on-the-machines-when-you-change-a-price).

If the connection drops, the app reconnects by itself. It tries again after 1,
2, 5 and 10 seconds, and then every 30 seconds until it succeeds. When you
switch organization, the app opens a new connection for that organization.

---

## Troubleshooting

| What you see | What it means / what to do |
| --- | --- |
| A card shows "—" and "Couldn't load alerts.", "Couldn't load machines.", "Couldn't load stock levels." or "Couldn't load sales." | That figure could not be loaded. The rest of the page is fine. Reload the page. |
| A red box with "Couldn't load alerts.", "Couldn't load stock levels.", "Couldn't load sales." or "Couldn't load the sales map." | That section could not be loaded. Reload the page. |
| A card or a section is missing | Your role does not have the permission for it. See [Who can use this](#who-can-use-this) and ask an owner or admin. |
| The page shows only the heading **Overview** | Your role has none of `alert:read`, `machine:read` and `sale:read`. |
| There is no **Resolve** button | Your role does not have `alert:resolve`. Viewers do not have it by default. |
| "Someone already resolved that alert." | Another user resolved the alert before you. Nothing more to do. |
| "Couldn't resolve the alert." | The alert was not resolved, and the row comes back. Reload the page and try again. |
| The figures do not change | The dashboard does not update by itself. Reload the page. |
| **Revenue today** does not match the **Sales** page filtered to today | The dashboard counts days in UTC. The **Sales** page uses your computer's own time. Between midnight and 01:00 (02:00 in summer) the two can differ. |
| A machine is counted as "never seen" | It has never connected to the platform. Finish its setup. See [First-time machine setup](../guides/first-time-setup.md). |
| A machine stays in **Needs service** | It is offline. The figure changes when the machine connects again. Check its power and network. Its **Offline** alert closes by itself once it is back. |
| **Slots to restock** shows 50 | The list stops at 50 slots. There may be more. Restock the emptiest first. |
| The map shows fewer sales than the revenue figures | Some sales are at sites with no location. Pick the site's address in the address search. See [Sites](sites.md). |
| You are sent to a billing page instead of the dashboard | Your organization has no active subscription. See [Getting started](getting-started.md). |

---

## Related guides

- [Machine alerts](machine-alerts.md) — the full alert log, alert types and filters
- [Sales](sales.md) — every sale, with search and filters
- [Machines](machines.md) — machine status, slots and restocking
- [Sites](sites.md) — site addresses and locations on the map
- [Products](products.md) — prices and what happens when you change them
- [Users and roles](users-and-roles.md) — who can see and do what
- [Getting started](getting-started.md) — logging in, organizations and subscriptions
- [First-time machine setup](../guides/first-time-setup.md) — bringing a machine online
