import { type subscription_status } from "@/generated/prisma/client";
import { config } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { STRIPE_PRICE_IDS, stripe } from "@/lib/stripe";

import { type Result, err, ok } from "@vmaas/shared/lib/error-handling";
import type { SubscriptionPlan } from "@vmaas/shared/schemas";
import type { TenantInvoice, TenantInvoicePage } from "@vmaas/shared/types/invoice";
import type Stripe from "stripe";

import { claimTrial, getTenantSubscription, releaseTrial, setSubscriptionStatus } from "./subscriptions.service";

/**
 * Everything that talks to Stripe.
 *
 * `subscriptions.service.ts` owns the `subscriptions` table and knows nothing
 * about Stripe; this file owns the Stripe vocabulary — checkout sessions,
 * events, price ids, Stripe's own status strings — and translates it into a
 * single `setSubscriptionStatus` call. Neither file grows a second definition
 * of what "paid" means.
 */

export type StripeApiError = { reason: "STRIPE_ERROR"; message: string };
export type UnknownBillingError = { reason: "UNKNOWN_ERROR"; message: string };
export type AlreadySubscribedError = { reason: "ALREADY_SUBSCRIBED"; message: string };
export type NoStripeSubscriptionError = { reason: "NO_STRIPE_SUBSCRIPTION"; message: string };
export type NoStripeCustomerError = { reason: "NO_STRIPE_CUSTOMER"; message: string };
export type UnknownTenantError = { reason: "UNKNOWN_TENANT"; message: string };

/**
 * A label for this checkout flow in the Stripe dashboard, so sessions from the
 * application can be told apart from ones opened by hand. The random suffix is
 * part of the convention and must not be regenerated — changing it starts a new
 * series and orphans the history of the old one.
 */
const INTEGRATION_IDENTIFIER = "vmaas-tenant-billing-qwrtkzpm";

/**
 * The statuses in which the tenant's Stripe subscription is still running —
 * paid up, or owed. A checkout in any of them would start a second subscription
 * next to it and bill the tenant twice; a past-due or unpaid one is settled in
 * the billing portal instead.
 *
 * `incomplete` is left out on purpose: it also stands for Stripe's
 * `incomplete_expired`, a subscription that is over, and checking out again is
 * the only way on from there.
 */
const LIVE_SUBSCRIPTION_STATUSES: readonly subscription_status[] = ["active", "trialing", "past_due", "unpaid"];

/** Stripe errors are separated from ours so the controller can say "Stripe
 *  refused this" rather than reporting a 500 the application did not cause. */
function stripeError(action: string, cause: unknown): Result<StripeApiError, never> {
  console.error(`[billing.service] stripe ${action} failed`, cause);

  return err({ reason: "STRIPE_ERROR", message: `Stripe could not complete ${action}.` });
}

/**
 * Stripe's subscription statuses onto ours.
 *
 * The default arm is the important one: an unrecognised status must land on a
 * state that denies access, because the alternative is a status Stripe added
 * after this was written silently reading as "paid".
 */
function toSubscriptionStatus(status: Stripe.Subscription.Status): subscription_status {
  switch (status) {
    case "active":
      return "active";
    case "trialing":
      return "trialing";
    case "past_due":
      return "past_due";
    case "unpaid":
      return "unpaid";
    case "incomplete":
    case "incomplete_expired":
      return "incomplete";
    case "canceled":
    case "paused":
    default:
      return "canceled";
  }
}

function toDate(seconds: number | null | undefined): Date | undefined {
  return typeof seconds === "number" ? new Date(seconds * 1000) : undefined;
}

function idOf(value: string | { id: string } | null | undefined): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

/**
 * When the current billing period ends.
 *
 * Since the Basil API version this lives on the subscription's *items*, not on
 * the subscription — `subscription.current_period_end` no longer exists. Items
 * on one subscription share a period, so the first one answers for all of them.
 */
function currentPeriodEnd(subscription: Stripe.Subscription): Date | undefined {
  return toDate(subscription.items.data[0]?.current_period_end);
}

