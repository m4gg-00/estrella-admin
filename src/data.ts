import { Product, ProductVariant, User, RoleDef, StoreSettings, Branch, Order, Payment, Shipment, Pickup, ReturnRequest, Customer } from './types';

export const DEMO_BRANCHES: Branch[] = [
  {
    id: "branch-001",
    name: "Sucursal Centro",
    code: "CENTRO",
    type: "Tienda física",
    manager: "Laura Méndez",
    phone: "664 123 4567",
    whatsapp: "664 123 4567",
    email: "centro@zapateriaestrella.mx",
    status: "active",
    ecommercePickup: true,
    orderPreparation: true,
    showInConfirmations: true,
    notifyManager: true,
    preparationTime: "2 horas",
    pickupInstructions: "Presenta tu folio de pedido e identificación oficial al recoger tu compra.",
    customerMessage: "Tu pedido estará disponible para recoger en Sucursal Centro.",
    address: {
      street: "Av. Revolución",
      exteriorNumber: "1234",
      interiorNumber: "",
      neighborhood: "Zona Centro",
      zipCode: "22000",
      city: "Tijuana",
      state: "Baja California",
      country: "México",
      references: "Frente a plaza comercial",
      mapsUrl: "https://maps.google.com"
    },
    schedule: [
      { day: "Lunes", open: "09:00", close: "19:00", closed: false },
      { day: "Martes", open: "09:00", close: "19:00", closed: false },
      { day: "Miércoles", open: "09:00", close: "19:00", closed: false },
      { day: "Jueves", open: "09:00", close: "19:00", closed: false },
      { day: "Viernes", open: "09:00", close: "19:00", closed: false },
      { day: "Sábado", open: "10:00", close: "18:00", closed: false },
      { day: "Domingo", open: "10:00", close: "16:00", closed: true }
    ],
    notes: "Sucursal principal para pedidos e-commerce.",
    createdAt: "2026-06-05T09:00:00",
    updatedAt: "2026-06-05T09:00:00"
  },
  {
    id: "branch-002",
    name: "Sucursal Otay",
    code: "OTAY",
    type: "Tienda física",
    manager: "Fernando Ruiz",
    phone: "664 987 6543",
    whatsapp: "664 987 6543",
    email: "otay@zapateriaestrella.mx",
    status: "active",
    ecommercePickup: true,
    orderPreparation: true,
    showInConfirmations: true,
    notifyManager: true,
    preparationTime: "4 horas",
    pickupInstructions: "Acude al mostrador de atención con tu folio.",
    customerMessage: "Tu pedido estará disponible para recoger en Sucursal Otay.",
    address: {
      street: "Blvd. Industrial",
      exteriorNumber: "850",
      interiorNumber: "Local 12",
      neighborhood: "Otay",
      zipCode: "22430",
      city: "Tijuana",
      state: "Baja California",
      country: "México",
      references: "Dentro de plaza comercial",
      mapsUrl: "https://maps.google.com"
    },
    schedule: [
      { day: "Lunes", open: "09:00", close: "19:00", closed: false },
      { day: "Martes", open: "09:00", close: "19:00", closed: false },
      { day: "Miércoles", open: "09:00", close: "19:00", closed: false },
      { day: "Jueves", open: "09:00", close: "19:00", closed: false },
      { day: "Viernes", open: "09:00", close: "19:00", closed: false },
      { day: "Sábado", open: "10:00", close: "18:00", closed: false },
      { day: "Domingo", open: "10:00", close: "16:00", closed: false }
    ],
    notes: "Sucursal con alta rotación de calzado escolar.",
    createdAt: "2026-06-05T09:00:00",
    updatedAt: "2026-06-05T09:00:00"
  },
  {
    id: "branch-003",
    name: "Almacén E-commerce",
    code: "ALM-ECOM",
    type: "Almacén",
    manager: "María López",
    phone: "664 555 1122",
    whatsapp: "664 555 1122",
    email: "almacen@zapateriaestrella.mx",
    status: "active",
    ecommercePickup: false,
    orderPreparation: true,
    showInConfirmations: false,
    notifyManager: true,
    preparationTime: "1 hora",
    pickupInstructions: "",
    customerMessage: "",
    address: {
      street: "Calle Logística",
      exteriorNumber: "45",
      interiorNumber: "",
      neighborhood: "Parque Industrial",
      zipCode: "22100",
      city: "Tijuana",
      state: "Baja California",
      country: "México",
      references: "Acceso por caseta de seguridad",
      mapsUrl: "https://maps.google.com"
    },
    schedule: [
      { day: "Lunes", open: "08:00", close: "18:00", closed: false },
      { day: "Martes", open: "08:00", close: "18:00", closed: false },
      { day: "Miércoles", open: "08:00", close: "18:00", closed: false },
      { day: "Jueves", open: "08:00", close: "18:00", closed: false },
      { day: "Viernes", open: "08:00", close: "18:00", closed: false },
      { day: "Sábado", open: "09:00", close: "14:00", closed: false },
      { day: "Domingo", open: "", close: "", closed: true }
    ],
    notes: "No visible para clientes, solo preparación de pedidos.",
    createdAt: "2026-06-05T09:00:00",
    updatedAt: "2026-06-05T09:00:00"
  }
];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  commercialName: "Zapatería Estrella",
  businessName: "Zapatería Estrella S.A. de C.V.",
  rfc: "ZES240101ABC",
  slogan: "Estrena tus pasos con Estrella",
  shortDescription: "Calzado para toda la familia con estilo, comodidad y calidad.",
  phone: "664 000 0000",
  whatsapp: "664 000 0000",
  customerEmail: "ventas@zapateriaestrella.mx",
  adminEmail: "admin@zapateriaestrella.mx",
  website: "https://zapateriaestrella.mx",
  facebook: "https://facebook.com/zapateriaestrella",
  instagram: "https://instagram.com/zapateriaestrella",
  tiktok: "",
  address: {
    street: "Av. Principal",
    exteriorNumber: "123",
    interiorNumber: "",
    neighborhood: "Zona Centro",
    zipCode: "22000",
    city: "Tijuana",
    state: "Baja California",
    country: "México",
    references: "Frente a plaza comercial"
  },
  schedule: [
    { day: "Lunes", open: "09:00", close: "19:00", closed: false },
    { day: "Martes", open: "09:00", close: "19:00", closed: false },
    { day: "Miércoles", open: "09:00", close: "19:00", closed: false },
    { day: "Jueves", open: "09:00", close: "19:00", closed: false },
    { day: "Viernes", open: "09:00", close: "19:00", closed: false },
    { day: "Sábado", open: "10:00", close: "18:00", closed: false },
    { day: "Domingo", open: "10:00", close: "16:00", closed: true }
  ],
  branding: {
    logo: null,
    icon: null,
    primaryColor: "#018EC8",
    secondaryColor: "#54A8CE",
    accentColor: "#F16604",
    backgroundColor: "#F4F0E7"
  },
  messages: {
    topMessage: "Envío gratis a partir de $999.",
    customerMessage: "Gracias por comprar en Zapatería Estrella.",
    orderConfirmation: "Tu pedido fue recibido correctamente.",
    whatsappMessage: "Hola, me interesa recibir información de mi pedido."
  },
  internal: {
    managerName: "Administrador General",
    managerEmail: "admin@zapateriaestrella.mx",
    managerPhone: "664 000 0000",
    notes: "Configuración inicial de demo."
  }
};

