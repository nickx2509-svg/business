import Company from "../../model/company.model";
import User from "../../model/user.model";
import { AuthError } from "../auth/auth.errors";
import connectDB from "../db";
import { seatInfo } from "../invites";
import { limited } from "../rateLimit";
import Stripe from "stripe";

type Me = { userId: string; companyId: string; role: "ADMIN" | "MANAGER" | "EMPLOYEE" };
type Interval = "monthly" | "yearly";
type Currency = "usd" | "inr";
type Co = { plan?: string; planInterval?: string | null; planStatus?: string | null; currentPeriodEnd?: Date | null; cancelAtPeriodEnd?: boolean; stripeCustomerId?: string | null; stripeSubscriptionId?: string | null };

const FREE = { maxUsers: 3, maxManagers: 1 };
const PRO = { maxUsers: Number(process.env.PRO_MAX_USERS) || 25, maxManagers: Number(process.env.PRO_MAX_MANAGERS) || 5 };
const bad = (m: string) => new AuthError(400, "VALIDATION_ERROR", m);

let client: Stripe | null = null;
export function stripe() {
  const k = process.env.STRIPE_SECRET_KEY;
  if (!k) throw new AuthError(503, "BILLING_NOT_CONFIGURED", "Billing is not set up yet. Ask your admin.");
  return (client ??= new Stripe(k));
}

const PRICE: Record<Currency, Record<Interval, string | undefined>> = {
  usd: { monthly: process.env.STRIPE_PRICE_MONTHLY, yearly: process.env.STRIPE_PRICE_YEARLY },
  inr: { monthly: process.env.STRIPE_PRICE_MONTHLY_INR, yearly: process.env.STRIPE_PRICE_YEARLY_INR },
};

/* Real amounts come from Stripe, cached for ten minutes */
let cache: { at: number; v: Record<string, number | null> } | null = null;
async function amounts() {
  if (cache && Date.now() - cache.at < 600_000) return cache.v;
  const v: Record<string, number | null> = {};
  if (process.env.STRIPE_SECRET_KEY) {
    for (const c of ["usd", "inr"] as Currency[]) for (const i of ["monthly", "yearly"] as Interval[]) {
      const id = PRICE[c][i];
      v[`${c}.${i}`] = null;
      if (id) { try { const p = await stripe().prices.retrieve(id); v[`${c}.${i}`] = p.unit_amount; } catch { /* leave null */ } }
    }
  }
  cache = { at: Date.now(), v };
  return v;
}

export async function summary(me: Me) {
  await connectDB();
  const c = await Company.findById(me.companyId).select("plan planInterval planStatus currentPeriodEnd cancelAtPeriodEnd maxUsers maxManagers").lean<Co & { maxUsers?: number; maxManagers?: number }>();
  const seats = await seatInfo(me.companyId);
  const a = process.env.STRIPE_SECRET_KEY ? await amounts() : {};
  return {
    isAdmin: me.role === "ADMIN",
    plan: c?.plan === "PRO" ? "PRO" : c?.plan ?? "FREE",
    interval: c?.planInterval ?? null, status: c?.planStatus ?? null, periodEnd: c?.currentPeriodEnd ?? null, cancelAtPeriodEnd: !!c?.cancelAtPeriodEnd,
    seats: { used: seats.used, max: seats.max },
    configured: !!process.env.STRIPE_SECRET_KEY && !!PRICE.usd.monthly,
    currencies: { usd: !!(PRICE.usd.monthly && PRICE.usd.yearly), inr: !!(PRICE.inr.monthly && PRICE.inr.yearly) },
    amounts: a, // in the smallest unit (cents, paise)
  };
}

async function secretFor(sub: Stripe.Subscription) {
  const inv = typeof sub.latest_invoice === "string" ? sub.latest_invoice : sub.latest_invoice?.id;
  if (!inv) throw new AuthError(502, "BILLING_FAILED", "Could not start the payment.");
  const s = stripe();
  try { // newer Stripe API versions
    const i = (await s.invoices.retrieve(inv, { expand: ["confirmation_secret"] } as never)) as unknown as { confirmation_secret?: { client_secret?: string } };
    if (i.confirmation_secret?.client_secret) return i.confirmation_secret.client_secret;
  } catch { /* try the older shape */ }
  const i2 = (await s.invoices.retrieve(inv, { expand: ["payment_intent"] } as never)) as unknown as { payment_intent?: { client_secret?: string } };
  if (!i2.payment_intent?.client_secret) throw new AuthError(502, "BILLING_FAILED", "Could not start the payment.");
  return i2.payment_intent.client_secret;
}

