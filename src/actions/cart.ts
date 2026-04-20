"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { resolveCart, getCartWithItems, calcCartTotals } from "@/lib/cart";
import { z } from "zod";
import type { Prisma } from "@prisma/client";

const addSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
  personalizationData: z.record(z.string(), z.unknown()).optional(),
});

export async function addToCart(input: {
  variantId: string;
  quantity: number;
  personalizationData?: Record<string, unknown>;
}) {
  const parsed = addSchema.safeParse(input);
  if (!parsed.success) throw new Error("Datos inválidos");

  const { variantId, quantity, personalizationData } = parsed.data;

  const variant = await db.productVariant.findUnique({
    where: { id: variantId, isActive: true },
    select: { stock: true },
  });
  if (!variant) throw new Error("Variante no encontrada");
  if (variant.stock < quantity) throw new Error("Stock insuficiente");

  const { cartId, newSessionId } = await resolveCart();

  await db.cartItem.upsert({
    where: { cartId_variantId: { cartId, variantId } },
    create: { cartId, variantId, quantity, personalizationData: personalizationData as Prisma.InputJsonValue },
    update: { quantity: { increment: quantity }, personalizationData: personalizationData as Prisma.InputJsonValue },
  });

  if (newSessionId) {
    const cookieStore = await cookies();
    cookieStore.set("cart_session", newSessionId, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 días
      path: "/",
    });
  }

  revalidatePath("/", "layout");
}

export async function updateCartItemQuantity(itemId: string, quantity: number) {
  if (quantity < 1 || quantity > 99) return;

  await db.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  });

  revalidatePath("/", "layout");
}

export async function removeCartItem(itemId: string) {
  await db.cartItem.delete({ where: { id: itemId } });
  revalidatePath("/", "layout");
}

export async function clearCart() {
  const { cartId } = await resolveCart();
  await db.cartItem.deleteMany({ where: { cartId } });
  revalidatePath("/", "layout");
}

// Llamado desde Client Components — devuelve datos serializables
export async function fetchCartData() {
  const items = await getCartWithItems();
  const { subtotal, shipping, total } = calcCartTotals(items);

  return {
    items: items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      personalizationData: item.personalizationData as Record<string, unknown> | null,
      variantId: item.variant.id,
      variantName: item.variant.name,
      color: item.variant.color,
      size: item.variant.size,
      stock: item.variant.stock,
      price: item.variant.product.basePrice.toNumber() + item.variant.priceModifier.toNumber(),
      productId: item.variant.product.id,
      productName: item.variant.product.name,
      productSlug: item.variant.product.slug,
      productImage: item.variant.product.images[0] ?? null,
      categorySlug: item.variant.product.category.slug,
    })),
    subtotal,
    shipping,
    total,
    count: items.reduce((a, i) => a + i.quantity, 0),
  };
}