/**
 * Which plan a Stripe subscription is billed against.
 *
 * The price id is Stripe's and differs between the sandbox and production, so
 * it is matched against the ids in the environment rather than hard-coded.
 * `null` for anything else — an old price, or one created by hand in the
 * dashboard — because naming it as either plan would be a guess, and this is
 * the one place that translation happens.
 */
function planOf(subscription: Stripe.Subscription): SubscriptionPlan | null {
  const priceId = subscription.items.data[0]?.price?.id;
  if (!priceId) return null;

  const match = Object.entries(STRIPE_PRICE_IDS).find(([, id]) => id === priceId);

  return (match?.[0] as SubscriptionPlan) ?? null;
}

/**
 * Which tenant a Stripe subscription belongs to.
 *
 * Resolved through the identifiers already stored on the row — the Stripe
 * object graph — rather than through `metadata`, which is a snapshot anyone
 * with dashboard access can edit. The metadata written at checkout is only a
 * fallback, for the first event of a subscription whose ids we have not
 * recorded yet, and even then the tenant must exist.
 */
async function tenantIdFor(subscription: Stripe.Subscription): Promise<string | null> {
  const customerId = idOf(subscription.customer);

  const existing = await prisma.subscription.findFirst({
    where: {
      OR: [{ stripeSubscriptionId: subscription.id }, ...(customerId ? [{ stripeCustomerId: customerId }] : [])],
    },
    select: { tenantId: true },
  });

  if (existing) return existing.tenantId;

  const claimed = subscription.metadata?.tenantId;
  if (!claimed) return null;

  const tenant = await prisma.tenant.findUnique({ where: { id: claimed }, select: { id: true } });

  return tenant?.id ?? null;
}

/**
 * Writes a Stripe subscription onto its tenant's row.
 *
 * The single path from "Stripe says X" to "this tenant may/may not use the
 * application", so every event type below funnels through here and none of them
 * decides access for itself.
 */
export async function applyStripeSubscription(
  subscription: Stripe.Subscription,
): Promise<Result<UnknownTenantError | UnknownBillingError, { tenantId: string }>> {
  const tenantId = await tenantIdFor(subscription);

  // Not an error worth retrying: the subscription belongs to something else in
  // this Stripe account, or to a tenant that has since been deleted. The
  // webhook acknowledges it rather than making Stripe redeliver forever.
  if (!tenantId) {
    return err({
      reason: "UNKNOWN_TENANT",
      message: `No tenant matches Stripe subscription ${subscription.id}.`,
    });
  }

  const [error] = await setSubscriptionStatus(tenantId, toSubscriptionStatus(subscription.status), {
    stripeCustomerId: idOf(subscription.customer),
    stripeSubscriptionId: subscription.id,
    currentPeriodEnd: currentPeriodEnd(subscription),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    trialEndsAt: toDate(subscription.trial_end) ?? null,
    plan: planOf(subscription),
  });

  if (error) return err(error);

  return ok({ tenantId });
}

/** Re-reads a subscription from Stripe and applies it. Used by the events that
 *  name a subscription but do not carry it, so one fetch keeps every handler
 *  working from the subscription's current state rather than a stale echo. */
export async function applyStripeSubscriptionById(
  subscriptionId: string,
): Promise<Result<UnknownTenantError | UnknownBillingError | StripeApiError, { tenantId: string }>> {
  try {
    return await applyStripeSubscription(await stripe.subscriptions.retrieve(subscriptionId));
  } catch (error) {
    return stripeError("reading the subscription", error);
  }
}

/**
 * A Stripe Checkout session for one of the two plans.
 *
 * `plan` is a name, not a price — the price ids are read from the environment
 * here, so a caller cannot check out against a price of their own choosing. The
 * tenant comes from the session via the controller and is written to both the
 * session and the subscription's metadata, which is what lets the very first
 * webhook find its tenant before any id has been stored.
 *
 * The trial is decided here too, and `trialDays` is deliberately not a
 * parameter: it comes from `claimTrial`, which is the only thing entitled to
 * say how long a trial this user may have. A caller cannot ask for one.
 *
 * Creating the session grants nothing. Access is granted by the webhook, when
 * Stripe says the subscription is active or trialing.
 */
