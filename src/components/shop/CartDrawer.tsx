"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "./CartStore";
import { removeCartItem, updateCartItemQuantity, fetchCartData } from "@/actions/cart";

const CATEGORY_EMOJI: Record<string, string> = {
  "chupetes-personalizados": "🍭",
  "biberones-personalizados": "🍼",
  "ropita-bebe": "👕",
  "mantitas-arrullos": "🧸",
  "canastillas-regalo": "🎁",
};

export function CartDrawer() {
  const { isOpen, closeCart, items, subtotal, shipping, total, count, setCartData, setLoading } =
    useCartStore();
  const [pending, startTransition] = useTransition();

  const refresh = () => {
    startTransition(async () => {
      setLoading(true);
      const data = await fetchCartData();
      setCartData(data);
      setLoading(false);
    });
  };

  const handleRemove = (itemId: string) => {
    startTransition(async () => {
      await removeCartItem(itemId);
      refresh();
    });
  };

  const handleQty = (itemId: string, qty: number) => {
    startTransition(async () => {
      await updateCartItemQuantity(itemId, qty);
      refresh();
    });
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <h2 className="font-semibold text-stone-800">
            Carrito
            {count > 0 && (
              <span className="ml-2 text-xs bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full font-bold">
                {count}
              </span>
            )}
          </h2>
          <button
            onClick={closeCart}
            className="p-2 rounded-full hover:bg-stone-100 transition text-stone-400 hover:text-stone-600"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4">
              <span className="text-5xl">🛍️</span>
              <p className="text-stone-500 text-sm">Tu carrito está vacío</p>
              <Link
                href="/catalogo"
                onClick={closeCart}
                className="bg-rose-500 text-white px-6 py-3 rounded-xl text-sm font-medium hover:bg-rose-600 transition"
              >
                Explorar productos
              </Link>
            </div>
          ) : (
            <ul className={`space-y-4 transition-opacity ${pending ? "opacity-50" : ""}`}>
              {items.map((item) => {
                const personalization = item.personalizationData as Record<string, string> | null;
                return (
                  <li key={item.id} className="flex gap-3">
                    {/* Imagen */}
                    <div className="w-16 h-16 rounded-xl bg-rose-50 flex-shrink-0 relative overflow-hidden">
                      {item.productImage ? (
                        <Image
                          src={item.productImage.url}
                          alt={item.productImage.alt ?? item.productName}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-2xl opacity-30">
                          {CATEGORY_EMOJI[item.categorySlug] ?? "🎁"}
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/producto/${item.productSlug}`}
                        onClick={closeCart}
                        className="text-sm font-medium text-stone-800 hover:text-rose-600 transition line-clamp-1"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-xs text-stone-400 mt-0.5">{item.variantName}</p>
                      {personalization?.text && (
                        <p className="text-xs text-rose-500 mt-0.5">
                          ✏️ &ldquo;{personalization.text}&rdquo;
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-2">
                        {/* Cantidad */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleQty(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1 || pending}
                            className="w-6 h-6 rounded-full border border-stone-200 flex items-center justify-center text-stone-500 hover:border-rose-300 hover:text-rose-500 transition disabled:opacity-40 text-sm"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-sm font-medium text-stone-700">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQty(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.stock || pending}
                            className="w-6 h-6 rounded-full border border-stone-200 flex items-center justify-center text-stone-500 hover:border-rose-300 hover:text-rose-500 transition disabled:opacity-40 text-sm"
                          >
                            +
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <p className="text-sm font-bold text-stone-900">
                            {(item.price * item.quantity).toLocaleString("es-ES", {
                              style: "currency",
                              currency: "EUR",
                            })}
                          </p>
                          <button
                            onClick={() => handleRemove(item.id)}
                            disabled={pending}
                            className="text-stone-300 hover:text-red-400 transition disabled:opacity-40"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-stone-100 space-y-3 bg-stone-50/80">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm text-stone-500">
                <span>Subtotal</span>
                <span>{subtotal.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}</span>
              </div>
              <div className="flex justify-between text-sm text-stone-500">
                <span>Envío</span>
                <span>
                  {shipping === 0 ? (
                    <span className="text-emerald-600 font-medium">Gratis</span>
                  ) : (
                    shipping.toLocaleString("es-ES", { style: "currency", currency: "EUR" })
                  )}
                </span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-stone-400">
                  Envío gratis a partir de{" "}
                  <span className="font-medium text-rose-500">49,00€</span>
                </p>
              )}
              <div className="flex justify-between font-bold text-stone-900 text-base pt-1 border-t border-stone-200">
                <span>Total</span>
                <span>{total.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="block w-full bg-rose-500 hover:bg-rose-600 text-white text-center py-3.5 rounded-2xl text-sm font-semibold transition-colors shadow-sm shadow-rose-200"
            >
              Finalizar compra →
            </Link>
            <button
              onClick={closeCart}
              className="block w-full text-center text-sm text-stone-400 hover:text-stone-600 transition py-1"
            >
              Seguir comprando
            </button>
          </div>
        )}
      </div>
    </>
  );
}
