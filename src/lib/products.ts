import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  basePrice: Prisma.Decimal;
  isPersonalizable: boolean;
  category: { name: string; slug: string };
  images: { url: string; alt: string | null }[];
  variants: { color: string | null; size: string | null; priceModifier: Prisma.Decimal }[];
};

export type SortOption = "novedad" | "precio-asc" | "precio-desc";

export type ProductFilters = {
  categorySlug?: string;
  color?: string;
  size?: string;
  sort?: SortOption;
  page?: number;
};

const PAGE_SIZE = 12;

export async function getProducts(filters: ProductFilters = {}): Promise<{
  products: ProductCardData[];
  total: number;
  pageCount: number;
}> {
  const { categorySlug, color, size, sort = "novedad", page = 1 } = filters;

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(categorySlug && { category: { slug: categorySlug } }),
    ...(color && { variants: { some: { color: { contains: color, mode: "insensitive" } } } }),
    ...(size && { variants: { some: { size: { equals: size, mode: "insensitive" } } } }),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === "precio-asc"
      ? { basePrice: "asc" }
      : sort === "precio-desc"
      ? { basePrice: "desc" }
      : { createdAt: "desc" };

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        name: true,
        slug: true,
        basePrice: true,
        isPersonalizable: true,
        category: { select: { name: true, slug: true } },
        images: {
          where: { isPrimary: true },
          take: 1,
          select: { url: true, alt: true },
        },
        variants: {
          where: { isActive: true },
          select: { color: true, size: true, priceModifier: true },
          distinct: ["color"],
          take: 6,
        },
      },
    }),
    db.product.count({ where }),
  ]);

  return { products, total, pageCount: Math.ceil(total / PAGE_SIZE) };
}

export async function getProductBySlug(slug: string) {
  return db.product.findUnique({
    where: { slug, isActive: true },
    include: {
      category: { select: { name: true, slug: true } },
      images: { orderBy: { sortOrder: "asc" } },
      variants: { where: { isActive: true }, orderBy: { sku: "asc" } },
      personalizationOptions: { orderBy: { type: "asc" } },
    },
  });
}

export async function getFilterOptions(categorySlug?: string) {
  const where: Prisma.ProductVariantWhereInput = categorySlug
    ? { product: { isActive: true, category: { slug: categorySlug } } }
    : { product: { isActive: true } };

  const [colors, sizes] = await Promise.all([
    db.productVariant.findMany({
      where: { ...where, color: { not: null } },
      select: { color: true, name: true },
      distinct: ["color"],
      orderBy: { name: "asc" },
    }),
    db.productVariant.findMany({
      where: { ...where, size: { not: null } },
      select: { size: true },
      distinct: ["size"],
      orderBy: { size: "asc" },
    }),
  ]);

  return {
    colors: colors.map((v) => ({ value: v.color!, label: v.name.split("·")[0].trim() })),
    sizes: sizes.map((v) => ({ value: v.size!, label: v.size! })),
  };
}
