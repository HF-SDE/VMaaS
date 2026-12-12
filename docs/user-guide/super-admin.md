# Super Admin

Platform super admins prepare new machines before a customer gets them: they create the machine in the platform, design
its slot layout, tell the platform which motor drives each slot, and publish that wiring to the machine. This guide
covers the pages only super admins can use, and what else changes in the app when you are one.

## Who can use this

Super admin is not a role inside an organization. It is a flag on a user account, and it applies across the whole
platform.

| What | Who |
| --- | --- |
| See the **Super admin** entry in the sidebar | Super admins only |
| Open the **Set up machines** page and create machines | Super admins only |
| Open the slot layout editor for any machine, with or without a customer | Super admins only |
| Save a layout, publish it, roll back, see the publish history | Super admins only |
| See the **Edit layout** button on a machine's page | Super admins only |

None of these pages need an active subscription or a role in any organization.

Anyone else who opens one of these pages lands on the **Access denied** page with the message "Only super admins have
access to this page." (see [Users and roles](./users-and-roles.md)).

### How someone becomes a super admin

- The platform's server configuration names one super admin account: `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`
  (at least 8 characters), plus an optional `SEED_ADMIN_NAME` (default "Super Admin").
- Every time the server starts, it creates that account with a verified email if it doesn't exist. If a user with that
  email already exists, it is promoted to super admin. Its password is never overwritten.
- You then sign in with that email and password like any other user (see [Getting started](./getting-started.md)).
- There is no page in the app to make another user a super admin, or to remove the flag. You can't choose it when
  signing up either. It has to be done on the server.

### What else is different for a super admin

| Area | What happens |
| --- | --- |
| Organization switcher | Lists every organization on the platform, sorted by name, not only the ones you belong to. When you sign in, the first one in that list is active. |
| Permissions | You have every permission in every organization, whatever the roles say. Every page, button and action is open to you. |
| Paywall | You are never sent to the billing or locked-billing pages. You can work in an organization that has no active subscription. |
| Ownership | The server treats you as the owner of every organization, so the owner-only billing actions for the active organization (see [Account and billing](./account-and-billing.md)) work for you too. Take care not to change a customer's payment details or plan by accident. |
| Users list | You don't appear in an organization's **Users** list unless you were actually invited into it. |
| Machine page | A machine's page shows an **Edit layout** button that opens the slot layout editor (see [Change the layout of a machine a customer already has](#change-the-layout-of-a-machine-a-customer-already-has)). |
| No organizations at all | If the platform has no organizations yet, the app sends you to create one when you open the dashboard. **Set up machines** still works without one. |

## Set up a new machine for a customer

This is the whole flow, start to finish. Each step has its own section below.

```mermaid
flowchart TD
    A[Set up machines:<br/>Create machine] --> B[Layout editor:<br/>draw slots, add motor pins,<br/>set steps per vend]
    B --> C[Save]
    C --> D{Publish now?}
    D -- yes --> E[Version 1 stored,<br/>nothing sent yet]
    D -- no --> F[No version yet]
    E --> G[Give the serial number<br/>to the customer]
    F --> G
    G --> H[Customer claims the machine:<br/>serial number + site]
    H --> I[8-digit setup code,<br/>shown once]
    I --> J[At the machine: Wi-Fi,<br/>then the setup code]
    J --> K{Any version<br/>published yet?}
    K -- yes --> M[Machine fetches the<br/>newest version]
    K -- no, every slot has a pin --> L[Version 1 is published<br/>automatically]
    L --> M
    K -- no, a slot has no pin --> N[Activated without a configuration:<br/>wire the slots and Publish]
```

1. **Create the machine** on **Set up machines**. It gets a serial number. It has no organization and no site yet.
2. **Design the slot layout** in the editor that opens, give **every** slot at least one motor pin, check **Steps per
   vend**, and press **Save**.
