"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendOrderStatusEmail } from "@/lib/email";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { OrderStatus } from "@prisma/client";

async function requireAdmin() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/");
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  await requireAdmin();

  const order = await db.order.update({
    where: { id: orderId },
    data: { status },
    include: {
      user: { select: { email: true, name: true } },
    },
  });

  // Email al cliente si tiene cuenta real
  if (order.user?.email && !order.user.email.endsWith("@petitco.internal")) {
    await sendOrderStatusEmail({
      to: order.user.email,
      customerName: order.user.name ?? "Cliente",
      orderNumber: order.orderNumber,
      status,
    }).catch(() => null);
  }

  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${orderId}`);
}

export async function getAdminMetrics() {
  await requireAdmin();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalOrders,
    monthOrders,
    revenueResult,
    monthRevenueResult,
    totalProducts,
    totalCustomers,
    recentOrders,
    ordersByStatus,
  ] = await Promise.all([
    db.order.count(),
    db.order.count({ where: { createdAt: { gte: startOfMonth } } }),
    db.order.aggregate({
      _sum: { total: true },
      where: { status: { notIn: ["CANCELLED", "REFUNDED"] } },
    }),
    db.order.aggregate({
      _sum: { total: true },
      where: {
        status: { notIn: ["CANCELLED", "REFUNDED"] },
        createdAt: { gte: startOfMonth },
      },
    }),
    db.product.count({ where: { isActive: true } }),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.order.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
        _count: { select: { items: true } },
      },
    }),
    db.order.groupBy({
      by: ["status"],
      _count: true,
    }),
  ]);

  return {
    totalOrders,
    monthOrders,
    revenue: revenueResult._sum.total?.toNumber() ?? 0,
    monthRevenue: monthRevenueResult._sum.total?.toNumber() ?? 0,
    totalProducts,
    totalCustomers,
    recentOrders,
    ordersByStatus,
  };
}