export const DEMO_ROLES: RoleDef[] = [
  {
    id: "super_admin",
    name: "Super Administrador",
    description: "Acceso total al sistema.",
    protected: true,
    permissions: {} // Dynamic full access
  },
  {
    id: "commercial_admin",
    name: "Administrador Comercial",
    description: "Administra operación comercial, pedidos, productos, pagos y reportes.",
    protected: false,
    permissions: {}
  },
  {
    id: "inventory_manager",
    name: "Responsable de Inventario",
    description: "Administra productos, variantes, stock y actualización diaria.",
    protected: false,
    permissions: {}
  },
  {
    id: "orders_manager",
    name: "Responsable de Pedidos",
    description: "Gestiona pedidos, envíos, recolecciones, cambios y devoluciones.",
    protected: false,
    permissions: {}
  },
  {
    id: "customer_service",
    name: "Atención al Cliente",
    description: "Consulta pedidos y atiende seguimiento con clientes.",
    protected: false,
    permissions: {}
  },
  {
    id: "marketing",
    name: "Marketing",
    description: "Gestiona promociones, cupones, campañas y reportes de marketing.",
    protected: false,
    permissions: {}
  },
  {
    id: "viewer",
    name: "Dirección / Consulta",
    description: "Acceso de solo lectura a indicadores, reportes y operación general.",
    protected: false,
    permissions: {}
  }
];

export const DEMO_USERS: User[] = [
  {
    id: "user-001",
    employeeNumber: "1001",
    password: "admin123",
    name: "Administrador General",
    position: "Administrador General",
    role: "super_admin",
    email: "admin@zapateriaestrella.mx",
    phone: "664 000 0000",
    status: "active",
    protected: true,
    lastLogin: "2026-06-06T09:15:00",
    createdAt: "2026-06-01T08:00:00",
    updatedAt: "2026-06-01T08:00:00"
  },
  {
    id: "user-002",
    employeeNumber: "1002",
    password: "inventario123",
    name: "Laura Méndez",
    position: "Responsable de Inventario",
    role: "inventory_manager",
    email: "inventario@zapateriaestrella.mx",
    phone: "664 123 4567",
    status: "active",
    protected: false,
    lastLogin: "2026-06-06T08:45:00",
    createdAt: "2026-06-01T08:00:00",
    updatedAt: "2026-06-01T08:00:00"
  },
  {
    id: "user-003",
    employeeNumber: "1003",
    password: "pedidos123",
    name: "Fernando Ruiz",
    position: "Responsable de Pedidos",
    role: "orders_manager",
    email: "pedidos@zapateriaestrella.mx",
    phone: "664 987 6543",
    status: "active",
    protected: false,
    lastLogin: "2026-06-06T10:20:00",
    createdAt: "2026-06-01T08:00:00",
    updatedAt: "2026-06-01T08:00:00"
  },
  {
    id: "user-004",
    employeeNumber: "1004",
    password: "marketing123",
    name: "Sofía Ramírez",
    position: "Marketing",
    role: "marketing",
    email: "marketing@zapateriaestrella.mx",
    phone: "664 555 7890",
    status: "active",
    protected: false,
    lastLogin: "2026-06-05T16:10:00",
    createdAt: "2026-06-01T08:00:00",
    updatedAt: "2026-06-01T08:00:00"
  },
  {
    id: "user-005",
    employeeNumber: "1005",
    password: "consulta123",
    name: "Alicia Estrella",
    position: "Dirección",
    role: "viewer",
    email: "direccion@zapateriaestrella.mx",
    phone: "664 222 3344",
    status: "active",
    protected: false,
    lastLogin: "",
    createdAt: "2026-06-01T08:00:00",
    updatedAt: "2026-06-01T08:00:00"
  }
];

const BRANDS = ['Estrella', 'Flexi', 'Puma', 'Nike', 'Charly', 'Pirma', 'Adidas', 'Vans', 'Converse'];
const CATEGORIES = ['Dama', 'Caballero', 'Niña', 'Niño', 'Escolar', 'Deportivo', 'Casual', 'Formal', 'Botas', 'Sandalias'];

