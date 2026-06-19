export interface PaymentSettings {
  currency: string;
  inventoryReservationHours: number;
  allowRetries: boolean;
  maxRetries: number;
  autoConfirmGatewayPayments: boolean;
  manualConfirmationForTransfers: boolean;
  releaseInventoryOnExpiration: boolean;
  cancelOrderOnExpiration: boolean;
  paymentMethods: any[];
  gateways: any[];
  refundRules: any;
  messages: any;
}

export const defaultPaymentSettings: PaymentSettings = {
  currency: "MXN",
  inventoryReservationHours: 24,
  allowRetries: true,
  maxRetries: 2,
  autoConfirmGatewayPayments: true,
  manualConfirmationForTransfers: true,
  releaseInventoryOnExpiration: true,
  cancelOrderOnExpiration: true,
  paymentMethods: [
    {
      id: "card",
      name: "Tarjeta bancaria",
      active: true,
      requiresManualConfirmation: false,
      expirationHours: 0,
      channels: ["online_store", "instagram", "facebook", "whatsapp"]
    },
    {
      id: "spei",
      name: "SPEI",
      active: true,
      requiresManualConfirmation: false,
      expirationHours: 24,
      channels: ["online_store"]
    },
    {
      id: "transfer",
      name: "Transferencia",
      active: true,
      requiresManualConfirmation: true,
      expirationHours: 12,
      channels: ["whatsapp", "manual_social"]
    }
  ],
  gateways: [
    {
      id: 'mercadopago',
      name: 'Mercado Pago',
      active: true,
      mode: 'demo',
      currency: 'MXN',
      supportedMethods: ['card', 'spei'],
      publicKey: 'APP_USR-xx...',
      secretKey: 'TEST-xx...',
      webhookUrl: 'https://api.zapateria.com/webhooks/mercadopago',
      priority: 1,
      estimatedCommissions: 3.49,
      notes: ''
    }
  ],
  refundRules: {
    allowFullRefund: true,
    allowPartialRefund: true,
    requiresAdminAuth: true,
    requiresReason: true,
    requiresReference: true,
    automaticOrderImpact: true,
    automaticInventoryImpact: true,
    maxDaysForRefund: 30,
    internalPolicyMsg: "Los reembolsos se procesan los martes."
  },
  messages: {
    pending: "Tu pago está pendiente. Tienes hasta 24 horas para completarlo antes de que se libere el inventario.",
    confirmed: "Tu pago fue recibido correctamente. Prepararemos tu pedido en breve.",
    rejected: "Tu pago fue rechazado. Puedes intentar nuevamente o contactarnos por WhatsApp.",
    expired: "Tu pago ha expirado y tu pedido fue cancelado.",
    refunded: "Hemos procesado tu reembolso. Puede tardar de 5 a 10 días en reflejarse.",
    transfer_pending: "Hemos recibido tu comprobante. Nuestro equipo lo validará a la brevedad.",
    payment_link: "Haz clic en este enlace para completar tu pago seguro."
  }
};

export function loadPaymentSettings(): PaymentSettings {
  const data = localStorage.getItem('paymentSettings');
  return data ? JSON.parse(data) : defaultPaymentSettings;
}

export function savePaymentSettings(settings: PaymentSettings) {
  localStorage.setItem('paymentSettings', JSON.stringify(settings));
}

// ============== SHIPPING SETTINGS ==============

export interface ShippingSettings {
  deliveryMethods: any[];
  carriers: any[];
  ratesAndZones: {
    nationalRate: number;
    localRate: number;
    freeShippingThreshold: number;
    allowOutZone: boolean;
    zones: any[];
  };
  pickupRules: any;
  messages: any;
}

export const defaultShippingSettings: ShippingSettings = {
  deliveryMethods: [
    { id: 'shipping', name: 'Envío a domicilio', active: true, description: 'Envío tradicional', estimatedTime: '2-5 días', requireAddress: true, requireBranch: false, channels: ['online_store', 'social'], order: 1 },
    { id: 'pickup', name: 'Recolección en sucursal', active: true, description: 'Recoge en tienda física', estimatedTime: 'Mismo día', requireAddress: false, requireBranch: true, channels: ['online_store', 'social'], order: 2 },
    { id: 'local', name: 'Entrega local', active: true, description: 'Reparto en la ciudad', estimatedTime: '1-2 días', requireAddress: true, requireBranch: false, channels: ['online_store', 'social'], order: 3 }
  ],
  carriers: [
    {
      id: "estafeta",
      name: "Estafeta",
      code: "EST",
      active: true,
      trackingUrlTemplate: "https://www.estafeta.com/Herramientas/Rastreo?tracking={trackingNumber}",
      phoneSupport: '55 52708300',
      estimatedDays: "2 a 4 días",
      baseCost: 120,
      allowsManualTracking: true,
      notes: ''
    }
  ],
  ratesAndZones: {
    nationalRate: 149,
    localRate: 80,
    freeShippingThreshold: 999,
    allowOutZone: true,
    zones: [
      { id: 'z1', name: 'Local', region: 'Tijuana', cost: 80, estimatedTime: '1-2 días', active: true },
      { id: 'z2', name: 'Baja California', region: 'Mexicali / Ensenada', cost: 120, estimatedTime: '2-3 días', active: true },
      { id: 'z3', name: 'Nacional', region: 'Resto de México', cost: 149, estimatedTime: '3-6 días', active: true }
    ]
  },
  pickupRules: {
    allowPickup: true,
    maxDaysToPickup: 3,
    requiresCode: true,
    requiresId: true,
    requiresName: true,
    allowOtherPerson: true,
    autoNotify: true,
    enabledBranches: ['Principal', 'Centro'],
    instructionsMsg: 'Presenta tu folio e identificación oficial en el mostrador.'
  },
  messages: {
    shipped: "Tu pedido ya está en camino. Rastréalo en el enlace.",
    label_generated: "Hemos generado la guía de tu pedido y pronto será despachado.",
    in_transit: "Tu pedido se encuentra en tránsito.",
    delivered: "Tu pedido ha sido entregado. ¡Gracias por tu compra!",
    failed: "Hubo un problema con la entrega. Nos pondremos en contacto contigo.",
    ready_for_pickup: "Tu pedido ya está listo para recoger en [Sucursal]. Presenta tu folio e identificación oficial.",
    pickup_reminder: "Recuerda que tienes [Dias] para recoger tu pedido.",
    pickup_expired: "Tu tiempo para recolección ha vencido. Organizaremos tu reembolso o envío a domicilio."
  }
};

