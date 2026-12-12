# Machine alerts

The **Machine alerts** page is the log of every alert raised for your machines,
open and resolved. Use it to look back at what happened to a machine or a site,
and to find an alert by its message, machine, site, type or date.

---

## Who can use this

| What you want to do | Permission needed | Default roles that have it |
| --- | --- | --- |
| Open the **Machine alerts** page and see the alerts | `alert:read` | owner, admin, operator, viewer |
| Filter by machine, and see the **Go to machines** button | `machine:read` | owner, admin, operator, viewer |
| Filter by site | `site:read` | owner, admin, operator, viewer |
| Resolve an alert (on the dashboard, not on this page) | `alert:resolve` | owner, admin, operator |

- With the default roles, everyone can use the whole page. Only a viewer cannot
  resolve alerts.
- Without `alert:read`, opening the page takes you to the access-denied page
  (**Access denied**) with the message "You do not have access to alerts.".
- Without `machine:read`, the page still opens. Only the **Go to machines**
  button is not shown.
- Roles can be edited, so your organization may have set this up differently.
  See [Users and roles](users-and-roles.md).
- Platform super admins can see the alerts of every organization.
- Your organization needs an active subscription or trial. Without one, opening
  the page takes you to the billing page, as on the other pages (see
  [Getting started](getting-started.md)). Super admins are not affected.
- **Machine alerts** is always listed in the sidebar under **Management**.

---

## Open the page

Do one of these:

![The Machine alerts page](images/machine-alerts.png)

- In the sidebar, open **Management** and click **Machine alerts**.
- On the dashboard, click the **Open alerts** card, or the text of an alert in
  the **Needs attention** list. See [Dashboard](dashboard.md).

The page is titled **Machine alerts** with the text "Every alert reported by your
machines." The **Go to machines** button at the top right opens the machine
list. It is only shown if your role has `machine:read`.

---

## Alert types

Every alert has one of three types. The type is shown as a coloured badge.

| Type | Badge | Raised when | Resolves itself? |
| --- | --- | --- | --- |
| **Offline** | Amber | A machine that was online loses its connection to the platform. | Yes, when the machine connects again. |
| **Error** | Red | A configuration update (new prices, products, stock or settings) did not reach a machine. | Yes, the next time an update reaches that machine. |
| **Tamper** | Orange | Reserved for tampering with a machine. The platform does not raise tamper alerts yet. | — |

### Offline

An **Offline** alert is raised each time a machine goes from online to offline.

- A machine that closes its connection cleanly is offline at once.
- A machine that loses power or network is noticed after about 45 seconds,
  when it stops answering.
- A machine that has never connected (status "Never seen") never gets an
  **Offline** alert.
- The message is "Machine went offline". Most of the time the reason the
  platform's message broker gave is added in brackets, for example "Machine went
  offline (keepalive_timeout)". `keepalive_timeout` means the machine stopped
  answering.
- **Occurred** is the moment the connection dropped.
- A machine that drops its connection several times gets one alert per drop.
- When the machine connects to the platform again, its open **Offline** alerts
  are resolved automatically. **Resolved at** shows when it came back. You can
  also resolve one yourself from the dashboard before that.

### Error

An **Error** alert means a configuration update did not reach the machine. Every
such message starts with "Configuration update did not reach the machine:".

The app sends an update to a machine when you:

- change a product's price (to every machine that sells it at the product's
  price),
- change a slot's price, product or quantity,
- confirm a slot's count,
- change what machines do when their sales queue is full, for the organization,
  a site or a machine (to every machine that follows that setting; see
  [Organization settings](organization-settings.md)),
- or, for super admins, publish a machine layout.

What happens next depends on the machine:

```mermaid
flowchart TD
    A([You save a change]) --> B{Is the machine online?}
    B -- no --> C[No alert now.<br/>The machine fetches the update<br/>when it reconnects]
    C --> D
    B -- yes --> D{What does the machine answer?}
    D -- update applied --> E[No alert.<br/>Open configuration alerts<br/>for the machine are resolved]
    D -- update failed --> F[Error alert:<br/>the machine's own explanation]
    D -- nothing within 180 s --> G{Still online?}
    G -- yes --> H[Error alert:<br/>no answer from the machine within 180 s]
    G -- no --> C
```