export async function createCheckoutSession(input: {
  tenantId: string;
  userId: string;
  plan: SubscriptionPlan;
  userEmail: string;
}): Promise<Result<AlreadySubscribedError | StripeApiError | UnknownBillingError, { url: string }>> {
  const [loadError, subscription] = await getTenantSubscription(input.tenantId);
  if (loadError) return err(loadError);

  // Without this a second checkout would create a second Stripe subscription
  // for the same tenant, and the tenant would be billed twice for one seat.
  // Checked before the claim so a mistaken second checkout cannot spend a
  // trial the tenant never gets to use.
  if (LIVE_SUBSCRIPTION_STATUSES.includes(subscription.status) && subscription.stripeSubscriptionId) {
    return err({
      reason: "ALREADY_SUBSCRIBED",
      message: "This organization already has a subscription.",
    });
  }

  // Before the claim, so the trial an abandoned checkout was holding is free
  // again by the time this one asks for it.
  const [expireError] = await expireOpenCheckouts(input.tenantId, subscription.stripeCustomerId);
  if (expireError) return err(expireError);

  // Claimed before Stripe is called, not after: the claim is what serialises
  // two checkouts opened at once, and a claim recorded afterwards could not.
  // A failure to record it stops checkout — reaching Stripe with no record of
  // the trial is what would hand the same user a second one.
  const [claimError, claim] = await claimTrial(input.userId, input.tenantId);
  if (claimError) return err(claimError);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      // No `payment_method_types`: omitting it is what lets Stripe pick the
      // methods most likely to convert for this customer, configured from the
      // dashboard rather than from here.
      line_items: [{ price: STRIPE_PRICE_IDS[input.plan], quantity: 1 }],
      // Reuse the customer if this tenant has one, so a resubscribe lands on
      // the same Stripe customer and its payment methods instead of a new one.
      ...(subscription.stripeCustomerId
        ? { customer: subscription.stripeCustomerId }
        : { customer_email: input.userEmail }),
      client_reference_id: input.tenantId,
      // `trialUserId` only when a trial was actually claimed: it is what
      // `checkout.session.expired` gives the claim back from, and writing it
      // unconditionally would let an abandoned no-trial checkout release a
      // claim that belongs to a different session.
      metadata: {
        tenantId: input.tenantId,
        ...(claim.trialDays > 0 ? { trialUserId: input.userId } : {}),
      },
      subscription_data: {
        metadata: { tenantId: input.tenantId },
        ...(claim.trialDays > 0 ? { trial_period_days: claim.trialDays } : {}),
        // If the card has gone by the time the trial ends, end the
        // subscription rather than raising an invoice nobody will pay — an
        // unpaid invoice is a debt for a service, and access this application
        // would then have to take back.
        trial_settings: { end_behavior: { missing_payment_method: "cancel" } },
      },
      // The trial is only free if they cancel, so the card is collected before
      // it starts. Stated rather than left to Stripe's default:
      // `if_required` would let a trial begin with no payment method at all.
      payment_method_collection: "always",
      success_url: `${config.APP_URL}/billing?checkout=success`,
      cancel_url: `${config.APP_URL}/billing?checkout=canceled`,
      integration_identifier: INTEGRATION_IDENTIFIER,
    });

    // Stripe returns no URL for an embedded session; this integration is hosted
    // checkout, so a missing URL is a broken response, not something to pass on
    // to the browser as `undefined`.
    if (!session.url) {
      await releaseClaimedTrial(claim.trialDays, input.userId, input.tenantId);
      return stripeError("opening checkout", new Error("session has no url"));
    }

    return ok({ url: session.url });
  } catch (error) {
    await releaseClaimedTrial(claim.trialDays, input.userId, input.tenantId);
    return stripeError("opening checkout", error);
  }
}

