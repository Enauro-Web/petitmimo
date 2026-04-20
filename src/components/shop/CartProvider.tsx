"use client";

import { useEffect } from "react";
import { fetchCartData } from "@/actions/cart";
import { useCartStore } from "./CartStore";
import { CartDrawer } from "./CartDrawer";

type InitialCart = Awaited<ReturnType<typeof fetchCartData>>;

export function CartProvider({
  children,
  initialCart,
}: {
  children: React.ReactNode;
  initialCart: InitialCart;
}) {
  const setCartData = useCartStore((s) => s.setCartData);

  // Inicializar con datos del servidor
  useEffect(() => {
    setCartData(initialCart);
  }, [initialCart, setCartData]);

  return (
    <>
      {children}
      <CartDrawer />
    </>
  );
}