export function loadShippingSettings(): ShippingSettings {
  const data = localStorage.getItem('shippingSettings');
  return data ? JSON.parse(data) : defaultShippingSettings;
}

export function saveShippingSettings(settings: ShippingSettings) {
  localStorage.setItem('shippingSettings', JSON.stringify(settings));
}

// ============== POLICY SETTINGS ==============

export interface PolicyDefinition {
  id: string;
  title: string;
  content: string;
  status: 'draft' | 'published';
  version: string;
  updatedAt: string;
  updatedBy: string;
}

export const defaultPolicySettings: PolicyDefinition[] = [
  { id: "privacy", title: "Aviso de privacidad", content: "Texto de demostración. Validar con asesoría legal antes de publicación.", status: "draft", version: "1.0", updatedAt: "", updatedBy: "" },
  { id: "terms", title: "Términos y condiciones", content: "Texto de demostración. Validar con asesoría legal antes de publicación.", status: "draft", version: "1.0", updatedAt: "", updatedBy: "" },
  { id: "changes", title: "Política de cambios", content: "Texto de demostración. Validar con asesoría legal antes de publicación.", status: "draft", version: "1.0", updatedAt: "", updatedBy: "" },
  { id: "returns_policy", title: "Política de devoluciones", content: "Texto de demostración. Validar con asesoría legal antes de publicación.", status: "draft", version: "1.0", updatedAt: "", updatedBy: "" },
  { id: "shipping", title: "Política de envíos", content: "Texto de demostración. Validar con asesoría legal antes de publicación.", status: "draft", version: "1.0", updatedAt: "", updatedBy: "" },
  { id: "payments", title: "Política de pagos", content: "Texto de demostración. Validar con asesoría legal antes de publicación.", status: "draft", version: "1.0", updatedAt: "", updatedBy: "" },
  { id: "promotions", title: "Política de promociones y cupones", content: "Texto de demostración. Validar con asesoría legal antes de publicación.", status: "draft", version: "1.0", updatedAt: "", updatedBy: "" }
];

export function loadPolicySettings(): PolicyDefinition[] {
  const data = localStorage.getItem('policySettings');
  return data ? JSON.parse(data) : defaultPolicySettings;
}

export function savePolicySettings(settings: PolicyDefinition[]) {
  localStorage.setItem('policySettings', JSON.stringify(settings));
}

// ============== AUDIT LOG ==============

export interface AdvancedAuditLog {
  id: string;
  date: string;
  user: string;
  role: string;
  module: string;
  action: string;
  detail: string;
  type: string;
  reference: string;
  device: string;
  ip: string;
  oldValues?: any;
  newValues?: any;
}

export const defaultAuditLogs: AdvancedAuditLog[] = [
  {
    id: "log-001",
    date: "2026-06-06T09:15:00",
    user: "Administrador General",
    role: "Super Administrador",
    module: "Autenticación",
    action: "Inicio de sesión",
    detail: "Usuario 1001 inició sesión correctamente.",
    type: "access",
    reference: "LOGIN-1001",
    device: "Chrome / Windows",
    ip: "192.168.1.100"
  },
  {
    id: "log-002",
    date: "2026-06-07T10:30:00",
    user: "Administrador Comercial",
    role: "Administrador Comercial",
    module: "Configuración Pagos",
    action: "Modificó pagos",
    detail: "Actualizó configuración de reserva de inventario.",
    type: "configuracion",
    reference: "CFG-PAG-01",
    device: "Safari / Mac",
    ip: "192.168.1.101"
  }
];

export function loadAuditLog(): AdvancedAuditLog[] {
  const data = localStorage.getItem('auditLog');
  return data ? JSON.parse(data) : defaultAuditLogs;
}

export function saveAuditLog(logs: AdvancedAuditLog[]) {
  localStorage.setItem('auditLog', JSON.stringify(logs));
}

export function addAuditLog(entry: Omit<AdvancedAuditLog, 'id' | 'date'>) {
  const logs = loadAuditLog();
  const newLog: AdvancedAuditLog = {
    ...entry,
    id: `log-${Date.now()}-${Math.floor(Math.random()*1000)}`,
    date: new Date().toISOString()
  };
  logs.unshift(newLog);
  saveAuditLog(logs);
}
