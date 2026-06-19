export interface Branch {
  id: string;
  name: string;
  code: string;
  type: string;
  manager: string;
  phone: string;
  whatsapp: string;
  email: string;
  status: 'active' | 'inactive' | 'maintenance' | 'deleted';
  ecommercePickup: boolean;
  orderPreparation: boolean;
  showInConfirmations: boolean;
  notifyManager: boolean;
  preparationTime: string;
  pickupInstructions: string;
  customerMessage: string;
  address: {
    street: string;
    exteriorNumber: string;
    interiorNumber: string;
    neighborhood: string;
    zipCode: string;
    city: string;
    state: string;
    country: string;
    references: string;
    mapsUrl: string;
  };
  schedule: Array<{ day: string; open: string; close: string; closed: boolean }>;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettings {
  commercialName: string;
  businessName: string;
  rfc: string;
  slogan: string;
  shortDescription: string;
  phone: string;
  whatsapp: string;
  customerEmail: string;
  adminEmail: string;
  website: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  address: {
    street: string;
    exteriorNumber: string;
    interiorNumber: string;
    neighborhood: string;
    zipCode: string;
    city: string;
    state: string;
    country: string;
    references: string;
  };
  schedule: Array<{ day: string; open: string; close: string; closed: boolean }>;
  branding: {
    logo: string | null;
    icon: string | null;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
  };
  messages: {
    topMessage: string;
    customerMessage: string;
    orderConfirmation: string;
    whatsappMessage: string;
  };
  internal: {
    managerName: string;
    managerEmail: string;
    managerPhone: string;
    notes: string;
  };
}

export type ReturnType = 'exchange_size' | 'exchange_product' | 'return_refund' | 'return_store_credit' | 'defective_product' | 'wrong_product';
export type ReturnStatus = 'requested' | 'under_review' | 'approved' | 'rejected' | 'waiting_product' | 'product_received' | 'replacement_sent' | 'ready_for_pickup' | 'refund_pending' | 'refunded' | 'closed' | 'incident';
export type ReturnResolution = 'pending' | 'exchange_authorized' | 'refund_authorized' | 'rejected' | 'store_credit_authorized' | 'closed';

export interface ReturnProduct {
  productId: string;
  productName: string;
  sku: string;
  size?: string;
  color?: string;
  quantity: number;
  unitPrice: number;
}

export interface ReturnRequest {
  id: string;
  folio: string;
  createdAt: string;
  updatedAt: string;
  orderId: string;
  orderFolio?: string;
  salesChannel?: string;
  channelLabel?: string;
  customer: {
    name: string;
    phone: string;
    email: string;
  };
  type: ReturnType;
  typeLabel?: string;
  reason: string;
  status: ReturnStatus;
  resolution: ReturnResolution;
  product: ReturnProduct;
  requestedChange?: {
    newSize?: string;
    newColor?: string;
    newProductId?: string;
    newProductName?: string;
    priceDifference?: number;
  };
  paymentImpact?: {
    requiresRefund: boolean;
    refundAmount: number;
    refundStatus: string;
    paymentReference?: string;
  };
  logistics?: {
    originalDeliveryMethod: string;
    returnMethod: string;
    returnBranch?: string;
    replacementMethod?: string;
    replacementBranch?: string;
    shippingCostResponsibility?: string;
  };
  evidence?: {
    id: string;
    name: string;
    url: string;
    uploadedAt: string;
  }[];
  review?: {
    reviewedBy?: string;
    reviewedAt?: string;
    decision?: string;
    rejectionReason?: string;
    internalNotes?: string;
  };
  incident?: {
    type: string;
    description: string;
    date: string;
    user: string;
    status: string;
  } | null;
  history: {
    date: string;
    action: string;
    user: string;
  }[];
  notes?: string;
}

export interface AuditLog {
  id: string;
  user: string;
  date: string;
  action: string;
  module: string;
  details: string;
}

export interface PermissionMatrix {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  export: boolean;
  approve: boolean;
  configure: boolean;
}

export interface RoleDef {
  id: string;
  name: string;
  description: string;
  protected: boolean;
  permissions?: Record<string, PermissionMatrix>;
}

export type Role = string; // We'll just use string to allow dynamic roles

export interface User {
  id?: string;
  employeeNumber: string;
  password?: string;
  name: string;
  position?: string;
  role: string;
  email?: string;
  phone?: string;
  status?: 'active' | 'inactive' | 'blocked' | 'deleted' | 'archived';
  protected?: boolean;
  lastLogin?: string;
  createdAt?: string;
  updatedAt?: string;
  permissions?: Record<string, PermissionMatrix>;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  model: string;
  brand: string;
  category: string;
  subcategory: string;
  gender: string;
  shortDescription: string;
  longDescription: string;
  material: string;
  soleType: string;
  recommendedUse: string;
  season: string;
  regularPrice: number;
  promotionalPrice: number | null;
  promoStartDate: string | null;
  promoEndDate: string | null;
  images: string[];
  sizeGuide: string;
  sizeRecommendation: string;
  status: 'Published' | 'Hidden' | 'Draft' | 'Deleted';
  isNew: boolean;
  isBestSeller: boolean;
  isClearance: boolean;
  isFeatured: boolean;
  variants: ProductVariant[];
}

export interface ProductVariant {
  id: string;
  productId: string;
  size: string;
  color: string;
  sku: string;
  stockWeb: number;
  status: 'Disponible' | 'Agotado' | 'Oculto';
}

export interface CartItem {
  id: string; // unique for cart
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

export interface CustomerNote {
  id: string;
  date: string;
  user: string;
  text: string;
  type?: 'General' | 'Pedido' | 'Pago' | 'Envío' | 'Recolección' | 'Cambio/devolución' | 'Atención al cliente';
}

export interface Address {
  id: string;
  label?: string;
  street: string;
  exteriorNumber: string;
  interiorNumber?: string;
  neighborhood: string;
  zipCode: string;
  city: string;
  state: string;
  references?: string;
  isDefault?: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  status?: 'active' | 'inactive' | 'blocked' | 'prospect';
  type?: 'new' | 'recurring' | 'vip' | 'inactive' | 'prospect' | 'blocked';
  sourceChannel?: 'online_store' | 'facebook' | 'instagram' | 'whatsapp' | 'tiktok' | 'manual_social' | 'campaign' | 'walk_in' | 'manual';
  sourceLabel?: string;
  city?: string;
  state?: string;
  addresses: Address[];
  stats?: {
    totalOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalSpent: number;
    averageTicket: number;
    lastPurchaseAt: string | null;
  };
  preferences?: {
    favoriteCategory?: string;
    commonSize?: string;
    favoriteColor?: string;
    preferredDeliveryMethod?: string;
  };
  marketing?: {
    acceptsWhatsApp: boolean;
    acceptsEmail: boolean;
    acceptsPromotions: boolean;
    lastCampaign?: string;
  };
  notes?: CustomerNote[];
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;

  // Legacy fields
  origin?: string;
  orders?: string[];
  totalSpent?: number;
}

export interface Order {
  id: string;
  folio?: string;
  date: string;
  customer: Omit<Customer, 'orders' | 'totalSpent'>; // snapshot
  salesChannel?: 'online_store' | 'facebook' | 'instagram' | 'whatsapp' | 'tiktok' | 'manual_social' | 'campaign';
  channelDetail?: string;
  sourceCampaign?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  paymentMethod: 'Tarjeta' | 'SPEI' | 'Efectivo';
  paymentStatus: 'Pendiente' | 'Pagado' | 'Rechazado' | 'Expirado' | 'Reembolsado';
  deliveryMethod: 'Envío a domicilio' | 'Recoger en sucursal';
  deliveryAddress?: Address;
  pickupBranch?: string;
  orderStatus: 'Nuevo' | 'Pagado' | 'En preparación' | 'Listo para recoger' | 'Enviado' | 'Entregado' | 'Cancelado' | 'Devuelto' | 'Con incidencia';
  trackingNumber?: string;
  shippingCarrier?: string;
  deliveryDate?: string;
  notes?: string;
}

export type PaymentStatus = 'pending' | 'paid' | 'rejected' | 'expired' | 'refunded' | 'partial_refund' | 'chargeback' | 'cancelled';
export type PaymentMethod = 'card' | 'spei' | 'transfer' | 'payment_link' | 'cash_reference' | 'manual';
export type PaymentGateway = 'mercado_pago' | 'stripe' | 'openpay' | 'conekta' | 'manual';

export interface PaymentHistoryItem {
  date: string;
  action: string;
  user: string;
}

export interface Payment {
  id: string;
  reference: string;
  transactionId?: string;
  orderId: string;
  orderFolio?: string;
  orderChannel?: string;
  customer: {
    name: string;
    phone: string;
    email: string;
  };
  amount: number;
  currency: string;
  method: PaymentMethod;
  methodLabel: string;
  gateway: PaymentGateway;
  gatewayLabel: string;
  status: PaymentStatus;
  statusLabel: string;
  createdAt: string;
  paidAt?: string;
  expiresAt?: string;
  reconciled: boolean;
  reconciledAt?: string;
  reconciledBy?: string;
  gatewayResponse?: string;
  receiptUrl?: string;
  notes?: string;
  refund?: {
    amount: number;
    reason: string;
    date: string;
    reference: string;
    user: string;
  };
  history: PaymentHistoryItem[];
}

export type ShipmentStatus = 'pending_preparation' | 'preparing' | 'label_pending' | 'label_created' | 'picked_up' | 'in_transit' | 'delivered' | 'failed_delivery' | 'returned_to_origin' | 'cancelled' | 'incident';
export type ShipmentCarrier = 'estafeta' | 'dhl' | 'fedex' | 'paquetexpress' | 'redpack' | '99minutos' | 'correos_mexico' | 'local_delivery' | 'manual' | 'unassigned';

export interface ShipmentHistoryItem {
  date: string;
  action: string;
  user: string;
}

export interface TrackingEvent {
  id?: string;
  type: string;
  title: string;
  description: string;
  date: string;
  source?: string;
}

export interface ShipmentProduct {
  productName: string;
  sku?: string;
  size?: string;
  color?: string;
  quantity: number;
}

export interface Shipment {
  id: string;
  orderId: string;
  orderFolio?: string;
  orderDate: string;
  salesChannel?: string;
  customer: {
    name: string;
    phone: string;
    email: string;
  };
  address: Address;
  carrier: ShipmentCarrier;
  carrierLabel: string;
  trackingNumber?: string;
  shippingCost: number;
  chargedToCustomer: number;
  estimatedDeliveryDate?: string | null;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  status: ShipmentStatus;
  statusLabel: string;
  packageInfo?: {
    weightKg?: number;
    lengthCm?: number;
    widthCm?: number;
    heightCm?: number;
    packageType?: string;
  };
  products: ShipmentProduct[];
  notes?: string;
  incident?: {
    type: string;
    description: string;
    date: string;
    user: string;
    status: string;
  } | null;
  history: ShipmentHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export type PickupStatus = 'pending_preparation' | 'preparing' | 'ready_for_pickup' | 'customer_notified' | 'picked_up' | 'expired_pickup' | 'cancelled' | 'incident';

export interface PickupHistoryItem {
  date: string;
  action: string;
  user: string;
}

export interface PickupProduct {
  productName: string;
  sku?: string;
  size?: string;
  color?: string;
  quantity: number;
}

export interface Pickup {
  id: string;
  orderId: string;
  orderFolio?: string;
  orderDate: string;
  salesChannel?: string;
  channelLabel?: string;
  customer: {
    name: string;
    phone: string;
    email: string;
  };
  branch: {
    id: string;
    name: string;
    code: string;
    city: string;
    state: string;
    manager?: string;
  };
  products: PickupProduct[];
  status: PickupStatus;
  statusLabel?: string;
  paymentStatus?: string;
  pickupCode?: string;
  preparedBy?: string | null;
  preparedAt?: string | null;
  readyAt?: string | null;
  notifiedAt?: string | null;
  pickupDeadline?: string | null;
  pickedUpAt?: string | null;
  deliveredBy?: string | null;
  receivedBy?: string | null;
  receiverIdType?: string | null;
  receiverIdLast4?: string | null;
  instructions?: string;
  notes?: string;
  incident?: {
    type: string;
    description: string;
    date: string;
    user: string;
    status: string;
  } | null;
  history: PickupHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export type InventoryStatus = 'available' | 'low_stock' | 'out_of_stock' | 'reserved' | 'inactive' | 'hidden' | 'reorder_suggested' | 'excess';

export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  category: string;
  brand: string;
  size: string;
  color: string;
  physicalStock: number;
  ecommerceStock: number;
  availableStock: number;
  reservedStock: number;
  soldStock: number;
  returnedStock: number;
  adjustedStock: number;
  minStock: number;
  reorderPoint: number;
  maxStock: number;
  safetyStock: number;
  suggestedReorderQty: number;
  lastPhysicalCountAt?: string;
  status: InventoryStatus;
  lastUpdated: string;
  updatedBy: string;
  unitCost: number;
  salePrice: number;
}

export type InventoryMovementType = 'stock_entry' | 'stock_adjustment' | 'sale' | 'reservation' | 'reservation_released' | 'return' | 'exchange' | 'damage' | 'shrinkage' | 'transfer_in' | 'transfer_out' | 'correction' | 'daily_excel_update' | 'physical_count' | 'stock_policy_update';

export interface InventoryMovement {
  id: string;
  date: string;
  type: InventoryMovementType;
  typeLabel: string;
  productId: string;
  productName: string;
  sku: string;
  category: string;
  size: string;
  color: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  reference: string;
  sourceModule: string;
  user: string;
  reason: string;
  notes: string;
}

export interface ProductSettingItem {
  id: string;
  name?: string;
  value?: string; // used for sizes instead of name sometimes
  status: 'active' | 'inactive';
  order?: number;
  description?: string;
  hex?: string; // for color
  type?: string; // for size type (e.g. Infantil)
}

export interface ProductSettingsData {
  categories: ProductSettingItem[];
  brands: ProductSettingItem[];
  sizes: ProductSettingItem[];
  colors: ProductSettingItem[];
  materials: ProductSettingItem[];
  shoeTypes: ProductSettingItem[];
  seasons: ProductSettingItem[];
  genders: ProductSettingItem[];
  recommendedUses: ProductSettingItem[];
  commercialTags: ProductSettingItem[];
}

export interface Promotion {
  id: string;
  name: string;
  type: string;
  discount: number;
  startDate: string;
  endDate: string;
  status: 'Ativa' | 'Inactiva';
}
