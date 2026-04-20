import type { OrderStatus } from "@prisma/client";

const CONFIG: Record<OrderStatus, { label: string; className: string }> = {
  PENDING:    { label: "Pendiente",    className: "bg-yellow-100 text-yellow-700" },
  CONFIRMED:  { label: "Confirmado",   className: "bg-blue-100 text-blue-700" },
  PROCESSING: { label: "Preparando",   className: "bg-violet-100 text-violet-700" },
  SHIPPED:    { label: "Enviado",      className: "bg-indigo-100 text-indigo-700" },
  DELIVERED:  { label: "Entregado",    className: "bg-emerald-100 text-emerald-700" },
  CANCELLED:  { label: "Cancelado",    className: "bg-red-100 text-red-600" },
  REFUNDED:   { label: "Reembolsado",  className: "bg-stone-100 text-stone-500" },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, className } = CONFIG[status] ?? CONFIG.PENDING;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${className}`}>
      {label}
    </span>
  );
}