3. **Publish** if you want to. For a brand-new machine you don't have to: when the machine is activated, the platform
   publishes version 1 from the saved layout by itself, as long as there is at least one slot and every slot has a pin.
4. **Prepare the hardware.** The machine's main controller must be configured with this machine's ID (`machine_id` in
   its `config.json`) before it ships. The editor shows it under the serial number as **Machine ID**; press **Copy**
   next to it to copy it. If it is missing, the machine shows `No machine id` / `Reflash config` after Wi-Fi setup. Put
   the serial number on the machine too: the customer's claim form asks for "the serial number printed on the
   machine".
5. **Hand the serial number to the customer.** You can find it in the "Machine created." message and under the
   machine's name in the editor.
6. **The customer claims the machine.** On their **Machines** page they press **Claim machine**, enter the serial
   number, pick a site and press **Claim machine** in the dialog. This binds the machine to their organization and site, and shows
   an 8-digit setup code once. The code expires after 60 minutes by default. See [Machines](./machines.md).
   - You can do this step for them: switch to their organization in the organization switcher and claim it from
     **Machines** yourself. You then get the setup code and pass it on.
   - After the claim, the machine disappears from **Set up machines**.
7. **At the machine**, a technician puts it on Wi-Fi and types the setup code on the keypad when the display asks for
   `Setup code`. See [First-time machine setup](../guides/first-time-setup.md) and [At the machine](./at-the-machine.md).
