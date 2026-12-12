# Getting Started

How to get from your first visit to working in the VMaaS admin app: creating an
account, signing in, setting up or joining an organization, starting a
subscription, and finding your way around once you are in.

An **organization** is your operator company. Everything you see in the app —
machines, products, sites, sales, users — belongs to the organization that is
currently open. You can belong to several.

---

## Who can use this

| Task | Who can do it |
| --- | --- |
| Create an account, sign in, reset a forgotten password | Anyone. |
| Create an organization | Any signed-in user who has no organization open. You become its **owner**. |
| Accept or decline an invitation | Only the person the invitation was sent to, signed in with that email address. |
| Choose a plan and pay | Members with the **owner** role. Billing goes by the role named owner itself, not by a permission, so no other role can do it. Super admins count as owners of every organization. |
| Use the app's pages (dashboard, machines, products, …) | Any member, while the open organization has an **Active** subscription or a trial that has not ended. Each page also needs its own permission — see [The sidebar](#the-sidebar). Super admins never need a subscription. |
| Open the **Account** page | Any signed-in user, at any time — also without an organization or a subscription. |

---

## How VMaaS decides where to send you

Every time you open a page, VMaaS checks where you stand and, if something is
missing, sends you to the step that fixes it. You never have to find these pages
yourself.

```mermaid
flowchart TD
    A([You open a VMaaS page]) --> B{Signed in?}
    B -- no --> L[Login page]
    L -- you sign in --> C
    B -- yes --> C{Member of any<br/>organization?}
    C -- no --> O[Get started page<br/>create an organization<br/>or accept an invitation]
    O -- created or joined --> D
    C -- yes --> D{Is an organization open?}
    D -- "no, you have one" --> D1[It is opened for you]
    D -- "no, you have several" --> S[Choose an organization]
    D1 --> E
    S --> E
    D -- yes --> E{Super admin?}
    E -- yes --> R([The page you asked for])
    E -- no --> F{Subscription Active,<br/>or Trial not yet ended?}
    F -- yes --> R
    F -- "could not be checked" --> U[Billing page<br/>We could not check...]
    F -- "no, and you are an owner" --> P[Billing page<br/>Choose a plan]
    F -- "no, and you are not an owner" --> K[Organization is locked]
    P -- you pay on Stripe --> R
```

Good to know:

- When you sign in, VMaaS opens one of your organizations for you. You only see
  **Choose an organization** if no organization is open — for example after
  **Switch organization** on the locked page, or if you were removed from the
  organization you had open.
- If you open a link to a page inside the app while signed out, you land on the
  login page. After signing in you go to the dashboard, not to the page the link
  pointed at — open the link again. Invitation links are the exception: they
  bring you back to the invitation.
- The **Account** page skips all of these checks, so you can always reach your
  profile and sign out from there.

---

## Create an account

![The sign-up page](images/sign-up.png)

1. Open VMaaS. If you are not signed in you see the login page.
2. Click **Sign up** under the **Login** button.
3. Fill in the form and click **Create Account**. The button reads
   `Creating account...` while it works.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Full Name** | Yes | At least 1 character. | Shown in the sidebar and to other members. You can change it later on the Account page. |
| **Email** | Yes | A valid email address. | This is your sign-in name and where invitations are sent. It cannot be changed later. |
| **Password** | Yes | 8–128 characters. | |
| **Confirm Password** | Yes | Must match **Password**. | |

Problems with the form are shown in red above the button, one at a time:
`Name is required`, `Invalid email address`,
`Password must be at least 8 characters` or `Passwords do not match`.

**What happens next**

