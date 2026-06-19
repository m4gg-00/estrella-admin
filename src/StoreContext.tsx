import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, CartItem, Order, Customer, User, RoleDef, AuditLog, StoreSettings, Branch, Payment, Shipment, Pickup, ReturnRequest, ProductSettingsData, InventoryItem, InventoryMovement } from './types';
import { MOCK_PRODUCTS, DEMO_USERS, DEMO_ROLES, DEFAULT_STORE_SETTINGS, DEMO_BRANCHES, DEMO_ORDERS, DEMO_PAYMENTS, DEMO_SHIPMENTS, DEMO_PICKUPS, DEMO_RETURNS, DEMO_CUSTOMERS, DEMO_INVENTORY, DEMO_INVENTORY_MOVEMENTS } from './data';
import { defaultProductSettings } from './defaultProductSettings';

interface AppState {
  products: Product[];
  inventory: InventoryItem[];
  inventoryMovements: InventoryMovement[];
  branches: Branch[];
  cart: CartItem[];
  orders: Order[];
  payments: Payment[];
  shipments: Shipment[];
  pickups: Pickup[];
  returns: ReturnRequest[];
  customers: Customer[];
  currentUser: User | null;
  auditLogs: AuditLog[];
  storeSettings: StoreSettings;
  productSettings: ProductSettingsData;
  systemUsers: User[];
  systemRoles: RoleDef[];
  
  // Actions
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateCartQuantity: (id: string, qty: number) => void;
  clearCart: () => void;
  
  createOrder: (order: Omit<Order, 'id' | 'date'>) => Order;
  updateOrderStatus: (id: string, status: Order['orderStatus']) => void;
  updateOrder: (id: string, orderData: Partial<Order>) => void;
  updateInventory: (productId: string, variantId: string, qtyDelta: number) => void;

  setInventoryItem: (item: InventoryItem) => void;
  addInventoryMovement: (movement: Partial<InventoryMovement>) => void;

  addPayment: (payment: Payment) => void;
  updatePayment: (id: string, data: Partial<Payment>) => void;

  updateShipment: (id: string, data: Partial<Shipment>) => void;
  updatePickup: (id: string, data: Partial<Pickup>) => void;
  
  addReturnRequest: (req: ReturnRequest) => void;
  updateReturnRequest: (id: string, data: Partial<ReturnRequest>) => void;

  addProduct: (product: Product) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  addBranch: (branch: Branch) => void;
  updateBranch: (id: string, branch: Partial<Branch>) => void;
  deleteBranch: (id: string) => void;
  toggleBranchStatus: (id: string) => void;

  addSystemUser: (user: User) => void;
  updateSystemUser: (id: string, data: Partial<User>) => void;
  deleteSystemUser: (id: string) => void;
  
  addSystemRole: (role: RoleDef) => void;
  updateSystemRole: (id: string, data: Partial<RoleDef>) => void;
  deleteSystemRole: (id: string) => void;
  
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, data: Partial<Customer>) => void;
  
  login: (empNum: string, pass: string) => boolean;
  logout: () => void;
  logAction: (action: string, module: string, details: string) => void;

  updateStoreSettings: (settings: Partial<StoreSettings> | ((prev: StoreSettings) => StoreSettings)) => void;
  resetStoreSettings: () => void;
  updateProductSettings: (settings: Partial<ProductSettingsData> | ((prev: ProductSettingsData) => ProductSettingsData)) => void;
}

