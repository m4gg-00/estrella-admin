import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { useStore } from '@/StoreContext';
import { 
  LayoutDashboard, ShoppingBag, Package, Users, Tag, BarChart3, Settings, LogOut, Megaphone, Menu, X,
  ClipboardList, CreditCard, Truck, Store, RefreshCcw, Boxes, Upload, History, Image as ImageIcon,
  Ticket, TrendingUp, MapPin, FileText, ShieldCheck, ListChecks
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
    
export function AdminLayout() {
  const { currentUser, logout, storeSettings } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Close menu on navigation
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  if (!currentUser) {
    return <Navigate to="/" replace />;
  }
  
  const SIDEBAR_STRUCTURE = [
    { title: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { title: 'Ventas', icon: ShoppingBag, children: [
      { name: 'Pedidos', path: '/admin/ventas/pedidos', icon: ClipboardList },
      { name: 'Pagos', path: '/admin/ventas/pagos', icon: CreditCard },
      { name: 'Envíos', path: '/admin/ventas/envios', icon: Truck },
      { name: 'Recolección', path: '/admin/ventas/recoleccion', icon: Store },
      { name: 'Cambios y devoluciones', path: '/admin/ventas/devoluciones', icon: RefreshCcw }
    ]},
    { title: 'Catálogo', icon: Tag, children: [
      { name: 'Productos', path: '/admin/catalogo/productos', icon: Package },
      { name: 'Configuración de productos', path: '/admin/catalogo/configuracion', icon: Settings }
    ]},
    { title: 'Inventario', icon: Boxes, children: [
      { name: 'Stock e-commerce', path: '/admin/inventario/stock', icon: Boxes },
      { name: 'Actualización diaria', path: '/admin/inventario/actualizacion', icon: Upload },
      { name: 'Movimientos', path: '/admin/inventario/movimientos', icon: History }
    ]},
    { title: 'Clientes', icon: Users, children: [
      { name: 'Clientes', path: '/admin/clientes/lista', icon: Users }
    ]},
    { title: 'Marketing', icon: Megaphone, children: [
       { name: 'Banners', path: '/admin/marketing/banners', icon: ImageIcon },
       { name: 'Promociones', path: '/admin/marketing/promociones', icon: Tag },
       { name: 'Cupones', path: '/admin/marketing/cupones', icon: Ticket },
       { name: 'Campañas', path: '/admin/marketing/campanas', icon: Megaphone }
    ]},
    { title: 'Reportes', icon: BarChart3, children: [
       { name: 'Ventas', path: '/admin/reportes/ventas', icon: BarChart3 },
       { name: 'Inventario', path: '/admin/reportes/inventario', icon: Boxes },
       { name: 'Pagos', path: '/admin/reportes/pagos', icon: CreditCard },
       { name: 'Envíos', path: '/admin/reportes/envios', icon: Truck },
       { name: 'Marketing', path: '/admin/reportes/marketing', icon: TrendingUp }
    ]},
    { title: 'Configuración', icon: Settings, children: [
       { name: 'Datos de la tienda', path: '/admin/configuracion/general', icon: Store },
       { name: 'Sucursales', path: '/admin/configuracion/sucursales', icon: MapPin },
       { name: 'Pagos', path: '/admin/configuracion/pagos', icon: CreditCard },
       { name: 'Envíos', path: '/admin/configuracion/envios', icon: Truck },
       { name: 'Políticas', path: '/admin/configuracion/politicas', icon: FileText },
       { name: 'Usuarios y roles', path: '/admin/configuracion/usuarios', icon: ShieldCheck },
       { name: 'Bitácora', path: '/admin/configuracion/bitacora', icon: ListChecks }
    ]}
  ];
  
  const hasAccess = (groupTitle: string) => {
     const role = currentUser?.role;
     if (role === 'super_admin') return true;
     if (role === 'viewer') return ['Dashboard', 'Reportes', 'Ventas', 'Inventario'].includes(groupTitle);
     if (role === 'inventory_manager') return ['Inventario', 'Catálogo'].includes(groupTitle);
     if (role === 'orders_manager') return ['Ventas', 'Clientes'].includes(groupTitle);
     if (role === 'marketing') return ['Marketing', 'Reportes'].includes(groupTitle);
     if (role === 'commercial_admin') return !['Configuración'].includes(groupTitle);
     return false;
  }

  return (
    <div className="min-h-screen bg-bg-warm flex font-sans overflow-hidden">
      <style>{`
        .sidebar-scroll::-webkit-scrollbar { width: 4px; }
        .sidebar-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
      `}</style>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-30 lg:hidden backdrop-blur-sm transition-opacity" 
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "w-64 bg-primary text-white flex flex-col shadow-[4px_0_24px_rgba(47,58,64,0.1)] fixed inset-y-0 z-40 transition-transform duration-300 transform lg:translate-x-0 shrink-0",
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center justify-between p-4 py-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            {storeSettings.branding.logo ? (
              <img 
                src={storeSettings.branding.logo} 
                alt={storeSettings.commercialName} 
                className="w-10 h-10 object-contain rounded-[10px] bg-white p-1 shrink-0"
              />
            ) : (
              <div className="w-[38px] h-[38px] rounded-xl bg-white/15 text-accent flex items-center justify-center text-[22px] shrink-0">
                ★
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-white font-extrabold tracking-wide text-sm leading-tight line-clamp-1">
                {storeSettings.commercialName || "Zapatería Estrella"}
              </span>
              <span className="text-white/65 text-[10px] tracking-widest mt-[3px] uppercase font-bold">
                Admin Panel
              </span>
            </div>
          </div>
          <button className="p-1 lg:hidden text-white/70 hover:text-white" onClick={() => setMobileMenuOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <nav className="flex-1 px-4 space-y-5 overflow-y-auto mt-2 pb-8 sidebar-scroll pt-4">
          {SIDEBAR_STRUCTURE.map((group) => {
             if (!hasAccess(group.title)) return null;
             
             if (group.path) {
                const isActive = location.pathname === group.path;
                return (
                  <Link
                    key={group.title}
                    to={group.path}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl transition",
                      isActive ? "bg-white/12 text-white border-l-4 border-[#F16604]" : "text-white/75 hover:bg-white/8 hover:text-white"
                    )}
                  >
                    <group.icon className="h-[18px] w-[18px] shrink-0" />
                    <span className="font-semibold text-sm">{group.title}</span>
                  </Link>
                )
             }

             // Group
             return (
               <div key={group.title}>
                 <div className="px-4 text-[10px] font-bold uppercase tracking-widest text-primary-light/80 mb-2 flex items-center">
                   {group.title}
                 </div>
                 <div className="space-y-1">
                   {group.children?.map(child => {
                     const isActive = location.pathname === child.path || location.pathname.startsWith(child.path + '/');
                     return (
                       <Link
                          key={child.name}
                          to={child.path}
                          className={cn(
                            "flex items-center gap-3 px-4 py-3 mx-1 rounded-xl transition",
                            isActive ? "bg-white/12 text-white border-l-4 border-[#F16604] shadow-sm font-semibold" : "text-white/60 hover:text-white hover:bg-white/5 border-l-4 border-transparent font-medium"
                          )}
                       >
                          <child.icon className="h-[18px] w-[18px] shrink-0" />
                          <span className="text-sm">{child.name}</span>
                       </Link>
                     )
                   })}
                 </div>
               </div>
             )
          })}
        </nav>
        
        <div className="p-4 bg-black/10 mt-auto">
          <div className="px-3 pb-3 mb-3 border-b border-white/10 flex items-center">
             <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-lg mr-3 shadow-sm border border-white/20">
               {currentUser.name.charAt(0)}
             </div>
             <div>
               <p className="text-[13px] font-bold text-white line-clamp-1">{currentUser.name}</p>
               <p className="text-[10px] text-primary-light uppercase tracking-wider font-semibold">{currentUser.role.replace('_', ' ')}</p>
             </div>
          </div>
          <button 
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="flex items-center justify-center w-full px-3 py-2.5 rounded-lg text-[13px] font-bold text-white bg-white/5 hover:bg-white/15 transition border border-transparent hover:border-white/10"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:pl-64 flex flex-col w-full min-h-screen">
        <header className="h-[64px] shrink-0 bg-white border-b border-soft-gray flex justify-between items-center px-4 sm:px-8 sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-3">
            <button 
              className="p-2 -ml-2 rounded-lg lg:hidden text-text-gray/60 hover:bg-bg-warm" 
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="font-bold text-text-gray capitalize text-lg line-clamp-1 display-title">
              {location.pathname === '/admin' ? 'Dashboard' : location.pathname.split('/').pop()?.replace('-', ' ')}
            </h1>
          </div>
          <div className="flex items-center space-x-4 shrink-0">
             <div className="text-red-500 font-bold bg-red-50 px-3 py-1.5 rounded-full text-xs uppercase flex items-center shadow-sm border border-red-100">
                <span className="w-2 h-2 rounded-full bg-red-500 mr-2 animate-pulse"></span>
                LIVE E-commerce
             </div>
          </div>
        </header>
        
        <main className="flex-1 p-6 md:p-8 bg-bg-warm">
          <Outlet />
        </main>
      </div>
      <ToastContainer position="bottom-right" aria-label="Notificaciones del sistema" />
    </div>
  );
}