- You are signed in straight away. VMaaS sends you on to the
  [Get started](#create-your-organization) page, or back to the invitation if you
  came from an invitation link.
- A verification email is sent to you at the same time — see
  [Verify your email address](#verify-your-email-address).

### Sign up with GitHub

The sign-up page also has **Sign up with GitHub** under **Or continue with**. It
takes you to GitHub, then back to VMaaS signed in with the name and email of
your GitHub account.

- It only works if your VMaaS installation has GitHub sign-in turned on. If
  nothing happens when you click it, it is not turned on — use the form instead.
- The login page has no GitHub button. To sign in again with GitHub later, go to
  the sign-up page and click **Sign up with GitHub** again.
- An account created with GitHub has no VMaaS password, so the change-password
  form on the Account page does not work for it.
- Signing up with GitHub does not bring you back to an invitation link. Your
  pending invitations are still waiting for you on the **Get started** page.

---

## Verify your email address

Right after you sign up, VMaaS emails you **Verify your email address for VMaaS**.

1. Open the email and click **Verify email address**.
2. VMaaS confirms the address, signs you in and opens the app.

The link is valid for 1 hour. Verifying is not required to use VMaaS today —
you can sign in and work without it, and nothing in the app changes once you
have verified. Requesting a new verification email is not available from the
app yet.

---

## Sign in

![The login page](images/login.png)

1. Open VMaaS. The login page says **Welcome back** —
   "Lets see how your machines are doing today."
2. Enter your **Email** and **Password**.
3. Click **Login**. The button reads `Signing in...` while it works.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Email** | Yes | A valid email address. | |
| **Password** | Yes | — | |

After signing in you go to the dashboard — or wherever
[the checks above](#how-vmaas-decides-where-to-send-you) send you — or back to
the invitation you came from.

**How long you stay signed in.** A sign-in lasts 7 days and is extended each day
you use VMaaS, so you are only signed out after 7 days without using it, when
you sign out yourself, when your password is reset, or when your password is
changed from another browser.

**Too many attempts.** Sign-in attempts are limited to 3 per 10 seconds from the
same network address. If you hit the limit, wait a few seconds and try again.

---

## Reset a forgotten password

### Ask for a reset link

![Forgot your password?](images/forgot-password.png)

1. On the login page, click **Forgot your password?**
2. Enter your **Email** and click **Send reset link**.
3. The page changes to **Check your inbox**: "If an account exists, we have sent a
   link to *your address*. The link expires in 1 hour."

The page says the same whether or not an account exists for that address, so it
cannot be used to find out who has an account. Click **Back to login** to return.

### Choose a new password

1. Open the email **Reset your VMaaS password** and click **Reset password**.
2. On **Choose a new password**, fill in both fields.
3. Click **Save new password**.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **New password** | Yes | 8–128 characters. | |
| **Confirm password** | Yes | Must match **New password**. | |

When it works you see **Password updated** — "Your password has been changed. You
can now sign in with your new password." Click **Go to login** and sign in.

- The link works once and expires 1 hour after it was sent.
- Resetting your password signs you out everywhere, on every device.
- If the link is broken or already used, you see **Invalid link** — "This link is
  invalid or has expired. Request a new reset link." Click **Request a new link**
  to start over.

---

## Create your organization

When you belong to no organization, VMaaS shows the **Get started** page. It
says "Create an organization to start managing your machines." — or, if you have
pending invitations, "Join an organization you've been invited to, or create your
own." and lists them first, with **OR** between the invitations and the form.

![The Get started page with a pending invitation](images/onboarding.png)

1. Enter an **Organization name**.
2. Click **Create organization**.

| Field | Required | Rules/limits | Notes |
| --- | --- | --- | --- |
| **Organization name** | Yes | At least 1 character that is not a space. Spaces at the start and end are removed. | Shown in the organization switcher and on invitations. |

**What happens next**

- The organization is created with the four standard roles (owner, admin,
  operator, viewer) and you become its **owner**.
- It is opened for you, and VMaaS sends you to the
  [Billing page](#choose-a-plan-and-pay) to start a subscription. A new
  organization has no subscription, so the rest of the app stays closed until
  you choose a plan.

**Gotchas**

- Creating an organization is only offered while you have no organization open.
  There is no "new organization" option in the organization switcher, so once you
  are working in an organization you cannot start a second one from the app.
- If you already belong to organizations but none is open, the page also shows
  **Back to your organizations**, which takes you to
  [Choose an organization](#choose-an-organization).

---

## Join an organization you were invited to

An owner or admin invites you by email (see [Users and roles](users-and-roles.md)).
You get an email **You have been invited to join *organization* on VMaaS** with a
**View invitation** button. An invitation is valid for 7 days and is tied to the
email address it was sent to.

You do not need an account first. You can accept an invitation in two places.

### From the Get started page

If you are signed in with the invited address and have no organization open,
each pending invitation is listed on **Get started** as "You've been invited to
*organization*", with "Invited by *name*", "Expires *date*" and the role you will
get.

- Click **Join *organization*** to accept. You become a member with that role, the
  organization is opened, and VMaaS sends you on as described in
  [the checks above](#how-vmaas-decides-where-to-send-you): to the dashboard if
  the organization's subscription is active, or to the
  [locked page](#when-your-organization-is-locked) if it is not (the Billing
  page, if you were invited as an owner).
- Click **Decline** to turn it down. A `Declined the invitation to <organization>.`
  toast confirms it, and the invitation disappears from the list.

If joining or declining fails, a toast says why — see
[Troubleshooting](#troubleshooting).

Expired invitations are not listed. Once you have an organization open you no
longer see this page, so accept further invitations from the link in the email.

### From the invitation email

Click **View invitation** in the email. What happens depends on whether you are
signed in:

![An invitation opened from the email link](images/invite.png)

| Your situation | What you see |
| --- | --- |
| Signed out, and you have an account | The login page. Sign in and you come straight back to the invitation. |
| Signed out, and you have no account | The login page. Click **Sign up**, create the account **with the invited email address**, and you come back to the invitation. |
| Signed in with the invited address | The invitation (below). |
| Signed in with a different address | **This invitation is for a different account** — "It was sent to *invited address*, but you are signed in as *your address*." Click **Sign in as *invited address*** and sign in (or sign up) with that address; you come back to the invitation. |

The invitation itself shows "You've been invited to *organization*" and who sent
it, then **Organization**, **Role**, **Invited address** and **Expires**.

- Click **Accept invitation** to join. The organization is opened and you are sent
  on, as above.
- Click **Decline** to turn it down. The page then shows that the invitation is no
  longer valid.

Instead of the buttons, you may see one of these. Each has a
**Continue to VMaaS** button that takes you into the app.

| Title | Meaning |
| --- | --- |
| **You're already in *organization*** | You are already a member. Nothing to do. |
| **Already accepted** | The invitation has been used. |
| **Invitation no longer valid** | "This invitation was withdrawn by the organization." — or it was declined or has expired. |
| **Invitation expired** | "This invitation expired on *date*. Ask an owner of *organization* to send a new one." |
| **Invitation not found** | "This invitation does not exist. It may have been withdrawn." |
| **Could not load this invitation** | A temporary problem. Try again in a moment. |

Signing in never accepts an invitation by itself — you always have to click
**Accept invitation** or **Join**.

---

## Choose an organization

If you belong to several organizations and none is open, VMaaS shows
**Choose an organization**: "You belong to *n* organizations. Pick the one you
want to work in — you can switch at any time."

![Choose an organization](images/organizations-select.png)

1. Click the organization you want to work in.
2. It opens, and VMaaS sends you on as described in
   [the checks above](#how-vmaas-decides-where-to-send-you).

- If you belong to only one organization, you never see the list — the page shows
  "Opening *organization*…" and opens it for you.
- If you also have pending invitations, the page says "You also have *n* pending
  invitation(s)." Click **View invitations** to see them on **Get started**.
- Once you are inside the app, use the
  [organization switcher](#switch-organization) instead.

---

## Choose a plan and pay

The **Billing** page is where an owner starts or restarts the organization's
subscription. VMaaS sends owners here whenever the open organization has no
active subscription. It shows the organization's name, a **Status** badge with an
explanation, and the relevant dates.

### Plans and the free trial

| Plan | Shown as | Notes |
| --- | --- | --- |
| **Monthly** | "Billed every month" | |
| **Yearly** | "Billed once a year" | Marked **Best value**. |

Prices are not shown in VMaaS. Stripe's checkout page shows the price, and any
free trial, before you confirm.

- The free trial is **30 days**.
- Each person gets one trial, and each organization gets one trial. If you have
  already had a trial (in any organization), or this organization has already had
  one, you pay from the first day.
- A payment method is always required, also for a trial. When the trial ends,
  Stripe charges the card on file and the subscription becomes **Active**. If
  there is no usable card by then, the subscription is canceled.

### Start a subscription

![The Billing page for an organization without a subscription](images/billing.png)

1. Under **Choose a plan**, click **Monthly** or **Yearly**. The page notes: "You
   will be taken to Stripe. A payment method is required, and the price and any
   free trial are shown before you confirm."
2. You leave VMaaS for Stripe's checkout page. Enter your payment details there
   and confirm.
3. Stripe sends you back to the Billing page.

**After Stripe**

- **Confirming your payment** — "Stripe is still confirming this with us. This
  usually takes a few seconds." The page checks every 3 seconds. As soon as Stripe
  confirms, the status changes to **Trial** or **Active** and a
  **Go to dashboard** button appears.
- **This is taking longer than expected** — shown if there is still no
  confirmation after about 30 seconds. "Your payment went through, but we have not
  had confirmation from Stripe yet. Nothing is lost — check again in a moment, and
  contact support if it stays this way." Click **Check again** to wait another 30
  seconds. The plan buttons are hidden meanwhile, so you cannot pay twice by
  accident.
- If you left Stripe's page without paying, the Billing page says "Checkout was
  canceled. Nothing has been charged." and shows the plans again. Choosing a plan
  again starts a new checkout that replaces the one you left, and includes the
  free trial if you are entitled to it. The page you left on Stripe stops
  working.

If checkout cannot be opened, a toast says why:
`Only an owner can change billing for this organization.`,
`This organization already has a subscription.` or
`Could not open checkout. Please try again.`

### Billing statuses

| Status badge | What the page says |
| --- | --- |
| **Not started** | "This organization does not have a subscription yet. Choose a plan to unlock the application." |
| **Trial** | "You are on a trial." Also shows **Trial ends** and **Renews** dates. |
| **Active** | "Your subscription is active." Also shows the **Renews** date. |
| **Ending** | "This subscription is canceled and will not renew. Access continues until the end of the period you have paid for." Shows **Access ends** instead of **Renews**. |
| **Past due** | "The last payment failed. Update your payment details to restore access." |
| **Unpaid** | "There are unpaid invoices on this organization. Settle them to restore access." |
| **Canceled** | "This subscription was canceled. Choose a plan to restore access." |
| **Incomplete** | "Checkout was never completed. Start again to unlock access." |

For **Past due** and **Unpaid**, the subscription is still running on Stripe, so
the page shows **Manage subscription** instead of the plans. It takes you to
Stripe's portal, where you update the card and pay what is owed — see
[Account and billing](account-and-billing.md#when-a-subscription-lapses). The same
happens right after a trial ends, until Stripe confirms the first payment.

If the page says **We could not check this organization's subscription** — "This
is usually temporary. Please try again in a moment." — VMaaS could not read the
billing state. This is not a billing problem. Click **Try again**.

### Coming back to the Billing page later

The app has no link to the Billing page once you are in. To see it, add
`/billing` to your VMaaS address. Everyone sees the status, the dates and
**Go to dashboard**; only owners also get **Cancel subscription**. Cancelling is described in
[Account and billing](account-and-billing.md#cancel-the-subscription).

---

## When your organization is locked

If the open organization has no active subscription and you are **not** an
owner, VMaaS shows ***organization* is locked** — "Access is disabled because this
organization does not have an active subscription." and "An owner of this
organization needs to reactivate billing before you can continue. Please contact
them — you cannot change billing yourself."

![The page members see when the organization is locked](images/billing-locked.png)

What you can do:

- **Switch organization** — shown if you belong to other organizations. It closes
  the locked organization and takes you to
  [Choose an organization](#choose-an-organization).
- **Account settings** — opens your Account page, where you can edit your profile.
- **Sign out** — under the card.
- Wait for an owner to pay. As soon as they have, opening any page takes you into
  the app again.

---

## Find your way around the app

Once you are in, every page has the same frame: the sidebar on the left, a header
with the sidebar toggle and breadcrumbs at the top, and the page itself below.

![The app layout: sidebar on the left, breadcrumbs at the top, the page on the right](images/dashboard.png)

### The sidebar

At the top: **VMaaS** (click it to go to the dashboard), the **Trial** badge if
your organization is on a trial, and the organization switcher. At the bottom:
your account menu. In between, the navigation:

| Item | Opens | Shown to | Permission the page needs |
| --- | --- | --- | --- |
| **Dashboard** | The **Overview** dashboard | Everyone | None — each section only shows if you may read its data |
| **Sales** | Sales | Everyone | `sale:read` |
| **Management** › **Machines** | Machines | Everyone | `machine:read` |
| **Management** › **Products** | Products | Everyone | `product:read` |
| **Management** › **Sites** | Sites | Everyone | `site:read` |
| **Management** › **Machine alerts** | Machine alerts | Everyone | `alert:read` |
| **Access** › **Users** | Users | Members with `user:view` | `user:view` |
| **Access** › **Roles** | Roles | Members with `role:view` | `role:view` |
| **Settings** | Organization settings | Members with `tenant:view` | `tenant:view` |
| **Super admin** | Set up machines | Super admins only | Super admin |

- With the default roles: **owner** and **admin** see **Access** with both
  **Users** and **Roles**; **viewer** sees a single **Access** link that opens
  **Users**; **operator** does not see **Access** at all. A group with only one
  visible item is shown as a single link with the group's name.
- All four default roles see **Settings**. Only the **owner** can change what
  it shows; everyone else sees it read-only. See
  [Organization settings](organization-settings.md).
- All default roles have the read permissions for Sales, Machines, Products,
  Sites and Machine alerts. If a custom role lacks one, the item is still in the
  sidebar, but opening it shows the access-denied page (**Access denied**) — see
  [Users and roles](users-and-roles.md).
- **Management** and **Access** are groups. Click a group's name to fold it in or
  out. VMaaS remembers which groups you folded, in this browser.
- The page you are on is highlighted.

### The Trial badge

While the organization is on a free trial, a **Trial** badge sits next to
**VMaaS** at the top of the sidebar. Click it to open the Account page, where the
trial's end date is shown.

### Switch organization

The organization switcher sits under **VMaaS** and shows the open organization's
name with a generated picture. It is hidden if you belong to no organization.

![The organization switcher, opened](images/team-switcher.png)

1. Click the switcher. A list headed **Tenants** opens with every organization
   you belong to.
2. Click the organization you want.
3. The page reloads in that organization.

- The page you were on reloads as it is. A detail page for something that belongs
  to the old organization (a machine, a product, a site) then shows as not found —
  go back to the list.
- If the new organization has no active subscription, you are sent to its Billing
  page (owners) or its locked page (everyone else).
- If the switch fails, a toast says why and the old organization stays open.
- Super admins see every organization on the platform in this list.

### Breadcrumbs

The header shows where you are, starting with **Home** (the dashboard), then one
crumb per part of the page's address — for example **Home › Machines › Alerts**.
Click any crumb except the last to go there. On a detail page the last crumb is
the item's ID.

### Collapse the sidebar

- Click the panel icon at the left end of the header, press **Ctrl+B**
  (**⌘+B** on a Mac), or click the thin strip along the sidebar's right edge.
  Do the same again to bring it back.
- VMaaS remembers whether the sidebar is collapsed, in this browser, so it stays
  that way when you reload the page or come back later.
- On a narrow screen (under 768 pixels wide) the sidebar is hidden and slides in
  over the page when you click the panel icon.

### Account menu and signing out

At the bottom of the sidebar you see your picture (or your initials), name and
email. Click it to open the menu:

![The account menu at the bottom of the sidebar](images/account-menu.png)

| Item | Does |
| --- | --- |
| **My account** | Heading only. |
| **Account** | Opens your [Account page](account-and-billing.md). |
| **Sign out** | Signs you out and takes you to the login page. |

The Get started, Choose an organization, invitation and Billing pages have no
sidebar. They have a **Sign out** button under the page's card instead.

### Light and dark theme

VMaaS follows your computer's light or dark setting to begin with.

- Press **d** to switch between light and dark. It works on every page, including
  the login page, and your choice is remembered in this browser.
- The key does nothing while you are typing in a text field, or when you hold
  Ctrl, Alt or ⌘.

There is no theme button; the **d** key is the only switch.

### Notifications

Short messages (toasts) appear in a corner of the screen to confirm what you did
or tell you what went wrong. They disappear on their own.

One kind follows you around the app: when you save a product or a slot,
confirm a slot's stock count, or change what machines do when their sales queue
is full (for the organization, a site or a machine), VMaaS tells you whether
each affected machine got the update.

| Toast | Meaning |
| --- | --- |
| `Sending the update to <machine>…` | The machine is online and the update is on its way. |
| `The update is live on <machine>.` | The machine confirmed it. |
| `The update did not reach <machine>. See Alerts.` | The machine refused it, or did not answer within 3 minutes. An alert is raised — see [Machine alerts](machine-alerts.md). |
| `<machine> is offline. It will be updated the next time it comes online.` | Nothing to do; it catches up when it reconnects. |
| `<n> machines are offline. They will be updated the next time they come online.` | The same, for several machines at once. |

You can move to other pages while a `Sending…` toast is open; the result still
appears. If you reload the page or close the tab before the machine answers, you
will not see the result — check [Machine alerts](machine-alerts.md) instead.

There is no notification counter in the sidebar.

---

## Troubleshooting

| What you see | What it means / what to do |
| --- | --- |
| `Invalid email or password` | The email or password is wrong. Check both, or use **Forgot your password?** |
| `Password is required` on the login page | Enter your password. |
| `User already exists. Use another email.` when signing up | That address already has an account. Sign in instead, or reset the password. |
| `Too many requests. Please try again later.` | Too many attempts in a short time. Wait a few seconds and try again. |
| Nothing happens when you click **Sign up with GitHub** | GitHub sign-in is not turned on for your VMaaS installation. Sign up with the form. |
| The verification email never arrived | Check your spam folder. Verifying is not required, so you can carry on using VMaaS. Resending is not available from the app yet. |
| No password reset email | Check spam, and that you typed the address you signed up with. The page never says whether an account exists. |
| `The link has expired or is invalid. Request a new link.` or **Invalid link** | The reset link is over an hour old or was already used. Click **Request a new link**. |
| `The passwords do not match.` / `The password must be at least 8 characters.` | Fix the new password and try again. |
| `Organization name is required` under **Organization name** | Enter a name for the organization. A name of only spaces does not count. |
| `Could not create the organization. Please try again.` | A temporary problem. Try again; if it keeps failing, the service may be unavailable. |
| `That invitation was sent to a different email address.` | You are signed in with another address. Sign out and sign in with the invited one. |
| `That invitation no longer exists.` or `That invitation has already been used or has expired.` | The invitation was withdrawn, declined, used or has expired. Ask an owner or admin to invite you again. |
| `Something went wrong. Please try again.` after **Join** or **Decline** | A temporary problem. Try again. |
| `This organization already has a subscription.` after choosing a plan | The subscription is still running. Reload the Billing page; use **Manage subscription** if it is past due or unpaid. |
| `Could not open checkout. Please try again.` | Stripe could not be reached. Try again in a moment. |
| **This invitation is for a different account** | You are signed in with another email address. Click **Sign in as …** and use the invited address. |
| **Invitation expired** | Invitations last 7 days. Ask an owner or admin of the organization to invite you again. |
| You signed up from an invitation, but it is not on **Get started** | You signed up with a different email address than the one invited, or the invitation has expired. |
| You cannot find a way to create a second organization | Creating an organization is only offered when no organization is open. |
| **Confirming your payment** never finishes, then **This is taking longer than expected** | Stripe has not confirmed the payment yet. Your payment is not lost. Click **Check again**; contact support if it does not clear. Do not pay again. |
| Stripe's page shows no free trial | You or this organization already had a trial. |
| **We could not check this organization's subscription** | A temporary problem reading the billing state. Click **Try again**. |
| The Billing page says **Trial** but you cannot get into the app | The trial has just ended and Stripe has not yet confirmed the first payment. Wait a minute and reload. The plans are not offered meanwhile, so you cannot pay twice. |
| ***organization* is locked** | The organization has no active subscription and only an owner can fix it. Contact an owner, or use **Switch organization**. |
| `You are no longer a member of that organization.`, `Could not open that organization. Please try again.` or `Could not switch organization. Please try again.` | Opening the organization failed, and nothing changed. Reload the page to update the list, or try again. |
| You were sent to the login page after clicking a link | You were signed out (7 days without use, a password change or reset). Sign in, then open the link again. |
| **Access denied** | Your role lacks the permission for that page. See [Users and roles](users-and-roles.md). |
| **Something went wrong** — "We could not load this page. The service may be briefly unavailable — trying again often resolves it." | Click **Try again**, or **Back to overview**. If it keeps happening, report the **Reference** code shown on the page. |
| **Something went wrong** — "The application failed to load. Please try again." | The whole app failed to load. Click **Try again**; report the **Reference** code if it persists. |

---

## Related guides

- [User guide index](README.md)
- [Account and billing](account-and-billing.md) — your profile, plan, payment method and invoices, and cancelling
- [Dashboard](dashboard.md)
- [Users and roles](users-and-roles.md) — inviting people, roles and permissions, the access-denied page
- [Machines](machines.md)
- [Products](products.md)
- [Sites](sites.md)
- [Sales](sales.md)
- [Machine alerts](machine-alerts.md)
- [Organization settings](organization-settings.md)
- [Super admin](super-admin.md)
- [First-time machine setup](../guides/first-time-setup.md)