export const DEMO_ORDERS: Order[] = [
  {
    id: "order-001",
    folio: "PED-000123",
    date: "2026-06-05T10:35:00",
    customer: {
      id: "cust-001",
      name: "Ana López",
      phone: "664 123 4567",
      email: "ana.lopez@email.com",
      addresses: [],
      origin: "Web"
    },
    salesChannel: "online_store",
    channelDetail: "Compra directa desde tienda en línea",
    sourceCampaign: "",
    items: [
      {
        id: "item-1",
        product: { id: "prod-1", name: "Tenis casual dama blanco Estrella", images: [""], regularPrice: 699, promotionalPrice: null } as any,
        variant: { id: "var-1", size: "24", color: "Blanco", sku: "SKU-1" } as any,
        quantity: 1
      }
    ],
    subtotal: 699,
    discount: 100,
    shippingCost: 99,
    total: 698,
    paymentMethod: "Tarjeta",
    paymentStatus: "Pagado",
    deliveryMethod: "Envío a domicilio",
    deliveryAddress: {
      id: "addr-1",
      street: "Calle Río",
      exteriorNumber: "245",
      neighborhood: "Zona Río",
      zipCode: "22010",
      city: "Tijuana",
      state: "Baja California"
    },
    orderStatus: "En preparación",
    notes: "Pedido pagado, pendiente de preparar.",
    shippingCarrier: "Estafeta"
  },
  {
    id: "order-002",
    folio: "PED-000124",
    date: "2026-06-04T15:20:00",
    customer: {
        id: "cust-002",
        name: "Mariana Torres",
        phone: "664 555 1234",
        email: "mariana.torres@email.com",
        addresses: [],
        origin: "Instagram"
    },
    salesChannel: "instagram",
    channelDetail: "Pedido generado desde DM de Instagram",
    items: [
        {
            id: "item-2",
            product: { id: "prod-4", name: "Sandalia beige dama Nike", images: [""], regularPrice: 399, promotionalPrice: null } as any,
            variant: { id: "var-2", size: "23", color: "Beige", sku: "SKU-2" } as any,
            quantity: 1
        }
    ],
    subtotal: 399,
    discount: 0,
    shippingCost: 0,
    total: 399,
    paymentMethod: "Tarjeta",
    paymentStatus: "Pagado",
    deliveryMethod: "Recoger en sucursal",
    pickupBranch: "Sucursal Centro",
    orderStatus: "Listo para recoger"
  },
  {
      id: "order-003",
      folio: "PED-000125",
      date: "2026-06-03T09:15:00",
      customer: {
          id: "cust-003",
          name: "Luis Hernández",
          phone: "664 987 6543",
          email: "luis.hernandez@email.com",
          addresses: [],
          origin: "Facebook"
      },
      salesChannel: "facebook",
      channelDetail: "Cliente llegó desde publicación promocionada",
      items: [
          {
              id: "item-3",
              product: { id: "prod-2", name: "Bota negra caballero Flexi", images: [""], regularPrice: 1299 } as any,
              variant: { id: "var-3", size: "26", color: "Negro", sku: "SKU-3" } as any,
              quantity: 1
          }
      ],
      subtotal: 1299,
      discount: 0,
      shippingCost: 99,
      total: 1398,
      paymentMethod: "SPEI",
      paymentStatus: "Pendiente",
      deliveryMethod: "Envío a domicilio",
      deliveryAddress: {
          id: "addr-2",
          street: "Av. de los Insurgentes",
          exteriorNumber: "100",
          neighborhood: "Centro",
          zipCode: "22000",
          city: "Tijuana",
          state: "Baja California"
      },
      orderStatus: "Nuevo"
  },
  {
      id: "order-004",
      folio: "PED-000126",
      date: "2026-06-02T16:45:00",
      customer: {
          id: "cust-004",
          name: "Sofía Ramírez",
          phone: "664 111 2222",
          email: "sofia.ramirez@email.com",
          addresses: [],
          origin: "WhatsApp"
      },
      salesChannel: "whatsapp",
      channelDetail: "Venta asistida por asesor",
      items: [
          {
              id: "item-4",
              product: { id: "prod-3", name: "Zapato escolar niña Puma", images: [""], regularPrice: 499 } as any,
              variant: { id: "var-4", size: "20", color: "Negro", sku: "SKU-4" } as any,
              quantity: 2
          }
      ],
      subtotal: 998,
      discount: 0,
      shippingCost: 0,
      total: 998,
      paymentMethod: "Efectivo",
      paymentStatus: "Pagado",
      deliveryMethod: "Recoger en sucursal",
      pickupBranch: "Sucursal Otay",
      orderStatus: "Entregado"
  },
  {
      id: "order-005",
      folio: "PED-000127",
      date: "2026-06-01T11:30:00",
      customer: {
          id: "cust-005",
          name: "Daniel Castro",
          phone: "664 333 4444",
          email: "daniel.castro@email.com",
          addresses: [],
          origin: "Campaign"
      },
      salesChannel: "campaign",
      channelDetail: "Campaña Regreso a Clases",
      items: [
          {
              id: "item-5",
              product: { id: "prod-5", name: "Tenis deportivo niño Charly", images: [""], regularPrice: 599 } as any,
              variant: { id: "var-5", size: "18", color: "Azul", sku: "SKU-5" } as any,
              quantity: 1
          }
      ],
      subtotal: 599,
      discount: 0,
      shippingCost: 99,
      total: 698,
      paymentMethod: "Tarjeta",
      paymentStatus: "Rechazado",
      deliveryMethod: "Envío a domicilio",
      deliveryAddress: {
          id: "addr-3",
          street: "Blvd. Fundadores",
          exteriorNumber: "500",
          neighborhood: "Juárez",
          zipCode: "22040",
          city: "Tijuana",
          state: "Baja California"
      },
      orderStatus: "Cancelado"
  },
  ...Array.from({ length: 20 }, (_, i) => {
    const channels = ["online_store", "facebook", "instagram", "whatsapp", "tiktok", "manual_social", "campaign"];
    const channel = channels[Math.floor(Math.random() * channels.length)] as any;
    
    const deliveryMethods = ["Envío a domicilio", "Recoger en sucursal"];
    const delivery = deliveryMethods[Math.floor(Math.random() * deliveryMethods.length)] as any;

    const paymentStatuses = ["Pendiente", "Pagado", "Rechazado", "Reembolsado"];
    const payment = paymentStatuses[Math.floor(Math.random() * paymentStatuses.length)] as any;

    const statuses = ["Nuevo", "Pagado", "En preparación", "Listo para recoger", "Enviado", "Entregado", "Cancelado", "Con incidencia"];
    const orderStat = statuses[Math.floor(Math.random() * statuses.length)] as any;

    return {
      id: `order-00${6 + i}`,
      folio: `PED-0001${28 + i}`,
      date: `2026-06-0${1 + Math.floor(Math.random() * 5)}T${10 + Math.floor(Math.random() * 8)}:${10 + Math.floor(Math.random() * 40)}:00`,
      customer: {
        id: `cust-00${6 + i}`,
        name: `Cliente Demo ${i}`,
        phone: `664 ${Math.floor(1000000 + Math.random() * 9000000)}`,
        email: `cliente${i}@demo.com`,
        addresses: [],
        origin: "Web"
      },
      salesChannel: channel,
      channelDetail: `Compra origen ${channel}`,
      items: [
        {
          id: `item-${6 + i}`,
          product: { id: "prod-x", name: "Calzado genérico demo", images: [""], regularPrice: 599 } as any,
          variant: { id: "var-x", size: "25", color: "Negro", sku: "SKU-X" } as any,
          quantity: 1
        }
      ],
      subtotal: 599,
      discount: 0,
      shippingCost: delivery === "Envío a domicilio" ? 99 : 0,
      total: delivery === "Envío a domicilio" ? 698 : 599,
      paymentMethod: "Tarjeta" as const,
      paymentStatus: payment,
      deliveryMethod: delivery,
      deliveryAddress: delivery === "Envío a domicilio" ? {
        id: "addr-x",
        street: "Calle X",
        exteriorNumber: "1",
        neighborhood: "Colonia Y",
        zipCode: "22000",
        city: "Tijuana",
        state: "Baja California"
      } : undefined,
      pickupBranch: delivery === "Recoger en sucursal" ? "Sucursal Centro" : undefined,
      orderStatus: orderStat
    };
  })
];