const StoreContext = createContext<AppState | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => {
    const saved = localStorage.getItem('estrella_settings');
    return saved ? JSON.parse(saved) : DEFAULT_STORE_SETTINGS;
  });
  const [productSettings, setProductSettings] = useState<ProductSettingsData>(() => {
    const saved = localStorage.getItem('productSettings');
    return saved ? JSON.parse(saved) : defaultProductSettings;
  });
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('estrella_products');
    return saved ? JSON.parse(saved) : MOCK_PRODUCTS;
  });
  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem('estrella_inventory');
    return saved ? JSON.parse(saved) : DEMO_INVENTORY;
  });
  const [inventoryMovements, setInventoryMovements] = useState<InventoryMovement[]>(() => {
    const saved = localStorage.getItem('estrella_inventory_movements');
    return saved ? JSON.parse(saved) : DEMO_INVENTORY_MOVEMENTS;
  });
  const [branches, setBranches] = useState<Branch[]>(() => {
    const saved = localStorage.getItem('estrella_branches');
    return saved ? JSON.parse(saved) : DEMO_BRANCHES;
  });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('estrella_orders');
    return saved ? JSON.parse(saved) : DEMO_ORDERS;
  });
  const [payments, setPayments] = useState<Payment[]>(() => {
    const saved = localStorage.getItem('estrella_payments');
    return saved ? JSON.parse(saved) : DEMO_PAYMENTS;
  });
  const [shipments, setShipments] = useState<Shipment[]>(() => {
    const saved = localStorage.getItem('estrella_shipments');
    return saved ? JSON.parse(saved) : DEMO_SHIPMENTS;
  });
  const [pickups, setPickups] = useState<Pickup[]>(() => {
    const saved = localStorage.getItem('estrella_pickups');
    return saved ? JSON.parse(saved) : DEMO_PICKUPS;
  });
  const [returns, setReturns] = useState<ReturnRequest[]>(() => {
    const saved = localStorage.getItem('estrella_returns');
    return saved ? JSON.parse(saved) : DEMO_RETURNS;
  });
  const [systemUsers, setSystemUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('estrella_users');
    if (saved) return JSON.parse(saved);
    return DEMO_USERS;
  });
  const [systemRoles, setSystemRoles] = useState<RoleDef[]>(() => {
    const saved = localStorage.getItem('estrella_roles');
    if (saved) return JSON.parse(saved);
    return DEMO_ROLES;
  });
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('estrella_customers');
    if (saved) return JSON.parse(saved);
    return DEMO_CUSTOMERS;
  });

  useEffect(() => {
    localStorage.setItem('estrella_customers', JSON.stringify(customers));
  }, [customers]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('estrella_logs');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('estrella_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('estrella_branches', JSON.stringify(branches));
  }, [branches]);

  useEffect(() => {
    localStorage.setItem('estrella_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('estrella_payments', JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem('estrella_shipments', JSON.stringify(shipments));
  }, [shipments]);

  useEffect(() => {
    localStorage.setItem('estrella_pickups', JSON.stringify(pickups));
  }, [pickups]);

  useEffect(() => {
    localStorage.setItem('estrella_inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('estrella_inventory_movements', JSON.stringify(inventoryMovements));
  }, [inventoryMovements]);

  useEffect(() => {
    localStorage.setItem('estrella_returns', JSON.stringify(returns));
  }, [returns]);

  useEffect(() => {
    localStorage.setItem('estrella_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('estrella_settings', JSON.stringify(storeSettings));
  }, [storeSettings]);

  useEffect(() => {
    localStorage.setItem('productSettings', JSON.stringify(productSettings));
  }, [productSettings]);

  const updateProductSettings = (updater: Partial<ProductSettingsData> | ((prev: ProductSettingsData) => ProductSettingsData)) => {
    setProductSettings(prev => typeof updater === 'function' ? updater(prev) : { ...prev, ...updater });
  };

  useEffect(() => {
    localStorage.setItem('estrella_users', JSON.stringify(systemUsers));
  }, [systemUsers]);

  useEffect(() => {
    localStorage.setItem('estrella_roles', JSON.stringify(systemRoles));
  }, [systemRoles]);

  const updateStoreSettings = (updater: Partial<StoreSettings> | ((prev: StoreSettings) => StoreSettings)) => {
    setStoreSettings(prev => {
      const updated = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      return updated;
    });
  };

  const resetStoreSettings = () => {
    setStoreSettings(DEFAULT_STORE_SETTINGS);
  };

  const logAction = (action: string, module: string, details: string) => {
    if (!currentUser) return;
    const log: AuditLog = {
      id: `LOG-${Date.now()}`,
      user: currentUser.name,
      date: new Date().toISOString(),
      action,
      module,
      details
    };
    setAuditLogs(prev => [log, ...prev]);
  };

  const addToCart = (item: CartItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.variant.id === item.variant.id);
      if (existing) {
        return prev.map(i => i.variant.id === item.variant.id ? { ...i, quantity: i.quantity + item.quantity } : i);
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(i => i.id !== id));
  
  const updateCartQuantity = (id: string, qty: number) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, quantity: qty } : i));
  };
  
  const clearCart = () => setCart([]);

  const createOrder = (orderData: Omit<Order, 'id' | 'date'>) => {
    const newOrder: Order = {
      ...orderData,
      id: `ORD-${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`,
      date: new Date().toISOString(),
    };
    setOrders(prev => [newOrder, ...prev]);
    
    // Create or update customer
    setCustomers(prev => {
      const existing = prev.find(c => c.email === orderData.customer.email);
      if (existing) {
        return prev.map(c => c.email === orderData.customer.email ? 
          { ...c, orders: [...c.orders, newOrder.id], totalSpent: c.totalSpent + newOrder.total } : c);
      }
      return [...prev, {
        id: `CUS-${Math.floor(Math.random() * 10000)}`,
        ...orderData.customer,
        orders: [newOrder.id],
        totalSpent: newOrder.total
      }];
    });

    // Reduce inventory based on order items
    newOrder.items.forEach(item => {
      updateInventory(item.product.id, item.variant.id, -item.quantity);
    });

    if (newOrder.deliveryMethod === 'Envío a domicilio' && newOrder.deliveryAddress) {
      const newShipment: Shipment = {
        id: `SHIP-${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`,
        orderId: newOrder.id,
        orderFolio: newOrder.folio,
        orderDate: newOrder.date,
        salesChannel: newOrder.salesChannel,
        customer: {
           name: newOrder.customer.name,
           phone: newOrder.customer.phone,
           email: newOrder.customer.email
        },
        address: newOrder.deliveryAddress,
        carrier: 'unassigned',
        carrierLabel: 'Sin asignar',
        shippingCost: newOrder.shippingCost,
        chargedToCustomer: newOrder.shippingCost,
        status: 'pending_preparation',
        statusLabel: 'Pendiente de preparación',
        products: newOrder.items.map(item => ({
           productName: item.product.name,
           sku: item.variant.sku,
           size: item.variant.size,
           color: item.variant.color,
           quantity: item.quantity
        })),
        history: [{ date: new Date().toISOString(), action: 'Envío creado a partir de pedido', user: 'Sistema' }],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setShipments(prev => [newShipment, ...prev]);
    } else if (newOrder.deliveryMethod === 'Recoger en sucursal') {
      const b = branches.find(b => b.name === newOrder.pickupBranch) || branches[0];
      const newPickup: Pickup = {
        id: `PICKUP-${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`,
        orderId: newOrder.id,
        orderFolio: newOrder.folio,
        orderDate: newOrder.date,
        salesChannel: newOrder.salesChannel,
        customer: {
           name: newOrder.customer.name,
           phone: newOrder.customer.phone,
           email: newOrder.customer.email
        },
        branch: {
           id: b?.id || 'unknown',
           name: b?.name || newOrder.pickupBranch || 'Sucursal desconocida',
           code: b?.code || 'UNK',
           city: b?.address?.city || 'Desconocida',
           state: b?.address?.state || 'Desconocido'
        },
        status: 'pending_preparation',
        statusLabel: 'Pendiente de preparación',
        products: newOrder.items.map(item => ({
           productName: item.product.name,
           sku: item.variant.sku,
           size: item.variant.size,
           color: item.variant.color,
           quantity: item.quantity
        })),
        history: [{ date: new Date().toISOString(), action: 'Pedido creado para recolección', user: 'Sistema' }],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setPickups(prev => [newPickup, ...prev]);
    }

    return newOrder;
  };

  const updateOrderStatus = (id: string, status: Order['orderStatus']) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, orderStatus: status } : o));
  };

  const updateOrder = (id: string, orderData: Partial<Order>) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, ...orderData } : o));
  };

  const addPayment = (payment: Payment) => {
    setPayments(prev => [payment, ...prev]);
  };

  const updatePayment = (id: string, data: Partial<Payment>) => {
    setPayments(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
  };

  const updateShipment = (id: string, data: Partial<Shipment>) => {
    setShipments(prev => prev.map(s => s.id === id ? { ...s, ...data } : s));
  };

  const updatePickup = (id: string, data: Partial<Pickup>) => {
    setPickups(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
  };

  const addReturnRequest = (req: ReturnRequest) => {
    setReturns(prev => [req, ...prev]);
  };

  const updateReturnRequest = (id: string, data: Partial<ReturnRequest>) => {
    setReturns(prev => prev.map(r => r.id === id ? { ...r, ...data } : r));
  };

  const setInventoryItem = (item: InventoryItem) => {
    setInventory(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? item : i);
      }
      return [item, ...prev];
    });
  };

  const addInventoryMovement = (movement: Partial<InventoryMovement>) => {
    setInventoryMovements(prev => {
      const newMovement: InventoryMovement = {
        ...movement,
        id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        date: movement.date || new Date().toISOString(),
      } as InventoryMovement;
      return [newMovement, ...prev];
    });
  };

  // legacy updateInventory
  const updateInventory = (productId: string, variantId: string, qtyDelta: number) => {
    setProducts(prev => prev.map(p => {
      if (p.id !== productId) return p;
      return {
        ...p,
        variants: p.variants.map(v => {
          if (v.id !== variantId) return v;
          const newStock = Math.max(0, v.stockWeb + qtyDelta);
          return { ...v, stockWeb: newStock, status: newStock > 0 ? 'Disponible' : 'Agotado' };
        })
      };
    }));
  };

  const addProduct = (product: Product) => {
    setProducts(prev => [product, ...prev]);
  };

  const updateProduct = (id: string, updatedData: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updatedData } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, status: 'Deleted' } : p)); 
  };

  const addBranch = (branch: Branch) => {
    setBranches(prev => [branch, ...prev]);
  };

  const updateBranch = (id: string, updatedData: Partial<Branch>) => {
    setBranches(prev => prev.map(b => b.id === id ? { ...b, ...updatedData, updatedAt: new Date().toISOString() } : b));
  };

  const deleteBranch = (id: string) => {
    setBranches(prev => prev.map(b => b.id === id ? { ...b, status: 'deleted', updatedAt: new Date().toISOString() } : b));
  };

  const toggleBranchStatus = (id: string) => {
    setBranches(prev => prev.map(b => {
      if (b.id === id) {
        const newStatus = b.status === 'active' ? 'inactive' : 'active';
        return {
          ...b, 
          status: newStatus,
          // When deactivating, also turn off ecommerce features
          ecommercePickup: newStatus === 'inactive' ? false : b.ecommercePickup,
          orderPreparation: newStatus === 'inactive' ? false : b.orderPreparation,
          updatedAt: new Date().toISOString()
        };
      }
      return b;
    }));
  };

  const login = (empNum: string, pass: string) => {
    let user = systemUsers.find(u => u.employeeNumber === empNum && u.password === pass);
    
    // Always provide fallback for 1001/admin123
    if (!user && empNum === '1001' && pass === 'admin123') {
       user = DEMO_USERS.find(u => u.employeeNumber === '1001');
       if (user && !systemUsers.find(u => u.employeeNumber === '1001')) {
          setSystemUsers(prev => [...prev, user!]); // Regenerate Super Admin
       }
    }

    if (user && user.status === 'active') { // check active status
      const loginTime = new Date().toISOString();
      const updatedUser = { ...user, lastLogin: loginTime };
      
      setCurrentUser(updatedUser);
      setSystemUsers(prev => prev.map(u => u.employeeNumber === empNum ? updatedUser : u));
      
      // We will log in logAction, but here it's fine
      return true;
    }
    return false;
  };
  
  const addSystemUser = (user: User) => setSystemUsers(prev => [...prev, user]);
  const updateSystemUser = (id: string, data: Partial<User>) => setSystemUsers(prev => prev.map(u => u.id === id ? { ...u, ...data } : u));
  const deleteSystemUser = (id: string) => setSystemUsers(prev => prev.filter(u => u.id !== id));
  
  const addSystemRole = (role: RoleDef) => setSystemRoles(prev => [...prev, role]);
  const updateSystemRole = (id: string, data: Partial<RoleDef>) => setSystemRoles(prev => prev.map(r => r.id === id ? { ...r, ...data } : r));
  const deleteSystemRole = (id: string) => setSystemRoles(prev => prev.filter(r => r.id !== id));

  const addCustomer = (c: Customer) => setCustomers(prev => [c, ...prev]);
  const updateCustomer = (id: string, data: Partial<Customer>) => setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));

  const logout = () => setCurrentUser(null);

  return (
    <StoreContext.Provider value={{
      products, branches, cart, orders, payments, shipments, pickups, returns, customers, currentUser, auditLogs, storeSettings, productSettings, systemUsers, systemRoles, inventory, inventoryMovements,
      addToCart, removeFromCart, updateCartQuantity, clearCart,
      createOrder, updateOrderStatus, updateOrder, updateInventory,
      setInventoryItem, addInventoryMovement,
      addPayment, updatePayment,
      updateShipment,
      updatePickup,
      addReturnRequest, updateReturnRequest,
      addProduct, updateProduct, deleteProduct,
      addBranch, updateBranch, deleteBranch, toggleBranchStatus,
      addSystemUser, updateSystemUser, deleteSystemUser,
      addSystemRole, updateSystemRole, deleteSystemRole,
      addCustomer, updateCustomer,
      login, logout, logAction,
      updateStoreSettings, resetStoreSettings, updateProductSettings
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};
