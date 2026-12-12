# Organization Settings

The **Settings** page holds the settings that apply to every site and machine in your organization. Today there is
one: what a machine does when it has been offline so long that its queue of unsent sales is full.

A site or a single machine can override the organization's setting. This guide explains the setting, how the three
levels fit together, and who can change what.

---

## Who can use this

| What you want to do | Permission needed | Default roles that have it |
| --- | --- | --- |
| See **Settings** in the sidebar and open the **Organization settings** page | `tenant:view` | owner, admin, operator, viewer |
| Change the organization's settings | `tenant:manage` | owner |
| Give a site its own setting | `site:write` | owner, admin |
| Give a machine its own setting | `machine:write` | owner, admin |
| See which setting a site or a machine follows | `site:read`, `machine:read` | owner, admin, operator, viewer |

Roles can be edited, so the last column is only the starting point. See [Users and roles](users-and-roles.md).

- Without `tenant:view`, **Settings** is not in the sidebar. Opening the page anyway shows the access denied page with
  "You do not have access to the organization's settings."
- With `tenant:view` but without `tenant:manage`, the page is read-only. Among the default roles only the **owner** has
  `tenant:manage`, so an admin can give a site or a machine its own setting but cannot change the organization's.
- `tenant:manage` does not give access to billing, which follows the **owner** role. See
  [Users and roles](users-and-roles.md#the-organization-owner-and-billing).
- Like every page except **Account**, this page needs an active subscription or trial. See
  [Getting started](getting-started.md).
- Platform super admins have every permission and can change the settings of every organization.

---

## The Settings page

Click **Settings** in the sidebar, below **Access**. The page is titled **Organization settings**: "Settings for every
site and machine in the organization. A site or a machine can override them."

![The Organization settings page, as the owner sees it](images/organization-settings.png)

The page has one card, **When the sales queue is full**: "What a machine does when it has been offline so long that
its queue of unsent sales is full. Sites and machines follow this unless they have a setting of their own."

| Part | Shows |
| --- | --- |
| The dropdown | **Keep selling** or **Stop selling**. The organization always has one of the two. There is no empty choice and no "use … setting" choice, because there is no level above it. |
| The text under it | What the chosen value does, and "The queue only fills after about 240 sales without a connection." |
| **Save** | Saves the change. Greyed out until the dropdown shows a value other than the saved one. |

While the card loads, you see "Loading settings...". Members who may not change the setting see the card read-only,
see [If you cannot change it](#if-you-cannot-change-it).

---

## When the sales queue is full

Every machine keeps the sales it has made but not yet sent to VMaaS in a queue in its own memory. A machine that is
online sends each sale within seconds, so its queue stays nearly empty. A machine that is offline keeps selling, and
the queue grows. It holds about 240 sales, so it only fills after a long time without a connection.

When the queue is full, the machine does what this setting says:

| Value | What the machine does | What it means for you |
| --- | --- | --- |
| **Keep selling** (the default) | "The machine keeps selling and deletes the oldest unsent sale to make room. That sale never reaches VMaaS." Nothing unusual shows on the display. | Customers can still buy. Deleted sales are missing from the **Sales** page and the dashboard, and the quantities in the app are not lowered for them. |
| **Stop selling** | "The machine shows OUT OF SERVICE until it has sent its queued sales. A customer who has already put money in still gets the item." | No sale is lost, but the machine turns customers away until it is back online. |

Good to know:

- With **Stop selling**, a customer who picks a slot sees `OUT OF SERVICE` / `sales queue full` for 4 seconds. No sale
  starts and no coin is taken. The machine sells again by itself as soon as it is back online and has sent a few of
  its queued sales. Nobody has to do anything at the machine.
- A customer who has already put money in always gets the item, because the machine cannot hand coins back. If the
  queue is full, that sale makes room by deleting the oldest unsent sale, whichever value is chosen.
- Under both values the machine's own stock count goes down with every item it delivers, so `Sold out` stays right
  on the machine.
- The setting reaches a machine like a price change. A machine that is offline only gets a new value when it
  reconnects, so changing the setting does nothing for a machine whose queue is already full.
- Choose **Keep selling** if you would rather keep machines earning and can live without the record of the oldest
  sales. Choose **Stop selling** if every sale must be on record, for example for your accounts or stock counts.

What customers see at the machine is described in
[At the machine](at-the-machine.md#when-the-sales-queue-is-full).

---

## Organization, site and machine

The setting exists at three levels. A machine uses the nearest level that has a value of its own:

```mermaid
flowchart TD
    M{Does the machine have<br/>a setting of its own?} -- yes --> MU[The machine's setting]
    M -- no --> S{Does its site have<br/>a setting of its own?}
    S -- yes --> SU[The site's setting]
    S -- no --> O[The organization's setting]
```

| Level | Where you set it | Choices | Where you see it |
| --- | --- | --- | --- |
| Organization | The **Settings** page | **Keep selling**, **Stop selling** | This page |
| Site | **Create Site** or **Edit**, step **Settings**. See [Sites](sites.md#step-4-settings). | **Use organization setting (…)**, **Keep selling**, **Stop selling** | The site's page, card **When the sales queue is full** |
| Machine | **Edit** on the machine's page. See [Machines](machines.md#edit-a-machine). | **Use site setting (…)**, **Keep selling**, **Stop selling** | The machine's page, tab **Settings** |

**What "Use … setting" means.** **Use organization setting** and **Use site setting** mean that the site or machine
has no setting of its own and follows the level above it, also when that level changes later. The brackets show what
that level says right now, for example **Use site setting (Stop selling)**. Choosing **Keep selling** or
**Stop selling** instead gives the site or machine a value of its own, and later changes higher up no longer affect
it. To make it follow again, choose the **Use … setting** option and save.

The site's page and the machine's **Settings** tab say where the value comes from: "Set on this site",
"Follows the organization setting", "Set on this machine" or "Follows the site setting".

For example, the organization is on **Keep selling** and the site *Fitness Centre* is set to **Stop selling**. A
machine at *Fitness Centre* that is on **Use site setting (Stop selling)** stops selling when its queue is full, and
its **Settings** tab says "Follows the site setting". Machines at every other site keep selling.

---

## Change the organization's setting

You need `tenant:manage`. Among the default roles, only the owner has it.

1. Click **Settings** in the sidebar.
2. In **When the sales queue is full**, pick **Keep selling** or **Stop selling**. The text under the dropdown changes
   to describe your choice.
3. Click **Save**.

**What happens next**

- The pop-up says "Settings saved." and **Save** is greyed out again.
- The new value is sent to every machine that follows the organization: machines with no setting of their own, at a
  site with no setting of its own. Machines that have their own setting, or whose site has one, are not affected.
- For each machine it is sent to, a second message tells you how that went, the same as for a price change:
  "Sending the update to *machine*…", then "The update is live on *machine*.", or "*machine* is offline. It will be
  updated the next time it comes online." See
  [How slot changes reach the machine](machines.md#how-slot-changes-reach-the-machine).
- A machine that has not been activated yet gets nothing now. It receives the setting that applies to it when it is
  activated.
- If only "Settings saved." appears, no activated machine follows the organization's setting.

The setting only changes what a machine does once its queue is full. A machine that is selling normally carries on
exactly as before.

---

## If you cannot change it

Members without `tenant:manage` see the same card, read-only:

![The read-only view for a member who is not the owner](images/organization-settings-read-only.png)

- The current value in large type, what it does, and "The queue only fills after about 240 sales without a
  connection."
- A lock with "Only the organization's owner can change this."

Ask an owner to change it. With `site:write` or `machine:write` you can still give a site or a machine a setting of
its own, see [Organization, site and machine](#organization-site-and-machine).

---

## Troubleshooting

| What you see | What it means / what to do |
| --- | --- |
| No **Settings** in the sidebar | Your role lacks `tenant:view`. Ask an owner or admin. |
| **Access denied** with "You do not have access to the organization's settings." | You opened the page without `tenant:view`. |
| "Only the organization's owner can change this." and no **Save** button | Your role lacks `tenant:manage`. Ask an owner. |
| **Save** is greyed out | The dropdown shows the saved value. Pick the other one. |
| "Only the organization's owner can change its settings." | The server refused the change because your role lacks `tenant:manage`, for example because it was changed while the page was open. Reload the page. |
| "The organization has no active subscription, so its settings cannot be shown." or "… cannot be changed." | The subscription lapsed while you had the page open. An owner needs to renew it. See [Account and billing](account-and-billing.md#when-a-subscription-lapses). |
| "That organization no longer exists." | The organization was deleted while you had the page open. |
| "Check the setting and try again." | The server refused the value. Reload the page and try again. |
| "That request could not be read. Reload the page and try again." | Reload the page. |
| "Your session has expired. Sign in again." | Sign in again. |
| "An unexpected error occurred. Please try again." | Something failed on the server. Try again in a moment. |
| A machine does not follow the new value | The machine or its site has a setting of its own, which wins. Check the machine's **Settings** tab and the site's page. |
| A machine shows `OUT OF SERVICE` / `sales queue full` | It has been offline so long that its queue is full, and it follows **Stop selling**. A new value does not reach it while it is offline. Get it back online; it sells again by itself. See [At the machine](at-the-machine.md#when-the-sales-queue-is-full). |
| "*machine* is offline. It will be updated the next time it comes online." | The new value waits for the machine. Nothing else to do. |
| "The update did not reach *machine*. See Alerts." | The machine refused the update or did not answer within 3 minutes. Check [Machine alerts](machine-alerts.md). |

---

## Related guides

- [Sites](sites.md) – giving a site its own setting
- [Machines](machines.md) – giving a machine its own setting, and the **Settings** tab
- [At the machine](at-the-machine.md) – what customers see when the sales queue is full
- [Users and roles](users-and-roles.md) – who has `tenant:view` and `tenant:manage`
- [Sales](sales.md) – where sales that reach VMaaS are listed
- [User guide index](README.md)