export const DEMO_PAYMENTS: Payment[] = [
  {
    id: "payment-001",
    reference: "PAY-000123",
    transactionId: "MP-987654321",
    orderId: "order-001",
    orderFolio: "PED-000123",
    orderChannel: "online_store",
    customer: { name: "Ana López", phone: "664 123 4567", email: "ana.lopez@email.com" },
    amount: 698,
    currency: "MXN",
    method: "card",
    methodLabel: "Tarjeta",
    gateway: "mercado_pago",
    gatewayLabel: "Mercado Pago",
    status: "paid",
    statusLabel: "Pagado",
    createdAt: "2026-06-05T10:35:00",
    paidAt: "2026-06-05T10:37:00",
    reconciled: true,
    reconciledAt: "2026-06-05T12:00:00",
    reconciledBy: "Administrador General",
    gatewayResponse: "Pago aprobado",
    history: [
      { date: "2026-06-05T10:35:00", action: "Pago creado", user: "Sistema" },
      { date: "2026-06-05T10:37:00", action: "Pago confirmado", user: "Mercado Pago" }
    ]
  },
  {
    id: "payment-002",
    reference: "PAY-000124",
    orderId: "order-002",
    orderFolio: "PED-000124",
    orderChannel: "instagram",
    customer: { name: "Mariana Torres", phone: "664 555 1234", email: "mariana.torres@email.com" },
    amount: 399,
    currency: "MXN",
    method: "payment_link",
    methodLabel: "Link de pago",
    gateway: "mercado_pago",
    gatewayLabel: "Mercado Pago",
    status: "paid",
    statusLabel: "Pagado",
    createdAt: "2026-06-04T15:20:00",
    paidAt: "2026-06-04T16:00:00",
    reconciled: false,
    history: [
      { date: "2026-06-04T15:20:00", action: "Pago creado", user: "Sistema" }
    ]
  },
  {
    id: "payment-003",
    reference: "PAY-000125",
    orderId: "order-003",
    orderFolio: "PED-000125",
    orderChannel: "facebook",
    customer: { name: "Luis Hernández", phone: "664 987 6543", email: "luis.hernandez@email.com" },
    amount: 1398,
    currency: "MXN",
    method: "spei",
    methodLabel: "SPEI",
    gateway: "openpay",
    gatewayLabel: "Openpay",
    status: "pending",
    statusLabel: "Pendiente",
    createdAt: "2026-06-03T09:15:00",
    expiresAt: "2026-06-04T09:15:00",
    reconciled: false,
    history: [
      { date: "2026-06-03T09:15:00", action: "Pago creado", user: "Sistema" }
    ]
  },
  {
    id: "payment-004",
    reference: "PAY-000126",
    orderId: "order-004",
    orderFolio: "PED-000126",
    orderChannel: "whatsapp",
    customer: { name: "Sofía Ramírez", phone: "664 111 2222", email: "sofia.ramirez@email.com" },
    amount: 998,
    currency: "MXN",
    method: "transfer",
    methodLabel: "Transferencia",
    gateway: "manual",
    gatewayLabel: "Manual",
    status: "paid",
    statusLabel: "Pagado",
    createdAt: "2026-06-02T16:45:00",
    paidAt: "2026-06-02T17:00:00",
    reconciled: false,
    history: [
      { date: "2026-06-02T16:45:00", action: "Pago creado", user: "Sistema" }
    ]
  },
  {
    id: "payment-005",
    reference: "PAY-000127",
    orderId: "order-005",
    orderFolio: "PED-000127",
    orderChannel: "campaign",
    customer: { name: "Daniel Castro", phone: "664 333 4444", email: "daniel.castro@email.com" },
    amount: 698,
    currency: "MXN",
    method: "card",
    methodLabel: "Tarjeta",
    gateway: "stripe",
    gatewayLabel: "Stripe",
    status: "rejected",
    statusLabel: "Rechazado",
    createdAt: "2026-06-01T11:30:00",
    reconciled: false,
    gatewayResponse: "Fondos insuficientes",
    history: [
      { date: "2026-06-01T11:30:00", action: "Pago rechazado", user: "Stripe" }
    ]
  },
  ...Array.from({ length: 20 }, (_, i) => {
    const statuses = ["paid", "pending", "rejected", "expired", "refunded", "chargeback", "cancelled"];
    const sysLabels = { "paid": "Pagado", "pending": "Pendiente", "rejected": "Rechazado", "expired": "Expirado", "refunded": "Reembolsado", "chargeback": "Contracargo", "cancelled": "Cancelado" };
    const stat = statuses[Math.floor(Math.random() * statuses.length)] as any;
    
    const methods = ["card", "spei", "transfer", "payment_link", "cash_reference", "manual"];
    const mLabels = { "card": "Tarjeta", "spei": "SPEI", "transfer": "Transferencia", "payment_link": "Link de pago", "cash_reference": "Pago referenciado", "manual": "Manual" };
    const method = methods[Math.floor(Math.random() * methods.length)] as any;
    
    const gateways = ["mercado_pago", "stripe", "openpay", "conekta", "manual"];
    const gLabels = { "mercado_pago": "Mercado Pago", "stripe": "Stripe", "openpay": "Openpay", "conekta": "Conekta", "manual": "Manual" };
    const gw = gateways[Math.floor(Math.random() * gateways.length)] as any;
    
    return {
      id: `payment-m${i}`,
      reference: `PAY-0001${28 + i}`,
      orderId: `order-00${6+i}`,
      orderFolio: `PED-0001${28+i}`,
      orderChannel: "online_store",
      customer: { name: `Cliente Demo ${i}`, phone: "664 000 0000", email: `cliente${i}@demo.com` },
      amount: Math.floor(Math.random() * 2000) + 200,
      currency: "MXN",
      method,
      methodLabel: mLabels[method as keyof typeof mLabels],
      gateway: gw,
      gatewayLabel: gLabels[gw as keyof typeof gLabels],
      status: stat,
      statusLabel: sysLabels[stat as keyof typeof sysLabels],
      createdAt: `2026-06-0${1 + Math.floor(Math.random() * 5)}T10:00:00`,
      reconciled: stat === "paid" ? Math.random() > 0.5 : false,
      history: []
    } as Payment;
  })
];