export async function startSubscription(me: Me, b: Record<string, unknown>) {
  await connectDB();
  if (me.role !== "ADMIN") throw new AuthError(403, "FORBIDDEN", "Only an admin can change the plan.");
  if (limited(`bill:${me.userId}`, 15, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many attempts. Wait a minute.");
  const interval: Interval = b.interval === "yearly" ? "yearly" : b.interval === "monthly" ? "monthly" : (() => { throw bad("Choose monthly or yearly."); })();
  const currency: Currency = b.currency === "inr" ? "inr" : "usd";
  const price = PRICE[currency][interval];
  if (!price) throw new AuthError(503, "BILLING_NOT_CONFIGURED", `The ${currency.toUpperCase()} price is not set up yet.`);

  const c = await Company.findById(me.companyId).select("name plan planStatus stripeCustomerId stripeSubscriptionId").lean<Co & { name?: string }>();
  if (!c) throw new AuthError(404, "NOT_FOUND", "Company not found.");
  if (c.plan === "PRO" && ["active", "trialing", "past_due"].includes(c.planStatus ?? "")) throw new AuthError(409, "ALREADY_PRO", "This workspace is already on Pro. Manage it from billing.");

  const s = stripe();
  let customer = c.stripeCustomerId;
  if (!customer) {
    const u = await User.findById(me.userId).select("email name").lean<{ email: string; name: string }>();
    customer = (await s.customers.create({ email: u?.email, name: c.name, metadata: { companyId: me.companyId } })).id;
    await Company.updateOne({ _id: me.companyId }, { $set: { stripeCustomerId: customer } });
  }
  // an unfinished attempt from before is cancelled, so changing the interval never leaves clutter or double charges
  if (c.stripeSubscriptionId && c.planStatus !== "active") { try { await s.subscriptions.cancel(c.stripeSubscriptionId); } catch { /* already gone */ } }

  const sub = await s.subscriptions.create({
    customer, items: [{ price }], payment_behavior: "default_incomplete",
    payment_settings: { save_default_payment_method: "on_subscription" }, metadata: { companyId: me.companyId },
  });
  await Company.updateOne({ _id: me.companyId }, { $set: { stripeSubscriptionId: sub.id, planStatus: "incomplete" } });
  return { clientSecret: await secretFor(sub) };
}

export async function portal(me: Me, returnUrl: string) {
  await connectDB();
  if (me.role !== "ADMIN") throw new AuthError(403, "FORBIDDEN", "Only an admin can manage billing.");
  const c = await Company.findById(me.companyId).select("stripeCustomerId").lean<Co>();
  if (!c?.stripeCustomerId) throw new AuthError(409, "NO_CUSTOMER", "There is no subscription to manage yet.");
  const r = await stripe().billingPortal.sessions.create({ customer: c.stripeCustomerId, return_url: returnUrl });
  return { url: r.url };
}

/* ---------------- webhook: the only thing that changes the plan ---------------- */
async function apply(sub: Stripe.Subscription) {
  const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const co = await Company.findOne({ $or: [{ _id: sub.metadata?.companyId && /^[a-f0-9]{24}$/.test(sub.metadata.companyId) ? sub.metadata.companyId : undefined }, { stripeCustomerId: customer }].filter((x) => Object.values(x)[0]) }).select("_id stripeSubscriptionId");
  if (!co) return;
  if (co.stripeSubscriptionId && co.stripeSubscriptionId !== sub.id && ["incomplete_expired", "canceled"].includes(sub.status)) return; // an old attempt ended; it must not downgrade the current one

  const item = sub.items.data[0];
  const end = (sub as unknown as { current_period_end?: number }).current_period_end ?? (item as unknown as { current_period_end?: number })?.current_period_end;
  const pro = ["active", "trialing", "past_due"].includes(sub.status);
  const gone = ["canceled", "unpaid", "incomplete_expired"].includes(sub.status);
  const set: Record<string, unknown> = {
    stripeSubscriptionId: sub.id, planStatus: sub.status, cancelAtPeriodEnd: !!sub.cancel_at_period_end,
    planInterval: item?.price.recurring?.interval === "year" ? "yearly" : "monthly", currentPeriodEnd: end ? new Date(end * 1000) : null,
  };
  if (pro) Object.assign(set, { plan: "PRO", ...PRO });
  if (gone) Object.assign(set, { plan: "FREE", ...FREE, planInterval: null });
  await Company.updateOne({ _id: co._id }, { $set: set });
}

export async function handleWebhook(raw: string, signature: string | null) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !signature) throw new Error("bad-signature");
  const event = stripe().webhooks.constructEvent(raw, signature, secret); // throws on a forged request
  await connectDB();
  if (["customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted"].includes(event.type)) await apply(event.data.object as Stripe.Subscription);
}