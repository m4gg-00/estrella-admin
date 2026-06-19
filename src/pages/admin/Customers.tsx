import React, { useState, useMemo } from 'react';
import { useStore } from '@/StoreContext';
import { Badge, Button, MetricCard } from '@/components/ui';
import { Search, Plus, FileDown, Eye, Edit2, MessageCircle, FileText, Ban, LockOpen } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';
import { Customer } from '@/types';
import { CustomerModals } from './CustomerModals';

export function AdminCustomers() {
  const { customers, orders, currentUser } = useStore();
  
  const canEdit = currentUser && ['super_admin', 'commercial', 'orders_manager', 'customer_service'].includes(currentUser.role);

  const [searchTerm, setSearchTerm] = useState('');
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [channelFilter, setChannelFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [modalTab, setModalTab] = useState('summary');

  const customersWithStats = useMemo(() => {
    return customers.map(c => {
      const myOrders = orders.filter(o => o.customer.email === c.email || o.customer.phone === c.phone);
      if (myOrders.length > 0) {
        const completed = myOrders.filter(o => o.status === 'entregado');
        const spent = myOrders.reduce((acc, o) => acc + o.total, 0);
        return {
          ...c,
          stats: {
            ...c.stats,
            totalOrders: myOrders.length,
            completedOrders: completed.length,
            totalSpent: spent,
            averageTicket: spent / myOrders.length,
            lastPurchaseAt: [...myOrders].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].date
          }
        };
      }
      return c;
    });
  }, [customers, orders]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return {
      total: customersWithStats.length,
      newThisMonth: customersWithStats.filter(c => c.createdAt && c.createdAt.startsWith(today.slice(0, 7))).length,
      recurring: customersWithStats.filter(c => c.type === 'recurring').length,
      social: customersWithStats.filter(c => ['facebook', 'instagram', 'tiktok', 'whatsapp'].includes(c.sourceChannel || '')).length,
      avgTicket: customersWithStats.length ? (customersWithStats.reduce((acc, c) => acc + (c.stats?.averageTicket || 0), 0) / customersWithStats.length).toFixed(2) : '0',
      inactive: customersWithStats.filter(c => c.status === 'inactive').length
    };
  }, [customersWithStats]);

  const filteredCustomers = useMemo(() => {
    return customersWithStats.filter(c => {
      if (channelFilter !== 'all' && c.sourceChannel !== channelFilter) return false;
      if (typeFilter !== 'all' && c.type !== typeFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;

      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.phone.includes(q) ||
          c.email.toLowerCase().includes(q) ||
          (c.sourceLabel && c.sourceLabel.toLowerCase().includes(q)) ||
          (c.city && c.city.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [customers, searchTerm, channelFilter, typeFilter, statusFilter]);

  const handleExport = () => {
    // csv logic
    const headers = ['Nombre', 'Teléfono', 'Correo', 'Canal', 'Tipo', 'Estatus', 'Ciudad', 'Estado', 'Total Pedidos', 'Total Comprado', 'Ticket Promedio', 'Última compra'];
    const csvContent = "data:text/csv;charset=utf-8," + 
      headers.join(",") + "\n" +
      filteredCustomers.map(c => {
        return [
          `"${c.name}"`,
          `"${c.phone}"`,
          `"${c.email}"`,
          `"${c.sourceLabel || ''}"`,
          c.type || '',
          c.status || '',
          `"${c.city || ''}"`,
          `"${c.state || ''}"`,
          c.stats?.totalOrders || 0,
          c.stats?.totalSpent || 0,
          c.stats?.averageTicket || 0,
          c.stats?.lastPurchaseAt || ''
        ].join(",");
      }).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "clientes_zapateria_estrella.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getTypeColor = (type?: string) => {
    switch(type) {
      case 'new': return 'bg-blue-50 text-blue-600 border-blue-200';
      case 'recurring': return 'bg-green-50 text-green-600 border-green-200';
      case 'vip': return 'bg-orange-50 text-orange-600 border-orange-200';
      case 'inactive': return 'bg-gray-100 text-gray-500 border-gray-200';
      case 'prospect': return 'bg-purple-50 text-purple-600 border-purple-200';
      case 'blocked': return 'bg-red-50 text-red-600 border-red-200';
      default: return 'bg-gray-100 text-gray-500 border-gray-200';
    }
  };
  
  const getLabelByType = (type?: string) => {
    switch(type) {
      case 'new': return 'Nuevo';
      case 'recurring': return 'Recurrente';
      case 'vip': return 'VIP';
      case 'inactive': return 'Inactivo';
      case 'prospect': return 'Prospecto';
      case 'blocked': return 'Bloqueado';
      default: return type || 'Desconocido';
    }
  };

  const getStatusColor = (status?: string) => {
    switch(status) {
      case 'active': return 'bg-green-50 text-green-600 border-green-200';
      case 'inactive': return 'bg-gray-100 text-gray-500 border-gray-200';
      case 'blocked': return 'bg-red-50 text-red-600 border-red-200';
      case 'prospect': return 'bg-purple-50 text-purple-600 border-purple-200';
      default: return 'bg-gray-100 text-gray-500 border-gray-200';
    }
  };

  const getStatusLabel = (status?: string) => {
    switch(status) {
      case 'active': return 'Activo';
      case 'inactive': return 'Inactivo';
      case 'blocked': return 'Bloqueado';
      case 'prospect': return 'Prospecto';
      default: return status || 'Desconocido';
    }
  };
  
  const formatMoney = (amount: number) => `$${amount.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
  
  const getChannelName = (val: string) => {
    const map: Record<string, string> = {
      'online_store': 'Tienda en línea',
      'facebook': 'Facebook',
      'instagram': 'Instagram',
      'whatsapp': 'WhatsApp',
      'tiktok': 'TikTok',
      'campaign': 'Campaña digital',
      'walk_in': 'Venta asistida',
      'manual': 'Registro manual'
    };
    return map[val] || val;
  };

  return (
    <div className="p-4 md:p-8 pt-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-gray tracking-tight display-title">Clientes</h2>
          <p className="text-sm text-text-gray/60 mt-1 max-w-xl">
            Consulta y administra la información de clientes, historial de compras, canales de origen y seguimiento comercial.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="h-10 bg-white border-[rgba(232,226,216,0.9)] rounded-[18px]" onClick={handleExport}>
            <FileDown className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          {canEdit && (
            <Button className="h-10 rounded-[18px] bg-primary text-white font-bold" onClick={() => { setSelectedCustomer(null); setIsModalOpen(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              Nuevo cliente
            </Button>
          )}
        </div>
      </div>
      
      {!canEdit && (
        <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-700 p-4 rounded-xl text-sm flex items-center font-medium">
          No tienes permisos para modificar clientes. Estás en modo de solo lectura.
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-8">
         <MetricCard title="Clientes totales" value={stats.total} className="min-h-[110px]" />
         <MetricCard title="Nuevos este mes" value={stats.newThisMonth} variant="positive" className="min-h-[110px]" />
         <MetricCard title="Recurrentes" value={stats.recurring} variant="info" className="min-h-[110px]" />
         <MetricCard title="Desde redes" value={stats.social} variant="info" className="min-h-[110px]" />
         <MetricCard title="Ticket promedio" value={`$${stats.avgTicket}`} className="min-h-[110px]" />
         <MetricCard title="Inactivos" value={stats.inactive} variant="alert" className="min-h-[110px]" />
      </div>

      <div className="bg-white rounded-[18px] border border-[rgba(232,226,216,0.9)] shadow-sm overflow-hidden mb-8 flex flex-col">
          <div className="p-4 border-b border-[rgba(232,226,216,0.9)] bg-soft-gray/5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end">
              <div className="flex flex-col gap-1.5 md:col-span-2 lg:col-span-1">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Buscar cliente</label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-gray/40" />
                  <input 
                    type="text" 
                    placeholder="Nombre, teléfono, correo..." 
                    className="w-full pl-9 pr-4 h-10 border border-[rgba(232,226,216,0.9)] rounded-xl text-sm focus:outline-none focus:border-primary transition"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="flex flex-col gap-1.5">
                 <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Canal</label>
                 <select 
                    className="h-10 border border-[rgba(232,226,216,0.9)] rounded-xl text-sm px-3 bg-white focus:outline-none focus:border-primary w-full text-text-gray"
                    value={channelFilter}
                    onChange={e => setChannelFilter(e.target.value)}
                  >
                    <option value="all">Todos</option>
                    <option value="online_store">Tienda en línea</option>
                    <option value="facebook">Facebook</option>
                    <option value="instagram">Instagram</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="tiktok">TikTok</option>
                    <option value="campaign">Campaña digital</option>
                    <option value="walk_in">Venta asistida</option>
                    <option value="manual">Registro manual</option>
                 </select>
              </div>

              <div className="flex flex-col gap-1.5">
                 <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Tipo de cliente</label>
                 <select 
                    className="h-10 border border-[rgba(232,226,216,0.9)] rounded-xl text-sm px-3 bg-white focus:outline-none focus:border-primary w-full text-text-gray"
                    value={typeFilter}
                    onChange={e => setTypeFilter(e.target.value)}
                  >
                    <option value="all">Todos</option>
                    <option value="new">Nuevo</option>
                    <option value="recurring">Recurrente</option>
                    <option value="vip">VIP</option>
                    <option value="inactive">Inactivo</option>
                    <option value="prospect">Prospecto</option>
                    <option value="blocked">Bloqueado</option>
                 </select>
              </div>

              <div className="flex flex-col gap-1.5">
                 <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Estatus</label>
                 <select 
                    className="h-10 border border-[rgba(232,226,216,0.9)] rounded-xl text-sm px-3 bg-white focus:outline-none focus:border-primary w-full text-text-gray"
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                  >
                    <option value="all">Todos</option>
                    <option value="active">Activos</option>
                    <option value="inactive">Inactivos</option>
                    <option value="blocked">Bloqueados</option>
                    <option value="prospect">Prospectos</option>
                 </select>
              </div>
            </div>
            {(channelFilter !== 'all' || typeFilter !== 'all' || statusFilter !== 'all') && (
               <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[rgba(232,226,216,0.5)]">
                  <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
                  {channelFilter !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Canal: {getChannelName(channelFilter)}</Badge>}
                  {typeFilter !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Tipo: {getLabelByType(typeFilter)}</Badge>}
                  {statusFilter !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Estatus: {getStatusLabel(statusFilter)}</Badge>}
                  <button onClick={() => { setChannelFilter('all'); setTypeFilter('all'); setStatusFilter('all'); }} className="ml-auto text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
                     Limpiar filtros
                  </button>
               </div>
            )}
          </div>
          
          <div className="overflow-x-auto min-h-[300px]">
             <table className="w-full text-left border-collapse text-sm min-w-[900px]">
                <thead className="bg-soft-gray/10 text-text-gray/60 text-xs uppercase sticky top-0 backdrop-blur-md">
                   <tr>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40">Cliente</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40">Contacto</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40 text-center">Canal</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40 text-right">Compras</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40 text-right">Total comprado</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40">Última compra</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40 text-center">Estatus</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40 text-center">Acciones</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(232,226,216,0.9)] text-text-gray drop-shadow-sm">
                  {filteredCustomers.length > 0 ? filteredCustomers.map(customer => {
                    return (
                    <tr key={customer.id} className="hover:bg-soft-gray/5 transition">
                       <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                              {customer.name.substring(0,2).toUpperCase()}
                            </div>
                            <div>
                               <div className="font-bold text-text-gray">{customer.name}</div>
                               <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider mt-1 border ${getTypeColor(customer.type)}`}>
                                  {getLabelByType(customer.type)}
                               </span>
                            </div>
                          </div>
                       </td>
                       <td className="px-6 py-4">
                          <div className="text-sm font-medium">{customer.phone}</div>
                          <div className="text-xs text-text-gray/60">{customer.email}</div>
                       </td>
                       <td className="px-6 py-4 text-center">
                          <Badge variant="outline">{customer.sourceLabel}</Badge>
                       </td>
                       <td className="px-6 py-4 text-right">
                          <div className="font-bold text-text-gray">{customer.stats?.totalOrders || 0}</div>
                          {customer.stats?.totalOrders! > 0 && <div className="text-[10px] text-text-gray/50 uppercase tracking-wider">{customer.stats?.completedOrders} comp.</div>}
                       </td>
                       <td className="px-6 py-4 text-right font-bold text-text-gray">
                          {formatMoney(customer.stats?.totalSpent || 0)}
                       </td>
                       <td className="px-6 py-4 text-xs font-medium text-text-gray/80">
                          {customer.stats?.lastPurchaseAt ? new Date(customer.stats.lastPurchaseAt).toLocaleString() : <span className="text-text-gray/40 italic">Sin compras</span>}
                       </td>
                       <td className="px-6 py-4 text-center">
                         <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider mt-1 border ${getStatusColor(customer.status)}`}>
                            {getStatusLabel(customer.status)}
                         </span>
                       </td>
                       <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-1">
                            <button onClick={() => { setModalTab('summary'); setSelectedCustomer(customer); setIsModalOpen(true); }} className="p-1.5 text-text-gray/60 hover:text-primary hover:bg-primary/10 rounded-lg transition" title="Ver / Editar">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <a href={`https://wa.me/52${customer.phone.replace(/\D/g,'')}?text=Hola ${customer.name}, te contactamos de Zapatería Estrella `} target="_blank" rel="noreferrer" className="p-1.5 text-text-gray/60 hover:text-green-600 hover:bg-green-50 rounded-lg transition" title="Enviar WhatsApp">
                              <MessageCircle className="w-4 h-4" />
                            </a>
                            <button onClick={() => { setModalTab('notes'); setSelectedCustomer(customer); setIsModalOpen(true); }} className="p-1.5 text-text-gray/60 hover:text-primary hover:bg-primary/10 rounded-lg transition" title="Agregar nota">
                              <FileText className="w-4 h-4" />
                            </button>
                          </div>
                       </td>
                    </tr>
                  )}) : (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-text-gray/50">
                        No se encontraron clientes con esos filtros.
                      </td>
                    </tr>
                  )}
                </tbody>
             </table>
          </div>
      </div>
      
      <CustomerModals isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} customer={selectedCustomer} canEdit={canEdit} initialTab={modalTab} />
      {previewConfig && (
        <ReportPreviewModal
          isOpen={!!previewConfig}
          onClose={() => setPreviewConfig(null)}
          title={previewConfig.title}
          columns={previewConfig.columns}
          data={previewConfig.data}
          onExportCsv={previewConfig.onExportCsv}
          filenamePrefix={previewConfig.filenamePrefix}
        />
      )}
    </div>
  );
}