8. **The machine picks up its configuration.** See [Publish the configuration to the machine](#publish-the-configuration-to-the-machine).
9. **The customer fills the machine.** They assign products, prices, capacity and stock to each slot on the machine's
   page. Those changes reach the machine on their own, on top of the wiring you published.

## The Set up machines page

Open it from the **Super admin** entry in the sidebar (it has a wrench icon). The page is titled **Set up machines**
and lists every machine that doesn't belong to an organization yet.

![The Set up machines page, with Super admin in the sidebar](images/super-admin-machines.png)

| Part | What it shows |
| --- | --- |
| Row title | The machine's name |
| Row text | The site name, or `—` when it has none, then the slot count: `No slots yet`, `1 slot` or `N slots` |
| Click a row | Opens the machine's slot layout editor |

- The list is sorted by name. There is no search, filter, sorting or paging.
- Machines that a customer has claimed are not listed. Reach them through the customer's **Machines** page instead.
- While the list loads you see "Loading machines...".
- Empty state: **No machines to set up** — "Every machine has already been given to a tenant."
- You can't rename or delete a machine from this page. Once a customer has claimed it, they can rename it on their side.

## Create a machine

Creates a machine with a generated serial number and no organization or site.

![Creating a machine](images/super-admin-create-machine.png)

1. On **Set up machines**, press **Create machine** (top right).
2. Enter a **Name**.
3. Press **Create machine**. **Cancel** closes the dialog without creating anything.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| Name | Yes | Must not be blank. Spaces at the start and end are removed. | Example: "Canteen machine". The customer sees this name. |

**Afterwards**

- A toast says "Machine created." with "Serial number: VM-…". The serial number is `VM-` followed by 8 characters
  (digits and A–F), and is unique.
- You go straight to the new machine's slot layout editor. The grid starts empty at 4 × 4 cells.
- The machine appears on **Set up machines**, with "No slots yet" until you save a layout.

The tenant's **Claim machine** button on the **Machines** page is a different dialog: it claims an existing machine
by serial number. It does not create one.

## Open the slot layout editor

![The slot layout editor](images/layout-editor.png)

- For a machine without a customer: click it on **Set up machines**.
- For a machine a customer already has: switch to that organization, open the machine from **Machines**, and press
  **Edit layout**.

The editor page shows:

| Part | What it shows |
| --- | --- |
| Back link | **Back to machines** (to **Set up machines**) for a machine without a customer, **Back to machine** (to the machine's page) for a claimed one |
| Title | The machine's name |
| Below the title | The serial number, then **Machine ID:** with the machine's ID and a **Copy** button. The button says **Copied** for 2 seconds. |
| Status line | "Placed at *site*. Set up the slot layout of the machine." or "Not placed at a site yet. Set up the slot layout of the machine." |
| Toolbar | **Undo**, **Redo**, **Delete slot**, **Reset**, **Save** |
| Grid | The slots, with + and − controls for its size and numbered axes |
| Right-hand cards | The slot card (motor pins) and the **Motor** card (steps per vend) |
| **Configuration** | Publishing and the publish history |

While the page loads you see "Loading machine...". If the address doesn't match any machine, you see **Machine not
found** — "No machine matches this id. It may have been deleted." — with a **Back to machines** button.

## How the grid works

The grid is the front of the machine as a customer sees it. Each cell is one unit of space. A slot is a rectangle of
one or more cells: a wide slot covers several columns, a tall one several rows.

- The numbers below the grid are the columns, from `0` on the left.
- The numbers to the left are the rows, from `0` at the **bottom**.
- When a slot is selected or being dragged, the numbers of the columns and rows it covers turn bold.

Each slot card on the grid shows:

| On the card | Meaning |
| --- | --- |
| `#N` | The slot number. This is what a buyer types on the keypad. |
| Red warning triangle next to the number | The number is above 32, which the machine can't address (hover text: "Slot N is above the 32 the machine can address"). New slots never get such a number, so only a layout saved before the 32-slot limit can have one. Delete the slot and draw it again before you save. |
| `3/10` | Units in stock / capacity. New slots start at `0/10`. |
| Red `No pin` | The slot has no motor pin yet. The machine can't be published like this. |
| Lightning icon and numbers, e.g. `18, 21` | The slot's motor pins. Hover to see "GPIO 18, 21". |

What is sent to the machine is the slot numbers, their motor pins, the steps per vend, and the customer's prices and
stock. Where a slot sits on the grid and how big it is are not sent. They are used for the picture of the machine in
the app (the **Preview** tab on the machine's page).

## Add a slot

Drag across empty cells. A dashed rectangle shows the slot you will get; release to create it.

- The rectangle runs between the cell where you pressed and the cell under the pointer. Dragging outside the grid stops
  at its edge.
- If the rectangle covers an existing slot, it turns red and nothing is created when you release.
- A single click on an empty cell creates a 1 × 1 slot there. Press **Undo** if you didn't mean to.
- The new slot is selected, so you can give it motor pins straight away.

**Slot numbers**

- A new slot gets the lowest number that isn't in use. The first slot is `#1`.
- You can't change a slot's number. Deleting a slot frees its number: delete `#2` out of `#1`–`#4`, and the next new
  slot is `#2`.
- A machine can have at most 32 slots, numbered 1–32. The machine holds prices for slots 1–32 only, and its motor
  board holds at most 32 slots. With all 32 in use, drawing another slot shows "A machine can have at most 32 slots" —
  "The machine can only address slots 1-32. Delete a slot before drawing a new one." — and nothing is created.

## Move, stretch and shrink a slot

- **Select** a slot by clicking it. It gets a coloured ring.
- **Move:** drag the slot. It moves by as many cells as the pointer moves and can't leave the grid.
- **Stretch or shrink:** hover the slot or select it, and small grips appear on its sides. Drag a grip to move that side.
  A side only has a grip if it can move: outwards when it isn't at the edge of the grid, inwards when the slot is more
  than one cell in that direction. A slot is never smaller than 1 × 1.
- If a move or resize would overlap another slot, the slot gets a red ring. Release, and it goes back to where it was.

Moving or resizing a slot keeps everything attached to it: its number, motor pins, product, price, capacity and stock.

**Merging two slots into one** has no button of its own. Delete one of them (it must be empty, see below), then stretch
the other over the free space. Give the wide slot a motor pin for each motor it needs.

## Delete a slot

1. Select the slot.
2. Press **Delete slot**, or press Delete or Backspace on the keyboard.

- A slot that holds stock can't be deleted. You get "Slot #N still holds stock" — "It has N unit(s) recorded. Empty it
  in the machine's stock view before removing it from the layout." The customer (or you, in their organization) has to
  set its stock to 0 on the machine's page first. See [Machines](./machines.md).
- Deleting a slot also removes its product, price and motor pins once you save.
- The keyboard keys only work while the grid has focus. Clicking a slot gives it focus. After pressing a toolbar button,
  click the slot again or use **Delete slot**.

## Change the grid size

| Control | Where | What it does |
| --- | --- | --- |
| **+** (Add row) | Bar above the grid | Adds a row at the top |
| **−** (Remove row) | Bar above the grid | Removes the top row |
| **+** (Add column) | Bar to the right of the grid | Adds a column on the right |
| **−** (Remove column) | Bar to the right of the grid | Removes the rightmost column |

- **−** is hidden when only one row or column is left.
- **−** is greyed out while a slot reaches into the row or column it would remove. Hover text: "A slot is placed in the
  last row" or "A slot is placed in the last column". Move or shrink that slot first.
- The grid size itself is not stored. When you open the editor again, the grid is exactly as big as the slots need:
  empty rows at the top and empty columns on the right are gone. A machine with no slots always opens at 4 × 4.

## Set a slot's motor pins

Each slot is driven by one or more stepper motors. Each motor has a driver on the machine's motor board, and that driver
is switched on through one GPIO pin of the board. A slot's motor pins are the GPIO numbers of the drivers for that
slot's motors. When someone buys from the slot, all of its motors turn together. Use more than one pin for a slot that
needs several motors, such as a wide slot with two spirals.

Use the GPIO number the slot's motor driver is actually wired to. A wrong pin turns the wrong motor and hands the wrong
product to someone who has already paid.

1. Select the slot. The card on the right shows **Slot #N** and its **Motor pins**. With nothing selected it says
   "Select a slot to set its motor pins."
2. Type the GPIO number in the **GPIO** field.
3. Press **+** or Enter.

To remove a pin, press the **×** next to **GPIO N**.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| GPIO | At least one per slot before you can publish | A whole number from 0 to 33. Not 1, 3 or 6–11. Not 4, 16 or 17. Not a pin already on this or any other slot of the machine. At most 6 pins per slot. | In practice the editor accepts 0, 2, 5, 12–15 and 18–33. |

Why some pins are refused:

| Pins | Why |
| --- | --- |
| 34–39 | Input-only on the board; they can't switch a motor driver. |
| 1, 3, 6–11 | The board's console and flash memory lines. |
| 4, 16, 17 | Used by the motor board itself: the shared step signal and the link to the main controller. |
| Any pin already used | One pin switches exactly one motor, so it can belong to one slot only. |

A slot without pins shows a red note: "Not wired. The machine cannot be published until every slot has a pin." You can
still save the layout. Pin changes are part of the layout: they need **Save**, and **Undo** reverts them.

## Set the steps per vend

All motors in a machine share one step signal, and one sale is a fixed number of step pulses. **Steps per vend** on
the **Motor** card is that number. It applies to every slot in the machine.

- 6400 is one full turn of a standard motor at 1/32 microstepping (the card says "6400 = one full turn at 1/32
  microstepping. Applies to every slot."). 3200 is half a turn.
- At 6400 a sale takes about two seconds. The time grows and shrinks with the number.
- A new machine starts at 6400.

To change it, type the number and press Enter or click outside the field.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| Steps per vend | Yes | A whole number from 1 to 65535 | Saved with the layout, and undone/redone with it. |

- A blank or non-whole value shows "Enter the number of steps". A value out of range shows "Steps must be 1-65535".
  The layout keeps the last valid value even though the field still shows what you typed.
- Changing it counts as a wiring change: the **Configuration** section will say "The wiring or motor settings have
  changed since vN."

## Undo, redo and reset

| Button | Shortcut | What it does |
| --- | --- | --- |
| **Undo** | Ctrl+Z (⌘+Z on a Mac) | Takes back the last change. Up to 100 steps. |
| **Redo** | Ctrl+Shift+Z or Ctrl+Y (⌘ on a Mac) | Puts back what you undid. A new change clears the redo steps. |
| **Reset** | — | Goes back to the last saved layout. Available only with unsaved changes. Reset is itself a step you can undo. |

Every change counts: adding, moving, resizing and deleting slots, adding and removing rows and columns, motor pins and
steps per vend.

- The history lasts until you leave or reload the page. Saving doesn't clear it, so you can undo past a save; **Save**
  becomes available again because the layout now differs from what is stored.
- Undoing back to exactly the saved layout clears the "unsaved" state. Putting things back by hand doesn't: **Save**
  stays available.

## Keyboard shortcuts

| Keys | What it does | Where |
| --- | --- | --- |
| Ctrl+S / ⌘+S | Save | Anywhere in the editor, also while typing in a field |
| Ctrl+Z / ⌘+Z | Undo | Anywhere in the editor except in a field |
| Ctrl+Shift+Z or Ctrl+Y / ⌘ equivalents | Redo | Anywhere in the editor except in a field |
| Delete or Backspace | Delete the selected slot | While the grid has focus |
| Escape | Cancel a drag in progress and clear the selection | While the grid has focus |
| Enter | Add the pin / apply the step count | In the **GPIO** / **Steps per vend** field |

Ctrl+S in the **GPIO** or **Steps per vend** field works like clicking **Save**: it leaves the field first, so a valid
step count you typed is applied and saved with the layout. A GPIO number you typed but didn't add with **+** or Enter
is not added. In a field, Ctrl+Z and the redo keys undo your typing in that field, not the layout. None of the Ctrl/⌘
shortcuts work during a drag.

## Save the layout

Press **Save** (or Ctrl+S). **Save** is available only when there are unsaved changes.

Saving stores the whole layout at once: every slot's position, size, number and motor pins, and the steps per vend.
Slots you deleted are removed. It does **not** change anything on the machine. That is what Publish is for.

Saving doesn't change a slot's capacity. A new slot is saved with capacity 10. After that, capacity is the
customer's to set on the machine's page, and saving the layout keeps whatever they set, even if they changed it while
you had the editor open.

Before saving, the editor checks that no slot floats: every cell directly below a slot must be part of another slot,
unless the slot is on the bottom row. If one floats you get "The layout can't be saved" — "These slots have empty space
below them: #3, #5" — and those slots get a red outline until you fix them. It also checks that no slot is numbered
above 32 (only possible in a layout saved before the 32-slot limit). If one is, you get "The layout can't be saved" —
"The machine can only address slots 1-32. Delete these slots and draw them again to give them a free number: #33".

The server checks the layout again:

| Rule | What you see if it fails |
| --- | --- |
| Every slot inside the grid | "The layout was rejected. Reload the page and try again." |
| No two slots overlap | Same |
| No floating slots | Same |
| Slot numbers unique and from 1 to 32 | Same |
| Each pin on one slot only, 0–33, not a reserved pin, at most 6 per slot | Same |
| Steps per vend 1–65535 | Same |
| The slots still belong to this machine (someone else may have saved meanwhile) | Same |
| A slot you removed holds no stock | "A slot you removed still holds stock. Empty it in the machine's stock view first, then change the layout." |

The editor already stops you from breaking most of these, so a rejection usually means the page is out of date. Reload
it.

**Afterwards:** a toast says "The layout was saved", and the **Configuration** section refreshes. If the saved wiring
now differs from the last published version, it says so.

## Leaving with unsaved changes

While the layout has unsaved changes:

- Clicking a link inside the app asks "You have unsaved changes to the slot layout. Are you sure you want to leave?"
  Cancel to stay.
- Closing or reloading the tab, or switching organization, shows the browser's own "Leave site?" prompt. Its wording
  can't be changed.
- The browser's back and forward buttons are **not** caught. You lose the changes without a warning.

## Publish the configuration to the machine

Saving stores the layout. Publishing turns the saved layout into the next numbered **version** of the machine's
configuration and tells the machine to fetch it. These are two separate steps on purpose: a wrong pin hands the wrong
product to someone who has already paid, so the wiring gets a deliberate review step, and the history holds one version
per deliberate change.

![The Configuration card at the bottom of the editor](images/layout-editor-publish.png)

A version contains each slot's number and motor pins, the steps per vend, the price of each slot (the slot's own price,
or else its product's price; a slot with neither can't be sold), the current stock, and the
**When the sales queue is full** setting that applies to the machine (its own, its site's or the organization's; see
[Organization settings](organization-settings.md)).

1. Make sure the layout is saved. While there are unsaved changes, **Publish** is greyed out and the section says
   "Save the layout before publishing — publishing now would publish the last saved wiring, not these unsaved changes."
2. Press **Publish** in the **Configuration** section.

The machine needs at least one slot, and every slot needs at least one motor pin. **Publish** always creates a new
version, even when nothing has changed.

**Afterwards**

| Machine | Toast | What happened |
| --- | --- | --- |
| Claimed by a customer | **Published version N** — "The machine was told to fetch it. An online machine applies it within seconds, an offline one when it reconnects." | The version is stored and a command is sent to the machine. |
| No customer yet | **Version N stored** — "This machine has no tenant yet, so nothing was sent. It fetches the newest version once it has been claimed and activated." | The version is stored. Nothing is sent, because the machine isn't connected to the platform yet. |

### What the machine must be doing to receive it

The machine only talks to the platform after it has been activated with its setup code. From then on:

- **Online:** it gets the command within seconds, fetches the newest version, applies the prices, stock and setting,
  and sends the wiring and steps per vend to its motor board.
- **Offline:** the command waits for up to 24 hours and is sent again when the machine reconnects.
- **Every start-up:** once it has Wi-Fi, the machine fetches the newest version anyway. A version published before the
  machine was claimed, or while it was switched off for longer than a day, arrives this way.
- **First activation:** if nothing has ever been published for the machine, the platform publishes version 1 from the
  saved layout the moment the setup code is accepted. It only does this when the machine has at least one slot and
  every slot has a pin. Otherwise the machine is activated without a configuration. It keeps whatever wiring its motor
  board already had, or shows `MOTOR CONFIG ERR` if it has none, until you wire every slot and press **Publish**.

The machine checks the wiring before using it: a version whose wiring it can't read is not applied at all. When a
version that was sent as a command fails, the machine reports it, and the customer's organization gets an alert on **Machine alerts** that starts with "Configuration
update did not reach the machine:" followed by the reason the machine gave. The alert resolves itself when a later
version is applied. See [Machine alerts](./machine-alerts.md). The editor itself doesn't show whether a publish
arrived.

### Prices and stock after the first version

Once a machine has a published version, the customer's own changes reach it without you: changing a slot's product,
price or stock, confirming a stock count, changing a product's price, or changing what the machine does when its sales
queue is full (for the organization, its site or the machine) publishes a new version with the new prices, stock and
setting on top of the wiring you last published (only if one of them actually changed). Those versions show up in your publish history under the customer's name. A customer can
never change the wiring this way. Before the first version exists, their price changes are stored but not sent.

## The publish history and the drift warning

The **Configuration** section lists every version, newest first: `vN`, who published it, and when (in your browser's
date format).

- Versions created by the customer's price, stock and setting changes show that user's name.
- Version 1, when it was published automatically at activation, shows **Unknown**.
- With no versions yet: "Nothing published yet."

When the saved layout or the prices differ from the newest version, a red line says what changed:

| Message | Meaning |
| --- | --- |
| "The wiring or motor settings have changed since vN. Publish to record a new version." | Slots were added or removed, or motor pins or steps per vend changed, and saved. |
| "The prices have changed since vN. Publish to record a new version." | A slot's or product's price differs from what the machine has. |
| "The wiring and the prices have changed since vN. Publish to record a new version." | Both. |

Moving or resizing slots doesn't count as a change here, because positions aren't sent to the machine. Unsaved edits
don't count either: the line only updates after **Save**.

## Roll back to an earlier version

Every version except the newest has a **Roll back to vN** button.

1. Press **Roll back to vN** on the version you want. There is no confirmation.

The old version's wiring, steps per vend **and prices** are published again as a new version on top of the history
(with today's stock and today's **When the sales queue is full** setting). The toasts and delivery are the same as
for **Publish**. Nothing is deleted from the history.

**Gotchas**

- Rolling back does not change the saved layout in the editor. If the layout differs from the version you rolled back
  to, the drift warning appears, and pressing **Publish** later publishes the saved layout again, undoing your
  rollback. To keep the old wiring, change the layout to match it and save.
- The machine sells at the old version's prices until the next price or stock change, or the next **Publish**.

## Change the layout of a machine a customer already has

The editor works the same for a claimed machine. Use it when a cabinet is rebuilt or rewired in the field.

1. Switch to the customer's organization in the organization switcher.
2. Open **Machines**, then the machine, and press **Edit layout**.
3. Make the changes and press **Save**.
4. Press **Publish**. The machine gets the new wiring as described above.

- Slots with stock can't be deleted, here or on save.
- Until you publish, the machine keeps running the last published wiring, and the customer's price changes are sent on
  top of that old wiring.
- **Back to machine** returns you to the machine's page.

## Troubleshooting

| What you see | What it means / what to do |
| --- | --- |
| **Access denied** — "Only super admins have access to this page." | Your account isn't a super admin. Only the server configuration can make it one. |
| No **Super admin** entry in the sidebar | Same as above. |
| **No machines to set up** | Every machine belongs to an organization. Create one with **Create machine**, or edit a claimed machine through **Edit layout**. |
| "The machines could not be loaded. Please try again." | The list or machine failed to load. Reload the page. |
| "Only super admins can set up machines." | The server refused you as a super admin. Sign out and in again; if it persists, your flag was removed. |
| "Your session has expired. Sign in again." | Sign in again. |
| "name is required" | Enter a name for the new machine. |
| "The machine was rejected. Check the name and try again." | The name was refused. Enter a name that isn't blank. |
| "Only super admins can create machines." | Your account isn't a super admin (anymore). |
| "An unexpected error occurred. Please try again." | Server error. Try again; nothing was created or saved. |
| **Machine not found** | The address doesn't match any machine, or it was deleted. Use **Back to machines**. |
| "Enter a GPIO number" | The **GPIO** field is empty or not a whole number. |
| "GPIO must be 0-33; 34-39 are input-only" | Pick a pin from 0 to 33. |
| "GPIO 1, 3 and 6-11 are the console and flash lines and cannot drive a motor" | Those pins can't be used. Check the wiring. |
| "GPIO 4, 16 and 17 are the STEP line and the UART on the motor board and cannot drive a motor" | Those pins are used by the motor board itself. |
| "That GPIO is already on this slot" | The pin is already listed for this slot. |
| "That GPIO already drives another slot" | Each pin can drive one slot. Remove it from the other slot first, or check the wiring. |
| "A slot can have at most 6 pins" | Remove a pin before adding another. |
| "Enter the number of steps" / "Steps must be 1-65535" | Enter a whole number from 1 to 65535. |
| "Slot #N still holds stock" | Set the slot's stock to 0 on the machine's page before deleting it from the layout. |
| "The layout can't be saved" — "These slots have empty space below them: …" | The listed slots (red outline) float. Fill the space below them or move them down. |
| "The layout could not be saved" — "The layout was rejected. Reload the page and try again." | The layout broke a rule, or the page is out of date. Reload and make the change again. |
| "The layout could not be saved" — "A slot you removed still holds stock. …" | Someone restocked a slot you deleted. Reload, empty the slot on the machine's page, then delete it again. |
| "The layout could not be saved" — "This machine no longer exists. It may have been deleted." | The machine was deleted. Use **Back to machines**. |
| "The layout could not be saved" — "Only super admins can change slot layouts." | Your account isn't a super admin (anymore). |
| **Publish** is greyed out | There are unsaved changes, or a publish is in progress. Press **Save** first. |
| "The configuration was not published" — "Every slot needs at least one motor pin before the wiring can be published. …" | A slot has no pin (look for red `No pin` on the grid). |
| "The configuration was not published" — "The machine has no slots yet. …" | Draw at least one slot, give it a motor pin and save the layout, then publish. |
| "The configuration was not published" — "The machine or that version no longer exists." | The machine was deleted, or the version you rolled back to doesn't exist. Reload. |
| "The configuration was not published" — "Only a superadmin can publish a machine configuration." | Your account isn't a super admin (anymore). |
| "The configuration was not published" — "The configuration could not be published. Try again." | Server error. Try again. |
| "The publish history could not be loaded. Reload the page to try again." | Reload the page. ("This machine no longer exists." and "Only super admins can view the publish history." can appear here too.) |
| Red "The wiring … have changed since vN" line | The saved layout differs from what the machine has. Press **Publish** when you're ready. |
| Red triangle next to a slot number | The slot number is above 32 and can't be sold. It comes from a layout saved before the 32-slot limit. Delete the slot and draw it again to give it a free number. |
| "A machine can have at most 32 slots" | All of `#1`–`#32` are in use. Delete a slot before drawing another. |
| "The layout can't be saved" — "The machine can only address slots 1-32. …" | The listed slots are numbered above 32. Delete them and draw them again. |
| **−** next to the grid is greyed out | A slot reaches into the last row or column. Move or shrink it first. |
| A slot appeared when you clicked the grid | A click on an empty cell creates a 1 × 1 slot. Press **Undo**. |
| Empty rows or columns are gone after reopening | The grid size isn't stored; the editor fits the grid to the slots. |
| The machine shows `No machine id` / `Reflash config` | Its controller wasn't configured with the machine's ID. It has to be reflashed with the **Machine ID** shown in the editor (press **Copy** next to it). |
| "Could not copy. Read the machine ID off the screen instead." | The browser didn't allow copying. Select the ID under the serial number and copy it by hand. |
| The machine shows `Code expired` / `Claim again` | The setup code expired. Claim the machine again in the customer's organization for a new code. See [Machines](./machines.md). |
| The machine shows `MOTOR CONFIG ERR` | Its motor board has no usable wiring. Make sure every slot has a pin, then **Publish**. |
| Alert "Configuration update did not reach the machine: …" | The machine couldn't apply a version. The reason follows the colon. Fix the layout and publish again; the alert clears when a version is applied. |

## Related guides

- [User guide index](./README.md)
- [Getting started](./getting-started.md) — signing in, organizations, the organization switcher
- [Machines](./machines.md) — claiming a machine, the setup code, slots and stock
- [Machine alerts](./machine-alerts.md)
- [Users and roles](./users-and-roles.md) — permissions and the **Access denied** page
- [Account and billing](./account-and-billing.md)
- [At the machine](./at-the-machine.md)
- [First-time machine setup](../guides/first-time-setup.md) — Wi-Fi setup and the keypad
