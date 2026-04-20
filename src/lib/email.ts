import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.RESEND_FROM_EMAIL ?? "noreply@petitco.es";

type OrderItem = {
  name: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
  personalizationText?: string;
};

type OrderEmailData = {
  to: string;
  orderNumber: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  shippingAddress: {
    name: string;
    surname: string;
    street: string;
    city: string;
    postalCode: string;
    province: string;
  };
};

function fmt(n: number) {
  return n.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
}

function renderConfirmationHtml(data: OrderEmailData): string {
  const itemRows = data.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
          <p style="margin:0;font-size:14px;font-weight:600;color:#1c1917;">${item.name}</p>
          <p style="margin:2px 0 0;font-size:12px;color:#78716c;">${item.variantName}</p>
          ${item.personalizationText ? `<p style="margin:2px 0 0;font-size:12px;color:#f43f5e;">✏️ "${item.personalizationText}"</p>` : ""}
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;text-align:center;font-size:14px;color:#57534e;">×${item.quantity}</td>
        <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;text-align:right;font-size:14px;font-weight:600;color:#1c1917;">${fmt(item.unitPrice * item.quantity)}</td>
      </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Pedido confirmado</title></head>
<body style="margin:0;padding:0;background:#fffbf8;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#fffbf8;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Header -->
        <tr><td style="padding:0 0 32px;">
          <h1 style="margin:0;font-size:28px;font-weight:800;color:#be123c;letter-spacing:-0.5px;">Petit&amp;Co</h1>
        </td></tr>

        <!-- Hero -->
        <tr><td style="background:#fff1f3;border-radius:16px;padding:32px;margin-bottom:24px;">
          <p style="margin:0 0 8px;font-size:32px;">🎉</p>
          <h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#1c1917;">¡Pedido confirmado!</h2>
          <p style="margin:0;font-size:15px;color:#78716c;">Hola ${data.customerName}, hemos recibido tu pedido correctamente.</p>
          <p style="margin:8px 0 0;font-size:13px;color:#a8a29e;">Número de pedido: <strong style="color:#be123c;">${data.orderNumber}</strong></p>
        </td></tr>

        <tr><td style="height:24px;"></td></tr>

        <!-- Items -->
        <tr><td style="background:#ffffff;border-radius:16px;padding:24px;border:1px solid #fce7f3;">
          <h3 style="margin:0 0 16px;font-size:16px;font-weight:700;color:#1c1917;">Tu pedido</h3>
          <table width="100%" cellpadding="0" cellspacing="0">
            <thead>
              <tr>
                <th style="text-align:left;font-size:11px;color:#a8a29e;font-weight:600;text-transform:uppercase;padding-bottom:8px;border-bottom:2px solid #fce7f3;">Producto</th>
                <th style="text-align:center;font-size:11px;color:#a8a29e;font-weight:600;text-transform:uppercase;padding-bottom:8px;border-bottom:2px solid #fce7f3;">Cant.</th>
                <th style="text-align:right;font-size:11px;color:#a8a29e;font-weight:600;text-transform:uppercase;padding-bottom:8px;border-bottom:2px solid #fce7f3;">Precio</th>
              </tr>
            </thead>
            <tbody>${itemRows}</tbody>
          </table>
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;">
            <tr>
              <td style="font-size:13px;color:#78716c;padding:4px 0;">Subtotal</td>
              <td style="font-size:13px;color:#78716c;text-align:right;padding:4px 0;">${fmt(data.subtotal)}</td>
            </tr>
            <tr>
              <td style="font-size:13px;color:#78716c;padding:4px 0;">Envío</td>
              <td style="font-size:13px;color:${data.shippingCost === 0 ? "#16a34a" : "#78716c"};text-align:right;padding:4px 0;">${data.shippingCost === 0 ? "Gratis" : fmt(data.shippingCost)}</td>
            </tr>
            <tr style="border-top:2px solid #fce7f3;">
              <td style="font-size:16px;font-weight:700;color:#1c1917;padding:12px 0 4px;"><strong>Total</strong></td>
              <td style="font-size:16px;font-weight:700;color:#be123c;text-align:right;padding:12px 0 4px;"><strong>${fmt(data.total)}</strong></td>
            </tr>
          </table>
        </td></tr>

        <tr><td style="height:24px;"></td></tr>

        <!-- Dirección -->
        <tr><td style="background:#ffffff;border-radius:16px;padding:24px;border:1px solid #fce7f3;">
          <h3 style="margin:0 0 12px;font-size:16px;font-weight:700;color:#1c1917;">Envío a</h3>
          <p style="margin:0;font-size:14px;color:#1c1917;font-weight:600;">${data.shippingAddress.name} ${data.shippingAddress.surname}</p>
          <p style="margin:2px 0;font-size:14px;color:#57534e;">${data.shippingAddress.street}</p>
          <p style="margin:2px 0;font-size:14px;color:#57534e;">${data.shippingAddress.postalCode} ${data.shippingAddress.city}, ${data.shippingAddress.province}</p>
          <p style="margin:12px 0 0;font-size:13px;color:#78716c;">🚀 Entrega estimada en <strong>48-72h laborables</strong></p>
        </td></tr>

        <tr><td style="height:24px;"></td></tr>

        <!-- CTA -->
        <tr><td style="text-align:center;padding:8px 0;">
          <a href="https://www.petitco.es/cuenta/pedidos" style="display:inline-block;background:#f43f5e;color:#fff;text-decoration:none;font-size:14px;font-weight:700;padding:14px 32px;border-radius:14px;">Ver mi pedido →</a>
        </td></tr>

        <tr><td style="height:40px;"></td></tr>

        <!-- Footer -->
        <tr><td style="border-top:1px solid #fce7f3;padding-top:24px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#a8a29e;">© ${new Date().getFullYear()} Petit&amp;Co · <a href="https://www.petitco.es" style="color:#f43f5e;text-decoration:none;">www.petitco.es</a></p>
          <p style="margin:4px 0 0;font-size:11px;color:#d4d4d4;">Regalos únicos para bebés 🍼</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function sendOrderConfirmationEmail(data: OrderEmailData) {
  if (!process.env.RESEND_API_KEY) return; // No-op sin API key

  await resend.emails.send({
    from: `Petit&Co <${FROM}>`,
    to: data.to,
    subject: `✅ Pedido ${data.orderNumber} confirmado | Petit&Co`,
    html: renderConfirmationHtml(data),
  });
}

export async function sendOrderStatusEmail(data: {
  to: string;
  customerName: string;
  orderNumber: string;
  status: string;
}) {
  if (!process.env.RESEND_API_KEY) return;

  const STATUS_LABELS: Record<string, { emoji: string; label: string; desc: string }> = {
    PROCESSING: { emoji: "🔧", label: "En preparación", desc: "Estamos preparando tu pedido con todo el cariño." },
    SHIPPED:    { emoji: "🚚", label: "Enviado",        desc: "Tu pedido está en camino. ¡Ya queda poco!" },
    DELIVERED:  { emoji: "🎉", label: "Entregado",      desc: "Tu pedido ha llegado. ¡Esperamos que lo disfrutes!" },
    CANCELLED:  { emoji: "❌", label: "Cancelado",      desc: "Tu pedido ha sido cancelado. Contacta con nosotras si tienes dudas." },
  };

  const info = STATUS_LABELS[data.status];
  if (!info) return;

  await resend.emails.send({
    from: `Petit&Co <${FROM}>`,
    to: data.to,
    subject: `${info.emoji} Pedido ${data.orderNumber} — ${info.label} | Petit&Co`,
    html: `<!DOCTYPE html><html lang="es"><body style="font-family:Arial,sans-serif;background:#fffbf8;padding:40px 20px;text-align:center;">
      <h1 style="color:#be123c;font-size:24px;">Petit&amp;Co</h1>
      <div style="background:#fff;border-radius:16px;padding:32px;max-width:480px;margin:0 auto;border:1px solid #fce7f3;">
        <p style="font-size:40px;margin:0 0 12px;">${info.emoji}</p>
        <h2 style="font-size:20px;color:#1c1917;margin:0 0 8px;">${info.label}</h2>
        <p style="color:#78716c;font-size:14px;">Hola ${data.customerName},<br>${info.desc}</p>
        <p style="color:#a8a29e;font-size:13px;">Pedido: <strong style="color:#be123c;">${data.orderNumber}</strong></p>
        <a href="https://www.petitco.es/cuenta/pedidos" style="display:inline-block;margin-top:20px;background:#f43f5e;color:#fff;text-decoration:none;padding:12px 28px;border-radius:12px;font-weight:700;font-size:14px;">Ver mi pedido →</a>
      </div>
      <p style="color:#d4d4d4;font-size:11px;margin-top:32px;">© ${new Date().getFullYear()} Petit&amp;Co</p>
    </body></html>`,
  });
}