| Message | Meaning |
| --- | --- |
| "Configuration update did not reach the machine: *explanation*" | The machine tried to apply the update and reported that it failed. The explanation is the machine's own text. |
| "Configuration update did not reach the machine: the machine reported a failure" | The machine reported a failure but gave no explanation. |
| "Configuration update did not reach the machine: no answer from the machine within 180 s" | The machine was online, but it did not confirm the update within 180 seconds (3 minutes). |

Good to know:

- The person who saved the change also sees a message on screen, such as "The
  update did not reach *machine*. See Alerts.". See
  [Products](products.md#what-happens-on-the-machines-when-you-change-a-price).
- When the machine later confirms any update, all of its open configuration
  alerts are resolved at once. You do not need to resolve them yourself.
- The machine keeps selling at the prices it already has until an update
  reaches it.
- A machine that is busy with a customer finishes the sale before it applies
  an update. That can take up to 2 minutes, which is why the platform waits 3
  minutes for an answer before it raises the alert.

### Tamper

The **Tamper** type is there for alerts about someone tampering with a machine.
No machine event raises it yet. You can still filter on it.

---

## The alert log

The log lists every alert of every machine in your organization, open and
resolved. The newest come first, by when they happened. You cannot change the
order.

### Columns

On a wide screen the log has these columns:

| Column | What it shows |
| --- | --- |
| **Type** | **Tamper**, **Offline** or **Error**, as a coloured badge. |
| **Occurred** | When the alert happened, for example "11.12.2026, 13.05". |
| **Machine** | The machine the alert is about. |
| **Site** | The site the machine stands at. |
| **Status** | **Open** in red, or **Resolved** in grey. |

On a phone each alert is shown as a small card instead: the machine name and the
type badge, the message, and the time and site.

### See the details of an alert

Click an alert to unfold it. Click it again to fold it.

![An alert opened to show its details](images/machine-alerts-expanded.png)

| Detail | What it shows |
| --- | --- |
| **Message** | The full alert message. See [Alert types](#alert-types). |
| **Machine** | The machine's name. |
| **Site** | The site's name. |
| **Status** | **Open** or **Resolved**. |
| **Occurred at** | When the alert happened. |
| **Reported at** | When the platform recorded the alert. |
| **Resolved at** | When it was resolved, or "—" while it is open. |
| **Contact phone** | The contact phone of the site, or "—" if it has none. |
| **Contact email** | The contact email of the site, or "—" if it has none. |
| **Alert ID** | The alert's unique ID. Useful when you report a problem. |

The contact details are the site's current details. Use them to call the
people at the site. They are set on the site. See [Sites](sites.md).

### Loading more alerts

The log loads 50 alerts at a time. Scroll to the bottom to load the next 50. A
spinner shows while they load. When every alert is loaded, the log ends with
"All *n* alerts loaded.".

If nothing matches your search and filters, the log says "No alerts match your
search.".

If the alerts cannot be loaded, the log shows a red message instead, for
example "The alerts could not be loaded. Please try again.". See
[Troubleshooting](#troubleshooting).

---

## Search the log

Type in the box at the top ("Search by message, machine or site..."). The log
shows the alerts whose message, machine name or site name contains what you
typed. Upper and lower case do not matter. The log updates a moment after you
stop typing.

The search works together with the filters: an alert must match both.

---

## Filter the log

![The filter panel](images/machine-alerts-filters.png)

1. Click the filter button (the funnel) to the right of the search box. The
   **Filters** panel opens on the left of the log. On a phone it opens above
   the log.
2. Set one or more filters. The log updates straight away.
3. Click the filter button again to hide the panel. Your filters stay on, and
   the machine and site chips keep their names when you open it again.

The filter button shows a red number when filters are set. The number counts
every value you picked: each machine, each site, each type, and each date.

The panel has four parts. Each part shows how many values are set in it, and a
**Clear** button that clears only that part. **Clear all** at the top clears
every filter. It does not clear the search box.

| Filter | How to use it | Rules |
| --- | --- | --- |
| **Time range** | Pick a **From** day, a **To** day, or both. | Both days are included in full. **To** cannot be before **From**. Days are counted in UTC, so in Denmark a day runs from 01:00 to 00:59 the next night (02:00 to 01:59 in summer). The filter uses the **Occurred** time. |
| **Machines** | Type part of a machine's name or its site's name ("Search machines..."). Pick a machine from the list. Repeat to add more. | Up to 10 matches are listed, with the site name next to each. Remove a machine with the **×** on its chip. |
| **Sites** | Type part of a site's name or city ("Search sites..."). Pick a site from the list. Repeat to add more. | Up to 10 matches are listed, with the city next to each. Remove a site with the **×** on its chip. |
| **Alert type** | Tick **Tamper**, **Offline** and/or **Error**. | |

How filters combine:

- Inside one filter, an alert matches any of the values. Two machines picked
  means alerts from either machine.
- Different filters must all match. A machine and an alert type picked means
  alerts of that type from that machine.
- If you pick both machines and sites, an alert must come from one of the picked
  machines and from one of the picked sites.

In the machine and site lists:

- "Start typing to search." means you have not typed anything yet.
- "No machines found." or "No sites found." means nothing matches what you
  typed.

There is no filter for open or resolved. To see only the open alerts, use the
**Needs attention** list on the [Dashboard](dashboard.md#needs-attention).

---

## Resolve an alert

You cannot resolve alerts on this page. Resolve them from the **Needs
attention** list on the dashboard:

1. Open the [Dashboard](dashboard.md).
2. Find the alert in **Needs attention**.
3. Click **Resolve**. A message confirms "Alert resolved.".

You need `alert:resolve`. By default, owner, admin and operator have it. See
[Resolve an alert](dashboard.md#resolve-an-alert) for the details and the error
messages.

A resolved alert stays in this log with the status **Resolved** and the time in
**Resolved at**. It cannot be reopened.

---

## Live updates

While the page is open, new alerts appear at the top of the log as soon as they
are raised. You do not need to reload.

Good to know:

- A new alert only appears if it matches your search and filters. One that
  does not match is not added; it shows when you change the search or filters
  to include it, or reload the page.
- An alert that arrived live is not listed a second time when you scroll down
  and more alerts load. The count in "All *n* alerts loaded." includes it.
- Other changes do not show live. When an alert is resolved, by you on the
  dashboard, by someone else or automatically, its status here stays **Open**
  until you reload the page.
- Live alerts only reach people whose role has `alert:read`. If your role
  changes, reload the page.
- If the live connection drops, the app reconnects by itself. Alerts raised
  while it was down appear when you reload the page.

---

## Troubleshooting

| What you see | What it means / what to do |
| --- | --- |
| **Access denied** with "You do not have access to alerts." | Your role does not have `alert:read`. Ask an owner or admin. |
| No **Go to machines** button | Your role does not have `machine:read`. The rest of the page works. |
| "No alerts match your search." with no search or filter set | Your organization has no alerts yet. |
| A red message in the log instead of alerts | The alerts could not be loaded. "This organization does not have an active subscription." means the subscription ended while the page was open (see [Account and billing](account-and-billing.md)). "You do not have access to alerts." means your role no longer has `alert:read`. "The alerts could not be loaded. Please try again." is any other failure: reload the page. |
| "No alerts match your search." after searching or filtering | Nothing matches. Click **Clear all** in the **Filters** panel and empty the search box. |
| "No machines found." or "No sites found." | Nothing matches what you typed. If you are sure it exists, your role may not have `machine:read` or `site:read`. |
| No **Resolve** button on this page | That is expected. Resolve alerts from the dashboard. |
| An alert still shows **Open** after you resolved it, or after the machine came back online | This page does not update resolved alerts live. Reload the page. |
| An **Offline** alert stays open after the machine came back | Check the machine's status on the **Machines** page. If it is still **Offline**, the platform has not seen it connect yet; see [At the machine](at-the-machine.md). |
| An **Error** alert disappeared from the dashboard by itself | A later configuration update reached the machine, which resolves its configuration alerts. Here it shows as **Resolved**. |
| A new alert you expected does not appear live | It does not match your search or filters. Clear them, or reload the page. |
| The dates seem off by an hour or two in the **Time range** filter | The filter counts whole days in UTC. Widen the range by a day. |

---

## Related guides

- [Dashboard](dashboard.md) — open alerts, the **Needs attention** list and resolving alerts
- [Machines](machines.md) — machine status, slots and stock
- [Products](products.md) — price changes and the update messages
- [Sites](sites.md) — site contact details
- [Users and roles](users-and-roles.md) — who can see and resolve alerts
- [Super admin](super-admin.md) — publishing a machine layout
- [First-time machine setup](../guides/first-time-setup.md) — bringing a machine online
