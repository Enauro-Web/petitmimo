import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export type CartItemWithDetails = {
  id: string;
  quantity: number;
  personalizationData: unknown;
  variant: {
    id: string;
    name: string;
    color: string | null;
    size: string | null;
    stock: number;
    priceModifier: { toNumber: () => number };
    product: {
      id: string;
      name: string;
      slug: string;
      basePrice: { toNumber: () => number };
      images: { url: string; alt: string | null }[];
      category: { slug: string };
    };
  };
};

type ResolvedCart = { cartId: string; newSessionId?: string };

export async function resolveCart(): Promise<ResolvedCart> {
  const session = await auth();
  const cookieStore = await cookies();

  if (session?.user?.id) {
    const userId = session.user.id;
    const guestSessionId = cookieStore.get("cart_session")?.value;

    let cart = await db.cart.findUnique({ where: { userId } });

    if (!cart) {
      cart = await db.cart.create({ data: { userId } });
    }

    // Migrar carrito guest → usuario
    if (guestSessionId) {
      const guestCart = await db.cart.findUnique({
        where: { sessionId: guestSessionId },
        include: { items: true },
      });
      if (guestCart && guestCart.items.length > 0) {
        for (const item of guestCart.items) {
          await db.cartItem.upsert({
            where: { cartId_variantId: { cartId: cart.id, variantId: item.variantId } },
            create: {
              cartId: cart.id,
              variantId: item.variantId,
              quantity: item.quantity,
              personalizationData: item.personalizationData ?? undefined,
            },
            update: { quantity: { increment: item.quantity } },
          });
        }
        await db.cart.delete({ where: { id: guestCart.id } });
      }
    }

    return { cartId: cart.id };
  }

  // Guest
  const sessionId = cookieStore.get("cart_session")?.value;
  if (sessionId) {
    let cart = await db.cart.findUnique({ where: { sessionId } });
    if (!cart) cart = await db.cart.create({ data: { sessionId } });
    return { cartId: cart.id };
  }

  // Nuevo guest
  const newSessionId = crypto.randomUUID();
  await db.cart.create({ data: { sessionId: newSessionId } });
  return { cartId: (await db.cart.findUnique({ where: { sessionId: newSessionId } }))!.id, newSessionId };
}

export async function getCartWithItems(): Promise<CartItemWithDetails[]> {
  const session = await auth();
  const cookieStore = await cookies();

  const sessionId = !session?.user?.id ? cookieStore.get("cart_session")?.value : undefined;

  const cart = await db.cart.findFirst({
    where: session?.user?.id
      ? { userId: session.user.id }
      : sessionId
      ? { sessionId }
      : { id: "__never__" },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  basePrice: true,
                  images: { where: { isPrimary: true }, take: 1, select: { url: true, alt: true } },
                  category: { select: { slug: true } },
                },
              },
            },
          },
        },
        orderBy: { id: "asc" },
      },
    },
  });

  return (cart?.items ?? []) as CartItemWithDetails[];
}

export function calcCartTotals(items: CartItemWithDetails[]) {
  const subtotal = items.reduce((acc, item) => {
    const price =
      item.variant.product.basePrice.toNumber() +
      item.variant.priceModifier.toNumber();
    return acc + price * item.quantity;
  }, 0);
  const shipping = subtotal >= 49 ? 0 : 3.99;
  return { subtotal, shipping, total: subtotal + shipping };
}
