# Products

Products are the items your organization sells from its machines. A product has
a name and a price. You stock a product in a machine's slots, and the machine
charges the product's price unless the slot has a price of its own.

---

## Who can use this

| What you want to do | Permission needed | Default roles that have it |
| --- | --- | --- |
| See the product list and open a product | `product:read` | owner, admin, operator, viewer |
| Create, edit, archive, restore and delete products | `product:write` | owner, admin |

- Roles can be edited, so your organization may have set this up differently.
  See [Users and roles](users-and-roles.md).
- Platform super admins can do everything here, in every organization.
- Your organization needs an active subscription or trial. Without one you are
  sent to the billing pages instead (see [Getting started](getting-started.md)).
  Super admins are not affected.
- **Products** is always listed in the sidebar under **Management**. If you
  open it without `product:read`, you land on the access-denied page with the
  message "Du har ikke adgang til produkter." (from the list) or "You do not
  have access to products." (from a product's page).
- Without `product:write` you can still read everything, but the
  **Create Product**, **Edit**, **Archive**/**Restore** and **Delete** buttons
  are not shown.

---

## How products, slots and machines fit together

- A product belongs to your organization only. Other organizations never see it.
- On a machine's page you put a product in each slot. See [Machines](machines.md).
- Each slot has an optional **Price**. If it is empty, the slot charges the
  product's price. If it is filled in, the slot's own price wins and the product
  price is ignored for that slot.
- When you change a product's price, every machine that charges that price is
  updated automatically. See
  [What happens on the machines when you change a price](#what-happens-on-the-machines-when-you-change-a-price).
- A sale records the price it was sold at. Changing a product's price later does
  not change past sales.
- Only prices are sent to the machines. The product name is not, so renaming a
  product changes nothing on the machines.

---

## The product list

Open **Management** > **Products** in the sidebar. The page is titled
**Products** with the text "Overview of all products in the system."

![The product list](images/products.png)

### Toolbar

| Control | What it does |
| --- | --- |
| Search box ("Søg produkter...") | Shows only products whose name contains what you type. Upper and lower case do not matter. The list updates a moment after you stop typing and jumps back to page 1. |
| Count, e.g. "12 produkter" | How many products match the current search. Shown as "1 produkt" for one. Hidden when nothing matches. |
| **Vis arkiverede** switch | Off (default): archived products are hidden. On: archived products are included and marked **Arkiveret**. Switching it takes you back to page 1. |
| **Columns** | Turns columns on and off. Your browser remembers the choice. |

### Columns

| Column | Shows | Sortable |
| --- | --- | --- |
| **Name** | The product name, as a link to its page. An archived product has an **Arkiveret** badge. | Yes |
| **Price** | The product price in Danish kroner, e.g. `12,50 kr.` | Yes |
| **Created** | The date the product was created, e.g. `11. dec. 2026`. | Yes |
| **ID** | The product's unique ID. | No |
| (menu) | The **...** button with row actions. Always shown. | No |

### Sorting

Click a sortable column header to sort by it. The first click sorts ascending
(A–Z, cheapest first, oldest first). Click again to reverse. An arrow next to the
header shows the current direction. The list is sorted by **Created** until you
pick another column.

### Pagination

Below the table:

- **Rows per page**: 10 (default), 20, 30 or 50.
- "Page X of Y".
- Buttons for previous and next page. On wide screens there are also buttons for
  the first and last page.

The search, sort, page and page size are kept in the page address. You can
bookmark or share a filtered view, and the browser's back button returns to the
previous view.

### Row actions

Click **...** at the end of a row:

| Action | What it does |
| --- | --- |
| **View product** | Opens the product's page. Clicking the name does the same. |
| **Copy ID** | Copies the product ID to your clipboard. |

### Empty and loading states

- While the list loads, a spinner is shown in the table.
- If nothing matches, the table shows "No results."

---

## Create a product

You need `product:write`.

![Creating a product](images/product-new.png)

1. On the product list, click **Create Product** (top right).
2. The **Create Product** dialog opens: "Fill out the form to create a new
   product. Click save when you are done."
3. Fill in the fields below.
4. Click **Create Product**. Click **Cancel** to close without saving.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Name*** | Yes | At least 1 character. | Placeholder "Fx. Sol over sundet". Names do not have to be unique. |
| **Price*** | Yes | A number greater than 0. | In Danish kroner (DKK). Decimals are allowed. The machine works in whole øre, so a price with more than two decimals is rounded to two on the machine. |

**Afterwards:** the dialog closes and you are taken straight to the new
product's page. No message is shown. The product is not in any slot yet. Stock
it from a machine's page (see [Machines](machines.md)).

**Field errors** appear under the field when you click **Create Product**:

| Message | Cause |
| --- | --- |
| `name is required` | **Name** is empty. |
| `price must be a positive number` | **Price** is empty, 0 or negative. |

---

## View a product

Open a product from the list. The page shows:

![A product's page](images/product-detail.png)

- **Back to products** at the top.
- The product name as the heading, with a status badge: **Active** or
  **Archived**.
- Under the name: "Created *date*", or for an archived product "Archived *date*
  — no longer shown in the product list."
- If you have `product:write`: the **Edit**, **Archive** (or **Restore**) and
  **Delete** buttons. **Delete** is only there when the product can be deleted.
- A card with the **Price** in large type, followed by:

| Row | Shows |
| --- | --- |
| **Created** | The date the product was created. |
| **Archived** | The date it was archived. Only shown for archived products. |
| **Machine slots** | "Not stocked in any slot", or "Stocked in at least one slot — it cannot be deleted". |
| **ID** | The product's unique ID. |

If the product does not exist, you see **Product not found**: "It has either
been deleted, or it belongs to another organization." Click
**Back to products** to return to the list.

---

## Edit a product

You need `product:write`. You can edit both active and archived products.

![Editing a product](images/product-edit.png)

1. Open the product.
2. Click **Edit**. The **Edit Product** dialog opens: "Change the name or price,
   and save to update the product."
3. Change **Name*** and/or **Price***. The rules are the same as when you
   [create a product](#create-a-product).
4. Click **Gem ændringer** to save. Click **Cancel** to close without saving.

**Afterwards:** the dialog closes, the message "Product saved." appears and the
page shows the new values. If the price changed, the affected machines are
updated and you get more messages about them. See the next section.

If the save fails, the dialog stays open and an error message appears (see
[Troubleshooting](#troubleshooting)).

---

## What happens on the machines when you change a price

When you save a product, every machine in your organization that has the
product in a slot **without** a price of its own is sent the new price. Slots
with their own price keep it.

For each of those machines, one of these happens:

| Machine is | What you see | What happens |
| --- | --- | --- |
| Online | "Sending the update to *machine*…" (a message with a spinner) | The machine is told to fetch the new prices. When it confirms, the message turns into "The update is live on *machine*." |
| Online, but it does not confirm within 60 seconds, or it reports an error | "The update did not reach *machine*. See Alerts." | An alert is raised for the machine (see below). If the machine went offline in the meantime, no alert is raised and it updates when it reconnects. |
| Offline | "*machine* is offline. It will be updated the next time it comes online." With several: "*N* machines are offline. They will be updated the next time they come online." | The machine picks up the new prices when it reconnects. |
| Already running these prices | Nothing | Nothing needs to change. This is what happens when you only rename a product. |
| Never set up (no configuration published yet) | Nothing | The machine gets its prices when it is first set up. |

```mermaid
flowchart TD
    A([You save a new price]) --> B{Slot has its<br/>own price?}
    B -- yes --> Z[Slot keeps its own price.<br/>Nothing is sent]
    B -- no --> C{Machine online?}
    C -- no --> D[Warning: machine is offline.<br/>It updates when it reconnects]
    C -- yes --> E[Sending the update to machine…]
    E -- machine confirms --> F[The update is live on machine]
    E -- error, or no answer in 60 s --> G[The update did not reach machine.<br/>See Alerts]
    G --> H[Alert on the Machine alerts page]
```

**Alerts.** If an online machine fails to apply the price, or does not answer
within 60 seconds, an error alert starting with "Configuration update did not
reach the machine" is added for that machine. Everyone who can see alerts can
see it on the **Machine alerts** page. It is resolved automatically the next
time the machine applies a configuration successfully. See
[Machine alerts](machine-alerts.md).

**Gotchas**

- You can close the dialog and keep working. The result message still appears.
  But if you reload the browser tab before the machine answers, you will not see
  the result message. A failure is still recorded as an alert.
- A machine sells at the price it has. Until an online machine confirms, or an
  offline machine reconnects, it may still charge the old price.
- To give one machine a different price, set the **Price** on that machine's
  slot instead of changing the product. See [Machines](machines.md).

---

## Archive or restore a product

Archive a product you no longer want to use, but cannot or do not want to
delete. You need `product:write`.

1. Open the product.
2. Click **Archive**.

The message "Product archived." appears. The badge changes to **Archived**.

What archiving does:

- The product is hidden from the product list, unless you turn on
  **Vis arkiverede**.
- The product can no longer be picked when you put a product in a slot.
- Nothing changes on the machines. Slots that already hold the product keep
  selling it at the same price.
- Past sales are not affected.

To undo it, open the product and click **Restore**. The message "Product
restored." appears and the product is active again.

---

## Delete a product

Deleting removes the product for good. You need `product:write`.

A product can only be deleted if it is **not in any slot** and **has never been
sold**. Otherwise the **Delete** button is not shown. Archive the product
instead.

1. Open the product.
2. Click **Delete**.
3. The dialog asks "Delete *name*?": "The product will be permanently deleted.
   If you want to be able to find it again later, archive it instead."
4. Click **Delete product** to confirm, or **Cancel**.

**Afterwards:** the message `"name" deleted.` appears and you are taken back to
the product list.

**Gotchas**

- The **Machine slots** row on the product page only mentions slots. A product
  that has been sold cannot be deleted either, even after you have taken it out
  of every slot. The row then still reads "Stocked in at least one slot — it
  cannot be deleted".
- If someone stocks or sells the product while you have the page open, the delete
  is refused with "That product is stocked in one or more slots and cannot be
  deleted. Archive it instead."

```mermaid
flowchart TD
    A([You want to get rid of a product]) --> B{In a slot, or<br/>ever sold?}
    B -- no --> C[Delete: removed for good]
    B -- yes --> D[Archive: hidden from lists and pickers,<br/>history kept, can be restored]
```

---

## Troubleshooting

| What you see | What it means / what to do |
| --- | --- |
| No **Create Product**, **Edit**, **Archive** or **Delete** button | You do not have `product:write`. Ask an owner or admin. |
| No **Delete** button, but **Edit** and **Archive** are there | The product is in a slot or has been sold. Archive it instead. |
| "Du har ikke adgang til produkter." or "You do not have access to products." | You do not have `product:read`. Ask an owner or admin. |
| "You do not have permission to create products." (access-denied page after **Create Product**) | Your role was changed and no longer has `product:write`. |
| "You do not have permission to change products." | Your role does not have `product:write`. |
| "That product is stocked in one or more slots and cannot be deleted. Archive it instead." | The product is in a slot or has been sold. Archive it. |
| "That product no longer exists." | Someone deleted it. Go back to the list. |
| **Product not found** | The product was deleted, or the link belongs to another organization. Check that the right organization is selected. |
| "That request could not be read. Reload the page and try again." on a product page | The link or address is broken, for example a cut-off ID. Open the product from the list. |
| "Check the fields and try again." | The server rejected the values. Check that **Name** is filled in and **Price** is above 0. |
| "Your session has expired. Sign in again." | Sign in again. |
| "An unexpected error occurred. Please try again." | Something failed on the server. Try again. If it persists, contact your administrator. |
| An archived product is missing from the list | Archived products are hidden. Turn on **Vis arkiverede**. |
| A product cannot be found when stocking a slot | It is archived. Open it and click **Restore**. |
| "*machine* is offline. It will be updated the next time it comes online." | Nothing to do. The new price is applied when the machine reconnects. |
| "The update did not reach *machine*. See Alerts." | The machine did not confirm the new price. Check **Machine alerts** and the machine's connection. A machine fetches the latest prices when it reconnects. |
| A machine still charges the old price after a product price change | The slot may have its own **Price**. Clear it on the machine's page to follow the product price. |
| When you first open the list, the order looks wrong or products repeat or skip between pages | On first load the list comes up oldest-first while the arrow on **Created** points to newest-first; the next pages are newest-first. Click **Created** (or another header) to set the sort explicitly. |

---

## Related guides

- [Machines](machines.md) — stocking products in slots, slot prices and restocking
- [Sales](sales.md) — what has been sold
- [Machine alerts](machine-alerts.md) — alerts raised when a price update fails
- [Dashboard](dashboard.md)
- [Users and roles](users-and-roles.md) — who has `product:read` and `product:write`
- [Getting started](getting-started.md) — signing in, organizations and subscription
