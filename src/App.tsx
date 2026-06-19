import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './StoreContext';

import { AdminLayout } from './components/layout/AdminLayout';
import { Login } from './pages/admin/Login';
import { Dashboard } from './pages/admin/Dashboard';
import { AdminProducts } from './pages/admin/Products';
import { AdminProductSettings } from './pages/admin/AdminProductSettings';
import { AdminInventoryStock } from './pages/admin/AdminInventoryStock';
import { AdminInventoryDaily } from './pages/admin/AdminInventoryDaily';
import { AdminInventoryMovements } from './pages/admin/AdminInventoryMovements';
import { AdminOrders } from './pages/admin/Orders';
import { AdminPayments } from './pages/admin/Payments';
import { AdminShipments } from './pages/admin/Shipments';
import { AdminPickups } from './pages/admin/Pickups';
import { AdminReturns } from './pages/admin/Returns';
import { StoreSettingsForm } from './pages/admin/StoreSettingsForm';
import { AdminBranches } from './pages/admin/Branches';
import { AdminUsersRoles } from './pages/admin/UsersRoles';
import { AdminCustomers } from './pages/admin/Customers';

import { AdminReportsSales } from './pages/admin/reports/Sales';
import { AdminReportsInventory } from './pages/admin/reports/Inventory';
import { AdminReportsPayments } from './pages/admin/reports/Payments';
import { AdminReportsShipments } from './pages/admin/reports/Shipments';
import { AdminReportsMarketing } from './pages/admin/reports/Marketing';
import { AdminBanners } from './pages/admin/marketing/AdminBanners';
import { AdminPromociones } from './pages/admin/marketing/AdminPromociones';
import { AdminCupones } from './pages/admin/marketing/AdminCupones';
import { AdminCampanas } from './pages/admin/marketing/AdminCampanas';
import { AdminPaymentsSettings } from './pages/admin/settings/AdminPaymentsSettings';
import { AdminShippingSettings } from './pages/admin/settings/AdminShippingSettings';
import { AdminPoliciesSettings } from './pages/admin/settings/AdminPoliciesSettings';
import { AdminAuditLog } from './pages/admin/settings/AdminAuditLog';

const PlaceholderView = () => (
   <div className="h-64 flex items-center justify-center">
     <div className="text-center bg-white p-8 rounded-2xl shadow-sm border border-soft-gray">
        <h2 className="text-xl font-bold text-text-gray mb-2">Módulo en construcción</h2>
        <p className="text-sm text-text-gray/60">Esta vista estará disponible en la siguiente fase.</p>
     </div>
   </div>
);

export default function App() {
  return (
    <StoreProvider>
      <Router>
        <Routes>
          {/* Default entry is Admin Login */}
          <Route path="/" element={<Login />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            
            {/* Ventas */}
            <Route path="ventas/pedidos" element={<AdminOrders />} />
            <Route path="ventas/pagos" element={<AdminPayments />} />
            <Route path="ventas/envios" element={<AdminShipments />} />
            <Route path="ventas/recoleccion" element={<AdminPickups />} />
            <Route path="ventas/devoluciones" element={<AdminReturns />} />
            <Route path="ventas/*" element={<PlaceholderView />} />
            
            {/* Catálogo */}
            <Route path="catalogo/productos" element={<AdminProducts />} />
            <Route path="catalogo/configuracion" element={<AdminProductSettings />} />
            <Route path="catalogo/*" element={<PlaceholderView />} />
            
            {/* Inventario */}
            <Route path="inventario/stock" element={<AdminInventoryStock />} />
            <Route path="inventario/actualizacion" element={<AdminInventoryDaily />} />
            <Route path="inventario/movimientos" element={<AdminInventoryMovements />} />
            <Route path="inventario/*" element={<PlaceholderView />} />
            
            {/* Otros Módulos */}
            <Route path="clientes/*" element={<AdminCustomers />} />
            <Route path="marketing/banners" element={<AdminBanners />} />
            <Route path="marketing/promociones" element={<AdminPromociones />} />
            <Route path="marketing/cupones" element={<AdminCupones />} />
            <Route path="marketing/campanas" element={<AdminCampanas />} />
            <Route path="marketing/*" element={<PlaceholderView />} />
            <Route path="reportes/ventas" element={<AdminReportsSales />} />
            <Route path="reportes/inventario" element={<AdminReportsInventory />} />
            <Route path="reportes/pagos" element={<AdminReportsPayments />} />
            <Route path="reportes/envios" element={<AdminReportsShipments />} />
            <Route path="reportes/marketing" element={<AdminReportsMarketing />} />
            <Route path="reportes/*" element={<PlaceholderView />} />
            {/* Configuración */}
            <Route path="configuracion/general" element={<StoreSettingsForm />} />
            <Route path="configuracion/sucursales" element={<AdminBranches />} />
            <Route path="configuracion/usuarios" element={<AdminUsersRoles />} />
            <Route path="configuracion/pagos" element={<AdminPaymentsSettings />} />
            <Route path="configuracion/envios" element={<AdminShippingSettings />} />
            <Route path="configuracion/politicas" element={<AdminPoliciesSettings />} />
            <Route path="configuracion/bitacora" element={<AdminAuditLog />} />
            <Route path="configuracion/*" element={<PlaceholderView />} />
            
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </StoreProvider>
  );
}