/**
 * Expires the tenant's checkouts that are still open, and gives back the trial
 * any of them claimed.
 *
 * Opening a new checkout means the last one was abandoned: the user came back
 * from Stripe without paying. Left open, it would keep the trial until Stripe
 * expires it a day later — so the retry would be charged from day one — and it
 * could still be completed next to the new one, subscribing the tenant twice.
 *
 * The trial owner is taken off a session before it is expired. Otherwise the
 * `checkout.session.expired` this sets off would arrive after the new checkout
 * has claimed the trial for the same user and tenant, and give that claim back.
 * A session Stripe will not expire — one completed a moment ago — fails the
 * call and keeps its claim, so the trial it just started is not handed out
 * again.
 */
async function expireOpenCheckouts(
  tenantId: string,
  customerId: string | null,
): Promise<Result<StripeApiError | UnknownBillingError, null>> {
  // Collected before any is expired, so the listing is not paged through while
  // it is being changed.
  const abandoned: Stripe.Checkout.Session[] = [];
  try {
    // Narrowed to the customer when the tenant has one. A first checkout has
    // none yet, so its sessions are told apart by `client_reference_id` alone.
    for await (const session of stripe.checkout.sessions.list({
      status: "open",
      ...(customerId ? { customer: customerId } : {}),
    })) {
      if (session.client_reference_id === tenantId) abandoned.push(session);
    }
  } catch (error) {
    return stripeError("closing the previous checkout", error);
  }

  for (const session of abandoned) {
    const { trialUserId } = session.metadata ?? {};

    try {
      if (trialUserId) await stripe.checkout.sessions.update(session.id, { metadata: { trialUserId: "" } });
      await stripe.checkout.sessions.expire(session.id);
    } catch (error) {
      return stripeError("closing the previous checkout", error);
    }

    if (trialUserId) {
      const [releaseError] = await releaseTrial(trialUserId, tenantId);
      if (releaseError) return err(releaseError);
    }
  }

  return ok(null);
}

/**
 * Undoes a claim for a checkout that never opened.
 *
 * `checkout.session.expired` is what normally gives a claim back, but no
 * session exists to expire here — without this a Stripe outage would cost the
 * user their one trial for good. A release that itself fails is logged rather
 * than reported: the caller is already returning a Stripe error, and the trial
 * is the smaller of the two problems.
 */
async function releaseClaimedTrial(trialDays: number, userId: string, tenantId: string): Promise<void> {
  if (trialDays <= 0) return;

  const [error] = await releaseTrial(userId, tenantId);

  if (error) console.error(`[billing.service] could not release the trial claimed by ${userId}`, error);
}

/**
 * Cancels a tenant's subscription at the end of the period it has paid for.
 *
 * Not an immediate cancellation: the tenant paid through `currentPeriodEnd` and
 * taking the application away before then would be taking back something sold.
 * Stripe keeps the subscription `active` until that date and then sends
 * `customer.subscription.deleted`, so the row here is updated twice — once now
 * with `cancelAtPeriodEnd`, and once by the webhook when access actually ends.
 */
export async function cancelSubscription(
  tenantId: string,
): Promise<
  Result<
    NoStripeSubscriptionError | StripeApiError | UnknownTenantError | UnknownBillingError,
    { currentPeriodEnd: Date | null }
  >
> {
  const [loadError, subscription] = await getTenantSubscription(tenantId);
  if (loadError) return err(loadError);

  if (!subscription.stripeSubscriptionId) {
    return err({
      reason: "NO_STRIPE_SUBSCRIPTION",
      message: "This organization has no subscription to cancel.",
    });
  }

  let canceled: Stripe.Subscription;
  try {
    canceled = await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      cancel_at_period_end: true,
    });
  } catch (error) {
    return stripeError("canceling the subscription", error);
  }

  // Written straight back rather than left to the `customer.subscription.updated`
  // webhook this triggers: the owner is about to be shown the result, and a
  // page that still says "renews" because the event has not arrived yet reads
  // as a cancellation that did not work.
  const [applyError] = await applyStripeSubscription(canceled);
  if (applyError) return err(applyError);

  return ok({ currentPeriodEnd: currentPeriodEnd(canceled) ?? null });
}

