export interface Banner {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  image: string;
  placement: string;
  channel: string;
  startDate: string;
  endDate: string;
  priority: number;
  buttonText: string;
  actionUrl: string;
  status: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Promotion {
  id: string;
  name: string;
  type: string;
  description: string;
  discountType: string;
  discountValue: number;
  minPurchaseAmount: number;
  startDate: string;
  endDate: string;
  applicableCategories: string[];
  applicableBrands: string[];
  applicableProducts: string[];
  applicableChannels: string[];
  requiresCoupon: boolean;
  stackableWithCoupons: boolean;
  usageLimit: number;
  currentUses: number;
  status: string;
  notes: string;
}

export interface Coupon {
  id: string;
  code: string;
  name: string;
  description: string;
  discountType: string;
  discountValue: number;
  minPurchaseAmount: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usagePerCustomer: number;
  currentUses: number;
  applicableChannels: string[];
  applicableProducts: string[];
  applicableCategories: string[];
  promotionId: string;
  stackableWithPromotions: boolean;
  status: string;
  notes: string;
}

export interface Campaign {
  id: string;
  name: string;
  type: string;
  mainChannel: string;
  description: string;
  responsible: string;
  externalAgency: string;
  startDate: string;
  endDate: string;
  budget: number;
  actualSpend: number;
  objective: string;
  couponId: string;
  promotionId: string;
  featuredProducts: string[];
  featuredCategories: string[];
  utmUrl: string;
  status: string;
  notes: string;
  metrics?: {
    associatedOrders: number;
    generatedSales: number;
    newCustomers: number;
    averageTicket: number;
    couponsUsed: number;
    estimatedROI: number | null;
  };
}

const DEMO_BANNERS: Banner[] = [
  {
    id: "banner-001",
    name: "Regreso a clases",
    title: "15% en calzado escolar",
    subtitle: "Regreso a clases",
    image: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&q=80&w=800",
    placement: "Home principal",
    channel: "Campaña digital",
    startDate: "2026-06-01",
    endDate: "2026-07-15",
    priority: 1,
    buttonText: "Ver promoción",
    actionUrl: "/escolar",
    status: "active",
    notes: "",
    createdAt: "2026-06-01T00:00:00Z",
    updatedAt: "2026-06-01T00:00:00Z"
  },
  {
    id: "banner-002",
    name: "Envío gratis",
    title: "Envío gratis a partir de $999",
    subtitle: "Aplica en toda la tienda",
    image: "https://images.unsplash.com/photo-1586880244406-556ebe35f282?auto=format&fit=crop&q=80&w=800",
    placement: "Mensaje superior",
    channel: "Todos",
    startDate: "2026-06-01",
    endDate: "2026-06-30",
    priority: 2,
    buttonText: "Comprar ahora",
    actionUrl: "/",
    status: "active",
    notes: "",
    createdAt: "2026-06-01T00:00:00Z",
    updatedAt: "2026-06-01T00:00:00Z"
  },
  {
    id: "banner-003",
    name: "Botas de temporada",
    title: "Nueva colección de botas",
    subtitle: "Prepárate",
    image: "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&q=80&w=800",
    placement: "Promociones",
    channel: "Tienda en línea",
    startDate: "2026-08-01",
    endDate: "2026-09-30",
    priority: 3,
    buttonText: "Ver botas",
    actionUrl: "/botas",
    status: "scheduled",
    notes: "",
    createdAt: "2026-06-01T00:00:00Z",
    updatedAt: "2026-06-01T00:00:00Z"
  }
];

const DEMO_PROMOTIONS: Promotion[] = [
  {
    id: "promo-001",
    name: "Regreso a clases 15%",
    type: "Descuento por categoría",
    description: "15% en calzado escolar",
    discountType: "percentage",
    discountValue: 15,
    minPurchaseAmount: 0,
    startDate: "2026-06-01",
    endDate: "2026-07-15",
    applicableCategories: ["Escolar"],
    applicableBrands: [],
    applicableProducts: [],
    applicableChannels: ["Todos"],
    requiresCoupon: false,
    stackableWithCoupons: false,
    usageLimit: 500,
    currentUses: 42,
    status: "active",
    notes: ""
  },
  {
    id: "promo-002",
    name: "Envío gratis desde $999",
    type: "Envío gratis",
    description: "Envío gratis a partir de $999",
    discountType: "shipping",
    discountValue: 0,
    minPurchaseAmount: 999,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    applicableCategories: [],
    applicableBrands: [],
    applicableProducts: [],
    applicableChannels: ["Todos"],
    requiresCoupon: false,
    stackableWithCoupons: true,
    usageLimit: 0,
    currentUses: 150,
    status: "active",
    notes: ""
  },
  {
    id: "promo-003",
    name: "Botas de temporada",
    type: "Descuento por categoría",
    description: "10% en botas nuevas",
    discountType: "percentage",
    discountValue: 10,
    minPurchaseAmount: 0,
    startDate: "2026-08-01",
    endDate: "2026-09-30",
    applicableCategories: ["Botas"],
    applicableBrands: [],
    applicableProducts: [],
    applicableChannels: ["Todos"],
    requiresCoupon: false,
    stackableWithCoupons: false,
    usageLimit: 200,
    currentUses: 0,
    status: "scheduled",
    notes: ""
  },
  {
    id: "promo-004",
    name: "Liquidación sandalias",
    type: "Liquidación",
    description: "25% en sandalias",
    discountType: "percentage",
    discountValue: 25,
    minPurchaseAmount: 0,
    startDate: "2026-06-01",
    endDate: "2026-07-31",
    applicableCategories: ["Sandalias"],
    applicableBrands: [],
    applicableProducts: [],
    applicableChannels: ["Todos"],
    requiresCoupon: false,
    stackableWithCoupons: false,
    usageLimit: 0,
    currentUses: 85,
    status: "active",
    notes: ""
  },
  {
    id: "promo-005",
    name: "Instagram Weekend",
    type: "Promoción por canal",
    description: "12% desde Instagram",
    discountType: "percentage",
    discountValue: 12,
    minPurchaseAmount: 0,
    startDate: "2026-06-05",
    endDate: "2026-06-07",
    applicableCategories: [],
    applicableBrands: [],
    applicableProducts: [],
    applicableChannels: ["Instagram"],
    requiresCoupon: false,
    stackableWithCoupons: false,
    usageLimit: 0,
    currentUses: 32,
    status: "active",
    notes: ""
  }
];

const DEMO_COUPONS: Coupon[] = [
  {
    id: "coupon-001",
    code: "ESTRELLA10",
    name: "10% de descuento general",
    description: "10% de descuento en pedidos mayores a $800",
    discountType: "percentage",
    discountValue: 10,
    minPurchaseAmount: 800,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    usageLimit: 0,
    usagePerCustomer: 1,
    currentUses: 154,
    applicableChannels: ["Todos"],
    applicableProducts: [],
    applicableCategories: [],
    promotionId: "",
    stackableWithPromotions: false,
    status: "active",
    notes: ""
  },
  {
    id: "coupon-002",
    code: "BIENVENIDA15",
    name: "Bienvenida",
    description: "15% para primera compra",
    discountType: "percentage",
    discountValue: 15,
    minPurchaseAmount: 0,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    usageLimit: 0,
    usagePerCustomer: 1,
    currentUses: 310,
    applicableChannels: ["Tienda en línea"],
    applicableProducts: [],
    applicableCategories: [],
    promotionId: "",
    stackableWithPromotions: false,
    status: "active",
    notes: ""
  },
  {
    id: "coupon-003",
    code: "INSTAGRAM12",
    name: "Instagram",
    description: "12% para ventas desde Instagram",
    discountType: "percentage",
    discountValue: 12,
    minPurchaseAmount: 0,
    startDate: "2026-06-01",
    endDate: "2026-12-31",
    usageLimit: 500,
    usagePerCustomer: 1,
    currentUses: 80,
    applicableChannels: ["Instagram"],
    applicableProducts: [],
    applicableCategories: [],
    promotionId: "",
    stackableWithPromotions: true,
    status: "active",
    notes: ""
  },
  {
    id: "coupon-004",
    code: "ENVIOGRATIS",
    name: "Envío gratis cupon",
    description: "Envío gratis a partir de $999",
    discountType: "shipping",
    discountValue: 0,
    minPurchaseAmount: 999,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    usageLimit: 0,
    usagePerCustomer: 0,
    currentUses: 45,
    applicableChannels: ["Todos"],
    applicableProducts: [],
    applicableCategories: [],
    promotionId: "",
    stackableWithPromotions: true,
    status: "active",
    notes: ""
  },
  {
    id: "coupon-005",
    code: "ESCOLAR20",
    name: "Escolar 20",
    description: "20% en calzado escolar",
    discountType: "percentage",
    discountValue: 20,
    minPurchaseAmount: 0,
    startDate: "2026-07-01",
    endDate: "2026-08-31",
    usageLimit: 1000,
    usagePerCustomer: 1,
    currentUses: 0,
    applicableChannels: ["Todos"],
    applicableProducts: [],
    applicableCategories: ["Escolar"],
    promotionId: "",
    stackableWithPromotions: false,
    status: "scheduled",
    notes: ""
  }
];

const DEMO_CAMPAIGNS: Campaign[] = [
  {
    id: "campaign-001",
    name: "Regreso a Clases 2026",
    type: "Campaña de temporada",
    mainChannel: "Facebook + Instagram",
    description: "Campaña enfocada en calzado escolar",
    responsible: "Marketing",
    externalAgency: "Agencia externa",
    startDate: "2026-06-01",
    endDate: "2026-07-15",
    budget: 8000,
    actualSpend: 6500,
    objective: "Promocionar regreso a clases",
    couponId: "coupon-005",
    promotionId: "promo-001",
    featuredProducts: [],
    featuredCategories: ["Escolar"],
    utmUrl: "https://zapateriaestrella.com/escolar?utm_source=facebook&utm_campaign=regreso_clases",
    status: "active",
    notes: "",
    metrics: {
      associatedOrders: 18,
      generatedSales: 12450,
      newCustomers: 9,
      averageTicket: 691,
      couponsUsed: 14,
      estimatedROI: 0.91 // (12450-6500)/6500
    }
  },
  {
    id: "campaign-002",
    name: "Instagram Weekend",
    type: "Instagram Ads",
    mainChannel: "Instagram",
    description: "Promoción express en fin de semana",
    responsible: "Marketing interno",
    externalAgency: "",
    startDate: "2026-06-05",
    endDate: "2026-06-07",
    budget: 3500,
    actualSpend: 2900,
    objective: "Incrementar ventas",
    couponId: "coupon-003",
    promotionId: "promo-005",
    featuredProducts: [],
    featuredCategories: [],
    utmUrl: "",
    status: "active",
    notes: "",
    metrics: {
      associatedOrders: 32,
      generatedSales: 25400,
      newCustomers: 15,
      averageTicket: 793,
      couponsUsed: 25,
      estimatedROI: 7.75
    }
  },
  {
    id: "campaign-003",
    name: "Envío Gratis Junio",
    type: "Campaña orgánica",
    mainChannel: "Tienda en línea + WhatsApp",
    description: "Promoción de envío sin costo extra",
    responsible: "Ventas",
    externalAgency: "",
    startDate: "2026-06-01",
    endDate: "2026-06-30",
    budget: 0,
    actualSpend: 0,
    objective: "Promocionar envío gratis",
    couponId: "coupon-004",
    promotionId: "promo-002",
    featuredProducts: [],
    featuredCategories: [],
    utmUrl: "",
    status: "active",
    notes: "",
    metrics: {
      associatedOrders: 45,
      generatedSales: 48000,
      newCustomers: 22,
      averageTicket: 1066,
      couponsUsed: 40,
      estimatedROI: null
    }
  },
  {
    id: "campaign-004",
    name: "Liquidación Sandalias",
    type: "Campaña de temporada",
    mainChannel: "Facebook",
    description: "Liquidación de fin de temporada",
    responsible: "Agencia externa",
    externalAgency: "Agencia externa",
    startDate: "2026-07-15",
    endDate: "2026-08-15",
    budget: 2000,
    actualSpend: 1850,
    objective: "Liquidar inventario",
    couponId: "",
    promotionId: "promo-004",
    featuredProducts: [],
    featuredCategories: ["Sandalias"],
    utmUrl: "",
    status: "scheduled",
    notes: "",
    metrics: {
      associatedOrders: 0,
      generatedSales: 0,
      newCustomers: 0,
      averageTicket: 0,
      couponsUsed: 0,
      estimatedROI: 0
    }
  }
];

export const loadBannersFromLocalStorage = (): Banner[] => {
  const data = localStorage.getItem('banners_zapateria_estrella');
  return data ? JSON.parse(data) : DEMO_BANNERS;
};

export const saveBannersToLocalStorage = (banners: Banner[]) => {
  localStorage.setItem('banners_zapateria_estrella', JSON.stringify(banners));
};

export const loadPromotionsFromLocalStorage = (): Promotion[] => {
  const data = localStorage.getItem('promotions_zapateria_estrella');
  return data ? JSON.parse(data) : DEMO_PROMOTIONS;
};

export const savePromotionsToLocalStorage = (promotions: Promotion[]) => {
  localStorage.setItem('promotions_zapateria_estrella', JSON.stringify(promotions));
};

export const loadCouponsFromLocalStorage = (): Coupon[] => {
  const data = localStorage.getItem('coupons_zapateria_estrella');
  return data ? JSON.parse(data) : DEMO_COUPONS;
};

export const saveCouponsToLocalStorage = (coupons: Coupon[]) => {
  localStorage.setItem('coupons_zapateria_estrella', JSON.stringify(coupons));
};

export const loadCampaignsFromLocalStorage = (): Campaign[] => {
  const data = localStorage.getItem('campaigns_zapateria_estrella');
  return data ? JSON.parse(data) : DEMO_CAMPAIGNS;
};

export const saveCampaignsToLocalStorage = (campaigns: Campaign[]) => {
  localStorage.setItem('campaigns_zapateria_estrella', JSON.stringify(campaigns));
};

export const exportToCsv = (filename: string, headers: string[], rows: any[][]) => {
  const csvContent = "data:text/csv;charset=utf-8," 
    + [headers.join(","), ...rows.map(e => e.map(cell => `"${cell || ''}"`).join(","))].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
