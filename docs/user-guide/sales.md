# Sales

The **Sales** page lists every sale your machines have reported, with totals at
the top. Use it to look up a sale, or to see what a site, a machine or a period
earned.

---

## Who can use this

| What you want to do | Permission needed | Default roles that have it |
| --- | --- | --- |
| Open the **Sales** page and see every sale | `sale:read` | owner, admin, operator, viewer |
| Refund a sale | `sale:refund` | owner, admin |

- There is no refund action in the app. The `sale:refund` permission exists, but
  no page or button uses it. See [Refunds](#refunds).
- Roles can be edited, so your organization may have set this up differently.
  See [Users and roles](users-and-roles.md).
- Platform super admins can see the sales of every organization.
- Your organization needs an active subscription or trial. Without one you are
  sent to the billing pages instead (see [Getting started](getting-started.md)).
  Super admins are not affected.
- **Sales** is always listed in the sidebar. If you open it without
  `sale:read`, you land on the access-denied page (**Access denied**) with the
  message "You do not have access to sales.".
- The product, machine and site names in the table link to their own pages.
  Those pages need `product:read`, `machine:read` and `site:read`.

---

## Open the Sales page

Click **Sales** in the sidebar. The page is titled **Sales** with the text
"History of every sale across your machines."

![The Sales page](images/sales.png)

The page loads every sale of your organization at once. Search, filters, sorting
and paging then happen straight away in your browser, without loading again.

The list shows the sales as they were when you opened the page. New sales do not
appear by themselves. Reload the page to see them.

---

## Where sales come from

Every sale is reported by the machine that made it. You cannot add or edit a
sale in the app.

- Today the machines report cash sales, either as completed or as failed.
- A machine that is offline keeps its sales and sends them when it is back
  online. Only if it stays offline so long that its sales queue fills up
  (about 240 sales) and it is set to **Keep selling** does it delete its oldest
  unsent sales, which then never appear here. See
  [Organization settings](organization-settings.md#when-the-sales-queue-is-full).
- The price on a sale is the price the machine charged. Changing a product's or
  a slot's price later does not change past sales.
- Each completed sale takes one item off the slot's stock on record.

What the customer sees at the machine is described in
[At the machine](at-the-machine.md).

---

## Sale statuses

| Status | Badge | What it means |
| --- | --- | --- |
| **Completed** | Solid | The machine sold the product. Completed sales are the only ones counted as revenue, here and on the dashboard. |
| **Failed** | Red | The machine reported that the sale did not go through, for example because the product was not dispensed. A failed sale is not revenue and does not change the stock. |
| **Pending** | Grey | A sale that has not finished. Machines do not report pending sales today, so you will not normally see this status. |
| **Refunded** | Outlined | A sale whose money was given back. The app has no refund action, so you will not normally see this status. |

---

## The totals at the top

Four cards sum up the sales that match your current search and filters. They
count every matching sale, not only the ones on the page you are looking at.

| Card | Figure | Line under it |
| --- | --- | --- |
| **Revenue** | The total price of the matching **Completed** sales. | "*n* completed sales" |
| **Transactions** | The number of matching sales, whatever their status. | "All time" when no search or filter is set. Otherwise "of *n* total", where *n* is all your sales. |
| **Average sale** | **Revenue** divided by the number of completed sales. | "Completed sales only" |
| **Refunded** | The total price of the matching **Refunded** sales. | "*n* refunds" |

Amounts are shown in Danish kroner, for example "1.234,50 kr.".

---

## The sales table

### Columns

| Column | What it shows | Shown by default |
| --- | --- | --- |
| **Date** | When the platform recorded the sale, for example "11. dec. 2026, 13.05". | Yes |
| **Product** | The product sold. Click it to open the product. "No product" in grey italics means no product is recorded for the sale, for example because the slot had no product assigned when the machine sold from it. | Yes |
| **Price** | The price the machine charged. | Yes |
| **Status** | **Completed**, **Failed**, **Pending** or **Refunded**. See [Sale statuses](#sale-statuses). | Yes |
| **Machine** | The machine that made the sale. Click it to open the machine. | Yes |
| **Site** | The site the machine stands at. Click it to open the site. | Yes |
| **Completed** | When the machine says the sale happened. Only completed sales have it; the others show "—". | No |
| **ID** | The sale's unique ID. Useful when you report a problem with one sale. | No |

**Date** and **Completed** can differ. **Date** is when the sale reached the
platform. **Completed** is the time the machine gave. They are far apart when the
machine was offline and sent the sale later.

The table has no row actions. Clicking a row does nothing; only the links in
it do.

### Search and filters

The toolbar above the table narrows the list. Everything you set applies at the
same time: a sale must match all of it.

| Control | What it does |
| --- | --- |
| Search box ("Search product, machine, site...") | Shows sales whose product name, machine name, site name or sale ID contains what you type. Upper and lower case do not matter. |
| **All statuses** | Pick **Pending**, **Completed**, **Failed** or **Refunded** to show only that status. |
| **All sites** | Pick a site to show only its sales. The list holds the sites that appear in your sales, sorted by name. Picking a site sets the machine filter back to **All machines**. |
| **All machines** | Pick a machine to show only its sales. The list holds the machines that appear in your sales. When a site is picked, it holds only that site's machines. |
| **Pick a date range** | Shows only sales from the days you pick. See [Pick a date range](#pick-a-date-range). |
| **Reset** | Clears the search and every filter. It is only shown when something is set. |

The totals at the top follow the filters. If nothing matches, the table shows
"No results.".

### Pick a date range

![Picking a date range](images/sales-date-range.png)

1. Click **Pick a date range**. A calendar with two months opens. Weeks start on
   Monday.
2. Click the first day of the range.
3. Click the last day of the range. To see a single day, click only that day.
4. Click outside the calendar to close it. The button now shows the range, for
   example "3. dec. 2026 – 10. dec. 2026".

Good to know:

- Both days are included in full, from midnight to midnight in your computer's
  own time.
- Days after today cannot be picked.
- The range filters on the **Date** column: when the platform recorded the sale.
- To remove the range, click **Reset**. This also clears the search and the
  other filters.

### Sorting

The table starts sorted by **Date**, newest first.

- Click a column heading to sort by that column, A to Z or lowest first. An
  arrow shows the direction.
- Click the same heading again to reverse the order.
- You can sort by one column at a time. **ID** cannot be sorted.
- Sorting changes the order of all matching sales, not only the current page.

### Show or hide columns

1. Click **Columns** at the right end of the toolbar.
2. Tick or untick a column in the list.

Your choice is saved in this browser. It is kept the next time you open the
page, but not on another computer or browser.

### Pages

The table shows 10 sales per page. Below the table:

| Control | What it does |
| --- | --- |
| **Rows per page** | Choose 10, 25, 50 or 100 sales per page. |
| "Page *x* of *y*" | Where you are. |
| Arrow buttons | Go to the previous or next page. On a wide screen there are also buttons for the first and last page. |

While the sales are loading you see a loading animation. If they cannot be
loaded, the page shows "Could not load sales:" followed by the reason, for
example "Could not load sales: Internal Server Error".

---

## Refunds

There is no refund action in the app. You cannot mark a sale as refunded or pay
money back from the **Sales** page or anywhere else.

The **Refunded** status, the **Refunded** filter and the **Refunded** card are
there for sales that have that status. Nothing in the app sets it today.

---

## Troubleshooting

| What you see | What it means / what to do |
| --- | --- |
| **Access denied** with "You do not have access to sales." | Your role does not have `sale:read`. Ask an owner or admin. |
| "Could not load sales: …" | The sales could not be loaded. Reload the page. If it keeps happening, report the text after "Could not load sales:". |
| "No results." | No sale matches your search and filters. Click **Reset**. |
| A sale you expect is missing | The page shows sales as they were when you opened it. Reload the page. If the machine was offline, the sale arrives when it is back online. After a very long offline period, the machine may have deleted it from a full sales queue; such a sale never arrives. See [At the machine](at-the-machine.md#when-the-sales-queue-is-full). |
| "No product" in the **Product** column | No product is recorded for the sale, for example because the slot had no product when it sold. The sale still counts in the revenue if it is completed. |
| **Date** and **Completed** are far apart | The machine sent the sale later, usually because it was offline. **Completed** is when the sale happened. |
| A machine or site is missing from the filter lists | The lists only hold machines and sites that have at least one sale. When a site is picked, the machine list only holds that site's machines. |
| **Revenue** here does not match **Revenue today** on the dashboard | The dashboard counts days in UTC. This page uses your computer's own time. They can differ around midnight. |
| Your column choice is gone | Column choices are saved per browser. On another computer or browser you start with the default columns. |
| Clicking a product, machine or site leads to **Access denied** | Your role cannot open that page. You need `product:read`, `machine:read` or `site:read`. |
| You are looking for a refund button | There is none. See [Refunds](#refunds). |

---

## Related guides

- [Dashboard](dashboard.md) — revenue figures, top products and the sales map
- [Machines](machines.md) — the machines that report the sales, and their stock
- [Products](products.md) — product prices
- [Sites](sites.md) — where the machines stand
- [At the machine](at-the-machine.md) — what happens when a customer buys
- [Users and roles](users-and-roles.md) — who can see sales
- [Getting started](getting-started.md) — logging in, organizations and subscriptions