/**
 * A Stripe Customer Portal session — where a tenant changes the card its
 * subscription is billed to.
 *
 * Nothing about a payment method is handled here, and that is the point: the
 * card is entered on Stripe's own page, so no card detail ever reaches this
 * application and there is nothing of the sort to store. What comes back is a
 * one-time URL, already bound to this customer.
 *
 * Which of the portal's features are offered — update the card, see receipts,
 * change plan, cancel — is configured in the Stripe dashboard, not here. This
 * application keeps its own cancel and invoice endpoints, so the portal is
 * expected to be configured for payment methods alone; widening it in the
 * dashboard is what would let a tenant cancel down a path the webhook, not
 * `cancelSubscription`, brings back.
 *
 * Like `listInvoices`, the tenant is enforced by *which customer is asked
 * about* — the id comes from the row `requireTenant` resolved, never from the
 * caller.
 */
export async function createBillingPortalSession(
  tenantId: string,
): Promise<Result<NoStripeCustomerError | StripeApiError | UnknownBillingError, { url: string }>> {
  const [loadError, subscription] = await getTenantSubscription(tenantId);
  if (loadError) return err(loadError);

  // Null until the first webhook lands after checkout. There is no billing to
  // manage yet, and Stripe would refuse a customer it has never heard of.
  if (!subscription.stripeCustomerId) {
    return err({
      reason: "NO_STRIPE_CUSTOMER",
      message: "This organization has no billing details to manage yet.",
    });
  }

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: `${config.APP_URL}/account`,
    });

    return ok({ url: session.url });
  } catch (error) {
    return stripeError("opening the billing portal", error);
  }
}

const DEFAULT_INVOICE_PAGE_SIZE = 10;

/** Stripe refuses a limit above this, so the clamp is its ceiling and not a
 *  preference of ours. */
const MAX_INVOICE_PAGE_SIZE = 100;

/** Stripe's invoice onto the shape the API returns. The `?? null` on both URLs
 *  matters: Stripe omits the keys rather than sending null, and `undefined`
 *  would vanish from the JSON and leave the browser reading a missing property
 *  instead of an absent link. */
function toTenantInvoice(invoice: Stripe.Invoice): TenantInvoice {
  return {
    id: invoice.id,
    number: invoice.number,
    created: invoice.created,
    amountPaid: invoice.amount_paid,
    currency: invoice.currency,
    pdfUrl: invoice.invoice_pdf ?? null,
    hostedUrl: invoice.hosted_invoice_url ?? null,
  };
}

/**
 * One page of a tenant's receipts, newest first.
 *
 * Nothing is stored: `stripeCustomerId` is the whole of what this tenant owns
 * here, and the invoices themselves stay in Stripe. That also means the tenant
 * is enforced by *which customer is asked about* — the id comes from the row
 * `requireTenant` resolved, never from the caller, so there is no invoice id to
 * tamper with and no list that could return another tenant's receipts.
 *
 * Paged by cursor because Stripe is: `startingAfter` is the previous page's
 * last invoice id. There is no total to report and no page number to jump to.
 */
export async function listInvoices(
  tenantId: string,
  params: { limit?: number; startingAfter?: string } = {},
): Promise<Result<StripeApiError | UnknownBillingError, TenantInvoicePage>> {
  const [loadError, subscription] = await getTenantSubscription(tenantId);
  if (loadError) return err(loadError);

  // Null until the first webhook lands after checkout. A tenant that never got
  // that far has no receipts rather than a broken page, and asking Stripe about
  // a customer it has never heard of would turn the truthful answer into a 502.
  if (!subscription.stripeCustomerId) {
    return ok({ data: [], hasMore: false, nextCursor: null });
  }

  // Clamped rather than rejected, so a stale bookmark still renders a page.
  const limit = Math.min(MAX_INVOICE_PAGE_SIZE, Math.max(1, Math.trunc(params.limit ?? DEFAULT_INVOICE_PAGE_SIZE)));

  try {
    const page = await stripe.invoices.list({
      customer: subscription.stripeCustomerId,
      // A receipt is a paid invoice. The filter is also what makes every row
      // downloadable: Stripe leaves `invoice_pdf` null until an invoice is
      // finalized, so an unfiltered list could return a draft with no link.
      status: "paid",
      limit,
      // Omitted entirely on the first page — Stripe reads an empty
      // `starting_after` as a cursor rather than as its absence.
      ...(params.startingAfter ? { starting_after: params.startingAfter } : {}),
    });

    return ok({
      data: page.data.map(toTenantInvoice),
      hasMore: page.has_more,
      // Null when there is no next page, so the caller is never offered a
      // "next" that would come back empty.
      nextCursor: page.has_more ? (page.data.at(-1)?.id ?? null) : null,
    });
  } catch (error) {
    return stripeError("listing invoices", error);
  }
}

