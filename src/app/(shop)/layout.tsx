import { auth } from "@/lib/auth";
import { fetchCartData } from "@/actions/cart";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartProvider } from "@/components/shop/CartProvider";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [session, initialCart] = await Promise.all([auth(), fetchCartData()]);

  return (
    <CartProvider initialCart={initialCart}>
      <Header userSession={session?.user} />
      <main className="flex-1">{children}</main>
      <Footer />
    </CartProvider>
  );
}
