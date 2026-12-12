# Account and Billing

The **Account** page is where you manage your own profile — your name and your
password — and where an owner sees and manages the open organization's
subscription, payment method and invoices.

Open it from the account menu at the bottom of the sidebar: click your name, then
**Account**. While your organization is on a trial, the **Trial** badge at the top of
the sidebar also opens it.

---

## Who can use this

Your profile is your own. Everything on the **Subscription** and **Invoices** tabs
is about the **organization that is currently open**, not about you — if you
belong to several organizations, switch to the right one first (see
[Getting started](getting-started.md#switch-organization)).

| Action | Who can do it |
| --- | --- |
| Open the Account page | Any signed-in user, at any time — also without an organization, and also when the organization's subscription has lapsed. |
| Change your name and password | You, for your own account. |
| See the plan, its status and dates | Every member of the open organization. |
| **Manage subscription** (payment method, billing details) | Members with the **owner** role. |
| See invoices | Members with the **owner** role. |
| Cancel the subscription, choose a plan | Members with the **owner** role. |

Billing goes by the role named **owner** itself, not by a permission. Giving
another role every permission, including `tenant:manage`, does not let it manage
billing. An organization can have more than one owner. Platform super admins
count as owners of every organization.

---

## The Account page

The page is headed **Account** and has three tabs:

![The Overview tab of the Account page](images/account-overview.png)

| Tab | Contains |
| --- | --- |
| **Overview** | The **Profile** card: your email, your name and your password. |
| **Subscription** | The plan card and the **Manage your subscription** card. |
| **Invoices** | The **Invoices** card: the organization's paid invoices. |

The page always opens on **Overview**.

---

## Change your name

1. On the **Overview** tab, find **Name** in the **Profile** card.
2. Type the new name.
3. Click **Save name**. The button is greyed out until you change something.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Name** | Yes | 1–100 characters. Spaces at the start and end are removed. | Shown in the sidebar, on the Users page and on invitations you send. |

**What happens next**

- A `Name saved.` toast appears and the field keeps the new name.
- The sidebar may keep showing your old name until you reload the page.

---

## Change your password

The **Password** section of the **Profile** card has three fields without labels.

1. Type your current password in the field marked *Current password*.
2. Type the new password in *New password* and again in *Confirm new password*.
3. Click **Change password**.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| *Current password* | Yes | — | Must be your current password. |
| *New password* | Yes | 8–128 characters. | |
| *Confirm new password* | Yes | Must match *New password*. | |

If something is wrong with the fields, a toast tells you the first problem:
`Current password is required`, `New password must be at least 8 characters`,
`Please confirm your new password` or
`New password and confirmation do not match`.

**What happens next**

- A `Password successfully changed!` toast appears and the fields are cleared.
- You stay signed in here. You are signed out in every other browser and device,
  and have to sign in there again with the new password.

**Gotchas**

- If you have forgotten your current password, sign out and use
  **Forgot your password?** on the login page instead — see
  [Getting started](getting-started.md#reset-a-forgotten-password).
- An account created with **Sign up with GitHub** has no VMaaS password, so this
  form does not work for it.

---

## What you cannot change here

- **Email.** It is shown at the top of the **Profile** card but cannot be edited.
  There is no way to change your email address in the app.
- **Profile picture.** The sidebar shows a standard picture (or your initials).
  Uploading your own is not available.

---

## See your plan

The **Subscription** tab starts with a card for the open organization's plan.

![The Subscription tab](images/account-subscription.png)

- The **title** is the plan — **Monthly** or **Yearly** — or **No plan yet** if
  no subscription has been bought, or if Stripe bills a price VMaaS does not
  recognise.
- Next to it is a **status** badge.
- Underneath: "What this organization is being billed for." and the dates.

| Status | Meaning | Can members use the app? |
| --- | --- | --- |
| **Not started** | No subscription has been bought yet. | No |
| **Trial** | The free trial is running. | Yes, until the trial ends |
| **Active** | Paid up. | Yes |
| **Past due** | The last payment failed. | No |
| **Unpaid** | There are unpaid invoices on the organization. | No |
| **Canceled** | The subscription has ended. | No |
| **Incomplete** | Checkout was started but never completed. | No |

| Date row | When it shows | Meaning |
| --- | --- | --- |
| **Trial ends** | During a trial | The day the free trial ends and the first payment is taken. |
| **Renews** | While the subscription will continue | The end of the current period, when the next payment is taken. During a trial this is the same day as **Trial ends**. |
| **Access ends** | After the subscription was cancelled | The last day the organization can use the app. |
| "No billing period has started yet." | Before the first checkout | — |

A cancelled subscription keeps its **Active** or **Trial** badge until it actually
ends; the **Access ends** row is what tells you it will not renew.

The card can lag up to a minute behind Stripe. If you have just paid, cancelled or
changed something on Stripe's pages, reload after a moment.

If you have no organization open, the card says **Current plan** — "No
organization is open, so there is no plan to show."

If it says **Current plan** — "Your billing state could not be loaded. Please
refresh the page." — VMaaS could not read the billing state. Reload the page.

---

## Update your payment method

The **Manage your subscription** card — "Update your billing information, payment
method, and subscription through Stripe's secure portal." — takes you to Stripe's
customer portal. VMaaS never sees or stores your card details.

1. On the **Subscription** tab, click **Manage subscription**.
2. You leave VMaaS for Stripe's portal. Change the card or your billing details
   there.
3. Use the portal's link back to return to the Account page.

Changes you make in the portal reach VMaaS automatically within a few seconds.

**Gotchas**

- Only owners can open the portal. Anyone else gets
  `Only an owner can change billing for this organization.`
- The portal only works once the organization has been through checkout at least
  once. Before that you get
  `This organization has no billing details to manage yet.` — choose a plan first
  (see [Getting started](getting-started.md#choose-a-plan-and-pay)).
- The portal is meant for your card and billing details. What else it offers is
  set up by whoever runs your VMaaS installation. If it does let you cancel, renew
  or switch plan, VMaaS picks up those changes too.

---

## Change your plan

Switching between **Monthly** and **Yearly** is not available in the app. An
organization whose subscription is still running — also while it is **Past due**
or **Unpaid** — cannot start a second one.
If the Stripe portal offers a plan change (see above), you can do it there.

---

## Cancel the subscription

Cancelling stops the subscription from renewing. The organization keeps full
access until the end of the period it has paid for — or, during a trial, until the
trial ends.

The **Cancel subscription** button is on the **Billing** page, not on the Account
page, and the app has no link to it.

1. Add `/billing` to your VMaaS address and open it.
2. Check that the organization named under **Billing** is the one you want to
   cancel.
3. Click **Cancel subscription**.
4. A dialog asks **Cancel the subscription?** — "It will not renew. *organization*
   keeps access until *date*; after that, the application is locked until an owner
   chooses a plan again." Click **Cancel subscription** to confirm, or
   **Keep subscription** to leave it as it is.

The button is only there for owners, and only while the status is **Active** or
**Trial** and the subscription is not already cancelled.

**What happens next**

- A `Subscription canceled. Access continues until the end of the paid period.`
  toast confirms it.
- The status changes to **Ending**: "This subscription is canceled and will not
  renew. Access continues until the end of the period you have paid for." The
  **Renews** date becomes **Access ends**, here and on the Account page.
- On the **Access ends** date the subscription ends and the status becomes
  **Canceled**. From then on the organization is closed — see
  [When a subscription lapses](#when-a-subscription-lapses).
- If you cancel during a trial, the trial runs to its end and the subscription
  ends then; the first payment is never taken.

### Undo a cancellation

Undoing a cancellation is not available in the app. The organization keeps access
until **Access ends**. After that, an owner starts a new subscription from the
Billing page — **Choose a plan** appears there again. If the organization (or
that owner) has had a free trial before, the new subscription has none.

---

## When the trial ends

- When **Trial ends** arrives, Stripe charges the card on file for the plan you
  chose and the status becomes **Active**.
- A card is always collected at checkout. If there is no usable card left on the
  subscription when the trial ends, Stripe cancels the subscription instead of
  charging.
- If the charge fails, the status becomes **Past due** and the organization is
  closed until it is paid — see below.
- For a short moment right after the trial ends, before Stripe has confirmed the
  first payment, VMaaS treats the trial as over. Owners may briefly see the Billing
  page and members the locked page. Reload after a minute.

---

## View and download invoices

The **Invoices** tab lists the open organization's **paid** invoices, newest first,
10 at a time. Only owners can see it.

![The Invoices tab](images/account-invoices.png)

| Column | Shows |
| --- | --- |
| **Date** | The date the invoice was created. |
| **Invoice** | The invoice number (or Stripe's ID for it if it has no number). |
| **Receipt** | A **View** link. |

1. Open the **Invoices** tab. It shows "Loading your invoices…" while it fetches
   them from Stripe.
2. Click **View** on a row. Stripe's page for that invoice opens in a new tab, where
   you can download it as a PDF. If Stripe has no such page for an invoice, the link
   opens the PDF directly; if it has neither, the column shows "—".
3. Click **Load more** at the bottom to fetch the next 10. The button disappears
   when there are no more.

- The table's caption says "A list of your paid invoices." — or "You have no
  invoices yet." if there are none (for example before the organization's first
  checkout).
- Amounts are not shown in the table; open the invoice to see them.
- Unpaid, draft and failed invoices are not listed.
- Invoices stay available after the subscription has lapsed, so you can still get
  receipts for periods you paid for.
- A member who is not an owner sees
  "Only an owner can view the billing history for this organization." instead of
  the table.

---

## When a subscription lapses

Only **Active** and **Trial** let members into the app. An organization whose
status is **Past due**, **Unpaid**, **Canceled**, **Incomplete** or **Not started**
— or whose trial has ended without a payment — is closed.

**What members see**

- **Owners** are sent to the **Billing** page every time they open a page in the
  app. It explains the status and, except while a checkout is being confirmed,
  offers **Choose a plan** — or, for **Past due** and **Unpaid**,
  **Manage subscription**.
- **Everyone else** is sent to the locked page: ***organization* is locked**. They
  cannot pay; they can only ask an owner, switch to another organization, or open
  **Account settings**. See
  [Getting started](getting-started.md#when-your-organization-is-locked).
- Super admins are not affected.

**What still works**

- The Account page, for everyone — profile, plan card and, for owners, the Stripe
  portal and invoices.
- Nothing is deleted. Machines, products, sites, sales and users are all still
  there when the subscription is active again.
- VMaaS does not switch machines off. Machines that are already set up keep
  working and their sales keep being recorded; you see them once access is back.

**How an owner restores access**

| Status | What to do |
| --- | --- |
| **Past due** or **Unpaid** | On the Billing page, click **Manage subscription** (it is also on the Account page's **Subscription** tab). On Stripe's portal, update the card and pay what is owed. Access returns as soon as Stripe reports the subscription as paid. **Choose a plan** is not offered, because the subscription that is owed is still running. |
| **Canceled** or **Incomplete** | On the Billing page, choose **Monthly** or **Yearly** and complete checkout. If this organization (or you) already had a free trial, there is no new one and you pay from the first day. |
| **Not started** | Choose a plan on the Billing page. A free trial is included if neither you nor this organization has had one. |

Access comes back for every member as soon as Stripe confirms the subscription —
they just open any page again.

---

## Troubleshooting

| What you see | What it means / what to do |
| --- | --- |
| `Name is required` under **Name** | Enter a name with at least one character that is not a space. |
| `Check the field and try again.` | The name was refused — it may be longer than 100 characters. |
| `Your session has expired. Sign in again.` | You were signed out. Sign in and try again. |
| `Could not save your name. Please try again.` | A temporary problem. Try again. |
| **Save name** is greyed out | You have not changed the name yet. |
| `Invalid password` when changing password | The current password is wrong. |
| `Credential account not found` when changing password | Your account was created with GitHub and has no password. |
| `Too many requests. Please try again later.` | Too many attempts in a short time. Wait a few seconds. |
| `Only an owner can change billing for this organization.` | You are not an owner of the open organization. Ask an owner. |
| `This organization has no billing details to manage yet.` | The organization has never been through checkout. Choose a plan first. |
| `Could not open the billing portal. Please try again.` | Stripe could not be reached, or no organization is open. Try again in a moment. |
| "Only an owner can view the billing history for this organization." | Invoices are for owners only. |
| "Could not load your invoices. Please try again." | Stripe could not be reached, or no organization is open. Reload the page. |
| "You have no invoices yet." | No invoice has been paid yet — normal before the organization's first checkout. |
| **Current plan** — "No organization is open, so there is no plan to show." | You have no organization open. Create or choose one — see [Getting started](getting-started.md#create-your-organization). |
| **Current plan** — "Your billing state could not be loaded. Please refresh the page." | A temporary problem. Reload the page. |
| **No plan yet** while the status is **Active** | Stripe is billing a price VMaaS does not recognise. Contact whoever runs your VMaaS installation. |
| The plan card still shows the old state after paying or cancelling | It can lag up to a minute. Reload. |
| `Could not cancel the subscription. Please try again.` | The cancellation failed. Try again. If the status already shows **Ending**, it worked. |
| You cannot find **Cancel subscription** | It is on the Billing page (add `/billing` to your VMaaS address), shown only to owners, and only while the subscription is **Active** or **Trial** and not already cancelled. |
| You want to undo a cancellation | Not available in the app. Subscribe again from the Billing page after **Access ends**. |

---

## Related guides

- [User guide index](README.md)
- [Getting started](getting-started.md) — signing in, choosing a plan, the locked page, the account menu
- [Users and roles](users-and-roles.md) — who is an owner, inviting people, roles
- [Dashboard](dashboard.md)
