import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const db = new PrismaClient({ adapter });

// ─── CATEGORÍAS ───────────────────────────────────────────────────────────────

const categories = [
  {
    name: "Chupetes Personalizados",
    slug: "chupetes-personalizados",
    description:
      "Chupetes personalizados con el nombre del bebé. Fabricados con materiales seguros, sin BPA.",
    imageUrl: "/images/categories/chupetes.jpg",
    sortOrder: 1,
    metaTitle: "Chupetes Personalizados para Bebé | Petit&Co",
    metaDescription:
      "Chupetes personalizados con nombre y diseño único. Seguros, sin BPA. Envío en 48h.",
  },
  {
    name: "Biberones Personalizados",
    slug: "biberones-personalizados",
    description:
      "Biberones personalizados con nombre o mensaje especial. Vidrio y plástico sin BPA.",
    imageUrl: "/images/categories/biberones.jpg",
    sortOrder: 2,
    metaTitle: "Biberones Personalizados | Petit&Co",
    metaDescription:
      "Biberones personalizados con el nombre de tu bebé. Materiales seguros y certificados.",
  },
  {
    name: "Ropita de Bebé",
    slug: "ropita-bebe",
    description:
      "Ropa para bebé de 0 a 24 meses. Algodón 100% orgánico, suave y transpirable.",
    imageUrl: "/images/categories/ropita.jpg",
    sortOrder: 3,
    metaTitle: "Ropita de Bebé Personalizada | Petit&Co",
    metaDescription:
      "Ropa de bebé en algodón orgánico. Personalizable con nombre bordado.",
  },
  {
    name: "Mantitas y Arrullos",
    slug: "mantitas-arrullos",
    description:
      "Mantitas y arrullos suaves para envolver a tu bebé con todo el amor.",
    imageUrl: "/images/categories/mantitas.jpg",
    sortOrder: 4,
    metaTitle: "Mantitas y Arrullos para Bebé | Petit&Co",
    metaDescription:
      "Mantitas y arrullos personalizados. El regalo perfecto para un recién nacido.",
  },
  {
    name: "Canastillas Regalo",
    slug: "canastillas-regalo",
    description:
      "Canastillas regalo para recién nacidos. Selección curada de productos premium.",
    imageUrl: "/images/categories/canastillas.jpg",
    sortOrder: 5,
    metaTitle: "Canastillas Regalo Bebé | Petit&Co",
    metaDescription:
      "Canastillas regalo para bebés recién nacidos. Personalizadas y enviadas en caja de regalo.",
  },
];

// ─── PRODUCTOS ────────────────────────────────────────────────────────────────

