"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { ProductVariant, PersonalizationOption } from "@prisma/client";
import { addToCart, fetchCartData } from "@/actions/cart";
import { useCartStore } from "@/components/shop/CartStore";

type Props = {
  basePrice: number;
  variants: ProductVariant[];
  personalizationOptions: PersonalizationOption[];
  isPersonalizable: boolean;
  productName: string;
  categorySlug: string;
};

type PersonalizationState = {
  variantId: string;
  text: string;
  font: string;
  textColor: string;
  icon: string;
};

// Fuentes disponibles en Google Fonts — se precargan todas
const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Montserrat:wght@600&family=Pacifico&family=Dancing+Script:wght@700&family=Quicksand:wght@700&display=swap";

const ICON_MAP: Record<string, string> = {
  none: "",
  star: "★",
  moon: "☽",
  heart: "♥",
  crown: "♛",
};

export function PersonalizationForm({
  basePrice,
  variants,
  personalizationOptions,
  isPersonalizable,
  productName,
  categorySlug,
}: Props) {
  const activeVariant = variants[0];

  const [state, setState] = useState<PersonalizationState>({
    variantId: activeVariant?.id ?? "",
    text: "",
    font: "Montserrat",
    textColor: "#FFFFFF",
    icon: "none",
  });

  const [addedToCart, setAddedToCart] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { openCart, setCartData } = useCartStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Datos derivados
  const selectedVariant = variants.find((v) => v.id === state.variantId) ?? activeVariant;
  const fonts = personalizationOptions.filter((o) => o.type === "FONT");
  const textColors = personalizationOptions.filter((o) => o.type === "TEXT_COLOR");
  const icons = personalizationOptions.filter((o) => o.type === "ICON");
  const sizes = [...new Set(variants.map((v) => v.size).filter(Boolean))] as string[];
  const colors = variants.filter(
    (v, i, arr) => v.color && arr.findIndex((x) => x.color === v.color) === i
  );

  const extraPrice = personalizationOptions
    .filter((o) => {
      if (o.type === "FONT" && o.value === state.font) return true;
      if (o.type === "TEXT_COLOR" && o.value === state.textColor) return true;
      if (o.type === "ICON" && o.value === state.icon) return true;
      return false;
    })
    .reduce((acc, o) => acc + Number(o.extraPrice), 0);

  const totalPrice =
    basePrice + Number(selectedVariant?.priceModifier ?? 0) + extraPrice;

  // Precargar fuentes Google
  useEffect(() => {
    if (typeof window === "undefined") return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = GOOGLE_FONTS_URL;
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  // Dibujar canvas preview
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Fondo con color de la variante
    const bgColor = selectedVariant?.color ?? "#FDE8EE";
    ctx.fillStyle = bgColor;
    // Forma redondeada
    const r = 40;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(W - r, 0);
    ctx.quadraticCurveTo(W, 0, W, r);
    ctx.lineTo(W, H - r);
    ctx.quadraticCurveTo(W, H, W - r, H);
    ctx.lineTo(r, H);
    ctx.quadraticCurveTo(0, H, 0, H - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fill();

    // Fondo interior (círculo central) más claro
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, W * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Emoji del producto (silhouette)
    const EMOJI: Record<string, string> = {
      "chupetes-personalizados": "🍭",
      "biberones-personalizados": "🍼",
      "ropita-bebe": "👕",
      "mantitas-arrullos": "🧸",
      "canastillas-regalo": "🎁",
    };
    ctx.globalAlpha = 0.08;
    ctx.font = `${W * 0.55}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#000000";
    ctx.fillText(EMOJI[categorySlug] ?? "🎁", W / 2, H / 2 + 10);
    ctx.globalAlpha = 1;

    // Marco decorativo
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, W * 0.36, 0, Math.PI * 2);
    ctx.stroke();

    // Icono (si hay)
    const iconChar = ICON_MAP[state.icon] ?? "";
    if (iconChar) {
      ctx.font = `bold ${W * 0.1}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = state.textColor;
      ctx.shadowColor = "rgba(0,0,0,0.2)";
      ctx.shadowBlur = 4;
      ctx.fillText(iconChar, W / 2, H / 2 - (state.text ? W * 0.14 : W * 0.04));
      ctx.shadowBlur = 0;
    }

    // Texto personalizado
    if (state.text) {
      const fontSize = state.text.length > 8 ? W * 0.1 : state.text.length > 5 ? W * 0.13 : W * 0.16;
      ctx.font = `bold ${fontSize}px '${state.font}', sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = state.textColor;
      ctx.shadowColor = "rgba(0,0,0,0.25)";
      ctx.shadowBlur = 6;
      ctx.fillText(
        state.text.toUpperCase(),
        W / 2,
        iconChar ? H / 2 + W * 0.08 : H / 2
      );
      ctx.shadowBlur = 0;
    } else {
      ctx.font = `${W * 0.07}px '${state.font}', sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fillText("Escribe un nombre...", W / 2, H / 2 + (iconChar ? W * 0.1 : 0));
    }
  }, [state, selectedVariant, categorySlug]);

  const handleAddToCart = () => {
    setCartError(null);
    startTransition(async () => {
      try {
        await addToCart({
          variantId: state.variantId,
          quantity: 1,
          personalizationData: isPersonalizable
            ? { text: state.text, font: state.font, textColor: state.textColor, icon: state.icon }
            : undefined,
        });
        const data = await fetchCartData();
        setCartData(data);
        setAddedToCart(true);
        setTimeout(() => { setAddedToCart(false); openCart(); }, 600);
      } catch (e) {
        setCartError(e instanceof Error ? e.message : "Error al añadir al carrito");
      }
    });
  };

  return (
    <div className="flex flex-col gap-8">

      {/* ── PREVIEW CANVAS ─────────────────────────── */}
      {isPersonalizable && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-xs text-stone-400 uppercase tracking-wider font-semibold">
            Vista previa en tiempo real
          </p>
          <canvas
            ref={canvasRef}
            width={320}
            height={320}
            className="rounded-2xl shadow-xl shadow-rose-200/50 max-w-70 w-full"
          />
        </div>
      )}

      {/* ── VARIANTE COLOR ─────────────────────────── */}
      {colors.length > 1 && (
        <div>
          <p className="text-sm font-semibold text-stone-700 mb-3">
            Color:{" "}
            <span className="font-normal text-stone-500">
              {selectedVariant?.name.split("·")[0].trim()}
            </span>
          </p>
          <div className="flex gap-2 flex-wrap">
            {colors.map((v) => (
              <button
                key={v.id}
                onClick={() => setState((s) => ({ ...s, variantId: v.id }))}
                title={v.name}
                className={`w-9 h-9 rounded-full border-2 transition-all ${
                  state.variantId === v.id
                    ? "border-rose-500 scale-110 shadow-md shadow-rose-200"
                    : "border-white ring-1 ring-stone-200 hover:scale-105"
                }`}
                style={{ backgroundColor: v.color! }}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── VARIANTE TALLA ─────────────────────────── */}
      {sizes.length > 1 && (
        <div>
          <p className="text-sm font-semibold text-stone-700 mb-3">Talla</p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const variantForSize = variants.find(
                (v) => v.size === size && v.color === selectedVariant?.color
              );
              const isActive = selectedVariant?.size === size;
              return (
                <button
                  key={size}
                  onClick={() =>
                    variantForSize && setState((s) => ({ ...s, variantId: variantForSize.id }))
                  }
                  disabled={!variantForSize || variantForSize.stock === 0}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                    isActive
                      ? "bg-rose-500 text-white border-rose-500"
                      : variantForSize && variantForSize.stock > 0
                      ? "bg-white text-stone-700 border-stone-200 hover:border-rose-400"
                      : "bg-stone-50 text-stone-300 border-stone-100 cursor-not-allowed line-through"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── PERSONALIZACIÓN ────────────────────────── */}
      {isPersonalizable && (
        <div className="bg-rose-50/60 rounded-2xl p-5 space-y-5 border border-rose-100">
          <p className="text-sm font-semibold text-stone-700 flex items-center gap-2">
            <span>✏️</span> Personaliza tu producto
          </p>

          {/* Texto */}
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1.5">
              Nombre o texto (máx. 12 caracteres)
            </label>
            <input
              type="text"
              maxLength={12}
              value={state.text}
              onChange={(e) => setState((s) => ({ ...s, text: e.target.value }))}
              placeholder="Ej: Olivia"
              className="w-full rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm text-stone-800 placeholder:text-stone-300 focus:outline-none focus:ring-2 focus:ring-rose-300 transition"
            />
          </div>

          {/* Tipografía */}
          {fonts.length > 0 && (
            <div>
              <p className="text-xs font-medium text-stone-500 mb-2">Tipografía</p>
              <div className="grid grid-cols-2 gap-2">
                {fonts.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setState((s) => ({ ...s, font: f.value }))}
                    className={`px-3 py-2.5 rounded-xl text-sm border transition-colors text-left ${
                      state.font === f.value
                        ? "border-rose-400 bg-white shadow-sm text-rose-700"
                        : "border-stone-200 bg-white text-stone-600 hover:border-rose-200"
                    }`}
                    style={{ fontFamily: `'${f.value}', sans-serif` }}
                  >
                    <span className="text-base">{state.text || "Abc"}</span>
                    <span className="block text-[10px] text-stone-400 font-sans mt-0.5">
                      {f.label}
                      {Number(f.extraPrice) > 0 && ` +${Number(f.extraPrice).toFixed(2)}€`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color de texto */}
          {textColors.length > 0 && (
            <div>
              <p className="text-xs font-medium text-stone-500 mb-2">Color del texto</p>
              <div className="flex gap-2 flex-wrap">
                {textColors.map((tc) => (
                  <button
                    key={tc.id}
                    onClick={() => setState((s) => ({ ...s, textColor: tc.value }))}
                    title={`${tc.label}${Number(tc.extraPrice) > 0 ? ` +${Number(tc.extraPrice).toFixed(2)}€` : ""}`}
                    className={`w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center ${
                      state.textColor === tc.value
                        ? "border-rose-500 scale-110 shadow-md"
                        : "border-stone-200 hover:scale-105"
                    }`}
                    style={{ backgroundColor: tc.value }}
                  >
                    {state.textColor === tc.value && (
                      <span
                        className="text-[10px] font-bold"
                        style={{ color: tc.value === "#FFFFFF" ? "#999" : "#fff" }}
                      >
                        ✓
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Icono */}
          {icons.length > 0 && (
            <div>
              <p className="text-xs font-medium text-stone-500 mb-2">Icono</p>
              <div className="flex gap-2 flex-wrap">
                {icons.map((ic) => (
                  <button
                    key={ic.id}
                    onClick={() => setState((s) => ({ ...s, icon: ic.value }))}
                    title={`${ic.label}${Number(ic.extraPrice) > 0 ? ` +${Number(ic.extraPrice).toFixed(2)}€` : ""}`}
                    className={`w-10 h-10 rounded-xl border-2 text-lg transition-all flex items-center justify-center ${
                      state.icon === ic.value
                        ? "border-rose-400 bg-rose-50 shadow-sm"
                        : "border-stone-200 bg-white hover:border-rose-200"
                    }`}
                  >
                    {ICON_MAP[ic.value] ?? "—"}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── PRECIO + CTA ───────────────────────────── */}
      <div className="border-t border-stone-100 pt-6 space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-3xl font-bold text-stone-900">
              {totalPrice.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}
            </p>
            {extraPrice > 0 && (
              <p className="text-xs text-stone-400 mt-0.5">
                Precio base {basePrice.toLocaleString("es-ES", { style: "currency", currency: "EUR" })} +{" "}
                {extraPrice.toLocaleString("es-ES", { style: "currency", currency: "EUR" })} opciones
              </p>
            )}
          </div>
          <p className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2.5 py-1.5 rounded-full">
            {(selectedVariant?.stock ?? 0) > 10
              ? "✓ En stock"
              : (selectedVariant?.stock ?? 0) > 0
              ? `⚡ Solo ${selectedVariant?.stock} disponibles`
              : "✗ Sin stock"}
          </p>
        </div>

        {cartError && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">
            {cartError}
          </p>
        )}

        <button
          onClick={handleAddToCart}
          disabled={(selectedVariant?.stock ?? 0) === 0 || isPending}
          className={`w-full py-4 rounded-2xl text-sm font-semibold transition-all duration-200 ${
            addedToCart
              ? "bg-emerald-500 text-white"
              : (selectedVariant?.stock ?? 0) === 0
              ? "bg-stone-100 text-stone-400 cursor-not-allowed"
              : "bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white shadow-sm shadow-rose-200 active:scale-[0.98]"
          }`}
        >
          {isPending ? "Añadiendo..." : addedToCart ? "✓ ¡Añadido!" : "Añadir al carrito"}
        </button>

        <p className="text-center text-xs text-stone-400">
          🎁 Caja de regalo incluida · 🚀 Envío en 48-72h · 🔒 Pago seguro
        </p>
      </div>
    </div>
  );
}