export const DEMO_SHIPMENTS: Shipment[] = [
  ...Array.from({ length: 25 }, (_, i) => {
    const statuses = ['pending_preparation', 'preparing', 'label_pending', 'label_created', 'picked_up', 'in_transit', 'delivered', 'failed_delivery', 'returned_to_origin', 'cancelled', 'incident'];
    const sLabels:any = {
      pending_preparation: 'Pendiente de preparación',
      preparing: 'En preparación',
      label_pending: 'Guía pendiente',
      label_created: 'Guía generada',
      picked_up: 'Recolectado',
      in_transit: 'En tránsito',
      delivered: 'Entregado',
      failed_delivery: 'Entrega fallida',
      returned_to_origin: 'Devuelto a origen',
      cancelled: 'Cancelado',
      incident: 'Con incidencia'
    };
    const stat = statuses[Math.floor(Math.random() * statuses.length)] as any;
    
    const carriers = ['estafeta', 'dhl', 'fedex', 'paquetexpress', 'redpack', '99minutos', 'correos_mexico', 'local_delivery', 'manual', 'unassigned'];
    const cLabels:any = {
      estafeta: 'Estafeta', dhl: 'DHL', fedex: 'FedEx', paquetexpress: 'Paquetexpress', redpack: 'Redpack', '99minutos': '99 Minutos', correos_mexico: 'Correos de México', local_delivery: 'Entrega local', manual: 'Manual', unassigned: 'Sin asignar'
    };
    const carrier = carriers[Math.floor(Math.random() * carriers.length)] as any;
    
    const hasGuide = stat !== 'pending_preparation' && stat !== 'preparing' && stat !== 'label_pending' && carrier !== 'unassigned';

    return {
      id: `shipment-00${i+1}`,
      orderId: `order-00${i+1}`,
      orderFolio: `PED-0001${23+i}`,
      orderDate: `2026-06-0${1 + Math.floor(Math.random() * 5)}T10:35:00`,
      salesChannel: ['online_store', 'facebook', 'instagram', 'whatsapp'][Math.floor(Math.random()*4)],
      customer: { name: `Cliente Demo ${i}`, phone: "664 000 0000", email: `cliente${i}@demo.com` },
      address: {
        id: `addr-00${i+1}`,
        street: "Calle Demo",
        exteriorNumber: "123",
        neighborhood: "Centro",
        zipCode: "22000",
        city: ["Tijuana", "Mexicali", "Ensenada", "Tecate", "Rosarito"][Math.floor(Math.random()*5)],
        state: "Baja California",
      },
      carrier,
      carrierLabel: cLabels[carrier],
      trackingNumber: hasGuide ? `${carrier.toUpperCase()}${Math.floor(100000000 + Math.random() * 900000000)}MX` : undefined,
      shippingCost: 150,
      chargedToCustomer: 99,
      estimatedDeliveryDate: hasGuide ? `2026-06-${10 + Math.floor(Math.random()*5)}` : null,
      status: stat,
      statusLabel: sLabels[stat],
      products: [
        {
          productName: "Calzado demo",
          sku: "SKU-DEMO",
          quantity: 1,
        }
      ],
      history: [
        {
          date: new Date().toISOString(),
          action: "Envío creado",
          user: "Sistema"
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  })
];

export const DEMO_PICKUPS: Pickup[] = [
  ...Array.from({ length: 18 }, (_, i) => {
    const statuses = ['pending_preparation', 'preparing', 'ready_for_pickup', 'customer_notified', 'picked_up', 'expired_pickup', 'cancelled', 'incident'];
    const stat = statuses[Math.floor(Math.random() * statuses.length)] as any;
    const branches = DEMO_BRANCHES.filter(b => b.ecommercePickup);
    const branch = branches[Math.floor(Math.random() * branches.length)] || branches[0];

    const sLabels:any = {
      pending_preparation: 'Pendiente de preparación',
      preparing: 'En preparación',
      ready_for_pickup: 'Listo para recoger',
      customer_notified: 'Cliente notificado',
      picked_up: 'Recogido',
      expired_pickup: 'Recolección vencida',
      cancelled: 'Cancelado',
      incident: 'Con incidencia',
    };

    return {
      id: `pickup-00${i + 1}`,
      orderId: `order-pickup-00${i + 1}`,
      orderFolio: `PED-0002${i}`,
      orderDate: `2026-06-0${1 + Math.floor(Math.random() * 5)}T10:35:00`,
      salesChannel: ['online_store', 'facebook', 'instagram', 'whatsapp'][Math.floor(Math.random() * 4)],
      customer: {
        name: `Cliente Recoleccion ${i}`,
        phone: "664 123 4567",
        email: `cliente_rec${i}@demo.com`
      },
      branch: {
        id: branch?.id || 'default-branch',
        name: branch?.name || 'Sucursal Centro',
        code: branch?.code || 'CENTRO',
        city: branch?.address?.city || 'Tijuana',
        state: branch?.address?.state || 'Baja California',
        manager: branch?.manager || 'Encargado Demo'
      },
      products: [
        {
          productName: "Calzado Demo Recolección",
          sku: "SKU-REC-1",
          size: "24",
          color: "Negro",
          quantity: 1
        }
      ],
      status: stat,
      statusLabel: sLabels[stat],
      paymentStatus: "paid",
      pickupCode: `REC-${1000 + i}`,
      pickupDeadline: stat === 'expired_pickup' ? `2026-06-01T10:00:00` : `2026-06-${5 + Math.floor(Math.random() * 5)}T19:00:00`,
      history: [
        {
          date: `2026-06-0${1 + Math.floor(Math.random() * 5)}T10:40:00`,
          action: "Pedido creado para recolección",
          user: "Sistema"
        }
      ],
      createdAt: `2026-06-0${1 + Math.floor(Math.random() * 5)}T10:40:00`,
      updatedAt: `2026-06-0${1 + Math.floor(Math.random() * 5)}T10:40:00`
    };
  })
];

export const DEMO_RETURNS: ReturnRequest[] = [
  ...Array.from({ length: 18 }, (_, i) => {
    const statuses = ['requested', 'under_review', 'approved', 'rejected', 'waiting_product', 'product_received', 'replacement_sent', 'ready_for_pickup', 'refund_pending', 'refunded', 'closed', 'incident'];
    const types = ['exchange_size', 'exchange_product', 'return_refund', 'return_store_credit', 'defective_product', 'wrong_product'];
    const resolutions = ['pending', 'exchange_authorized', 'refund_authorized', 'rejected', 'store_credit_authorized', 'closed'];
    
    const type = types[Math.floor(Math.random() * types.length)] as any;
    const status = statuses[Math.floor(Math.random() * statuses.length)] as any;
    const resolution = resolutions[Math.floor(Math.random() * resolutions.length)] as any;

    const tLabels: any = {
      exchange_size: 'Cambio de talla',
      exchange_product: 'Cambio de producto',
      return_refund: 'Devolución con reembolso',
      return_store_credit: 'Devolución con saldo a favor',
      defective_product: 'Producto defectuoso',
      wrong_product: 'Producto equivocado'
    };

    return {
      id: `return-00${i + 1}`,
      folio: `DEV-0000${20 + i}`,
      createdAt: `2026-06-0${1 + Math.floor(Math.random() * 5)}T10:20:00`,
      updatedAt: `2026-06-0${1 + Math.floor(Math.random() * 5)}T10:20:00`,
      orderId: `order-00${i + 1}`,
      orderFolio: `PED-0001${24 + i}`,
      salesChannel: ['online_store', 'facebook', 'instagram', 'whatsapp'][Math.floor(Math.random() * 4)],
      channelLabel: 'Canal',
      customer: {
        name: `Cliente Postventa ${i}`,
        phone: "664 222 3344",
        email: `cliente_pos${i}@demo.com`
      },
      type: type,
      typeLabel: tLabels[type],
      reason: "No le quedó la talla",
      status: status,
      resolution: resolution,
      product: {
        productId: "prod-004",
        productName: "Sandalia beige dama Nike",
        sku: "SKU-BASE-4-24-BEI",
        size: "24",
        color: "Beige",
        quantity: 1,
        unitPrice: 399
      },
      requestedChange: {
        newSize: "25",
        newColor: "Beige",
        newProductId: "",
        newProductName: "",
        priceDifference: 0
      },
      paymentImpact: {
        requiresRefund: type === 'return_refund',
        refundAmount: type === 'return_refund' ? 399 : 0,
        refundStatus: status === 'refunded' ? 'refunded' : (status === 'refund_pending' ? 'pending' : ''),
        paymentReference: ""
      },
      logistics: {
        originalDeliveryMethod: "pickup",
        returnMethod: "customer_dropoff",
        returnBranch: "Sucursal Centro",
        replacementMethod: "pickup",
        replacementBranch: "Sucursal Centro",
        shippingCostResponsibility: "customer"
      },
      evidence: [],
      review: {
        reviewedBy: "Admin",
        reviewedAt: `2026-06-0${1 + Math.floor(Math.random() * 5)}T10:20:00`,
        decision: "accepted",
        rejectionReason: "",
        internalNotes: ""
      },
      incident: null,
      history: [
        {
          date: `2026-06-0${1 + Math.floor(Math.random() * 5)}T10:20:00`,
          action: "Solicitud creada",
          user: "Administrador General"
        }
      ],
      notes: "Cliente solicita cambio."
    };
  })
];

export const generateMockProducts = (): Product[] => {
  const products: Product[] = [];
  
  const templates = [
    { name: 'Tenis casual dama blanco', gender: 'Dama', cat: 'Casual', price: 699, sizes: ['22', '23', '24', '25', '26'], colors: ['Blanco'] },
    { name: 'Bota negra caballero', gender: 'Caballero', cat: 'Botas', price: 1299, sizes: ['25', '26', '27', '28', '29'], colors: ['Negro'] },
    { name: 'Zapato escolar niña', gender: 'Niña', cat: 'Escolar', price: 499, sizes: ['18', '19', '20', '21', '22'], colors: ['Negro'] },
    { name: 'Sandalia beige dama', gender: 'Dama', cat: 'Sandalias', price: 399, sizes: ['22', '23', '24', '25', '26'], colors: ['Beige'] },
    { name: 'Tenis deportivo niño', gender: 'Niño', cat: 'Deportivo', price: 599, sizes: ['18', '19', '20', '21', '22', '23'], colors: ['Azul', 'Rojo'] },
    { name: 'Mocasín caballero café', gender: 'Caballero', cat: 'Formal', price: 899, sizes: ['25', '26', '27', '28', '29'], colors: ['Café'] },
    { name: 'Botín dama miel', gender: 'Dama', cat: 'Botas', price: 1099, sizes: ['23', '24', '25', '26'], colors: ['Miel'] },
    { name: 'Zapato formal negro', gender: 'Caballero', cat: 'Formal', price: 999, sizes: ['25', '26', '27', '28', '29'], colors: ['Negro'] },
    { name: 'Tenis urbano azul', gender: 'Caballero', cat: 'Casual', price: 799, sizes: ['25', '26', '27', '28'], colors: ['Azul marino'] },
    { name: 'Sandalia infantil rosa', gender: 'Niña', cat: 'Sandalias', price: 299, sizes: ['15', '16', '17', '18'], colors: ['Rosa'] },
  ];

  // Repeat templates to reach 30 products
  for (let i = 0; i < 30; i++) {
    const tpl = templates[i % templates.length];
    const brand = BRANDS[i % BRANDS.length];
    const baseId = `prod-${i + 1}`;
    
    // Generate variants
    const variants: ProductVariant[] = [];
    tpl.colors.forEach(color => {
      tpl.sizes.forEach(size => {
        const stock = Math.floor(Math.random() * 10);
        variants.push({
          id: `var-${baseId}-${color}-${size}`,
          productId: baseId,
          size,
          color,
          sku: `${tpl.gender.substring(0,3).toUpperCase()}-${tpl.cat.substring(0,3).toUpperCase()}-${i+1}-${size}-${color.substring(0,3).toUpperCase()}`,
          stockWeb: stock,
          status: stock > 0 ? 'Disponible' : 'Agotado'
        });
      });
    });

    const isPromo = Math.random() > 0.7;

    products.push({
      id: baseId,
      name: `${tpl.name} ${brand}`,
      sku: `SKU-BASE-${i + 1}`,
      model: `MOD-${Math.floor(Math.random() * 1000)}`,
      brand,
      category: tpl.cat,
      subcategory: 'General',
      gender: tpl.gender,
      shortDescription: `Excelente ${tpl.name.toLowerCase()} de la marca ${brand}, ideal para uso ${tpl.cat.toLowerCase()}.`,
      longDescription: `Descubre la comodidad y estilo con este ${tpl.name.toLowerCase()}. Fabricado con los mejores materiales para asegurar durabilidad y confort durante todo el día.`,
      material: 'Sintético/Textil/Piel',
      soleType: 'Goma/Sintética',
      recommendedUse: tpl.cat,
      season: 'Todo el año',
      regularPrice: tpl.price,
      promotionalPrice: isPromo ? Math.floor(tpl.price * 0.8) : null,
      promoStartDate: isPromo ? '2026-06-01' : null,
      promoEndDate: isPromo ? '2026-06-30' : null,
      images: [
        `https://picsum.photos/seed/${baseId}-1/600/600`,
        `https://picsum.photos/seed/${baseId}-2/600/600`
      ],
      sizeGuide: 'Las tallas vienen en medida estándar mexicana.',
      sizeRecommendation: 'Este modelo viene a la medida.',
      status: 'Published',
      isNew: i < 5,
      isBestSeller: i % 4 === 0,
      isClearance: false,
      isFeatured: i % 5 === 0,
      variants
    });
  }

  return products;
};

export const MOCK_PRODUCTS = generateMockProducts();

export const DEMO_CUSTOMERS: Customer[] = [
  {
    id: "customer-001",
    name: "Ana López",
    phone: "664 123 4567",
    email: "ana.lopez@email.com",
    status: "active",
    type: "recurring",
    sourceChannel: "online_store",
    sourceLabel: "Tienda en línea",
    city: "Tijuana",
    state: "Baja California",
    addresses: [
      {
        id: "addr-001",
        label: "Casa",
        street: "Calle Río",
        exteriorNumber: "245",
        neighborhood: "Zona Río",
        zipCode: "22010",
        city: "Tijuana",
        state: "Baja California",
        isDefault: true
      }
    ],
    stats: {
      totalOrders: 3,
      completedOrders: 2,
      cancelledOrders: 1,
      totalSpent: 2198,
      averageTicket: 733,
      lastPurchaseAt: "2026-06-05T10:35:00"
    },
    preferences: {
      favoriteCategory: "Dama",
      commonSize: "24",
    },
    notes: [
      {
        id: "note-001",
        date: "2026-06-05T11:00:00",
        user: "Administrador General",
        text: "Cliente preguntó por disponibilidad de talla 24."
      }
    ]
  },
  {
    id: "customer-002",
    name: "Mariana Torres",
    phone: "664 987 6543",
    email: "mariana.torres@email.com",
    status: "active",
    type: "new",
    sourceChannel: "instagram",
    sourceLabel: "Instagram",
    city: "Mexicali",
    state: "Baja California",
    addresses: [],
    stats: {
      totalOrders: 1,
      completedOrders: 1,
      cancelledOrders: 0,
      totalSpent: 850,
      averageTicket: 850,
      lastPurchaseAt: "2026-06-01T15:20:00"
    }
  },
  {
    id: "customer-003",
    name: "Luis Hernández",
    phone: "664 555 1234",
    email: "luis.hernandez@email.com",
    status: "prospect",
    type: "prospect",
    sourceChannel: "facebook",
    sourceLabel: "Facebook",
    city: "Ensenada",
    state: "Baja California",
    addresses: [],
    stats: {
      totalOrders: 0,
      completedOrders: 0,
      cancelledOrders: 0,
      totalSpent: 0,
      averageTicket: 0,
      lastPurchaseAt: null
    }
  },
  {
    id: "customer-004",
    name: "Sofía Ramírez",
    phone: "664 222 3344",
    email: "sofia.ramirez@email.com",
    status: "active",
    type: "recurring",
    sourceChannel: "whatsapp",
    sourceLabel: "WhatsApp",
    city: "Tijuana",
    state: "Baja California",
    addresses: [],
    stats: {
      totalOrders: 4,
      completedOrders: 4,
      cancelledOrders: 0,
      totalSpent: 3400,
      averageTicket: 850,
      lastPurchaseAt: "2026-05-20T09:15:00"
    }
  },
  {
    id: "customer-005",
    name: "Daniel Castro",
    phone: "664 333 4455",
    email: "daniel.castro@email.com",
    status: "inactive",
    type: "inactive",
    sourceChannel: "campaign",
    sourceLabel: "Campaña digital",
    city: "Rosarito",
    state: "Baja California",
    addresses: [],
    stats: {
      totalOrders: 1,
      completedOrders: 1,
      cancelledOrders: 0,
      totalSpent: 650,
      averageTicket: 650,
      lastPurchaseAt: "2025-10-12T14:00:00"
    }
  },
  {
    id: "customer-006",
    name: "Claudia Medina",
    phone: "664 444 5566",
    email: "claudia.medina@email.com",
    status: "active",
    type: "vip",
    sourceChannel: "instagram",
    sourceLabel: "Instagram",
    city: "Tijuana",
    state: "Baja California",
    addresses: [],
    stats: {
      totalOrders: 12,
      completedOrders: 12,
      cancelledOrders: 0,
      totalSpent: 15400,
      averageTicket: 1283,
      lastPurchaseAt: "2026-06-03T11:45:00"
    }
  },
  {
    id: "customer-007",
    name: "Jorge Salazar",
    phone: "664 555 6677",
    email: "jorge.salazar@email.com",
    status: "blocked",
    type: "blocked",
    sourceChannel: "whatsapp",
    sourceLabel: "WhatsApp",
    city: "Tecate",
    state: "Baja California",
    addresses: [],
    stats: {
      totalOrders: 2,
      completedOrders: 1,
      cancelledOrders: 1,
      totalSpent: 1250,
      averageTicket: 625,
      lastPurchaseAt: "2026-04-10T16:30:00"
    },
    notes: [
      {
        id: "note-002",
        date: "2026-04-12T10:00:00",
        user: "Administrador General",
        text: "Cliente bloqueado por contracargo no reconocido.",
        type: "Pago"
      }
    ]
  },
  {
    id: "customer-008",
    name: "Karla Hernández",
    phone: "664 666 7788",
    email: "karla.hernandez@email.com",
    status: "active",
    type: "recurring",
    sourceChannel: "online_store",
    sourceLabel: "Tienda en línea",
    city: "Tijuana",
    state: "Baja California",
    addresses: [],
    stats: {
      totalOrders: 3,
      completedOrders: 3,
      cancelledOrders: 0,
      totalSpent: 2800,
      averageTicket: 933,
      lastPurchaseAt: "2026-05-28T09:20:00"
    }
  },
  {
    id: "customer-009",
    name: "Roberto Cárdenas",
    phone: "664 777 8899",
    email: "roberto.cardenas@email.com",
    status: "active",
    type: "recurring",
    sourceChannel: "facebook",
    sourceLabel: "Facebook",
    city: "Mexicali",
    state: "Baja California",
    addresses: [],
    stats: {
      totalOrders: 5,
      completedOrders: 5,
      cancelledOrders: 0,
      totalSpent: 4200,
      averageTicket: 840,
      lastPurchaseAt: "2026-06-02T13:10:00"
    }
  },
  {
    id: "customer-010",
    name: "Andrea Medina",
    phone: "664 888 9900",
    email: "andrea.medina@email.com",
    status: "active",
    type: "new",
    sourceChannel: "campaign",
    sourceLabel: "Campaña digital",
    city: "Ensenada",
    state: "Baja California",
    addresses: [],
    stats: {
      totalOrders: 1,
      completedOrders: 1,
      cancelledOrders: 0,
      totalSpent: 900,
      averageTicket: 900,
      lastPurchaseAt: "2026-06-06T17:45:00"
    }
  }
];

export const DEMO_INVENTORY: any[] = [
  {
    id: "inv-001",
    productId: "prod-001",
    productName: "Tenis casual dama blanco Estrella",
    sku: "SKUS-STAR-1-24-BLA",
    category: "Casual",
    brand: "Estrella",
    size: "24",
    color: "Blanco",
    physicalStock: 20,
    ecommerceStock: 6,
    availableStock: 5,
    reservedStock: 1,
    soldStock: 12,
    returnedStock: 0,
    adjustedStock: 0,
    minStock: 3,
    reorderPoint: 4,
    maxStock: 10,
    safetyStock: 2,
    suggestedReorderQty: 5,
    status: "available",
    lastPhysicalCountAt: "2026-06-06T09:35:00",
    lastUpdated: "2026-06-06T09:35:00",
    updatedBy: "Administrador General",
    unitCost: 350,
    salePrice: 699
  },
  {
    id: "inv-002",
    productId: "prod-001",
    productName: "Tenis casual dama blanco Estrella",
    sku: "SKUS-STAR-1-25-BLA",
    category: "Casual",
    brand: "Estrella",
    size: "25",
    color: "Blanco",
    physicalStock: 10,
    ecommerceStock: 2,
    availableStock: 2,
    reservedStock: 0,
    soldStock: 8,
    returnedStock: 1,
    adjustedStock: 0,
    minStock: 3,
    reorderPoint: 4,
    maxStock: 10,
    safetyStock: 2,
    suggestedReorderQty: 8,
    status: "low_stock",
    lastPhysicalCountAt: "2026-06-06T09:35:00",
    lastUpdated: "2026-06-06T09:35:00",
    updatedBy: "Administrador General",
    unitCost: 350,
    salePrice: 699
  },
  {
    id: "inv-003",
    productId: "prod-002",
    productName: "Bota negra caballero Flexi",
    sku: "SKUS-FLEXI-2-27-NEG",
    category: "Botas",
    brand: "Flexi",
    size: "27",
    color: "Negro",
    physicalStock: 3,
    ecommerceStock: 0,
    availableStock: 0,
    reservedStock: 0,
    soldStock: 5,
    returnedStock: 0,
    adjustedStock: 0,
    minStock: 2,
    reorderPoint: 4,
    maxStock: 10,
    safetyStock: 2,
    suggestedReorderQty: 10,
    status: "out_of_stock",
    lastPhysicalCountAt: "2026-06-06T09:35:00",
    lastUpdated: "2026-06-06T09:35:00",
    updatedBy: "Administrador General",
    unitCost: 780,
    salePrice: 1299
  }
];

export const DEMO_INVENTORY_MOVEMENTS: any[] = [
  {
    id: "mov-001",
    date: "2026-06-06T09:35:00",
    type: "stock_entry",
    typeLabel: "Entrada",
    productId: "prod-001",
    productName: "Tenis casual dama blanco Estrella",
    sku: "SKUS-STAR-1-24-BLA",
    category: "Casual",
    size: "24",
    color: "Blanco",
    quantity: 5,
    previousStock: 0,
    newStock: 5,
    reference: "ACT-DIA-000001",
    sourceModule: "Actualización diaria",
    user: "Administrador General",
    reason: "Carga inicial de inventario e-commerce",
    notes: "Inventario separado para tienda virtual."
  },
  {
    id: "mov-002",
    date: "2026-06-06T10:35:00",
    type: "sale",
    typeLabel: "Venta",
    productId: "prod-001",
    productName: "Tenis casual dama blanco Estrella",
    sku: "SKUS-STAR-1-24-BLA",
    category: "Casual",
    size: "24",
    color: "Blanco",
    quantity: -1,
    previousStock: 5,
    newStock: 4,
    reference: "PED-000123",
    sourceModule: "Pedidos",
    user: "Sistema",
    reason: "Venta confirmada",
    notes: "Pago confirmado por pasarela."
  }
];
