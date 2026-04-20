"use client";

import { useTransition } from "react";
import { updateOrderStatus } from "@/actions/admin";
import type { OrderStatus } from "@prisma/client";

const OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "PENDING",    label: "Pendiente" },
  { value: "CONFIRMED",  label: "Confirmado" },
  { value: "PROCESSING", label: "Preparando" },
  { value: "SHIPPED",    label: "Enviado" },
  { value: "DELIVERED",  label: "Entregado" },
  { value: "CANCELLED",  label: "Cancelado" },
  { value: "REFUNDED",   label: "Reembolsado" },
];

export function StatusSelect({ orderId, current }: { orderId: string; current: OrderStatus }) {
  const [pending, startTransition] = useTransition();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value as OrderStatus;
    if (next === current) return;
    startTransition(() => updateOrderStatus(orderId, next));
  };

  return (
    <select
      value={current}
      onChange={handleChange}
      disabled={pending}
      className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-rose-300 disabled:opacity-50 transition cursor-pointer"
    >
      {OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}
