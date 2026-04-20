import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "@/lib/db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2026-03-25.dahlia" });

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "payment_intent.payment_failed") {
    const pi = event.data.object as Stripe.PaymentIntent;
    await db.payment
      .updateMany({
        where: { providerPaymentId: pi.id },
        data: { status: "FAILED" },
      })
      .catch(() => null);
  }

  if (event.type === "charge.refunded") {
    const charge = event.data.object as Stripe.Charge;
    if (charge.payment_intent) {
      await db.payment
        .updateMany({
          where: { providerPaymentId: charge.payment_intent as string },
          data: { status: "REFUNDED" },
        })
        .catch(() => null);
      await db.order
        .updateMany({
          where: { payment: { providerPaymentId: charge.payment_intent as string } },
          data: { status: "REFUNDED" },
        })
        .catch(() => null);
    }
  }

  return NextResponse.json({ received: true });
}