/**
 * Verifies a webhook request and applies it.
 *
 * `body` must be the raw bytes Express received. Signature verification is over
 * the exact payload Stripe signed, so anything that has been through
 * `express.json()` — parsed and re-serialised — fails to verify even when it is
 * genuine.
 *
 * Only the events that change whether a tenant may use the application are
 * handled; the rest are acknowledged and ignored, because a 4xx makes Stripe
 * redeliver an event nothing here will ever act on.
 */
export async function handleStripeWebhook(
  body: Buffer,
  signature: string | undefined,
): Promise<Result<StripeApiError, { received: true }>> {
  if (!signature) return err({ reason: "STRIPE_ERROR", message: "Missing Stripe signature." });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, config.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    // The one case that must stay a 4xx: an unverified payload is not from
    // Stripe, and asking Stripe to redeliver it would be pointless anyway.
    console.error("[billing.service] webhook signature verification failed", error);
    return err({ reason: "STRIPE_ERROR", message: "Invalid Stripe signature." });
  }

  const result = await applyEvent(event);

  // A tenant we cannot resolve is logged and acknowledged — see
  // `applyStripeSubscription`. A database failure is not: returning an error
  // makes Stripe retry, which is exactly what a transient failure needs.
  if (result && result[0]) {
    const { reason, message } = result[0];

    if (reason === "UNKNOWN_TENANT") {
      console.warn(`[billing.service] ${event.type}: ${message}`);
    } else {
      return err({ reason: "STRIPE_ERROR", message });
    }
  }

  return ok({ received: true });
}

type ApplyResult = Awaited<ReturnType<typeof applyStripeSubscriptionById>>;

/** Returns `null` for an event this application does not act on. */
async function applyEvent(event: Stripe.Event): Promise<ApplyResult | null> {
  switch (event.type) {
    // The subscription's own lifecycle: creation, renewal, plan change, a
    // failed payment moving it to past_due, and the end of a cancelation.
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
    case "customer.subscription.paused":
    case "customer.subscription.resumed":
      return applyStripeSubscription(event.data.object);

    // Checkout finishing is not itself proof of payment: with a delayed
    // notification method the session completes while still unpaid. The
    // subscription it created is the authority, so this only fetches it.
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object;
      if (session.mode !== "subscription" || session.payment_status === "unpaid") return null;

      const subscriptionId = idOf(session.subscription);
      return subscriptionId ? applyStripeSubscriptionById(subscriptionId) : null;
    }

    // The trial is claimed when checkout opens, so a session that Stripe gives
    // up on has to give the claim back or changing your mind on Stripe's page
    // costs you the trial you never started. A session a newer checkout
    // replaced has already given it back, and carries no `trialUserId` here.
    case "checkout.session.expired": {
      const { tenantId, trialUserId } = event.data.object.metadata ?? {};

      // Nothing to give back: this checkout claimed no trial of its own, and
      // releasing on the tenant alone would take away whichever claim it holds.
      if (!tenantId || !trialUserId) return null;

      const [error] = await releaseTrial(trialUserId, tenantId);
      return error ? err(error) : null;
    }

    // Renewals and dunning. Both also produce a subscription event, but not
    // always in a useful order, and re-reading the subscription is idempotent.
    case "invoice.paid":
    case "invoice.payment_failed": {
      const subscriptionId = idOf(event.data.object.parent?.subscription_details?.subscription);
      return subscriptionId ? applyStripeSubscriptionById(subscriptionId) : null;
    }

    default:
      return null;
  }
}
