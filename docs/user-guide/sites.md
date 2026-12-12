# Sites

A site is a place where your machines stand, such as an office, a warehouse or a
canteen. Every machine belongs to exactly one site. A site has a name, and can
also have a contact person, a postal address and a pin on a map.

---

## Who can use this

| What you want to do | Permission needed | Default roles that have it |
| --- | --- | --- |
| See the site list and open a site | `site:read` | owner, admin, operator, viewer |
| Create, edit and delete sites, including the site's **When the sales queue is full** setting | `site:write` | owner, admin |

- Roles can be edited, so your organization may have set this up differently.
  See [Users and roles](users-and-roles.md).
- Platform super admins can do everything here, in every organization.
- Your organization needs an active subscription or trial. Without one you are
  sent to the billing pages instead (see [Getting started](getting-started.md)).
  Super admins are not affected.
- **Sites** is always listed in the sidebar under **Management**. If you open it
  without `site:read`, you land on the access-denied page with the message
  "You do not have access to sites."
- Without `site:write` you can still read everything, but the **Create Site**,
  **Edit** and **Delete** buttons are not shown.

---

## How sites and machines fit together

- You must pick a site when you add (claim) a machine, so create at least one
  site before you add your first machine. See [Machines](machines.md).
- You can move a machine to another site later: open the machine, click
  **Edit**, pick another **Site*** and click **Save changes**.
- When you pick a site for a machine, you search for it by typing part of its
  name or its city.
- A site with machines cannot be deleted. Sites cannot be archived.
- Changing a site's name, address or contact details does not send anything to
  the machines. The new name simply shows wherever the site is listed.
