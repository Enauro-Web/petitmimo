"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { AddressForm } from "./AddressForm";
import { validateAddress, createPaymentIntent, createOrderFromPayment } from "@/actions/checkout";
import type { AddressInput, AddressError } from "@/actions/checkout";
import type { CartItem } from "@/components/shop/CartStore";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

type Step = "address" | "payment" | "processing";

const EMPTY_ADDRESS: AddressInput = {
  name: "", surname: "", phone: "", street: "", city: "", province: "", postalCode: "", country: "ES",
};

const STEP_LABELS = [
  { step: "address", label: "Dirección" },
  { step: "payment", label: "Pago" },
];

// ── Inner Stripe payment form ──────────────────────────────────────────────────
function StripePaymentForm({
  paymentIntentId,
  address,
  amount,
  onSuccess,
  onBack,
}: {
  paymentIntentId: string;
  address: AddressInput;
  amount: number;
  onSuccess: (orderId: string) => void;
  onBack: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setError(null);
    startTransition(async () => {
      // Confirmar con Stripe
      const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
      });

      if (stripeError) {
        setError(stripeError.message ?? "Error al procesar el pago");
        return;
      }

      if (paymentIntent?.status === "succeeded") {
        const result = await createOrderFromPayment(paymentIntentId, address);
        if (result.ok) {
          onSuccess(result.orderId);
        } else {
          setError(result.error);
        }
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement
        options={{
          layout: "tabs",
          fields: { billingDetails: { address: "never" } },
        }}
      />

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={pending}
          className="px-5 py-3.5 rounded-2xl border border-stone-200 text-sm font-medium text-stone-600 hover:bg-stone-50 transition disabled:opacity-50"
        >
          ← Volver
        </button>
        <button
          type="submit"
          disabled={!stripe || pending}
          className="flex-1 bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-semibold py-3.5 rounded-2xl text-sm transition-colors"
        >
          {pending ? "Procesando..." : `Pagar ${amount.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}`}
        </button>
      </div>

      <p className="text-center text-xs text-stone-400">
        🔒 Pago gestionado por Stripe · Tus datos están protegidos
      </p>
    </form>
  );
}

// ── Main checkout flow ─────────────────────────────────────────────────────────
export function CheckoutFlow({ items, subtotal, shipping, total }: {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("address");
  const [address, setAddress] = useState<AddressInput>(EMPTY_ADDRESS);
  const [addressErrors, setAddressErrors] = useState<AddressError>({});
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState(total);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const updateAddress = (field: keyof AddressInput, value: string) => {
    setAddress((a) => ({ ...a, [field]: value }));
    if (addressErrors[field]) setAddressErrors((e) => ({ ...e, [field]: undefined }));
  };

  const handleAddressNext = () => {
    setGlobalError(null);
    startTransition(async () => {
      const result = await validateAddress(address);
      if (!result.ok) {
        setAddressErrors(result.errors);
        return;
      }

      const pi = await createPaymentIntent();
      if (!pi.ok) {
        setGlobalError(pi.error);
        return;
      }

      setClientSecret(pi.clientSecret);
      setPaymentIntentId(pi.paymentIntentId);
      setPaymentAmount(pi.amount);
      setStep("payment");
    });
  };

  const handleOrderSuccess = (orderId: string) => {
    router.push(`/confirmacion/${orderId}`);
  };

  const currentStepIndex = step === "address" ? 0 : 1;

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center gap-2">
        {STEP_LABELS.map(({ step: s, label }, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`flex items-center gap-2 ${i <= currentStepIndex ? "text-rose-600" : "text-stone-400"}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                i < currentStepIndex ? "bg-rose-500 border-rose-500 text-white"
                : i === currentStepIndex ? "border-rose-500 text-rose-600"
                : "border-stone-200 text-stone-400"
              }`}>
                {i < currentStepIndex ? "✓" : i + 1}
              </div>
              <span className="text-sm font-medium hidden sm:block">{label}</span>
            </div>
            {i < STEP_LABELS.length - 1 && (
              <div className={`h-px w-8 sm:w-12 ${i < currentStepIndex ? "bg-rose-400" : "bg-stone-200"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Paso 1 — Dirección */}
      {step === "address" && (
        <div className="space-y-5">
          <h2 className="text-lg font-semibold text-stone-800">Dirección de envío</h2>

          <AddressForm data={address} errors={addressErrors} onChange={updateAddress} />

          {globalError && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
              {globalError}
            </p>
          )}

          {/* Info envío */}
          <div className="bg-stone-50 rounded-xl p-4 text-sm text-stone-600 flex items-start gap-3">
            <span className="text-lg mt-0.5">🚀</span>
            <div>
              <p className="font-medium">Envío {shipping === 0 ? "gratuito" : `${shipping.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}`}</p>
              <p className="text-xs text-stone-400 mt-0.5">Entrega estimada en 48-72h laborables · Seguimiento por email</p>
            </div>
          </div>

          <button
            onClick={handleAddressNext}
            disabled={pending}
            className="w-full bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-semibold py-4 rounded-2xl text-sm transition-colors shadow-sm shadow-rose-200"
          >
            {pending ? "Verificando..." : "Continuar al pago →"}
          </button>
        </div>
      )}

      {/* Paso 2 — Pago Stripe */}
      {step === "payment" && clientSecret && paymentIntentId && (
        <div className="space-y-5">
          <h2 className="text-lg font-semibold text-stone-800">Método de pago</h2>
          <Elements
            stripe={stripePromise}
            options={{
              clientSecret,
              appearance: {
                theme: "stripe",
                variables: {
                  colorPrimary: "#f43f5e",
                  borderRadius: "12px",
                  fontFamily: "DM Sans, system-ui, sans-serif",
                },
              },
            }}
          >
            <StripePaymentForm
              paymentIntentId={paymentIntentId}
              address={address}
              amount={paymentAmount}
              onSuccess={handleOrderSuccess}
              onBack={() => setStep("address")}
            />
          </Elements>
        </div>
      )}
    </div>
  );
}
