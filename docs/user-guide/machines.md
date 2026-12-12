# Machines

The **Machines** pages are where you add vending machines to your organization, follow their status, sales, stock
and alerts, and decide what each slot sells, how much is in it and what it costs.

You find them in the sidebar under **Management** > **Machines**. Alerts have their own page, described in
[Machine alerts](machine-alerts.md).

---

## Who can use this

| What you want to do | Permission | Default roles that have it |
| --- | --- | --- |
| See the machines list and open a machine (cards, slots, preview, settings) | `machine:read` | owner, admin, operator, viewer |
| Add (claim) a machine and get a setup code | `machine:write` | owner, admin |
| Edit a machine (rename it, move it to another site, choose what it does when its sales queue is full) | `machine:write` | owner, admin |
| Delete a machine | `machine:write` | owner, admin |
| Edit a slot (product, stock, capacity, price) and **Confirm count** | `slot:manage` | owner, admin, operator |
| **Edit layout** (slots, sizes and motor wiring) | Super admin only | — |

Roles can be edited, so your organization may differ from the defaults above.

- Without `machine:read`, opening **Machines** takes you to the "forbidden" page with the reason
  "You do not have access to machines."
- Without `machine:write`, the **Claim machine**, **Edit** and **Delete** buttons are not shown.
- Without `slot:manage`, **Edit slot** is not shown. You can still see every slot.
- The site field uses your sites list, so claiming or moving a machine also needs `site:read`. The product field in
  a slot uses your products list, so it needs `product:read`. All default roles have both.
- Like every page in the app, these pages need an active subscription or trial. See
  [Getting started](getting-started.md).
- Platform super admins have every permission and also see the **Edit layout** button. See
  [Super admin](super-admin.md).

---

## How a machine gets into your organization

Two different things happen before a machine shows up in your list, done by two different people.

| Step | Who | Where | What it does |
| --- | --- | --- | --- |
| **Creating** a machine | A platform super admin | **Super admin** > **Set up machines** | Registers the machine on the platform. It gets a name, a generated serial number such as `VM-16FEE909`, and its slot layout and motor wiring. It belongs to no organization yet. See [Super admin](super-admin.md). |
| **Claiming** a machine | You (`machine:write`) | **Machines** > **Claim machine** | Binds that already registered machine to your organization and one of your sites, and gives you a one-time setup code. |

The **Claim machine** button on your **Machines** page does not create anything new. It claims a machine that
already exists on the platform, using the serial number printed on it. The machine keeps the name the
super admin gave it; you can rename it afterwards.

```mermaid
flowchart TD
    A[Super admin creates the machine<br/>name, serial number, slot layout] --> B[You claim it<br/>serial number + site]
    B --> C[Setup code shown once<br/>valid 60 minutes]
    C --> D[Technician puts the machine on Wi-Fi<br/>and types the code on the keypad]
    D -- code accepted --> E[Machine activated<br/>receives its prices and stock]
    E --> F[Status: Online]
    D -- code expired, lost or rejected too often --> G[Get a new code]
    G --> D
```

Once a machine has been activated with a setup code, it belongs to your organization for good. It cannot be claimed
again, by you or anyone else, and there is no way to release it from the app. Before activation, another
organization cannot claim a machine you have claimed.

---

## The machines list

**Management** > **Machines** shows every machine in your organization.

![The machines list](images/machines.png)

### Columns