const products = [
  // ── CHUPETES ──
  {
    categorySlug: "chupetes-personalizados",
    name: "Chupete Personalizado Clásico",
    slug: "chupete-personalizado-clasico",
    description:
      "Chupete redondo con nombre grabado en la tetina. Fabricado en silicona médica, sin BPA, sin ftalatos. Apto desde el nacimiento. El grabado es permanente y no se deteriora con el lavado.",
    basePrice: 12.95,
    isPersonalizable: true,
    metaTitle: "Chupete Personalizado Clásico con Nombre | Petit&Co",
    metaDescription:
      "Chupete personalizado con el nombre de tu bebé. Silicona médica, sin BPA. Desde 12,95€.",
    images: [
      { url: "/images/products/chupete-clasico-rosa.jpg", alt: "Chupete personalizado rosa", isPrimary: true, sortOrder: 0 },
      { url: "/images/products/chupete-clasico-azul.jpg", alt: "Chupete personalizado azul", isPrimary: false, sortOrder: 1 },
      { url: "/images/products/chupete-clasico-menta.jpg", alt: "Chupete personalizado menta", isPrimary: false, sortOrder: 2 },
    ],
    variants: [
      { sku: "CHUP-CLAS-ROSA-0-6", name: "Rosa · 0-6 meses", color: "#F8BBD9", size: "0-6m", stock: 50, priceModifier: 0 },
      { sku: "CHUP-CLAS-ROSA-6-18", name: "Rosa · 6-18 meses", color: "#F8BBD9", size: "6-18m", stock: 40, priceModifier: 0 },
      { sku: "CHUP-CLAS-AZUL-0-6", name: "Azul · 0-6 meses", color: "#BBDEFB", size: "0-6m", stock: 50, priceModifier: 0 },
      { sku: "CHUP-CLAS-AZUL-6-18", name: "Azul · 6-18 meses", color: "#BBDEFB", size: "6-18m", stock: 40, priceModifier: 0 },
      { sku: "CHUP-CLAS-MENTA-0-6", name: "Menta · 0-6 meses", color: "#C8E6C9", size: "0-6m", stock: 35, priceModifier: 0 },
      { sku: "CHUP-CLAS-MENTA-6-18", name: "Menta · 6-18 meses", color: "#C8E6C9", size: "6-18m", stock: 30, priceModifier: 0 },
      { sku: "CHUP-CLAS-CREMA-0-6", name: "Crema · 0-6 meses", color: "#FFF9C4", size: "0-6m", stock: 35, priceModifier: 0 },
      { sku: "CHUP-CLAS-CREMA-6-18", name: "Crema · 6-18 meses", color: "#FFF9C4", size: "6-18m", stock: 30, priceModifier: 0 },
    ],
    personalizationOptions: [
      { type: "FONT" as const, label: "Montserrat", value: "Montserrat", previewUrl: "/fonts/preview/montserrat.png", extraPrice: 0 },
      { type: "FONT" as const, label: "Pacifico", value: "Pacifico", previewUrl: "/fonts/preview/pacifico.png", extraPrice: 0 },
      { type: "FONT" as const, label: "Dancing Script", value: "Dancing Script", previewUrl: "/fonts/preview/dancing-script.png", extraPrice: 0 },
      { type: "FONT" as const, label: "Quicksand", value: "Quicksand", previewUrl: "/fonts/preview/quicksand.png", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Blanco", value: "#FFFFFF", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Dorado", value: "#D4AF37", extraPrice: 1.5 },
      { type: "TEXT_COLOR" as const, label: "Plateado", value: "#C0C0C0", extraPrice: 1.5 },
      { type: "TEXT_COLOR" as const, label: "Rosa palo", value: "#E8B4B8", extraPrice: 0 },
      { type: "ICON" as const, label: "Sin icono", value: "none", extraPrice: 0 },
      { type: "ICON" as const, label: "Estrella", value: "star", previewUrl: "/icons/star.svg", extraPrice: 0 },
      { type: "ICON" as const, label: "Luna", value: "moon", previewUrl: "/icons/moon.svg", extraPrice: 0 },
      { type: "ICON" as const, label: "Corazón", value: "heart", previewUrl: "/icons/heart.svg", extraPrice: 0 },
      { type: "ICON" as const, label: "Corona", value: "crown", previewUrl: "/icons/crown.svg", extraPrice: 0.5 },
    ],
  },
  {
    categorySlug: "chupetes-personalizados",
    name: "Chupete Personalizado Premium Mariposa",
    slug: "chupete-personalizado-premium-mariposa",
    description:
      "Chupete con escudo decorado en forma de mariposa y nombre grabado en caligrafía. Edición premium con detalles en oro o plata. Incluye cadena de silicona personalizable.",
    basePrice: 18.95,
    isPersonalizable: true,
    metaTitle: "Chupete Premium Mariposa Personalizado | Petit&Co",
    metaDescription:
      "Chupete premium con diseño mariposa y nombre grabado. Detalles en oro o plata. Desde 18,95€.",
    images: [
      { url: "/images/products/chupete-mariposa-blanco.jpg", alt: "Chupete mariposa blanco oro", isPrimary: true, sortOrder: 0 },
      { url: "/images/products/chupete-mariposa-rosa.jpg", alt: "Chupete mariposa rosa", isPrimary: false, sortOrder: 1 },
    ],
    variants: [
      { sku: "CHUP-MARI-BLANCO-0-6", name: "Blanco nacar · 0-6 meses", color: "#F5F5F5", size: "0-6m", stock: 25, priceModifier: 0 },
      { sku: "CHUP-MARI-BLANCO-6-18", name: "Blanco nacar · 6-18 meses", color: "#F5F5F5", size: "6-18m", stock: 20, priceModifier: 0 },
      { sku: "CHUP-MARI-ROSA-0-6", name: "Rosa empolvado · 0-6 meses", color: "#F3A7BB", size: "0-6m", stock: 25, priceModifier: 0 },
      { sku: "CHUP-MARI-ROSA-6-18", name: "Rosa empolvado · 6-18 meses", color: "#F3A7BB", size: "6-18m", stock: 20, priceModifier: 0 },
    ],
    personalizationOptions: [
      { type: "FONT" as const, label: "Pacifico", value: "Pacifico", previewUrl: "/fonts/preview/pacifico.png", extraPrice: 0 },
      { type: "FONT" as const, label: "Dancing Script", value: "Dancing Script", previewUrl: "/fonts/preview/dancing-script.png", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Dorado", value: "#D4AF37", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Plateado", value: "#C0C0C0", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Rosa brillante", value: "#FF69B4", extraPrice: 0 },
    ],
  },

  // ── BIBERONES ──
  {
    categorySlug: "biberones-personalizados",
    name: "Biberón Personalizado Anticólico",
    slug: "biberon-personalizado-anticólico",
    description:
      "Biberón anticólico de 260ml con nombre grabado mediante láser. Sistema de ventilación avanzado que reduce los gases. Plástico Tritan sin BPA. Tetina de silicona de flujo lento.",
    basePrice: 16.95,
    isPersonalizable: true,
    metaTitle: "Biberón Personalizado Anticólico con Nombre | Petit&Co",
    metaDescription:
      "Biberón personalizado anticólico 260ml. Grabado láser con el nombre del bebé. Sin BPA.",
    images: [
      { url: "/images/products/biberon-anticólico-transparente.jpg", alt: "Biberón anticólico transparente personalizado", isPrimary: true, sortOrder: 0 },
      { url: "/images/products/biberon-anticólico-rosa.jpg", alt: "Biberón anticólico rosa personalizado", isPrimary: false, sortOrder: 1 },
      { url: "/images/products/biberon-anticólico-celeste.jpg", alt: "Biberón anticólico celeste personalizado", isPrimary: false, sortOrder: 2 },
    ],
    variants: [
      { sku: "BIB-ANTI-TRANS-150", name: "Transparente · 150ml", color: "#E3F2FD", size: "150ml", stock: 40, priceModifier: -2 },
      { sku: "BIB-ANTI-TRANS-260", name: "Transparente · 260ml", color: "#E3F2FD", size: "260ml", stock: 40, priceModifier: 0 },
      { sku: "BIB-ANTI-ROSA-150", name: "Rosa · 150ml", color: "#FCE4EC", size: "150ml", stock: 35, priceModifier: -2 },
      { sku: "BIB-ANTI-ROSA-260", name: "Rosa · 260ml", color: "#FCE4EC", size: "260ml", stock: 35, priceModifier: 0 },
      { sku: "BIB-ANTI-CELESTE-150", name: "Celeste · 150ml", color: "#E1F5FE", size: "150ml", stock: 35, priceModifier: -2 },
      { sku: "BIB-ANTI-CELESTE-260", name: "Celeste · 260ml", color: "#E1F5FE", size: "260ml", stock: 35, priceModifier: 0 },
    ],
    personalizationOptions: [
      { type: "FONT" as const, label: "Montserrat", value: "Montserrat", previewUrl: "/fonts/preview/montserrat.png", extraPrice: 0 },
      { type: "FONT" as const, label: "Quicksand", value: "Quicksand", previewUrl: "/fonts/preview/quicksand.png", extraPrice: 0 },
      { type: "FONT" as const, label: "Pacifico", value: "Pacifico", previewUrl: "/fonts/preview/pacifico.png", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Blanco", value: "#FFFFFF", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Azul marino", value: "#1A237E", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Rosa chicle", value: "#E91E8C", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Dorado", value: "#D4AF37", extraPrice: 1.5 },
      { type: "ICON" as const, label: "Sin icono", value: "none", extraPrice: 0 },
      { type: "ICON" as const, label: "Estrella", value: "star", previewUrl: "/icons/star.svg", extraPrice: 0 },
      { type: "ICON" as const, label: "Elefante", value: "elephant", previewUrl: "/icons/elephant.svg", extraPrice: 0 },
    ],
  },
  {
    categorySlug: "biberones-personalizados",
    name: "Biberón de Vidrio Personalizado",
    slug: "biberon-vidrio-personalizado",
    description:
      "Biberón de vidrio borosilicato con nombre grabado. Resistente a cambios de temperatura. Incluye funda protectora de silicona. La opción más ecológica y duradera.",
    basePrice: 22.95,
    isPersonalizable: true,
    metaTitle: "Biberón de Vidrio Personalizado | Petit&Co",
    metaDescription:
      "Biberón de vidrio borosilicato con nombre grabado. Con funda de silicona. Ecológico y duradero.",
    images: [
      { url: "/images/products/biberon-vidrio-verde.jpg", alt: "Biberón de vidrio con funda verde", isPrimary: true, sortOrder: 0 },
      { url: "/images/products/biberon-vidrio-beige.jpg", alt: "Biberón de vidrio con funda beige", isPrimary: false, sortOrder: 1 },
    ],
    variants: [
      { sku: "BIB-VID-VERDE-240", name: "Funda Verde salvia · 240ml", color: "#A5D6A7", size: "240ml", stock: 20, priceModifier: 0 },
      { sku: "BIB-VID-BEIGE-240", name: "Funda Beige · 240ml", color: "#F5E6D3", size: "240ml", stock: 20, priceModifier: 0 },
      { sku: "BIB-VID-GRIS-240", name: "Funda Gris piedra · 240ml", color: "#B0BEC5", size: "240ml", stock: 15, priceModifier: 0 },
      { sku: "BIB-VID-BLANCO-240", name: "Funda Blanco · 240ml", color: "#FAFAFA", size: "240ml", stock: 15, priceModifier: 0 },
    ],
    personalizationOptions: [
      { type: "FONT" as const, label: "Montserrat", value: "Montserrat", previewUrl: "/fonts/preview/montserrat.png", extraPrice: 0 },
      { type: "FONT" as const, label: "Dancing Script", value: "Dancing Script", previewUrl: "/fonts/preview/dancing-script.png", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Blanco", value: "#FFFFFF", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Dorado", value: "#D4AF37", extraPrice: 1.5 },
      { type: "ENGRAVING" as const, label: "Nombre", value: "name", extraPrice: 0 },
      { type: "ENGRAVING" as const, label: "Nombre + fecha de nacimiento", value: "name_date", extraPrice: 2 },
    ],
  },

  // ── ROPITA ──
  {
    categorySlug: "ropita-bebe",
    name: "Body Manga Larga Personalizado",
    slug: "body-manga-larga-personalizado",
    description:
      "Body de manga larga en algodón 100% orgánico certificado GOTS. Suave al tacto, transpirable y de secado rápido. Nombre bordado en el pecho. Cierre con corchetes en la entrepierna.",
    basePrice: 19.95,
    isPersonalizable: true,
    metaTitle: "Body Manga Larga Bebé Personalizado | Petit&Co",
    metaDescription:
      "Body bebé algodón orgánico con nombre bordado. Certificado GOTS. Desde 19,95€.",
    images: [
      { url: "/images/products/body-ml-blanco.jpg", alt: "Body manga larga blanco personalizado", isPrimary: true, sortOrder: 0 },
      { url: "/images/products/body-ml-rosa.jpg", alt: "Body manga larga rosa personalizado", isPrimary: false, sortOrder: 1 },
      { url: "/images/products/body-ml-azul.jpg", alt: "Body manga larga azul personalizado", isPrimary: false, sortOrder: 2 },
    ],
    variants: [
      { sku: "BODY-ML-BLANC-0-1", name: "Blanco · 0-1 mes", color: "#FFFFFF", size: "0-1m", stock: 30, priceModifier: 0 },
      { sku: "BODY-ML-BLANC-1-3", name: "Blanco · 1-3 meses", color: "#FFFFFF", size: "1-3m", stock: 30, priceModifier: 0 },
      { sku: "BODY-ML-BLANC-3-6", name: "Blanco · 3-6 meses", color: "#FFFFFF", size: "3-6m", stock: 30, priceModifier: 0 },
      { sku: "BODY-ML-BLANC-6-9", name: "Blanco · 6-9 meses", color: "#FFFFFF", size: "6-9m", stock: 25, priceModifier: 0 },
      { sku: "BODY-ML-BLANC-9-12", name: "Blanco · 9-12 meses", color: "#FFFFFF", size: "9-12m", stock: 25, priceModifier: 0 },
      { sku: "BODY-ML-ROSA-0-1", name: "Rosa palo · 0-1 mes", color: "#F8C8D4", size: "0-1m", stock: 25, priceModifier: 0 },
      { sku: "BODY-ML-ROSA-1-3", name: "Rosa palo · 1-3 meses", color: "#F8C8D4", size: "1-3m", stock: 25, priceModifier: 0 },
      { sku: "BODY-ML-ROSA-3-6", name: "Rosa palo · 3-6 meses", color: "#F8C8D4", size: "3-6m", stock: 25, priceModifier: 0 },
      { sku: "BODY-ML-AZUL-0-1", name: "Azul cielo · 0-1 mes", color: "#B3D9F2", size: "0-1m", stock: 25, priceModifier: 0 },
      { sku: "BODY-ML-AZUL-1-3", name: "Azul cielo · 1-3 meses", color: "#B3D9F2", size: "1-3m", stock: 25, priceModifier: 0 },
      { sku: "BODY-ML-AZUL-3-6", name: "Azul cielo · 3-6 meses", color: "#B3D9F2", size: "3-6m", stock: 25, priceModifier: 0 },
    ],
    personalizationOptions: [
      { type: "FONT" as const, label: "Bordado clásico", value: "classic-embroidery", extraPrice: 0 },
      { type: "FONT" as const, label: "Bordado script", value: "script-embroidery", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Blanco", value: "#FFFFFF", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Gris marengo", value: "#4A4A4A", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Rosa chicle", value: "#E91E8C", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Azul marino", value: "#1A237E", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Dorado", value: "#D4AF37", extraPrice: 2 },
      { type: "ICON" as const, label: "Sin icono", value: "none", extraPrice: 0 },
      { type: "ICON" as const, label: "Estrella pequeña", value: "star-sm", previewUrl: "/icons/star.svg", extraPrice: 0 },
      { type: "ICON" as const, label: "Corazón pequeño", value: "heart-sm", previewUrl: "/icons/heart.svg", extraPrice: 0 },
    ],
  },
  {
    categorySlug: "ropita-bebe",
    name: "Pijama Dos Piezas Personalizado",
    slug: "pijama-dos-piezas-personalizado",
    description:
      "Pijama de dos piezas (camiseta + pantalón) en algodón orgánico suave. Puños doblados para mayor comodidad. Nombre bordado en el pecho de la camiseta. Cierre con botones de presión.",
    basePrice: 29.95,
    isPersonalizable: true,
    metaTitle: "Pijama Bebé Dos Piezas Personalizado | Petit&Co",
    metaDescription:
      "Pijama bebé dos piezas algodón orgánico con nombre bordado. El regalo perfecto.",
    images: [
      { url: "/images/products/pijama-estrellas.jpg", alt: "Pijama bebé estrellas personalizado", isPrimary: true, sortOrder: 0 },
      { url: "/images/products/pijama-lunares.jpg", alt: "Pijama bebé lunares personalizado", isPrimary: false, sortOrder: 1 },
    ],
    variants: [
      { sku: "PIJ-EST-0-3", name: "Estampado Estrellas · 0-3 meses", color: "#E8EAF6", size: "0-3m", stock: 20, priceModifier: 0 },
      { sku: "PIJ-EST-3-6", name: "Estampado Estrellas · 3-6 meses", color: "#E8EAF6", size: "3-6m", stock: 20, priceModifier: 0 },
      { sku: "PIJ-EST-6-12", name: "Estampado Estrellas · 6-12 meses", color: "#E8EAF6", size: "6-12m", stock: 20, priceModifier: 0 },
      { sku: "PIJ-EST-12-18", name: "Estampado Estrellas · 12-18 meses", color: "#E8EAF6", size: "12-18m", stock: 15, priceModifier: 0 },
      { sku: "PIJ-LUN-0-3", name: "Estampado Lunares · 0-3 meses", color: "#FCE4EC", size: "0-3m", stock: 20, priceModifier: 0 },
      { sku: "PIJ-LUN-3-6", name: "Estampado Lunares · 3-6 meses", color: "#FCE4EC", size: "3-6m", stock: 20, priceModifier: 0 },
      { sku: "PIJ-LUN-6-12", name: "Estampado Lunares · 6-12 meses", color: "#FCE4EC", size: "6-12m", stock: 20, priceModifier: 0 },
    ],
    personalizationOptions: [
      { type: "FONT" as const, label: "Bordado clásico", value: "classic-embroidery", extraPrice: 0 },
      { type: "FONT" as const, label: "Bordado script", value: "script-embroidery", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Blanco", value: "#FFFFFF", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Gris", value: "#9E9E9E", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Dorado", value: "#D4AF37", extraPrice: 2 },
    ],
  },

  // ── MANTITAS ──
  {
    categorySlug: "mantitas-arrullos",
    name: "Arrullo Personalizado Muselina",
    slug: "arrullo-personalizado-muselina",
    description:
      "Arrullo de muselina 100% algodón orgánico de doble capa. Extremadamente suave y transpirable. Nombre bordado en la esquina. Tamaño 120x120cm, perfecto para envolver y como mantita de paseo.",
    basePrice: 34.95,
    isPersonalizable: true,
    metaTitle: "Arrullo Muselina Personalizado | Petit&Co",
    metaDescription:
      "Arrullo muselina algodón orgánico con nombre bordado. 120x120cm. El regalo estrella.",
    images: [
      { url: "/images/products/arrullo-muselina-beige.jpg", alt: "Arrullo muselina beige personalizado", isPrimary: true, sortOrder: 0 },
      { url: "/images/products/arrullo-muselina-rosa.jpg", alt: "Arrullo muselina rosa personalizado", isPrimary: false, sortOrder: 1 },
      { url: "/images/products/arrullo-muselina-gris.jpg", alt: "Arrullo muselina gris personalizado", isPrimary: false, sortOrder: 2 },
    ],
    variants: [
      { sku: "ARR-MUS-BEIGE", name: "Beige arena", color: "#F5E6D3", size: "120x120cm", stock: 25, priceModifier: 0 },
      { sku: "ARR-MUS-ROSA", name: "Rosa empolvado", color: "#F8C8D4", size: "120x120cm", stock: 25, priceModifier: 0 },
      { sku: "ARR-MUS-GRIS", name: "Gris perla", color: "#E0E0E0", size: "120x120cm", stock: 25, priceModifier: 0 },
      { sku: "ARR-MUS-MENTA", name: "Menta suave", color: "#C8E6C9", size: "120x120cm", stock: 20, priceModifier: 0 },
      { sku: "ARR-MUS-BLANCO", name: "Blanco puro", color: "#FAFAFA", size: "120x120cm", stock: 20, priceModifier: 0 },
    ],
    personalizationOptions: [
      { type: "FONT" as const, label: "Bordado clásico", value: "classic-embroidery", extraPrice: 0 },
      { type: "FONT" as const, label: "Bordado script", value: "script-embroidery", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Blanco", value: "#FFFFFF", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Tostado", value: "#8D6E63", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Rosa chicle", value: "#E91E8C", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Azul marino", value: "#1A237E", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Dorado", value: "#D4AF37", extraPrice: 2.5 },
      { type: "ENGRAVING" as const, label: "Solo nombre", value: "name", extraPrice: 0 },
      { type: "ENGRAVING" as const, label: "Nombre + fecha", value: "name_date", extraPrice: 3 },
      { type: "ENGRAVING" as const, label: "Nombre + mensaje corto", value: "name_message", extraPrice: 4 },
    ],
  },
  {
    categorySlug: "mantitas-arrullos",
    name: "Mantita Polar Personalizada",
    slug: "mantita-polar-personalizada",
    description:
      "Mantita de polar suave doble cara: una cara en punto minky ultra-suave y otra en algodón jersey. Nombre bordado en una esquina. Tamaño 75x100cm, ideal para el cochecito.",
    basePrice: 27.95,
    isPersonalizable: true,
    metaTitle: "Mantita Polar Personalizada Bebé | Petit&Co",
    metaDescription:
      "Mantita polar doble cara con nombre bordado. 75x100cm. Perfecta para el cochecito.",
    images: [
      { url: "/images/products/mantita-polar-nubes.jpg", alt: "Mantita polar estampado nubes personalizada", isPrimary: true, sortOrder: 0 },
      { url: "/images/products/mantita-polar-estrellas.jpg", alt: "Mantita polar estampado estrellas personalizada", isPrimary: false, sortOrder: 1 },
    ],
    variants: [
      { sku: "MANT-POL-NUBES-ROSA", name: "Nubes rosa", color: "#FDE8EE", size: "75x100cm", stock: 20, priceModifier: 0 },
      { sku: "MANT-POL-NUBES-AZUL", name: "Nubes azul", color: "#E3F2FD", size: "75x100cm", stock: 20, priceModifier: 0 },
      { sku: "MANT-POL-NUBES-GRIS", name: "Nubes gris", color: "#ECEFF1", size: "75x100cm", stock: 20, priceModifier: 0 },
      { sku: "MANT-POL-EST-MARINO", name: "Estrellas azul marino", color: "#1A237E", size: "75x100cm", stock: 15, priceModifier: 0 },
    ],
    personalizationOptions: [
      { type: "FONT" as const, label: "Bordado clásico", value: "classic-embroidery", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Blanco", value: "#FFFFFF", extraPrice: 0 },
      { type: "TEXT_COLOR" as const, label: "Dorado", value: "#D4AF37", extraPrice: 2 },
    ],
  },

  // ── CANASTILLAS ──
  {
    categorySlug: "canastillas-regalo",
    name: "Canastilla Recién Nacido Esencial",
    slug: "canastilla-recien-nacido-esencial",
    description:
      "Canastilla esencial para recién nacidos. Incluye: arrullo muselina personalizado, chupete personalizado, body manga larga y tarjeta de felicitación. Todo presentado en una caja de regalo con papel de seda.",
    basePrice: 69.95,
    isPersonalizable: true,
    metaTitle: "Canastilla Recién Nacido Personalizada | Petit&Co",
    metaDescription:
      "Canastilla recién nacido con arrullo, chupete y body personalizados. El regalo perfecto desde 69,95€.",
    images: [
      { url: "/images/products/canastilla-esencial.jpg", alt: "Canastilla recién nacido esencial", isPrimary: true, sortOrder: 0 },
      { url: "/images/products/canastilla-esencial-abierta.jpg", alt: "Canastilla recién nacido abierta mostrando contenido", isPrimary: false, sortOrder: 1 },
    ],
    variants: [
      { sku: "CAN-ESENC-ROSA", name: "Colección Rosa", color: "#F8C8D4", size: "única", stock: 15, priceModifier: 0 },
      { sku: "CAN-ESENC-AZUL", name: "Colección Azul", color: "#B3D9F2", size: "única", stock: 15, priceModifier: 0 },
      { sku: "CAN-ESENC-NEUTRAL", name: "Colección Natural", color: "#F5E6D3", size: "única", stock: 15, priceModifier: 0 },
    ],
    personalizationOptions: [
      { type: "FONT" as const, label: "Nombre del bebé (bordado)", value: "name-embroidery", extraPrice: 0 },
      { type: "ENGRAVING" as const, label: "Mensaje en tarjeta", value: "card_message", extraPrice: 0 },
    ],
  },
  {
    categorySlug: "canastillas-regalo",
    name: "Canastilla Premium Bienvenida al Mundo",
    slug: "canastilla-premium-bienvenida-al-mundo",
    description:
      "Nuestra canastilla más completa. Incluye: arrullo muselina personalizado, chupete premium, biberón personalizado, body manga larga, pijama dos piezas, mantita polar y caja regalo premium con lazo satinado.",
    basePrice: 129.95,
    isPersonalizable: true,
    metaTitle: "Canastilla Premium Bebé Personalizada | Petit&Co",
    metaDescription:
      "Canastilla premium completa para bebé. Arrullo, chupete, biberón, body y pijama personalizados. Desde 129,95€.",
    images: [
      { url: "/images/products/canastilla-premium.jpg", alt: "Canastilla premium bienvenida al mundo", isPrimary: true, sortOrder: 0 },
      { url: "/images/products/canastilla-premium-detalle.jpg", alt: "Detalle canastilla premium", isPrimary: false, sortOrder: 1 },
    ],
    variants: [
      { sku: "CAN-PREM-ROSA", name: "Colección Rosa Premium", color: "#F3A7BB", size: "única", stock: 10, priceModifier: 0 },
      { sku: "CAN-PREM-AZUL", name: "Colección Azul Premium", color: "#90CAF9", size: "única", stock: 10, priceModifier: 0 },
      { sku: "CAN-PREM-NEUTRAL", name: "Colección Natural Premium", color: "#F5E6D3", size: "única", stock: 10, priceModifier: 0 },
      { sku: "CAN-PREM-MINT", name: "Colección Menta Premium", color: "#A5D6A7", size: "única", stock: 8, priceModifier: 0 },
    ],
    personalizationOptions: [
      { type: "FONT" as const, label: "Nombre del bebé", value: "name-embroidery", extraPrice: 0 },
      { type: "ENGRAVING" as const, label: "Mensaje en tarjeta", value: "card_message", extraPrice: 0 },
      { type: "ENGRAVING" as const, label: "Nombre + fecha nacimiento (todos los artículos)", value: "name_date_all", extraPrice: 5 },
    ],
  },
];

// ─── MAIN ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Iniciando seed de Petit&Co...\n");

  // Admin user
  console.log("👤 Creando usuario admin...");
  const passwordHash = await bcrypt.hash("admin1234", 12);
  await db.user.upsert({
    where: { email: "admin@petitco.es" },
    update: {},
    create: {
      email: "admin@petitco.es",
      name: "Administrador Petit&Co",
      passwordHash,
      role: "ADMIN",
    },
  });

  // Demo customer
  const customerHash = await bcrypt.hash("cliente1234", 12);
  await db.user.upsert({
    where: { email: "cliente@demo.com" },
    update: {},
    create: {
      email: "cliente@demo.com",
      name: "Cliente Demo",
      passwordHash: customerHash,
      role: "CUSTOMER",
    },
  });
  console.log("   ✓ Admin: admin@petitco.es / admin1234");
  console.log("   ✓ Cliente demo: cliente@demo.com / cliente1234\n");

  // Categorías
  console.log("📂 Creando categorías...");
  const categoryMap = new Map<string, string>();
  for (const cat of categories) {
    const created = await db.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap.set(cat.slug, created.id);
    console.log(`   ✓ ${cat.name}`);
  }

  // Productos
  console.log("\n📦 Creando productos, variantes y opciones de personalización...");
  for (const product of products) {
    const categoryId = categoryMap.get(product.categorySlug);
    if (!categoryId) throw new Error(`Categoría no encontrada: ${product.categorySlug}`);

    const { images, variants, personalizationOptions, categorySlug, ...productData } = product;

    const created = await db.product.upsert({
      where: { slug: productData.slug },
      update: { ...productData, categoryId },
      create: { ...productData, categoryId },
    });

    // Imágenes
    await db.productImage.deleteMany({ where: { productId: created.id } });
    await db.productImage.createMany({
      data: images.map((img) => ({ ...img, productId: created.id })),
    });

    // Variantes
    for (const variant of variants) {
      await db.productVariant.upsert({
        where: { sku: variant.sku },
        update: { ...variant, productId: created.id },
        create: { ...variant, productId: created.id },
      });
    }

    // Opciones de personalización
    await db.personalizationOption.deleteMany({ where: { productId: created.id } });
    await db.personalizationOption.createMany({
      data: personalizationOptions.map((opt) => ({ ...opt, productId: created.id })),
    });

    console.log(
      `   ✓ ${productData.name} · ${variants.length} variantes · ${personalizationOptions.length} opciones`
    );
  }

  // Resumen
  const [userCount, catCount, prodCount, variantCount] = await Promise.all([
    db.user.count(),
    db.category.count(),
    db.product.count(),
    db.productVariant.count(),
  ]);

  console.log("\n✅ Seed completado:");
  console.log(`   Usuarios:  ${userCount}`);
  console.log(`   Categorías: ${catCount}`);
  console.log(`   Productos:  ${prodCount}`);
  console.log(`   Variantes:  ${variantCount}`);
}

main()
  .catch((e) => {
    console.error("❌ Error en seed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
