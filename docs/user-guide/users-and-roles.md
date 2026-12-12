# Users and Roles

Who can use your organization in VMaaS, and what each person is allowed to do. You invite people by email, give each
member a role, and each role is a named set of permissions.

The app calls your organization a **tenant** in some places (for example "Remove from tenant"). It means the same
thing.

**How it fits together**

- A **member** is a person with a role in your organization. Each member has one role in each organization they
  belong to. The same person can be in several organizations with a different role in each.
- A **role** is a named set of **permissions**. Every organization starts with four roles: **owner**, **admin**,
  **operator** and **viewer**. You can add your own.
- A **permission** unlocks one area or action, for example `machine:write`. The full list is in
  [Permission reference](#permission-reference).
- The server checks the permission on every action. Hidden buttons are only a convenience: if a permission is taken
  away while a page is open, the next save is refused.

Role names are saved in lowercase. Some screens show them with a capital first letter (**Owner**), others in
lowercase (**owner**).

---

## Who can use this

| What you want to do | Permission needed | Default roles that have it |
| --- | --- | --- |
| See **Users** in the sidebar and open the **Members** page | `user:view` | owner, admin, viewer |
| Invite a member | `user:manage` **and** `role:view` | owner, admin |
| Change a member's role | `user:manage` **and** `role:view` | owner, admin |
| Remove a member | `user:manage` | owner, admin |
| See **Roles** in the sidebar and open the **Roles** page | `role:view` | owner, admin |
| Create, edit and delete roles | `role:manage` **and** `role:view` | owner, admin |
| Manage billing (plan, payment method, invoices, cancel) | the **owner** role itself, not a permission | owner |

Roles can be edited, so the last column is only the starting point. Check the **Roles** page for what your
organization has set up.

- **Sidebar:** both pages sit under **Access**. If you can only see one of them, the group shows as a single
  **Access** link that opens that page. A default **viewer**, for example, sees **Access**, which opens **Members**.
- **Subscription:** the **Members** and **Roles** pages need an active subscription or trial. Without one, owners are
  sent to the billing page and everyone else to the locked page. See [Getting started](getting-started.md).
- **Super admins** have every permission in every organization and are never blocked by billing. See
  [Platform super admins](#platform-super-admins).

---

## The Members page

Open it from **Access** > **Users** in the sidebar. The page is titled **Members**: "Everyone with a role in this
tenant." It lists the members of the organization you are working in. Switch organization to see another
organization's members.

![The Members page](images/users.png)

### Columns

| Column | Shows | Sortable |
| --- | --- | --- |
| **Name** | The person's name. Your own row has a **You** badge. | Yes |
| **Email** | The address they sign in with. | Yes |
| **Role** | Their role. You see a dropdown if you can change roles, otherwise a badge. Your own row is always a badge. | Yes, alphabetically by role name |
| **Joined** | The date they became a member, for example `11. dec. 2026`. Changing their role does not change it. | Yes |
| **User ID** | The person's internal ID. Support may ask for it. | No |
| (⋯ menu) | Row actions. See below. | No |

### Search, sort and paging

- **Search:** type in **Search members by name or email...**. It matches any part of the name or email, and capital
  letters don't matter. The list updates shortly after you stop typing and goes back to page 1.
- **Count:** next to the search box you see how many members match, for example `12 members`.
- **Sort:** click a column header to sort by it. Click again to switch between ascending and descending. The list
  starts sorted by **Name**, A to Z.
- **Filter by role:** there is no role filter. Sort by **Role** to group members by role.
- **Paging:** under the table, choose **Rows per page** (10, 20, 30 or 50; 10 by default). The table shows
  `Page 1 of 3` and has buttons for the previous and next page. On wide screens there are also first-page and
  last-page buttons.
- **Columns:** click **Columns** to show or hide **Name**, **Email**, **Role**, **Joined** and **User ID**. Your
  choice is remembered in this browser.
- The page, page size, search text and sort order are kept in the address bar. You can bookmark or share the view,
  and a reload keeps it.

If nothing matches your search, the table shows **No results.** While a page loads, you see a spinner in the table.
If the list cannot load, a red message appears above the table and as a pop-up (see
[Troubleshooting](#troubleshooting)).

### Row actions

Click **⋯** at the end of a row to open the **Actions** menu:

![The row actions menu for another member](images/users-row-menu.png)

| Action | What it does | Who sees it |
| --- | --- | --- |
| **Copy user ID** | Copies the person's user ID to your clipboard. No message is shown. | Everyone on the page |
| **Copy email** | Copies the person's email address to your clipboard. No message is shown. | Everyone on the page |
| **Remove from tenant** | Removes the person from the organization. See [Remove a member](#remove-a-member). | `user:manage`, never on your own row |

### Pending invitations are not listed

The Members page only lists people who have accepted. Invitations that are waiting for an answer are not listed for
you anywhere in the app, and there is no way to withdraw one. An unanswered invitation simply expires after 7 days. To
resend an invitation or change its role, invite the same address again (see
[Invite the same address again](#invite-the-same-address-again)).

---

## Invite a member

You invite people by email address. They do **not** need a VMaaS account yet: if they have none, they create one
from the link in the email. The dialog says so too: "Invite someone to this tenant by email."

![Inviting a member](images/users-invite.png)

1. Open **Access** > **Users**.
2. Click **Invite member** at the top right. If you don't see it, you are missing `user:manage` or `role:view`.
3. Enter the person's **Email**.
4. Choose a **Role**.
5. Click **Send invitation**.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Email** | Yes | Must be a valid email address ("Enter a valid email address"). | Saved in lowercase. The person must sign in with exactly this address to accept. |
| **Role** | Yes | One of your organization's roles ("Select a role"). | Every role is offered, **owner** included. |

### What happens next

- The pop-up says "Invitation sent to *address*." and the dialog closes.
- The person gets an email with the subject "You have been invited to join *your organization* on VMaaS". It says
  who invited them and with which role, and has a **View invitation** button. The footer shows when it expires (in
  UTC).
- The invitation is valid for **7 days** from when it was sent.
- The Members page does not change yet. The person appears there, with the role from the invitation, once they
  accept.
- The invitation and its email go out together. If the email cannot be sent, nothing is saved and you see an error
  under the form (see [Troubleshooting](#troubleshooting)). It is safe to try again.

### Someone who already has an account, or not

| The person... | What happens |
| --- | --- |
| Already has a VMaaS account with that address | The invitation is linked to their account straight away. They can open it from the email. If they belong to no organization yet, it is also listed on their setup screen. |
| Has no account yet | The email link asks them to sign in. They choose to sign up, using the invited address, and are brought back to the invitation afterwards. |
| Is already a member of your organization | Nothing is sent. The form shows "*address* is already a member of this tenant." under **Email**. Change their role instead. |
| Has an account under a different address | They must sign in with the invited address. Signed in as someone else, they see "This invitation is for a different account" and a button to sign in as the invited address. |

### Invite the same address again

Inviting an address that already has an open invitation does not create a second one. It updates that invitation:

- the role becomes the one you just picked,
- the 7 days start again,
- the person gets a new email.

Use this to resend a lost email, correct the role, or renew an expired invitation. Tell the person to use the newest
email.

### What the invited person sees

```mermaid
flowchart TD
    A([You click Send invitation]) --> B{Email sent?}
    B -- no --> X[Nothing is saved.<br/>Try again]
    B -- yes --> C[Person gets the email.<br/>Valid for 7 days]
    C --> D[Clicks View invitation]
    D --> E{Signed in?}
    E -- no --> F[Signs in, or signs up<br/>with the invited address]
    F --> G
    E -- yes --> G{Signed in as the<br/>invited address?}
    G -- no --> H[This invitation is for a<br/>different account]
    G -- yes --> I{Still valid?}
    I -- expired --> J[Invitation expired.<br/>Invite them again]
    I -- yes --> K[Accept invitation or Decline]
    K -- Accept --> L([Member, with the role<br/>from the invitation])
```

The invitation page shows the organization, the role, the invited address and the expiry date, with
**Accept invitation** and **Decline**. Accepting makes them a member and switches them into your organization.
[Getting started](getting-started.md) describes this from the invited person's side.

---

## Change a member's role

1. Open **Access** > **Users**.
2. Find the member. Use the search box if the list is long.
3. In the **Role** column, open the dropdown and pick the new role.

The change is saved as soon as you pick. There is no **Save** button and no confirmation. The pop-up says
"Role updated successfully".

- The new permissions apply on the server straight away. The member's menus and buttons update the next time their
  page loads.
- You cannot change your own role. Your row shows a badge, not a dropdown. Ask another member who can manage members.
- If the change fails, a pop-up says why and the dropdown goes back to the role that is saved. See
  [Troubleshooting](#troubleshooting).
- You cannot change the role of the **last owner**. The pop-up then says "The last owner's role cannot be changed.
  Make another member an owner first." Changing an owner's role is allowed while at least one other owner remains.
- The table is not re-sorted until you reload.

> **Careful with the owner role.** Anyone who can manage members can make another member an **owner**, and an owner
> can manage billing.

---

## Remove a member

1. Open **Access** > **Users**.
2. Click **⋯** on the member's row.
3. Click **Remove from tenant**.

There is no confirmation step. The member is removed as soon as you click.

- The pop-up says "Member removed." and the list refreshes.
- The person loses access to your organization straight away. The next page they open sends them to choose another
  organization, or to create one if they have none.
- Their VMaaS account is not deleted. They keep their other organizations. To add them back, invite them again.
- You cannot remove yourself. **Remove from tenant** never appears on your own row. There is no "leave organization"
  option, so ask another member who can manage members.
- You cannot remove the **last owner**. The pop-up then says "The last owner cannot be removed. Make another member
  an owner first." Removing an owner is allowed while at least one other owner remains.

---

## The Roles page

Open it from **Access** > **Roles**. The page is titled **Roles**: "Manage roles and the permissions granted to each
one."

![The Roles page with the four default roles](images/roles.png)

Each role is a card. The card shows the role's name and one badge per permission it grants, for example
`machine:read`. A role with no permissions shows **No permissions**.

If you have `role:manage` you also see:

- a **New role** button at the top right,
- a pencil (edit) and a bin (delete) button on every card except **owner**.

### The default roles

Every organization is created with these four roles:

| Role | What it can do out of the box | Can it be changed? |
| --- | --- | --- |
| **owner** | Everything, including billing and changing the organization's settings. The person who creates the organization becomes its first owner. | No. The owner card has no edit or delete button, and the server refuses both. |
| **admin** | Every permission except `tenant:manage`. In practice everything an owner can do, except billing and changing the organization's settings. An admin can still give a site or a machine a setting of its own. | Yes: rename, change permissions, delete when unused. |
| **operator** | Day-to-day work: see machines, sites, products, sales, alerts and the organization's settings; edit slots and stock; resolve alerts. No access to **Users** or **Roles**. | Yes. |
| **viewer** | Read-only: machines, sites, products, sales, alerts, the organization's settings and the member list. | Yes. |

The [Permission reference](#permission-reference) lists exactly which permissions each default role starts with.

---

## Create a custom role

![Creating a role](images/roles-new.png)

1. Open **Access** > **Roles**.
2. Click **New role**. The **Create role** dialog opens: "Name the role and pick the permissions it should grant."
3. Type a **Name**, for example `manager`.
4. Tick the permissions the role should grant. They are grouped by area: **Tenant**, **User**, **Role**, **Machine**,
   **Site**, **Product**, **Slot**, **Sale**, **Alert**.
5. Click **Create role**.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Name** | Yes | Cannot be blank ("Name is required"). Must not match another role in the organization ("A role with this name already exists."). | Spaces at the ends are removed and the name is saved in lowercase, so `Shift Lead` becomes `shift lead`. |
| **Permissions** | No | Any combination. A role with none is allowed. | See [Permission reference](#permission-reference) for what each one unlocks. |

Afterwards the pop-up says "Role created.", the dialog closes and the new card appears. The role is now offered in
**Invite member** and in the **Role** dropdown on the Members page (reload that page if it was already open).

Errors appear in red inside the dialog, above the buttons. The dialog stays open so you can fix them.

---

## Edit a role

You can rename a role, change its permissions, or both. The **owner** role cannot be edited.

1. Open **Access** > **Roles**.
2. Click the pencil button on the role's card. The **Edit *role*** dialog opens: "Rename the role or change the
   permissions it grants."
3. Change the **Name** and tick or untick permissions. The field rules are the same as for
   [Create a custom role](#create-a-custom-role).
4. Click **Save changes**.

The pop-up says "Role saved." and the card updates.

- The new permissions apply to **every member with this role** straight away. Their menus update the next time
  their page loads.
- Open invitations for this role keep pointing to it. The person gets the role as it is when they accept.
- Renaming does not affect who has the role.
- Be careful when editing a role you hold yourself. Untick `role:view` on your own role and you can no longer open
  this page; untick `role:manage` and you can no longer change roles. Owners cannot lock themselves out, because the
  owner role cannot be edited.

---

## Delete a role

1. Open **Access** > **Roles**.
2. Click the bin button on the role's card.
3. The dialog asks **Delete *role*?**: "This role will be permanently deleted. Roles still assigned to members cannot
   be deleted."
4. Click **Delete role**, or **Cancel** to keep it.

The pop-up says "Role deleted." and the card disappears. There is no undo.

- **A role that any member has cannot be deleted.** The pop-up then says "This role is assigned to members and
  cannot be deleted". Give those members another role first.
- **A role that an open invitation uses cannot be deleted either.** The pop-up then says "This role is used by
  pending invitations and cannot be deleted". Open invitations are not listed anywhere (see
  [Pending invitations are not listed](#pending-invitations-are-not-listed)), so either invite the same addresses
  again with another role, which moves their invitations to that role, or wait until the invitations expire, 7 days
  after they were sent.
- The **owner** role cannot be deleted. Its card has no bin button.
- The default **admin**, **operator** and **viewer** roles can be deleted like any other role, once nobody has them.

---

## Permission reference

Every permission you can tick in the role editor, and exactly what it unlocks in the app.

**Machines**, **Products**, **Sites**, **Sales** and **Machine alerts** appear in the sidebar for everyone. Opening one
without its read permission shows the [access denied page](#the-access-denied-page). **Settings**, like **Users** and
**Roles**, only appears with its permission. The dashboard simply leaves out the sections you are not allowed to see.

| Permission | What it unlocks | Default roles |
| --- | --- | --- |
| `tenant:manage` | Changing the organization's settings on the **Settings** page, such as what machines do when their sales queue is full. Without it that page is read-only. Needs `tenant:view` as well to reach the page. It does **not** give billing access: billing follows the **owner** role. | owner |
| `tenant:view` | **Settings** in the sidebar and the **Organization settings** page, read-only. Also fills in the organization's value in **Use organization setting (…)** when you create a site. | owner, admin, operator, viewer |
| `user:view` | **Users** in the sidebar and the **Members** page: names, emails, roles, join dates and user IDs. | owner, admin, viewer |
| `user:manage` | On the Members page: **Remove from tenant**, and (together with `role:view`) **Invite member** and the **Role** dropdown. | owner, admin |
| `role:view` | **Roles** in the sidebar and the **Roles** page. Also needed for **Invite member** and the **Role** dropdown on the Members page, which list your roles. | owner, admin |
| `role:manage` | **New role**, and editing and deleting roles (except **owner**). Needs `role:view` as well to reach the page. | owner, admin |
| `machine:read` | The **Machines** list and each machine's page, including its slots and stock. On the dashboard: the **Machines online**, **Needs service** and **Slots to restock** cards and the **Restock queue**. On **Machine alerts**: the **Go to machines** button. | owner, admin, operator, viewer |
| `machine:write` | **Claim machine** (adding a machine with its setup code), and editing and deleting machines, including the machine's own **When the sales queue is full** setting. | owner, admin |
| `site:read` | The **Sites** list and each site's page. The site search when you place a machine, and the site filter on **Machine alerts**. | owner, admin, operator, viewer |
| `site:write` | **Create Site**, and editing and deleting sites, including the site's own **When the sales queue is full** setting. | owner, admin |
| `product:read` | The **Products** list and each product's page. The product search in **Edit slot**. | owner, admin, operator, viewer |
| `product:write` | **Create Product**, and editing, archiving, unarchiving and deleting products. | owner, admin |
| `slot:manage` | **Edit slot**: which product a slot sells, its stock and its price, and confirming a stock count. Without this permission **Edit slot** is not shown. | owner, admin, operator |
| `sale:read` | The **Sales** page. On the dashboard: the revenue cards, the **Sales** summary and the sales map. | owner, admin, operator, viewer |
| `sale:refund` | Nothing yet. The app has no refund feature. | owner, admin |
| `alert:read` | The **Machine alerts** page, including new alerts that appear live. On the dashboard: the **Open alerts** card and the **Needs attention** list. | owner, admin, operator, viewer |
| `alert:resolve` | The **Resolve** button on alerts in the dashboard's **Needs attention** list. | owner, admin, operator |

---

## The organization owner and billing

Billing is not controlled by a permission. It belongs to members whose role is the **owner** role.

- Only owners can start or change the subscription, open the payment-method portal, cancel, and see invoices. Other
  members who try see "Only an owner can change billing for this organization." or "Only an owner can view the
  billing history for this organization."
- A custom role with every permission ticked still cannot manage billing. Neither can `tenant:manage`, which only
  lets a role change the organization's settings.
- When the subscription is not active, owners are sent to the billing page to fix it. Everyone else sees a locked
  page saying an owner needs to reactivate billing.
- The person who creates the organization is its first owner. You can have several owners: invite someone as
  **owner** or change a member's role to **owner**.
- The last owner cannot be removed and their role cannot be changed, so an organization always has at least one
  owner. Make another member an owner first.

[Account and billing](account-and-billing.md) covers the billing screens.

---

## Platform super admins

A super admin is a person who runs the VMaaS platform itself. It is a setting on their user account, not a role.
Nobody can grant or remove it from the **Members** or **Roles** pages; it is set up by whoever operates the platform.

A super admin:

- sees **every organization** on the platform in the organization switcher,
- has **every permission** in every organization, whatever roles exist there,
- is never stopped by billing, and counts as an owner for billing in every organization,
- does **not** appear on an organization's **Members** page unless they were also invited as a normal member, so they
  never count towards the "last owner" rule,
- sees an extra **Super admin** section in the sidebar (**Set up machines**) and an **Edit layout** button on machine
  pages. See [Super admin](super-admin.md).

Anyone else who opens a super admin page gets the access denied page with "Only super admins have access to this
page."

---

## The Permissions page

The app has a **Permissions** page address, but it is an empty placeholder: it shows only the heading
**Permissions**. It is not linked from the sidebar. Use the [Roles page](#the-roles-page) to see which permissions
each role has.

---

## The access denied page

When you open a page or try an action you do not have permission for, you land on an access denied page. The
sidebar stays, so you can carry on elsewhere.

![The access denied page](images/forbidden.png)

- The title is **Access denied**.
- Under it, a sentence says what you were denied, or "You don't have access to this page." if no reason was given.
- **Back to dashboard** takes you to the dashboard.

If your session has expired you are sent to the sign-in page instead.

| Reason shown | Why you got here |
| --- | --- |
| "You do not have access to members." | You opened **Members** without `user:view`. |
| "You do not have permission to change members." | You tried to remove a member without `user:manage`, for example because your role changed while the page was open. |
| "You do not have access to roles." | You opened **Roles** without `role:view`. |
| "You do not have access to machines." | You opened **Machines** or a machine's page without `machine:read`. |
| "You do not have access to sites." | You opened **Sites** or a site's page without `site:read`. |
| "You do not have access to products." | You opened the **Products** list without `product:read`. |
| "You do not have access to products." | You opened a product's page without `product:read`. |
| "You do not have access to sales." | You opened **Sales** without `sale:read`. |
| "You do not have permission to create products." | The server refused to save a product. You are missing `product:write`. |
| "You do not have permission to create sites." | The server refused to save a site. You are missing `site:write`. |
| "You do not have permission to claim machines." | The server refused to add a machine. You are missing `machine:write`. |
| "Only super admins have access to this page." | You opened a super admin page. |
| "You do not have access to alerts." | You opened **Machine alerts** without `alert:read`. |
| "You do not have access to the organization's settings." | You opened **Settings** without `tenant:view`. |
| "You don't have access to this page." | No specific reason was given. |

To get access, ask an owner or admin to give you a role with the permission you need, or to add the permission to
your role.

---

## Troubleshooting

| What you see | What it means / what to do |
| --- | --- |
| No **Users** or **Roles** in the sidebar | You have neither `user:view` nor `role:view`. Ask an owner or admin. |
| The sidebar shows **Access** as a single link | You can see only one of the two pages. It opens that page. |
| No **Invite member** button | You need both `user:manage` and `role:view`. |
| The **Role** column shows a badge, not a dropdown | You need both `user:manage` and `role:view`. Your own row is always a badge. |
| No **Remove from tenant** in the row menu | You need `user:manage`. It never appears on your own row. |
| "*address* is already a member of this tenant." under **Email** | That person is already in the organization. Change their role instead. |
| "We could not email the invitation to *address*, so nobody was invited. Please try again." | The email could not be sent, so nothing was saved. Check the address and try again later. |
| "That role no longer exists. Reload the page and try again." | The role you picked was deleted after the page loaded. Reload and pick another role. |
| "You do not have permission to invite members." | Your permissions changed while the page was open. Reload the page. |
| The invited person never got the email | Ask them to check spam. Invite the same address again to send a new email and restart the 7 days. |
| The invited person sees "Invitation expired" | More than 7 days have passed. Invite the same address again. |
| The invited person sees "Invitation not found" | The link is wrong or out of date. Invite them again and ask them to use the newest email. |
| The invited person sees "This invitation is for a different account" | They are signed in with another address. They must sign in with the invited address. |
| "The last owner's role cannot be changed. Make another member an owner first." | That member is the only owner. Make another member an owner first, then change this one. The dropdown goes back to **owner**. |
| "The last owner cannot be removed. Make another member an owner first." | That member is the only owner. Make another member an owner first. |
| "Unknown role: *name*" after changing a role | That role was deleted after the page loaded. Reload the page and pick another role. |
| Pop-up "You do not have permission to change members." on the Members page | The server says you lack `user:manage`, for example because your role changed while the page was open. Reload the page. |
| "That member could not be changed. Reload the page and try again." | The role change or removal failed for a reason the server did not explain. Reload the page and try again. |
| "You do not have access to members." above the member list | Your permission to see members was removed. Reload the page. |
| "Your session has expired. Sign in again." | Sign in again. |
| "An unexpected error occurred. Please try again." | A server error. Try again in a moment. |
| "That request could not be read. Reload the page and try again." | Reload the page. If you edited the address by hand, remove the extra parts. |
| "A role with this name already exists." | Pick another name. Names are compared in lowercase, so `Manager` and `manager` clash. |
| "Name is required" | Type a role name. |
| "A role with that name already exists" | Someone else created a role with that name after the page loaded. Pick another name. |
| "This role is assigned to members and cannot be deleted" | Give those members another role first. |
| "This role is used by pending invitations and cannot be deleted" | Invite those addresses again with another role, or wait until the invitations expire (7 days after they were sent). |
| "That role no longer exists." | Someone else deleted the role. Reload the page. |
| "You do not have permission to manage roles." | You lack `role:manage`, or it was removed while the page was open. |
| "Check the fields and try again." | The server rejected the role. Check the name and try again. |
| "Error fetching roles: …" on the Roles page | The roles could not be loaded. Reload the page. |
| A member still sees old menus after a role change | Their pages update on the next load. Ask them to reload. |
| **Access denied** page | You lack a permission. See [The access denied page](#the-access-denied-page). |

---

## Related guides

- [User guide index](README.md)
- [Getting started](getting-started.md): signing up, accepting an invitation, switching organization, billing lock
- [Account and billing](account-and-billing.md): plan, payment method and invoices (owners only)
- [Dashboard](dashboard.md)
- [Machines](machines.md)
- [Products](products.md)
- [Sites](sites.md)
- [Sales](sales.md)
- [Machine alerts](machine-alerts.md)
- [Organization settings](organization-settings.md)
- [Super admin](super-admin.md)