- Changing the site's **When the sales queue is full** setting does: it is sent
  to every machine at the site that has no setting of its own. See
  [Step 4: Settings](#step-4-settings).
- A site belongs to your organization only. Other organizations never see it.

---

## The site list

Open **Management** > **Sites** in the sidebar. The page is titled **Sites**
with the text "Overview of all sites in the system."

![The site list](images/sites.png)

### Toolbar

| Control | What it does |
| --- | --- |
| Search box ("Search sites...") | Shows only sites whose **name or city** contains what you type. Upper and lower case do not matter. The list updates a moment after you stop typing and jumps back to page 1. |
| Count, e.g. "4 sites" | How many sites match the current search. Shown as "1 site" for one. Hidden when nothing matches. |
| **Columns** | Turns columns on and off. Your browser remembers the choice. |

There is no "show archived" switch, because sites cannot be archived. Every site
in your organization is in the list.

### Columns

| Column | Shows | Sortable |
| --- | --- | --- |
| **Name** | The site name, as a link to its page. | Yes |
| **Address** | Address line 1, postal code and city on one line, e.g. `Kullinggade 6A, 5700, Svendborg`. A dash (—) if none of them is filled in. | No |
| **City** | The city, or a dash (—). | Yes |
| **Created** | The date the site was created, e.g. `11. dec. 2026`. | Yes |
| **ID** | The site's unique ID. | No |
| (menu) | The **...** button with row actions. Always shown. | No |

### Sorting

Click a sortable column header to sort by it. The first click sorts ascending
(A–Z, oldest first). Click again to reverse. An arrow next to the header shows
the current direction. The list is sorted by **Created**, newest first, until you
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
| **View site** | Opens the site's page. Clicking the name does the same. |
| **Copy ID** | Copies the site ID to your clipboard. |

### Empty and loading states

- While the list loads, a spinner is shown in the table.
- If nothing matches, the table shows "No results."

---

## Create a site

You need `site:write`. Only the name is required. You can add the contact
details and address now or later.

1. On the site list, click **Create Site** (top right).
2. The **Create Site** dialog opens: "Start with the site's name — contact
   details and the address are optional and can be added later."
3. Work through the five steps below. Click **Next** to go on and **Back** to go
   back. On the first step, **Cancel** closes the dialog without saving.
4. On the last step, click **Create site**.

### The steps

The steps are shown as tabs across the top of the dialog, numbered 1 to 5. In a
narrow window only the numbers are shown. A step you have passed shows a tick
instead of its number. You can also click a tab to jump straight to it.

A step with an error blocks everything after it: **Next** is greyed out and the
later tabs cannot be clicked until you fix it. Because the first step needs a
name, steps 2–5 stay locked until you type one.

| Step | Tab | What you fill in |
| --- | --- | --- |
| 1 | **General** | The site's name. "The only thing a site needs to exist. Everything after this step is optional." |
| 2 | **Contact** | The person to contact about the site. "Who to reach about this site. All optional." |
| 3 | **Address** | The postal address and map pin, with an address search. |
| 4 | **Settings** | What the site's machines do when their sales queue is full. "How the machines at this site behave. Optional: a site follows the organization's settings until you choose otherwise, and a machine can still override the site." |
| 5 | **Confirm** | A summary to check before you save. |

### Step 1: General

![Step 1: General](images/site-new-1.png)

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Name*** | Yes | At least 1 character. Spaces at the start and end are removed, so a name of only spaces does not count. | Placeholder "Warehouse North". Names do not have to be unique. |

### Step 2: Contact

![Step 2: Contact](images/site-new-2.png)

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Contact name** | No | Free text. | Placeholder "Jane Jensen". |
| **Contact phone** | No | Free text. The format is not checked. | Placeholder "+45 12 34 56 78". |
| **Contact email** | No | Must be a valid email address if filled in. | Placeholder "jane@example.com". |

There is one contact per site. The contact is just information on the site. It
is not a user account and gets no messages from the app.

### Step 3: Address

![Step 3: Address, after picking a suggestion](images/site-new-3.png)

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Search for an address** | No | At least 3 characters before it searches. | Picking a result fills in the fields below and sets the map pin. See [Address search](#address-search). |
| **Address line 1** | No | Free text. | Placeholder "Kullinggade 6A". |
| **Postal code** | No | Free text. | Placeholder "5700". |
| **City** | No | Free text. | Placeholder "Svendborg". |
| **Country code** | No | Exactly 2 letters if filled in, e.g. `DK`. | Placeholder "DK". Lower case is turned into upper case when saved. |

Under the search box: "Picking a result fills in the fields below and drops a
pin. You can also type them yourself." If the site has a pin, a map with the pin
is shown between the search box and the fields. You can drag the map and use the
**+** and **−** buttons to zoom. This only changes the view, not the pin.

### Step 4: Settings

![Step 4: Settings, with the choices open](images/site-new-settings.png)

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **When the sales queue is full** | No | **Use organization setting (…)**, **Keep selling** or **Stop selling**. | Starts on **Use organization setting (…)**. The brackets show the organization's setting right now. |

Under the field, a line explains the chosen value, followed by "The queue only
fills after about 240 sales without a connection."

- **Use organization setting** means the site has no setting of its own. Its
  machines do what the organization's **Settings** page says, also when the
  owner changes it later.
- **Keep selling** or **Stop selling** gives the site a value of its own. It
  applies to every machine at the site that has no setting of its own, whatever
  the organization's setting is.
- A machine can still have its own setting, which wins over the site's. See
  [Machines](machines.md#edit-a-machine).

What the two values do, and how the organization, site and machine levels fit
together, is explained in
[Organization settings](organization-settings.md#when-the-sales-queue-is-full).

If the organization's setting could not be read, for example because your role
lacks `tenant:view`, the option reads just **Use organization setting**.

### Step 5: Confirm

![Step 5: Confirm](images/site-new-4.png)

- At the top, a map with the pin, labelled with the site's name. If there is no
  pin, you see "No location picked" instead.
- Below it, a summary:

| Row | Shows |
| --- | --- |
| **Name** | The name. |
| **Contact** | Name, phone and email, separated by "·". |
| **Address** | Address line 1, postal code and city, and country code. |
| **When the sales queue is full** | **Keep selling** or **Stop selling**, or the **Use organization setting (…)** text if you left it on that. |

An empty row reads "Not set". If something is wrong, click **Back** or a tab to
fix it. Then click **Create site**.

### Afterwards

The dialog closes and you are taken straight to the new site's page. No message
is shown. The site has no machines yet. Add or move machines to it from the
[Machines](machines.md) pages.

### Field errors

Errors appear under a field as soon as you type something invalid:

| Message | Cause |
| --- | --- |
| `name is required` | **Name*** is empty or only spaces. |
| `contact email must be an email address` | **Contact email** is not a valid email address. |
| `country code must be two letters, e.g. DK` | **Country code** is not exactly 2 letters. |

All text fields have spaces at the start and end removed when saved. Fields you
leave empty are saved as empty.

---

## Address search

The **Search for an address** box looks up addresses as you type.

![Address suggestions while typing](images/site-new-3-search.png)

- It uses **Photon**, a free public address search run by Komoot on
  OpenStreetMap data. What you type is sent from your browser to that service.
- It covers the whole world, not just Denmark. Region names come back in English,
  e.g. "Region of Southern Denmark".
- It starts searching once you have typed at least 3 characters and paused for
  half a second.
- It shows up to 8 suggestions. Each shows the street and house number on the
  first line, and the postal code, city and region on the second.

Messages in the suggestion list:

| Message | Meaning |
| --- | --- |
| "Type at least 3 characters to search." | Keep typing. |
| "Searching…" | The search is running. A spinner also shows in the box. |
| "No addresses found." | Nothing matched. Try fewer or different words, or type the fields yourself. |
| "Address lookup is unavailable right now." | The search service could not be reached. Type the fields yourself. The site will have no pin. |

### What picking a suggestion does

When you pick a suggestion:

| Field | Filled with |
| --- | --- |
| **Address line 1** | The street and house number. For a place without a street (a town, a building with a name), its name. |
| **Postal code** | The postal code. |
| **City** | The city. If there is none, the locality or district. |
| **Country code** | The two-letter country code, in upper case. Left empty if the suggestion has no two-letter code. |
| Pin (coordinates) | The suggestion's position on the map. |

Picking a suggestion **replaces** what is in these four fields, including
anything you typed. A field the suggestion has no value for is emptied. You can
edit the fields afterwards.

---

## Map pin and coordinates

The pin is the site's position on the map, stored as latitude and longitude.

- The pin can only come from a picked address suggestion. You cannot type
  coordinates or drag the pin.
- Typing or changing the address fields yourself does not place or move the pin.
  If you edit the fields after picking a suggestion, the pin stays where the
  suggestion was.
- To move the pin, search again and pick another suggestion. This also replaces
  the address fields.
- To remove the pin, delete all the text in the **Search for an address** box.
  The address fields keep their values. Save to make it stick.
- A site without a pin is fine. It just has no map.

Where the pin shows up:

| Place | What you see |
| --- | --- |
| **Address** step | A map you can move and zoom. |
| **Confirm** step | The map with the pin labelled with the site name, or "No location picked". |
| Site page, **Location** card | A fixed map with the pin labelled with the site name, or "No pin for this site yet." |
| Site page, **General** card | **Coordinates** as "latitude, longitude", or a dash (—). |

The maps follow the app's light or dark theme. Map images are loaded from an
online map service, so they need an internet connection.

---

## View a site

Open a site from the list. The page shows:

![A site's page](images/site-detail.png)

- **Back to sites** at the top.
- The site name as the heading. If machines stand at the site, a badge such as
  **2 machines** is shown next to it.
- "Created *date*" under the name.
- If you have `site:write`: the **Edit** button, and the **Delete** button if
  the site has no machines.

Below that, the details are shown as cards:

| Card | Shows |
| --- | --- |
| **Machines** | The number of machines at the site, with "machine at this site" or "machines at this site". |
| **General** | **Last updated** (the date the site was last changed), **Coordinates** and **ID**. |
| **Location** | The map with the site's pin (or "No pin for this site yet."), and the address under it, one line each for address line 1, postal code and city, and country code (or "No address on file."). The map cannot be moved or zoomed here. |
| **Contact** | The contact's name, email and phone, or "No contact details for this site yet." Click the email to open your mail program, or the phone number to call it. |
| **When the sales queue is full** | What the site's machines do when their sales queue is full, **Keep selling** or **Stop selling**, and where that comes from: "Set on this site" or "Follows the organization setting". A machine with a setting of its own does not follow it; see its **Settings** tab in [Machines](machines.md#settings). |

The site page shows how many machines there are, but not which ones. To see
them, search for the site's name on the **Machines** list. Its search box also
matches site names. See [Machines](machines.md).

If the site does not exist, you see **Site not found**: "It has either been
deleted, or it belongs to another organization." Click **Back to sites** to
return to the list.

---

## Edit a site

You need `site:write`.

1. Open the site.
2. Click **Edit**. The **Edit Site** dialog opens: "Step through the site's
   details and save to update it."
3. The same five steps as when you [create a site](#create-a-site) are shown,
   filled in with the site's current details. The dialog always starts on
   **General**.
4. Change what you need. The rules are the same as when you create a site.
5. On **Confirm**, click **Save changes**. Click **Cancel** on the first step to
   close without saving.

On the **Address** step, the search box starts with the site's current address,
and the map shows the current pin if there is one. On the **Settings** step, the
field starts with the site's own setting, or with
**Use organization setting (…)** if it has none.

**Afterwards:** the dialog closes, the message "Site saved." appears and the
page shows the new details.

If you changed **When the sales queue is full**, the new value is sent to every
machine at the site that has no setting of its own. For each one, a second
message tells you how that went, the same as for a price change. See
[How slot changes reach the machine](machines.md#how-slot-changes-reach-the-machine).
Machines with a setting of their own are not affected, and neither are machines
that have not been activated yet: they get the setting when they are activated.

**Gotchas**

- Emptying a field and saving removes that detail from the site. This is how you
  remove a contact or an address.
- Deleting the text in the address search box removes the pin when you save,
  even if you did not change anything else on that step.
- If the save fails, the dialog stays open and an error message appears (see
  [Troubleshooting](#troubleshooting)).

---

## Delete a site

Deleting removes the site for good. It cannot be undone, and sites cannot be
archived. You need `site:write`.

A site can only be deleted when **no machines** stand at it. Otherwise the
**Delete** button is not shown. First move every machine to another site: open
the machine, click **Edit**, pick another **Site*** and click **Save changes**.
When the **Machines** card shows 0, the **Delete** button appears.

1. Open the site.
2. Click **Delete**.
3. The dialog asks "Delete *name*?": "The site will be permanently deleted. A
   site cannot be archived the way a product can, so this cannot be undone."
4. Click **Delete site** to confirm, or **Cancel**.

**Afterwards:** the message `"name" deleted.` appears and you are taken back to
the site list.

If someone moves a machine to the site while you have the page open, the delete
is refused with "That site still has machines and cannot be deleted. Move them
to another site first."

```mermaid
flowchart TD
    A([You want to delete a site]) --> B{Machines at<br/>the site?}
    B -- none --> C[Delete site: removed for good]
    B -- one or more --> D[Move each machine to another site<br/>from the machine's Edit dialog]
    D --> B
```

---

## Troubleshooting

| What you see | What it means / what to do |
| --- | --- |
| No **Create Site**, **Edit** or **Delete** button | You do not have `site:write`. Ask an owner or admin. |
| No **Delete** button, but **Edit** is there | Machines still stand at the site. Move them to another site first. |
| "You do not have access to sites." | You do not have `site:read`. Ask an owner or admin. |
| "You do not have permission to create sites." (access-denied page after **Create site**) | Your role was changed and no longer has `site:write`. |
| "You do not have permission to change sites." | Your role does not have `site:write`. |
| "That site still has machines and cannot be deleted. Move them to another site first." | Move the machines to another site, then delete. |
| "That site no longer exists." | Someone deleted it. Go back to the list. |
| **Site not found** | The site was deleted, or the link belongs to another organization. Check that the right organization is selected. |
| "That request could not be read. Reload the page and try again." on a site page | The link or address is broken, for example a cut-off ID. Open the site from the list. |
| "Check the fields and try again." | The server rejected the values. Check the name, email and country code. |
| "Your session has expired. Sign in again." | Sign in again. |
| "This organization does not have an active subscription." | The subscription lapsed while you had the page open. An owner needs to renew it. See [Account and billing](account-and-billing.md#when-a-subscription-lapses). |
| "An unexpected error occurred. Please try again." | Something failed on the server. Try again. If it persists, contact your administrator. |
| **Next** is greyed out | The current step has an error, or the name is empty. Fix the field shown in red. |
| The later step tabs cannot be clicked | An earlier step has an error. On a new site, type a name first. |
| "Address lookup is unavailable right now." | The public address search is down or blocked by your network. Type the address yourself. The site gets no pin. |
| "No addresses found." | Try fewer words, e.g. just the street and town, or type the fields yourself. |
| The pin is in the wrong place | Search again and pick a better suggestion. Typing in the address fields does not move the pin. |
| The site has an address but no map | The address was typed by hand. Pick a suggestion in the address search to add a pin. |
| The country code field stayed empty after picking a suggestion | The suggestion had no two-letter country code. Type it yourself, e.g. `DK`. |
| The map area stays grey or empty | The map images could not be loaded. Check your internet connection and reload. |
| Only "Site saved." after changing **When the sales queue is full** | No activated machine at the site follows the site's setting, or what they do did not change, for example because you picked **Keep selling** while the site already followed an organization on **Keep selling**. |
| **Use organization setting** shows no value in brackets | The organization's setting could not be read, for example because your role lacks `tenant:view`. You can still save; the site then follows whatever the organization's setting is. |

---

## Related guides

- [Machines](machines.md) — adding a machine to a site and moving it to another
- [Dashboard](dashboard.md)
- [Organization settings](organization-settings.md) — what machines do when their sales queue is full
- [Users and roles](users-and-roles.md) — who has `site:read` and `site:write`
- [Getting started](getting-started.md) — signing in, organizations and subscription
- [Products](products.md)