| Column | Shows | Sortable |
| --- | --- | --- |
| **Name** | The machine's name. Click it to open the machine. | Yes |
| **Site** | The site the machine stands at. Click it to open the site. Hover to see the site's city. | Yes, by site name |
| **Status** | A badge: **Never seen**, **Online**, **Offline** or **Error**. See [Machine statuses](#machine-statuses). | Yes |
| **Created** | The date the machine was registered on the platform. This can be earlier than the day you claimed it. | Yes |
| **ID** | The machine's internal ID. | No |
| ⋯ | Row actions, see below. | — |

Click a column header to sort by it, and click again to reverse the order. The list is sorted by **Created**, newest
first, until you pick another column.

### Row actions

Click ⋯ at the end of a row:

![The row actions menu](images/machines-row-menu.png)

| Action | Does |
| --- | --- |
| **View machine** | Opens the machine's page. |
| **View site** | Opens the site the machine stands at. |
| **Copy ID** | Copies the machine's ID to your clipboard. |

### Search, columns and paging

- **Search machines or sites...** finds machines whose name or site name contains what you type. Upper and lower case
  do not matter. The list updates shortly after you stop typing and goes back to the first page.
- The number of matching machines is shown next to the search box, for example `12 machines`.
- **Columns** lets you hide and show **Name**, **Site**, **Status**, **Created** and **ID**. Your choice is
  remembered in this browser.
- Below the table, **Rows per page** offers 10, 20, 30 or 50. The arrows move between pages, and
  `Page 2 of 5` shows where you are. The first-page and last-page arrows appear on wide screens only.
- The page address keeps your search, sort and page, so you can bookmark or share a view.
- When nothing matches, the table shows `No results.`

---

## Add (claim) a machine

You need: the serial number printed on the machine, and at least one site. If you have no sites yet, create one
first, see [Sites](sites.md).

![Claiming a machine with its serial number and site](images/machine-claim.png)

1. Go to **Management** > **Machines**.
2. Click **Claim machine**.
3. Type the **Serial number**. Letters are turned into capitals as you type.
4. In **Site**, start typing a site's name or city, and pick the site from the list.
5. Click **Claim machine**.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Serial number** | Yes | Must match a machine registered on the platform. Spaces before and after are ignored. | Example: `VM-16FEE909`. |
| **Site** | Yes | Must be one of your organization's sites, picked from the list. | Searches site name and city from the first character. Shows up to 10 matches. |

If a field is missing, it shows `serial number is required` or `site is required`.

**What happens next**

- The dialog changes to **Setup code** and says "The machine is now yours. Finish setting it up on the machine
  itself." See the next section.
- The machine is now in your list with the status **Never seen**. It stays that way until it has been activated and
  connects for the first time.
- Every slot starts out empty. Decide what each slot sells, see [Edit a slot](#edit-a-slot). You can do this before
  the machine is activated; the slots' prices and stock are sent to the machine when it activates.

---

## The setup code

The setup code is what proves, at the machine, that the person standing there is allowed to bring it online for your
organization.

![The setup code, shown once after claiming](images/machine-setup-code.png)

| Property | Value |
| --- | --- |
| Format | 8 digits, shown in two groups of four, for example `4827 3905`. |
| How long it lives | 60 minutes from when it was made (the platform default). The dialog counts down: `Expires in 59:47`. |
| How often it can be used | Once. After the machine has activated with it, it is spent. |
| Wrong tries allowed | 10 per code. After that the code stops working and you need a new one. |
| Where you can see it | Only in this dialog. The platform does not store the code itself, so nobody can look it up later. |

### The buttons

| Button | Does |
| --- | --- |
| **Copy** | Copies the code. The button reads **Copied** for 2 seconds. It is disabled once the code has expired. |
| **New code** | Makes a fresh code for the same serial number and site, with a fresh 60 minutes. The previous code stops working at once. |
| **Done** | Closes the dialog and refreshes the machines list. |

When the time runs out, the dialog says `This code has expired.` Click **New code**.

**Closing the dialog loses the code.** To get a new one later, claim the machine again: click **Claim machine**,
enter the same serial number and a site, and click **Claim machine**. This gives a new code and cancels the old one.
You can also choose a different site this way. This only works until the machine has been activated.

### What the technician does with it

The technician first gets the machine onto Wi-Fi, as described in
[First-time machine setup](../guides/first-time-setup.md). As soon as the machine is connected, its display asks for
the setup code:

| On the display | What to do |
| --- | --- |
| `Setup code` and `0 of 8` | Type the 8 digits. The bottom row counts them. `*` deletes the last digit. `#` sends the code once all 8 are typed. |
| `Activating...` (amber) | Wait. Keys do nothing until there is an answer. |
| `Activated` (green) and the machine's name | Done. The machine has its certificate and its prices and stock, and starts selling. |
| `Code rejected` and `5=retry` (red) | The code was wrong, has expired, or has been replaced by a newer one. Press `5` and type the code again, or a new one. |
| `Cannot reach API` and `5=retry` (red) | The machine could not reach the platform. Press `5` to send the same code again. |
| `Code expired` and `Claim again` (red) | The machine gives up after 5 rejected codes in a row. Make a new code (**New code**, or claim again), then restart the machine. It reconnects to Wi-Fi and asks for the code again. |

The name the machine shows on its own display comes from the machine's own configuration, not from the app.
Renaming the machine in the app does not change it.

When activation succeeds and the machine connects, its status in the app changes from **Never seen** to **Online**.
For more about what happens at the machine afterwards, see [At the machine](at-the-machine.md).

---

## Machine statuses

The status is reported by the platform's connection service, not by a person. No form lets you set it.

| Status | Looks like | Means |
| --- | --- | --- |
| **Never seen** | Outlined badge; grey word on the status card | The machine has never connected to the platform. Every machine starts here and stays here until it has been activated and connects for the first time. |
| **Online** | Solid badge; green word on the status card | The machine has a live connection to the platform and can receive price and stock updates straight away. |
| **Offline** | Grey badge; red word on the status card | The machine had a connection and lost it: power cut, network trouble, restart. |
| **Error** | Red badge | Reserved for a machine fault. Nothing in the platform sets this status today, so you should not normally see it. |

```mermaid
flowchart LR
    NS[Never seen] -- first connection<br/>after activation --> ON[Online]
    ON -- connection lost --> OFF[Offline]
    OFF -- reconnects --> ON
```

What moves a machine between them:

- **Never seen → Online**: the machine connects for the first time, right after a successful activation.
- **Online → Offline**: the connection drops. An **offline** alert is raised at the same time, "Machine went offline",
  with the reason in brackets when one is known. It shows on [Machine alerts](machine-alerts.md).
- **Offline → Online**: the machine reconnects. Its open **offline** alerts are resolved automatically, and the platform
  resends any update that is waiting for it.

A machine never goes back to **Never seen**.

The status is read when the page loads. Reload the page to see a change.

---

## The machine page

Click a machine's name in the list, or **View machine** in its row menu.

![A machine's page, Overview tab](images/machine-detail.png)

At the top:

- **Back to machines** returns to the list.
- The machine's name with its status badge, and the line `Placed at <site> — created <date>`.
- **Edit** and **Delete** (with `machine:write`). **Delete** only appears for a machine that can be deleted, see
  [Delete a machine](#delete-a-machine).
- **Edit layout**, for super admins only. See [Super admin](super-admin.md).

Below are three tabs, **Overview**, **Preview** and **Settings**.

### Overview: the four cards

All figures are for this machine only. "Last 30 days" counts back from now.

| Card | Big figure | Lines below |
| --- | --- | --- |
| **Current status** | The status word, coloured | The site name. `Last sale <date and time>`, or `No sales recorded yet`. A machine that is online but has not sold anything for a long time is worth a look. |
| **Revenue · last 30 days** | Money taken from completed sales, in DKK | `<n> sales` in that period. `<amount> over the 30 days before`, to compare. Pending and failed sales are not counted. |
| **Stock level** | A ring showing how full the machine is, `<n>% full` | `<loaded> of <capacity> units loaded`. Then `All <n> slots stocked`, or `<n> of <m> slots empty`. |
| **Open alerts** | The number of this machine's alerts that are not resolved yet | `<n> raised in the last 30 days` and `<n> over the 30 days before`. A badge such as `+50.0%` compares the two periods; it is hidden when the earlier period had none. |

A machine without slots shows `—`, `No slots configured` and `Slots are set up by the platform administrator` on the
stock card. Slots are added by a super admin in the layout editor; you cannot add them yourself.

### Overview: the slots table

Below the cards is every slot in the machine, all on one page.

| Column | Shows |
| --- | --- |
| **Slot** | The slot number, as typed on the machine's keypad. |
| **Product** | The product in the slot, linked to the product. `Empty` when no product is set. |
| **Stock** | Units left and capacity, for example `3 / 10`. An `Empty` badge when there are 0 left. |
| **Price** | The slot's own price. `—` means the slot charges what the product costs. |
| **Position** | Where the slot sits in the cabinet, for example `x0 y2`. Columns count from the left and rows from the bottom, both starting at 0. A range such as `x2…3` means the slot is two columns wide. |
| ⋯ | **Edit slot** (with `slot:manage`), **View product** (when the slot has a product) and **Copy ID**. |

- **Search slots...** finds slots by product name or slot number.
- Click **Slot**, **Product**, **Stock** or **Price** to sort; click again to reverse. Sorting by **Stock** puts the
  slots with the fewest units first, which is a quick way to find what needs refilling.
- **Columns** hides and shows columns. This choice is not remembered after you reload.
- A machine without slots shows `No results.`

### Preview

**Preview** draws the machine as a vending machine: the name on the top panel, the status in the small display on
the side, and the slots laid out in the window as they sit in the cabinet. The keypad, coin slot and tray are
decoration only. On a narrow screen a slimmer drawing is used, with the status next to the name.

![The Preview tab: each slot coloured by how full it is](images/machine-preview.png)

Each slot shows its number and `units/capacity`, coloured by how full it is:

| Colour | Level | When |
| --- | --- | --- |
| Red | **Needs refilling** | 25 % full or less |
| Amber | **Running low** | More than 25 % and up to 60 % |
| Blue | **Well stocked** | More than 60 % |

Click a slot to see its product (or `Empty`), **Stock**, **Level**, **Price** (`Product price` when the slot has no
price of its own) and **Position**, with the buttons **View product** and **Edit slot** (with `slot:manage`).

A machine without slots shows `This machine has no slots yet.`

### Settings

**Settings** shows what the machine does when it has been offline so long that its queue of unsent sales is full.
Everyone who can open the machine sees it.

![The Settings tab: the setting the machine follows, and where it comes from](images/machine-settings.png)

The card **When the sales queue is full** shows:

- The value the machine follows, **Keep selling** or **Stop selling**.
- Where it comes from: `Set on this machine` when the machine has a setting of its own, otherwise
  `Follows the site setting`. A site without a setting of its own follows the organization, so this can also be the
  organization's value.
- What the value does, and `The queue only fills after about 240 sales without a connection.`

The tab is read-only. To change the setting, use [Edit a machine](#edit-a-machine). The setting and the levels it
comes from are explained in [Organization settings](organization-settings.md).

---

## Edit a machine

You can rename a machine, move it to another of your sites, or choose what it does when its sales queue is full.

![Editing a machine](images/machine-edit.png)

1. Open the machine.
2. Click **Edit**.
3. Change what you need: **Name**, **Site** or **When the sales queue is full**.
4. Click **Save changes**.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Name** | Yes | At least one character other than spaces. | Only used in the app. |
| **Site** | Yes | One of your organization's sites, picked from the list. | Starts filled in with the current site. Clearing it gives `site is required`. |
| **When the sales queue is full** | Yes | **Use site setting (…)**, **Keep selling** or **Stop selling**. | Starts with the machine's own setting, or with **Use site setting (…)** when it has none. The brackets show what the site's setting is right now. After you pick another **Site**, the option reads just **Use site setting** until you save. |

The dialog says: "Change the name, move the machine to another site or choose what it does when its sales queue is
full, and save to update it." Under **When the sales queue is full** it explains the chosen value and adds
`The queue only fills after about 240 sales without a connection.`

**Use site setting** means the machine has no setting of its own: it does what its site says, and the site may in turn
follow the organization. **Keep selling** or **Stop selling** gives the machine its own value, which wins over the
site and the organization. See [Organization settings](organization-settings.md#organization-site-and-machine).

**What happens next**

- The toast `Machine saved.` appears and the page shows the new values.
- The machine's sales and alerts stay with it and now count under the new site. You can move a machine at any time,
  also after it has been activated: it keeps its connection, and price and stock updates still reach it.
- If the change alters what the machine does when its sales queue is full (you changed the setting, or moved it to a
  site with a different one), the new value is sent to the machine and a second message tells you how that went. See
  [How slot changes reach the machine](#how-slot-changes-reach-the-machine).

---

## Edit a slot

What a slot sells, how much is in it, how much fits and what it costs are all set in one dialog.

![Editing a slot](images/machine-edit-slot.png)

1. Open the machine.
2. In the slots table, click ⋯ on the slot's row and choose **Edit slot**. Or, on **Preview**, click the slot and
   then **Edit slot**.
3. Change the fields you need.
4. Click **Save changes**.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Product** | Yes | One of your organization's products, picked from the list. Archived products are not offered. | Search from the first character. Each match shows its name and price. Without a product you get `Select a product for this slot.` |
| **Stock** | Yes | Whole number, 0 or more, no more than **Capacity**. | How many units are in the slot now. A change is recorded as a stock movement. |
| **Capacity** | Yes | Whole number, at least 1. | How many units fit. Not sent to the machine; used for fill levels and the restock queue. |
| **Price** | No | 0 or more, up to two decimals. | Leave empty to charge what the product costs. Fill it in to give this slot its own price. |

Messages under the fields: `quantity cannot be negative`, `quantity cannot exceed the capacity`,
`capacity must be at least 1`, `price cannot be negative`.

**What happens next**

- The toast `Slot saved.` appears, the dialog closes and the page shows the new values.
- If the change affects what the machine charges or holds, it is sent to the machine. A second message tells you how
  that went. See [How slot changes reach the machine](#how-slot-changes-reach-the-machine).

**Good to know**

- **A slot always needs a product once you save it.** You cannot clear the product from a slot.
- **An unchanged Stock figure is not sent.** If you only change the price, the stock is left as it is on the
  platform. That way a sale made while the dialog was open is not overwritten by the number the dialog loaded.
- **The price the machine charges** is the slot's own price if it has one, otherwise the product's price. If you
  change a product's price, every machine with that product in a slot without its own price is updated too, see
  [Products](products.md).
- The slot number, position, size and motor wiring are part of the machine's layout and can only be changed by a
  super admin.

---

## Restock a slot or confirm a count

There is no separate restock button. You record what is in a slot through **Stock** in the slot dialog.

### After filling a slot, or when the count is wrong

1. Open **Edit slot** for the slot.
2. Set **Stock** to the number of units now in the slot.
3. Click **Save changes**.

### When you counted the slot and the number is already right

1. Open **Edit slot** for the slot.
2. Leave **Stock** as it is and click **Confirm count**.

The toast `Count confirmed.` appears. The dialog stays open, and other changes you typed in it are **not** saved by
this button. **Confirm count** is greyed out while **Stock** shows a different number from the saved one; save that
number instead, or change it back.

### Why counting matters

The platform remembers when each slot was last counted, meaning the last time someone saved a new **Stock** figure
or clicked **Confirm count**. The machine is told the same thing. A sale the machine made *before* that moment is
already included in the number you counted, so it is not subtracted again when it reaches the platform late, for
example from a machine that was offline.

### How stock movements are recorded

Every change to a slot's stock is recorded as a stock movement. You cannot view the movement history in the app yet.

| What happened | Recorded as | Effect on **Stock** |
| --- | --- | --- |
| You save a new **Stock** figure | A correction of the difference, for example +8, credited to you, noted "Slot edited in the admin" | Set to your figure |
| You click **Confirm count** | A correction of 0, credited to you, noted "Count confirmed in the admin" | None |
| The machine completes a sale | A sale of −1 | Down by 1, never below 0. Not subtracted again if the sale happened before the last count. |
| The machine ran the motor but nothing dropped | A dispense failure | None |

The dashboard's restock queue lists the slots at or below 20 % of capacity across all your machines, emptiest first.
See [Dashboard](dashboard.md).

---

## How slot changes reach the machine

The machine keeps its own copy of each slot's **price** and **stock**. When you save a slot, or confirm a count, the
platform works out whether that copy needs to change. If it does, it stores a new version and tells the machine over
its live connection that a new version is ready. The machine then fetches it.

Only prices, stock and the machine's **When the sales queue is full** setting travel this way. Product names,
capacity and anything else stay on the platform, and the motor wiring never changes from these pages.

The setting travels the same way, with the same messages, when you change it for the machine, for its site, or for
the whole organization. See [Organization settings](organization-settings.md).

```mermaid
flowchart TD
    S[You save a slot or confirm a count] --> A{Has the machine ever<br/>received its configuration?}
    A -- no, usually not activated yet --> N1[Only 'Slot saved.'<br/>The values go out at activation]
    A -- yes --> B{Did prices or stock<br/>change for the machine?}
    B -- no --> N2[Only 'Slot saved.']
    B -- yes --> C{Is the machine Online?}
    C -- no --> W[Warning: the machine is offline<br/>and will be updated when it comes online]
    C -- yes --> L[Sending the update to the machine...]
    L --> R{Answer within 3 minutes?}
    R -- applied --> OK[The update is live on the machine]
    R -- failed or no answer --> F[The update did not reach the machine<br/>and an alert is raised]
```

### What you see

| Situation | Message |
| --- | --- |
| Machine online, update sent | `Sending the update to <machine>…` stays on screen while you wait. |
| The machine applied it | It turns into `The update is live on <machine>.` |
| The machine reported a failure, or did not answer within 3 minutes | It turns into `The update did not reach <machine>. See Alerts.` |
| Machine not online | `<machine> is offline. It will be updated the next time it comes online.` |
| Nothing changed for the machine (for example, you only changed **Capacity**) | Only `Slot saved.` |
| The machine has no configuration yet, usually because it has not been activated | Only `Slot saved.` The slot's current values are sent when the machine is activated. |

A machine that is busy with a customer finishes the sale before it answers, which can take up to 2 minutes, so the
wait is 3 minutes. The wait runs in your browser tab. If you close the tab or reload, you will not see the result
message, but the platform still raises an alert if the update fails.

### While an update is pending or the machine is offline

- **Online machine that fails or does not answer**: an **error** alert is raised, starting with "Configuration update
  did not reach the machine", on [Machine alerts](machine-alerts.md). The whole team sees it. It is resolved
  automatically the next time an update is applied on that machine.
- **Offline machine**: the update waits on the platform. When the machine reconnects, the platform resends updates
  made in the last 24 hours. The machine also fetches the newest version every time it starts up. It always fetches
  the newest version, so several changes made while it was offline arrive together.
- Until the update arrives, the machine sells at the prices it already has.

### Remote commands

The configuration update above is the only thing the app sends to a machine. There are no remote commands such as
restart, unlock or test vend, and you cannot take a machine out of service from the app. **Stop selling** only makes a
machine show `OUT OF SERVICE` while its sales queue is full, see
[At the machine](at-the-machine.md#when-the-sales-queue-is-full).

---

## Delete a machine

Deleting is only possible for a machine that has **no slots and has never made a sale**. In practice that is a machine
claimed by mistake before a super admin set up its layout. For every other machine the **Delete** button is not shown,
and there is no way to delete it or archive it from the app.

1. Open the machine.
2. Click **Delete**.
3. The dialog asks "Delete <machine>?". Click **Delete machine** to confirm, or **Cancel**.

**What happens next**: the toast `"<machine>" deleted.` appears and you are taken back to the machines list.

**What is lost.** Deleting cannot be undone. The machine is removed from the platform together with:

| Removed | Consequence |
| --- | --- |
| The machine itself, including its serial number | It cannot be claimed again. A super admin would have to register it from scratch. |
| Its setup codes and certificates | The physical machine can no longer connect. |
| Its alerts and connection history | They disappear from [Machine alerts](machine-alerts.md). |
| Its stored configuration versions | — |

---

## Troubleshooting

| What you see | What it means / what to do |
| --- | --- |
| The "forbidden" page with "You do not have access to machines." | Your role lacks `machine:read`. Ask an owner or admin. |
| The "forbidden" page with "You do not have permission to claim machines." | Your role lacks `machine:write`. |
| No **Claim machine**, **Edit** or **Delete** button | Your role lacks `machine:write`. If only **Delete** is missing, the machine has slots or sales and cannot be deleted. |
| `No machine has that serial number, or the site no longer exists.` | Check the serial number against the label on the machine, and that the site still exists. |
| `That machine is already claimed. It has to be released before it can be claimed again.` | Another organization has claimed it, or the machine has already been activated (also by you). **New code** stops working once the machine is activated. Contact your platform administrator. |
| `serial number is required` / `site is required` / `name is required` | Fill in the field. For **Site**, pick an entry from the list; typing alone is not enough. |
| `No sites found.` in **Site** | No site name or city matches. Create the site first, see [Sites](sites.md). |
| `No products found.` in **Product** | No active product matches. Archived products are not offered. |
| `This code has expired.` | Click **New code**. |
| `Could not copy. Read the code off the screen instead.` | Your browser blocked the clipboard. Read the code from the dialog. |
| You closed the dialog before writing the code down | Claim the machine again with the same serial number for a new code. |
| The machine shows `Code expired` / `Claim again` | Get a new code, then restart the machine and type it. |
| The status stays **Never seen** after the technician finished | Activation did not complete. Check the machine's display, and that the code was typed within 60 minutes. |
| The status does not change | The status is read when the page loads. Reload the page. |
| `Machine not found` – "It has either been deleted, or it belongs to another organization." | The machine was deleted, or the link is for another organization's machine. Switch organization if needed. Click **Back to machines**. |
| `That request could not be read. Reload the page and try again.` | The page address is damaged. Go back to the list and open the machine again. |
| `Your session has expired. Sign in again.` | Sign in again. |
| `This organization does not have an active subscription.` | The subscription lapsed while you had the page open. An owner needs to renew it. See [Account and billing](account-and-billing.md#when-a-subscription-lapses). |
| `That machine no longer exists.` | Someone deleted it while you had the page open. |
| `You do not have permission to change machines.` | Your role lacks `machine:write`. |
| `Check the fields and try again.` | A value was refused. When editing a machine, the chosen site may have been deleted. When editing a slot, the chosen product may have been deleted. |
| `That machine has slots or sales, so it cannot be deleted.` | The machine got slots or a sale after you opened the page. It cannot be deleted. |
| `You do not have permission to change slots.` | Your role lacks `slot:manage`, for example because it was changed while you had the page open. Reload the page. |
| `Select a product for this slot.` | Pick a product from the list before saving. |
| `quantity cannot exceed the capacity` | **Stock** is larger than **Capacity**. Lower one or raise the other. |
| `The stock does not fit the slot's capacity.` | The slot changed while the dialog was open. Reload and try again. |
| `That slot no longer exists.` | A super admin changed the machine's layout. Reload the page. |
| **Confirm count** is greyed out | **Stock** shows a number you typed. Save it, or change it back to confirm the saved number. |
| `<machine> is offline. It will be updated the next time it comes online.` | Your change is saved and waits for the machine. Nothing else to do. |
| `The update did not reach <machine>. See Alerts.` | The machine refused the update or did not answer in time. Check [Machine alerts](machine-alerts.md). The alert clears itself when a later update is applied. |
| Only `Slot saved.` and no message about the machine | Nothing changed for the machine, or the machine has not been activated yet. |
| Only `Machine saved.` after changing **When the sales queue is full** | What the machine does did not change, for example because you picked **Keep selling** while it already followed a site on **Keep selling**. Or the machine has not been activated yet. |
| `No slots configured` / `This machine has no slots yet.` | The machine's layout has not been set up. Ask a super admin. |
| `An unexpected error occurred. Please try again.` | Something failed on the platform. Try again in a moment. |

---

## Related guides

- [Getting started](getting-started.md) – signing in, organizations, subscription and navigation
- [Sites](sites.md) – the places machines stand
- [Organization settings](organization-settings.md) – what machines do when their sales queue is full
- [Products](products.md) – what slots sell, and product prices
- [Machine alerts](machine-alerts.md) – offline, error and tamper alerts
- [Dashboard](dashboard.md) – the restock queue and organization-wide figures
- [Sales](sales.md) – every sale your machines have made
- [Users and roles](users-and-roles.md) – who has which permission
- [Super admin](super-admin.md) – registering machines and editing their layout
- [At the machine](at-the-machine.md) – buying, paying and the machine's messages
- [First-time machine setup](../guides/first-time-setup.md) – bringing a machine onto Wi-Fi
