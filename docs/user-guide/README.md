# VMaaS User Guide

How to use VMaaS, the platform for running a fleet of vending machines. Each guide covers one area of the admin web
app, or the physical machine, from top to bottom: every page, button, field, rule and message.

The guides are written for the people who use VMaaS day to day: owners, administrators and operators at an operator
company, and the platform's own super admins. No technical knowledge is needed.

![The VMaaS dashboard](images/dashboard.png)

> The screenshots show demo data. Names, numbers and addresses are made up.

---

## Start here

New to VMaaS? This is the order most organizations go through. Each step links to the guide that explains it.

| # | Step | Who | Guide |
| --- | --- | --- | --- |
| 1 | Create an account and sign in. | You | [Getting started](getting-started.md#create-an-account) |
| 2 | Create your organization. You become its owner. | You | [Getting started](getting-started.md#create-your-organization) |
| 3 | Choose a plan and start the subscription or free trial. | Owner | [Getting started](getting-started.md#choose-a-plan-and-pay) |
| 4 | Invite your colleagues and give each one a role. | Owner or admin | [Users and roles](users-and-roles.md#invite-a-member) |
| 5 | Create the sites where your machines stand. | Owner or admin | [Sites](sites.md#create-a-site) |
| 6 | Create the products you sell, with their prices. | Owner or admin | [Products](products.md#create-a-product) |
| 7 | Optional: choose what your machines do if they are offline so long that their sales queue fills up. They keep selling unless you change it. | Owner | [Organization settings](organization-settings.md) |
| 8 | Claim a machine with the serial number on it, and get its setup code. | Owner or admin | [Machines](machines.md#add-claim-a-machine) |
| 9 | Put the machine on Wi-Fi and type the setup code on its keypad. | Technician | [First-time machine setup](../guides/first-time-setup.md), [At the machine](at-the-machine.md#activation-entering-the-setup-code) |
| 10 | Choose a product and price for each slot, fill the machine and confirm the counts. | Owner, admin or operator | [Machines](machines.md#edit-a-slot) |
| 11 | Follow sales, stock and alerts from the dashboard. | Everyone | [Dashboard](dashboard.md) |

Before step 8, a platform super admin must have registered the machine and set up its slot layout. See
[Super admin](super-admin.md#set-up-a-new-machine-for-a-customer).

---

## The guides

| Guide | What it covers |
| --- | --- |
| [Getting started](getting-started.md) | Signing up, signing in, resetting a password, creating or joining an organization, choosing between organizations, paying for a plan, the locked page, and finding your way around: sidebar, organization switcher, account menu, theme. |
| [Account and billing](account-and-billing.md) | The **Account** page: your name and password, the plan and its status, the payment method, invoices, cancelling, and what happens when a subscription lapses. |
| [Dashboard](dashboard.md) | The home page: the key figures, **Needs attention**, resolving alerts, the **Restock queue**, sales totals, the revenue chart, top products and the sales map. |
| [Sales](sales.md) | The **Sales** page: sale statuses, totals, the table, search, filters, date ranges, sorting and columns. |
| [Machine alerts](machine-alerts.md) | The **Machine alerts** page: every alert type and what raises it, the alert log, search, filters, resolving alerts and live updates. |
| [Machines](machines.md) | The machine list, claiming a machine, the setup code, machine statuses, the machine page and its **Settings** tab, editing a machine or a slot, restocking and counts, how changes reach the machine, and deleting a machine. |
| [Products](products.md) | The product list, creating, editing, archiving and deleting products, and what a price change does on your machines. |
| [Sites](sites.md) | The site list, creating a site step by step, address search and the map pin, contacts, the site's own settings, editing and deleting sites. |
| [Users and roles](users-and-roles.md) | Members, invitations, changing roles, removing members, custom roles, every permission explained, and the access denied page. |
| [Organization settings](organization-settings.md) | The **Settings** page: what machines do when their sales queue is full, and how a site or a machine can override the organization's choice. |
| [Super admin](super-admin.md) | For platform super admins: registering machines, the slot layout editor, motor pins, publishing a configuration to a machine and rolling back. |
| [At the machine](at-the-machine.md) | What customers and technicians experience at the vending machine: buying and paying, every display message, the service door, offline behaviour and a full sales queue, activation and how it all shows up in the app. |
| [First-time machine setup](../guides/first-time-setup.md) | Bringing a new machine online: Wi-Fi setup from the keypad or a phone, and every keypad key. |

---

## Where things are in the app

The sidebar only shows what your role lets you see. The table lists every page, the permission it needs and the
guide that explains it.

| Sidebar | Page | Needs | Guide |
| --- | --- | --- | --- |
| **Dashboard** | Overview of the open organization | Each section needs its own permission | [Dashboard](dashboard.md) |
| **Sales** | All sales | `sale:read` | [Sales](sales.md) |
| **Management** > **Machines** | Machine list and machine pages | `machine:read` | [Machines](machines.md) |
| **Management** > **Products** | Product list and product pages | `product:read` | [Products](products.md) |
| **Management** > **Sites** | Site list and site pages | `site:read` | [Sites](sites.md) |
| **Management** > **Machine alerts** | The alert log | `alert:read` (the **Go to machines** button also needs `machine:read`) | [Machine alerts](machine-alerts.md) |
| **Access** > **Users** | Members of the organization | `user:view` | [Users and roles](users-and-roles.md#the-members-page) |
| **Access** > **Roles** | Roles and their permissions | `role:view` | [Users and roles](users-and-roles.md#the-roles-page) |
| **Settings** | The organization's settings | `tenant:view` (changing them needs `tenant:manage`) | [Organization settings](organization-settings.md) |
| **Super admin** | Set up machines and the slot layout editor | Platform super admin | [Super admin](super-admin.md) |
| Account menu > **Account** | Your profile, plan and invoices | Signed in | [Account and billing](account-and-billing.md) |

All pages except **Account** also need an active subscription or a running trial. Platform super admins are never
stopped by the subscription check.

---

## Roles at a glance

Every new organization gets four roles. Owners and admins can change them and create new ones. See
[Users and roles](users-and-roles.md) for what each permission unlocks.

| Role | Typical use | Can |
| --- | --- | --- |
| **owner** | The person responsible for the organization | Everything, including billing. Only owners can pay for or cancel the subscription, and change the organization's settings. |
| **admin** | Day-to-day managers | Everything except billing and the organization's settings: users, roles, machines, sites, products, slots, sales and alerts, including a site's or a machine's own settings. |
| **operator** | People who fill and look after the machines | See machines, sites, products, sales and the organization's settings; edit slots and counts; see and resolve alerts. |
| **viewer** | People who only need to follow along | See users, machines, sites, products, sales, alerts and the organization's settings. Cannot change anything. |

---

## Words used in the guides

| Word | Meaning |
| --- | --- |
| **Organization** | Your operator company in VMaaS. Machines, products, sites, sales and members all belong to one organization. Also called a *tenant*. |
| **Member** | A user who belongs to an organization through a role. One person can be a member of several organizations. |
| **Role** | A named set of permissions, such as **owner** or **operator**. |
| **Permission** | One thing a role allows, written as `area:action`, for example `machine:write`. |
| **Site** | A place where machines stand, with an address, a map position and a contact person. |
| **Machine** | One physical vending machine. It belongs to one site. |
| **Slot** | One compartment in a machine that holds one product. Each slot has a number, a product, a price, a capacity and a stock count. |
| **Serial number** | The machine's ID on the platform, such as `VM-16FEE909`. You need it to claim a machine. |
| **Setup code** | A one-time 8-digit code a technician types on the machine to connect it to your organization. |
| **Sales queue** | The sales a machine has made but not yet sent to VMaaS, kept in the machine's memory while it is offline. It holds about 240 sales. What the machine does when it is full is a setting, see [Organization settings](organization-settings.md). |
| **Alert** | A notice that a machine needs attention, for example because it went offline. |
| **Super admin** | A person who runs the VMaaS platform itself. Super admins can see every organization. |
