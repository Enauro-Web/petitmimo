"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { resolveCart, getCartWithItems, calcCartTotals } from "@/lib/cart";
import { sendOrderConfirmationEmail } from "@/lib/email";
import Stripe from "stripe";
import { z } from "zod";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2026-03-25.dahlia" });

const addressSchema = z.object({
  name: z.string().min(2),
  surname: z.string().min(2),
  phone: z.string().min(9),
  street: z.string().min(5),
  city: z.string().min(2),
  province: z.string().min(2),
  postalCode: z.string().regex(/^\d{5}$/, "Código postal inválido"),
  country: z.string().default("ES"),
});

export type AddressInput = z.infer<typeof addressSchema>;
export type AddressError = Partial<Record<keyof AddressInput, string[]>>;

export async function validateAddress(
  data: AddressInput
): Promise<{ ok: true } | { ok: false; errors: AddressError }> {
  const result = addressSchema.safeParse(data);
  if (!result.success) {
    return { ok: false, errors: result.error.flatten().fieldErrors as AddressError };
  }
  return { ok: true };
}

export async function createPaymentIntent(): Promise<
  | { ok: true; clientSecret: string; paymentIntentId: string; amount: number }
  | { ok: false; error: string }
> {
  try {
    const items = await getCartWithItems();
    if (items.length === 0) return { ok: false, error: "El carrito está vacío" };

    const { total } = calcCartTotals(items);
    const session = await auth();
    const { cartId } = await resolveCart();

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(total * 100), // céntimos
      currency: "eur",
      automatic_payment_methods: { enabled: true },
      metadata: {
        cartId,
        userId: session?.user?.id ?? "guest",
      },
    });

    return {
      ok: true,
      clientSecret: paymentIntent.client_secret!,
      paymentIntentId: paymentIntent.id,
      amount: total,
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error al iniciar el pago";
    return { ok: false, error: msg };
  }
}

function generateOrderNumber(): string {
  const date = new Date();
  const yy = String(date.getFullYear()).slice(2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `PC-${yy}${mm}-${rand}`;
}

export async function createOrderFromPayment(
  paymentIntentId: string,
  addressData: AddressInput
): Promise<{ ok: true; orderId: string } | { ok: false; error: string }> {
  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== "succeeded") {
      return { ok: false, error: "El pago no ha sido completado" };
    }

    const existing = await db.order.findFirst({
      where: { payment: { providerPaymentId: paymentIntentId } },
    });
    if (existing) return { ok: true, orderId: existing.id };

    const session = await auth();
    const items = await getCartWithItems();
    if (items.length === 0) return { ok: false, error: "Carrito vacío" };

    const { subtotal, shipping, total } = calcCartTotals(items);

    const order = await db.$transaction(async (tx) => {
      // Guardar dirección
      let userId = session?.user?.id;
      let address;

      if (userId) {
        address = await tx.address.create({
          data: { userId, ...addressData },
        });
      } else {
        // Guest: crear usuario temporal o manejar sin userId
        // Por ahora creamos la orden sin userId
        address = await tx.address.create({
          data: {
            userId: (
              await tx.user.create({
                data: {
                  email: `guest_${Date.now()}@petitco.internal`,
                  name: `${addressData.name} ${addressData.surname}`,
                },
              })
            ).id,
            ...addressData,
          },
        });
        userId = address.userId;
      }

      // Crear pedido
      const newOrder = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId,
          subtotal,
          shippingCost: shipping,
          total,
          shippingAddressId: address.id,
          billingAddressId: address.id,
          status: "CONFIRMED",
          items: {
            create: items.map((item) => ({
              variantId: item.variant.id,
              quantity: item.quantity,
              unitPrice: item.variant.product.basePrice.toNumber() + item.variant.priceModifier.toNumber(),
              personalizationData: item.personalizationData ?? undefined,
              productSnapshot: {
                name: item.variant.product.name,
                variantName: item.variant.name,
                image: item.variant.product.images[0]?.url ?? null,
                slug: item.variant.product.slug,
              },
            })),
          },
          payment: {
            create: {
              provider: "STRIPE",
              providerPaymentId: paymentIntentId,
              status: "SUCCEEDED",
              amount: total,
              currency: "EUR",
              method: "CARD",
            },
          },
        },
      });

      // Decrementar stock
      for (const item of items) {
        await tx.productVariant.update({
          where: { id: item.variant.id },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // Vaciar carrito
      const { cartId } = await resolveCart();
      await tx.cartItem.deleteMany({ where: { cartId } });

      return newOrder;
    });

    // Email de confirmación (no bloquea si falla)
    const userEmail = session?.user?.email;
    if (userEmail && !userEmail.endsWith("@petitco.internal")) {
      sendOrderConfirmationEmail({
        to: userEmail,
        orderNumber: order.orderNumber,
        customerName: session?.user?.name ?? addressData.name,
        items: items.map((item) => ({
          name: item.variant.product.name,
          variantName: item.variant.name,
          quantity: item.quantity,
          unitPrice: item.variant.product.basePrice.toNumber() + item.variant.priceModifier.toNumber(),
          personalizationText: (item.personalizationData as Record<string, string> | null)?.text,
        })),
        subtotal,
        shippingCost: shipping,
        total,
        shippingAddress: addressData,
      }).catch(() => null);
    }

    return { ok: true, orderId: order.id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Error al crear el pedido" };
  }
}
