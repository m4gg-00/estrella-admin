import React, { useState, useMemo } from 'react';
import { useStore } from '@/StoreContext';
import { Card, Input, Button, MetricCard, Badge } from '@/components/ui';
import { Search, Eye, Download, FileText, Truck, MapPin, FilterX, ChevronDown } from 'lucide-react';
import { Order } from '@/types';
import { OrderModal } from './OrderModal';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

export function AdminOrders() {
  const { orders, updateOrderStatus, currentUser, logAction } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [channelFilter, setChannelFilter] = useState('');
  const [deliveryFilter, setDeliveryFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [showReportMenu, setShowReportMenu] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [previewConfig, setPreviewConfig] = useState<any>(null);

  const canEdit = currentUser?.role === 'super_admin' || currentUser?.role === 'store_admin' || currentUser?.role === 'orders_manager' || currentUser?.role === 'admin';

  const filtered = useMemo(() => {
    return orders.filter(o => {
      const searchTarget = searchTerm.toLowerCase();
      const matchSearch =
        o.folio?.toLowerCase().includes(searchTarget) ||
        o.id.toLowerCase().includes(searchTarget) ||
        o.customer.name.toLowerCase().includes(searchTarget) ||
        o.customer.phone.toLowerCase().includes(searchTarget) ||
        o.customer.email.toLowerCase().includes(searchTarget) ||
        o.items.some(i => i.productName.toLowerCase().includes(searchTarget) || i.sku.toLowerCase().includes(searchTarget));

      const matchStatus = statusFilter ? o.orderStatus === statusFilter : true;
      const matchChannel = channelFilter ? o.salesChannel === channelFilter : true;
      const matchDelivery = deliveryFilter ? o.deliveryMethod === deliveryFilter : true;
      
      let matchPayment = true;
      if (paymentFilter) {
          const pm = o.paymentMethod.toLowerCase();
          const pf = paymentFilter.toLowerCase();
          matchPayment = pm.includes(pf);
          if (pf === 'spei' || pf === 'transferencia') {
              matchPayment = pm.includes('spei') || pm.includes('transferencia');
          }
      }

      let matchDate = true;
      const orderTime = new Date(o.date).getTime();
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      
      if (dateFilter === 'today') {
        matchDate = orderTime >= todayStart;
      } else if (dateFilter === 'yesterday') {
        const yesterdayStart = todayStart - 86400000;
        matchDate = orderTime >= yesterdayStart && orderTime < todayStart;
      } else if (dateFilter === 'last7') {
        matchDate = orderTime >= todayStart - 7 * 86400000;
      } else if (dateFilter === 'last30') {
        matchDate = orderTime >= todayStart - 30 * 86400000;
      } else if (dateFilter === 'thisMonth') {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
        matchDate = orderTime >= monthStart;
      } else if (dateFilter === 'custom') {
        if (startDate) {
           const start = new Date(startDate).getTime();
           matchDate = matchDate && (orderTime >= start);
        }
        if (endDate) {
           const end = new Date(endDate).getTime() + 86400000; // include the whole day
           matchDate = matchDate && (orderTime < end);
        }
      }

      return matchSearch && matchStatus && matchChannel && matchDelivery && matchPayment && matchDate;
    });
  }, [orders, searchTerm, statusFilter, channelFilter, deliveryFilter, paymentFilter, dateFilter, startDate, endDate]);

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setChannelFilter('');
    setDeliveryFilter('');
    setPaymentFilter('');
    setDateFilter('all');
    setStartDate('');
    setEndDate('');
  };

  const handleStatusChange = (orderId: string, newStatus: Order['orderStatus']) => {
    if(canEdit) {
      updateOrderStatus(orderId, newStatus);
      const fol = orders.find(o => o.id === orderId)?.folio || orderId;
      logAction('Cambio de estatus', 'Pedidos', `Administrador ${currentUser?.name} cambió el estatus del pedido ${fol} a ${newStatus}.`);
    }
  };

  const downloadCSV = (filename: string, headers: string[], rows: any[][]) => {
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.map(cell => `"${cell}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportFilteredOrders = () => {
    if(!filtered.length) return;
    const headers = ['Folio', 'Fecha', 'Cliente', 'Teléfono', 'Correo', 'Canal de venta', 'Total', 'Método de pago', 'Estatus de pago', 'Tipo de entrega', 'Sucursal', 'Ciudad', 'Estatus del pedido', 'Productos'];
    const rows = filtered.map(o => [
      o.folio || o.id, new Date(o.date).toLocaleString('es-MX'), o.customer.name, o.customer.phone, o.customer.email,
      o.salesChannel || 'Web', o.total.toString(), o.paymentMethod, o.paymentStatus, o.deliveryMethod,
      o.pickupBranch || '', o.deliveryAddress?.city || '', o.orderStatus, o.items.map(i => `${i.quantity}x ${i.productName}`).join(' | ')
    ]);
    
    setPreviewConfig({
      title: 'Pedidos filtrados',
      filenamePrefix: 'pedidos_filtrados_zapateria_estrella',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
        const obj: any = {};
        headers.forEach((h, i) => obj[h] = r[i]);
        return obj;
      }),
      onExportCsv: () => downloadCSV("pedidos_filtrados_zapateria_estrella.csv", headers, rows)
    });
    logAction('Exportar', 'Pedidos', `Administrador ${currentUser?.name} vio preview de pedidos filtrados.`);
    setShowReportMenu(false);
  };

  const exportGeneralSalesReport = () => {
    const ordersToProcess = filtered.length > 0 ? filtered : orders;
    const paidOrders = ordersToProcess.filter(o => o.paymentStatus === 'Pagado');
    const cancelOrders = ordersToProcess.filter(o => o.orderStatus === 'Cancelado');
    const totalSales = ordersToProcess.reduce((a, b) => a + b.total, 0);
    const totalItems = ordersToProcess.reduce((a, b) => a + b.items.reduce((s, i) => s + i.quantity, 0), 0);
    const shippingCount = ordersToProcess.filter(o => o.deliveryMethod === 'Envío a domicilio').length;
    const pickupCount = ordersToProcess.filter(o => o.deliveryMethod === 'Recoger en sucursal').length;
    
    const headers = ['Periodo', 'Total de pedidos', 'Pedidos pagados', 'Pedidos cancelados', 'Ventas totales', 'Ticket promedio', 'Productos vendidos', 'Pedidos por envío', 'Pedidos por recolección'];
    const rows = [[
      dateFilter, ordersToProcess.length.toString(), paidOrders.length.toString(), cancelOrders.length.toString(), totalSales.toFixed(2), 
      ordersToProcess.length ? (totalSales / ordersToProcess.length).toFixed(2) : '0', totalItems.toString(), shippingCount.toString(), pickupCount.toString()
    ]];
    setPreviewConfig({
      title: 'Reporte General de Ventas',
      filenamePrefix: 'reporte_general_ventas',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
        const obj: any = {};
        headers.forEach((h, i) => obj[h] = r[i]);
        return obj;
      }),
      onExportCsv: () => downloadCSV("reporte_general_ventas_pedidos_zapateria_estrella.csv", headers, rows)
    });
    logAction('Exportar', 'Pedidos', `Administrador ${currentUser?.name} vio preview de reporte general de ventas.`);
    setShowReportMenu(false);
  };

  const exportSalesByChannelReport = () => {
    const ordersToProcess = filtered.length > 0 ? filtered : orders;
    const channels = ['online_store', 'instagram', 'facebook', 'whatsapp', 'tiktok', 'campaign', 'manual_social'];
    const totalSalesAll = ordersToProcess.reduce((sum, o) => sum + o.total, 0) || 1; // avoid div by 0
    
    const channelMap: Record<string, string> = {
      online_store: 'Tienda en línea', instagram: 'Instagram', facebook: 'Facebook', whatsapp: 'WhatsApp', 
      tiktok: 'TikTok', campaign: 'Campaña', manual_social: 'Venta asistida'
    };

    const headers = ['Canal', 'Pedidos', 'Ventas totales', 'Ticket promedio', 'Pedidos pagados', 'Pedidos cancelados', 'Porcentaje de participación'];
    const rows = channels.map(c => {
      const cOrders = ordersToProcess.filter(o => o.salesChannel === c);
      const cTotals = cOrders.reduce((sum, o) => sum + o.total, 0);
      return [
        channelMap[c] || c, cOrders.length.toString(), cTotals.toFixed(2), cOrders.length ? (cTotals / cOrders.length).toFixed(2) : '0',
        cOrders.filter(o => o.paymentStatus === 'Pagado').length.toString(), cOrders.filter(o => o.orderStatus === 'Cancelado').length.toString(), ((cTotals / totalSalesAll) * 100).toFixed(2) + '%'
      ];
    });

    setPreviewConfig({
      title: 'Reporte por Canal de Venta',
      filenamePrefix: 'reporte_canal_venta',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
        const obj: any = {};
        headers.forEach((h, i) => obj[h] = r[i]);
        return obj;
      }),
      onExportCsv: () => downloadCSV("reporte_pedidos_por_canal_zapateria_estrella.csv", headers, rows)
    });
    logAction('Exportar', 'Pedidos', `Administrador ${currentUser?.name} vio preview de reporte de pedidos por canal.`);
    setShowReportMenu(false);
  };

  const exportOrdersByStatusReport = () => {
    const ordersToProcess = filtered.length > 0 ? filtered : orders;
    const statuses = ['Nuevo', 'Pagado', 'En preparación', 'Listo para recoger', 'Enviado', 'Entregado', 'Cancelado', 'Con incidencia', 'Devuelto'];
    const totalOrdersCount = ordersToProcess.length || 1;
    
    const headers = ['Estatus', 'Cantidad de pedidos', 'Monto total', 'Porcentaje'];
    const rows = statuses.map(s => {
       const sOrders = ordersToProcess.filter(o => o.orderStatus === s);
       const sTotals = sOrders.reduce((sum, o) => sum + o.total, 0);
       return [s, sOrders.length.toString(), sTotals.toFixed(2), ((sOrders.length / totalOrdersCount) * 100).toFixed(2) + '%'];
    }).filter(r => parseInt(r[1] as string) > 0);

    setPreviewConfig({
      title: 'Reporte por Estatus',
      filenamePrefix: 'reporte_estatus',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
        const obj: any = {};
        headers.forEach((h, i) => obj[h] = r[i]);
        return obj;
      }),
      onExportCsv: () => downloadCSV("reporte_pedidos_por_estatus_zapateria_estrella.csv", headers, rows)
    });
    logAction('Exportar', 'Pedidos', `Administrador ${currentUser?.name} vio preview de reporte por estatus.`);
    setShowReportMenu(false);
  };

  const exportOrdersByDeliveryReport = () => {
    const ordersToProcess = filtered.length > 0 ? filtered : orders;
    const types = ['Envío a domicilio', 'Recoger en sucursal'];
    
    const headers = ['Tipo de entrega', 'Pedidos', 'Ventas totales', 'Ticket promedio', 'Principales sucursales'];
    const rows = types.map(t => {
       const tOrders = ordersToProcess.filter(o => o.deliveryMethod === t);
       const tTotals = tOrders.reduce((sum, o) => sum + o.total, 0);
       let branchesInfo = '';
       if (t === 'Recoger en sucursal') {
          const branches = tOrders.reduce((acc, o) => { acc[o.pickupBranch || ''] = (acc[o.pickupBranch || ''] || 0) + 1; return acc; }, {} as Record<string, number>);
          branchesInfo = Object.entries(branches).map(([b, count]) => `${b}(${count})`).join(' | ');
       }
       return [t, tOrders.length.toString(), tTotals.toFixed(2), tOrders.length ? (tTotals / tOrders.length).toFixed(2) : '0', branchesInfo];
    });

    setPreviewConfig({
      title: 'Reporte por Método de Entrega',
      filenamePrefix: 'reporte_entrega',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
        const obj: any = {};
        headers.forEach((h, i) => obj[h] = r[i]);
        return obj;
      }),
      onExportCsv: () => downloadCSV("reporte_pedidos_por_entrega_zapateria_estrella.csv", headers, rows)
    });
    logAction('Exportar', 'Pedidos', `Administrador ${currentUser?.name} vio preview de reporte por método de entrega.`);
    setShowReportMenu(false);
  };

  const exportOrdersByPaymentReport = () => {
    const ordersToProcess = filtered.length > 0 ? filtered : orders;
    const pMethods = Array.from(new Set(ordersToProcess.map(o => o.paymentMethod)));
    
    const headers = ['Método de pago', 'Pedidos', 'Ventas totales', 'Pagados', 'Pendientes', 'Rechazados', 'Ticket promedio'];
    const rows = pMethods.map(pm => {
      const pmOrders = ordersToProcess.filter(o => o.paymentMethod === pm);
      const pmTotals = pmOrders.reduce((sum, o) => sum + o.total, 0);
      return [
        pm, pmOrders.length.toString(), pmTotals.toFixed(2), pmOrders.filter(o => o.paymentStatus === 'Pagado').length.toString(),
        pmOrders.filter(o => o.paymentStatus === 'Pendiente').length.toString(), pmOrders.filter(o => o.paymentStatus === 'Rechazado').length.toString(),
        pmOrders.length ? (pmTotals / pmOrders.length).toFixed(2) : '0'
      ];
    });

    setPreviewConfig({
      title: 'Reporte por Método de Pago',
      filenamePrefix: 'reporte_pago',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
        const obj: any = {};
        headers.forEach((h, i) => obj[h] = r[i]);
        return obj;
      }),
      onExportCsv: () => downloadCSV("reporte_pedidos_por_pago_zapateria_estrella.csv", headers, rows)
    });
    logAction('Exportar', 'Pedidos', `Administrador ${currentUser?.name} vio preview de reporte por método de pago.`);
    setShowReportMenu(false);
  };

  const getChannelBadgeParams = (channel?: string) => {
    switch (channel) {
      case 'online_store': return { label: 'Tienda en línea', bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' };
      case 'facebook': return { label: 'Facebook', bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-200' };
      case 'instagram': return { label: 'Instagram', bg: 'bg-pink-100', text: 'text-pink-800', border: 'border-pink-200' };
      case 'whatsapp': return { label: 'WhatsApp', bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-200' };
      case 'tiktok': return { label: 'TikTok', bg: 'bg-gray-200', text: 'text-gray-800', border: 'border-gray-300' };
      case 'campaign': return { label: 'Campaña', bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200' };
      case 'manual_social': return { label: 'Venta asistida', bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-200' };
      default: return { label: 'Web', bg: 'bg-soft-gray/20', text: 'text-text-gray', border: 'border-soft-gray' };
    }
  };

  const getStatusBadgeParams = (status: string) => {
    switch (status) {
      case 'Nuevo': return { bg: 'bg-sky-100', text: 'text-sky-800' };
      case 'Pagado': return { bg: 'bg-emerald-100', text: 'text-emerald-800' };
      case 'En preparación': return { bg: 'bg-orange-100', text: 'text-orange-800' };
      case 'Listo para recoger': return { bg: 'bg-indigo-100', text: 'text-indigo-800' };
      case 'Enviado': return { bg: 'bg-purple-100', text: 'text-purple-800' };
      case 'Entregado': return { bg: 'bg-green-100', text: 'text-green-800' };
      case 'Cancelado': return { bg: 'bg-gray-200', text: 'text-gray-800' };
      case 'Con incidencia': return { bg: 'bg-red-100', text: 'text-red-800' };
      case 'Devuelto': return { bg: 'bg-yellow-100', text: 'text-yellow-800' };
      default: return { bg: 'bg-gray-100', text: 'text-gray-800' };
    }
  };
  
  const getPaymentBadgeParams = (status: string) => {
    switch (status) {
      case 'Pendiente': return { bg: 'bg-orange-100', text: 'text-orange-800' };
      case 'Pagado': return { bg: 'bg-green-100', text: 'text-green-800' };
      case 'Rechazado': return { bg: 'bg-red-100', text: 'text-red-800' };
      case 'Reembolsado': return { bg: 'bg-gray-200', text: 'text-gray-800' };
      default: return { bg: 'bg-gray-100', text: 'text-gray-800' };
    }
  };

  // Metrics details
  const totalOrders = orders.length;
  const onlineSalesTotal = orders.filter(o => o.salesChannel === 'online_store').reduce((a,b) => a + b.total, 0);
  const pendingPrepCount = orders.filter(o => o.orderStatus === 'En preparación' || o.orderStatus === 'Nuevo').length;
  const readyPickupCount = orders.filter(o => o.orderStatus === 'Listo para recoger').length;
  const shippedCount = orders.filter(o => o.orderStatus === 'Enviado').length;
  const cancelledCount = orders.filter(o => o.orderStatus === 'Cancelado').length;

  return (
    <div className="space-y-6 pb-20 fade-in h-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray display-title">Pedidos</h1>
          <p className="text-sm text-text-gray/60 max-w-xl">Administra pedidos, consulta estatus, aplica filtros operativos y descarga reportes cuando necesites análisis comercial.</p>
        </div>
        <div className="relative">
          {canEdit ? (
            <div className="relative">
              <Button onClick={() => setShowReportMenu(!showReportMenu)} className="rounded-[18px] h-10 px-4 flex items-center bg-white border border-[rgba(232,226,216,0.9)] text-text-gray hover:bg-bg-warm">
                <FileText className="w-4 h-4 mr-2" /> Reportes <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
              {showReportMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-[rgba(232,226,216,0.9)] rounded-[18px] shadow-lg z-50 py-2 flex flex-col hidden-scroll max-h-[80vh] overflow-y-auto">
                  <button onClick={exportFilteredOrders} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Exportar pedidos filtrados</button>
                  <button onClick={exportGeneralSalesReport} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Reporte general de ventas</button>
                  <button onClick={exportSalesByChannelReport} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Reporte por canal de venta</button>
                  <button onClick={exportOrdersByStatusReport} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Reporte por estatus</button>
                  <button onClick={exportOrdersByDeliveryReport} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Reporte por método de entrega</button>
                  <button onClick={exportOrdersByPaymentReport} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Reporte por método de pago</button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-text-gray/50 line-clamp-1 border border-[rgba(232,226,216,0.9)] px-3 py-2 rounded-[18px]">No tienes permisos para descargar reportes.</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <MetricCard title="Total pedidos" value={totalOrders} className="min-h-[110px]" />
        <MetricCard title="Ventas online" value={`$${onlineSalesTotal.toLocaleString()}`} variant="info" className="min-h-[110px]" />
        <MetricCard title="Por preparar" value={pendingPrepCount} variant="alert" className="min-h-[110px]" />
        <MetricCard title="A recoger" value={readyPickupCount} className="min-h-[110px]" />
        <MetricCard title="Enviados" value={shippedCount} className="min-h-[110px]" />
        <MetricCard title="Cancelados" value={cancelledCount} className="min-h-[110px]" />
      </div>

      <Card className="rounded-[18px]">
        {/* Mobile Filters Toggle */}
        <div className="p-4 border-b border-[rgba(232,226,216,0.9)] flex lg:hidden gap-2 bg-bg-warm rounded-t-[18px]">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
            <Input 
              placeholder="Buscar por folio, cliente, teléfono, correo, producto o SKU..." 
              className="pl-9 h-10 w-full rounded-[18px] border-[rgba(232,226,216,0.9)] text-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" onClick={() => setShowFiltersMobile(!showFiltersMobile)} className="rounded-[18px] h-10 border-[rgba(232,226,216,0.9)] bg-white px-3 text-text-gray">
             <FilterX className="w-5 h-5" />
          </Button>
        </div>

        {/* Filters */}
        <div className={`p-4 border-b border-[rgba(232,226,216,0.9)] bg-soft-gray/5 ${showFiltersMobile ? 'flex' : 'hidden lg:flex'} flex-col gap-4 lg:rounded-t-[18px]`}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <div className="hidden lg:flex flex-col gap-1.5 lg:col-span-2">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Buscar pedido</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
                <Input 
                  placeholder="Folio, cliente, teléfono, correo..." 
                  className="pl-9 h-10 w-full rounded-xl border-soft-gray text-sm"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Estatus</label>
              <select className="h-10 border border-soft-gray rounded-xl px-3 text-sm text-text-gray outline-none bg-white focus:border-primary w-full"
                value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="">Todos</option>
                <option value="Nuevo">Nuevo</option>
                <option value="Pagado">Pagado</option>
                <option value="En preparación">En preparación</option>
                <option value="Listo para recoger">Listo para recoger</option>
                <option value="Enviado">Enviado</option>
                <option value="Entregado">Entregado</option>
                <option value="Cancelado">Cancelado</option>
                <option value="Con incidencia">Con incidencia</option>
                <option value="Devuelto">Devuelto</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Canal</label>
              <select className="h-10 border border-soft-gray rounded-xl px-3 text-sm text-text-gray outline-none bg-white focus:border-primary w-full"
                value={channelFilter} onChange={e => setChannelFilter(e.target.value)}>
                <option value="">Todos</option>
                <option value="online_store">Tienda en línea</option>
                <option value="instagram">Instagram</option>
                <option value="facebook">Facebook</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="tiktok">TikTok</option>
                <option value="campaign">Campaña</option>
                <option value="manual_social">Venta asistida</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Entrega</label>
              <select className="h-10 border border-soft-gray rounded-xl px-3 text-sm text-text-gray outline-none bg-white focus:border-primary w-full"
                value={deliveryFilter} onChange={e => setDeliveryFilter(e.target.value)}>
                <option value="">Todos</option>
                <option value="Envío a domicilio">Envío a domicilio</option>
                <option value="Recoger en sucursal">Recoger en sucursal</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Fecha pedido</label>
              <select className="h-10 border border-soft-gray rounded-xl px-3 text-sm text-text-gray outline-none bg-white focus:border-primary w-full"
                value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
                <option value="all">Todas</option>
                <option value="today">Hoy</option>
                <option value="yesterday">Ayer</option>
                <option value="last7">Últimos 7 días</option>
                <option value="last30">Últimos 30 días</option>
                <option value="thisMonth">Mes actual</option>
                <option value="custom">Personalizado</option>
              </select>
            </div>
          </div>
          {dateFilter === 'custom' && (
            <div className="flex flex-col sm:flex-row gap-3 animate-in fade-in duration-200 lg:ml-auto">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Desde</label>
                <Input type="date" className="h-10 rounded-xl border-soft-gray" value={startDate} onChange={e => setStartDate(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Hasta</label>
                <Input type="date" className="h-10 rounded-xl border-soft-gray" value={endDate} onChange={e => setEndDate(e.target.value)} />
              </div>
            </div>
          )}
          
          {(statusFilter !== '' || channelFilter !== '' || deliveryFilter !== '' || paymentFilter !== '' || dateFilter !== 'all' || (dateFilter === 'custom' && (startDate || endDate))) && (
             <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[rgba(232,226,216,0.5)]">
                <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
                {statusFilter && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Estatus: {statusFilter}</Badge>}
                {channelFilter && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Canal: {channelFilter}</Badge>}
                {deliveryFilter && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Entrega: {deliveryFilter}</Badge>}
                {dateFilter !== 'all' && dateFilter !== 'custom' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Fecha: {dateFilter}</Badge>}
                {dateFilter === 'custom' && (startDate || endDate) && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Fecha: Del {startDate || '-'} al {endDate || '-'}</Badge>}
                <button onClick={clearFilters} className="ml-auto text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
                   Limpiar filtros
                </button>
             </div>
          )}
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-soft-gray/20 text-text-gray/60 uppercase tracking-wider text-xs">
                <th className="p-4 font-medium min-w-[120px]">Folio / Fecha</th>
                <th className="p-4 font-medium">Cliente</th>
                <th className="p-4 font-medium">Canal</th>
                <th className="p-4 font-medium">Total</th>
                <th className="p-4 font-medium">Pago</th>
                <th className="p-4 font-medium min-w-[140px]">Entrega</th>
                <th className="p-4 font-medium">Estatus</th>
                <th className="p-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soft-gray text-sm">
              {filtered.map(o => {
                const dateObj = new Date(o.date);
                const dateStr = dateObj.toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
                const channelStyle = getChannelBadgeParams(o.salesChannel);
                const statusStyle = getStatusBadgeParams(o.orderStatus);
                const paymentStyle = getPaymentBadgeParams(o.paymentStatus);

                return (
                  <tr key={o.id} className="hover:bg-soft-gray/5 transition group">
                    <td className="p-4">
                      <div className="font-bold text-primary">{o.folio || o.id}</div>
                      <div className="text-[11px] text-text-gray/60">{dateStr}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-text-gray line-clamp-1">{o.customer.name}</div>
                      <div className="text-[11px] text-text-gray/60">{o.customer.phone}</div>
                    </td>
                    <td className="p-4">
                       <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border ${channelStyle.bg} ${channelStyle.text} ${channelStyle.border}`}>
                         {channelStyle.label}
                       </span>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-text-gray">${o.total.toFixed(2)}</div>
                      <div className="text-[10px] text-text-gray/50">{o.items.reduce((sum, i) => sum+i.quantity, 0)} arts.</div>
                    </td>
                    <td className="p-4">
                       <div className="text-xs">{o.paymentMethod}</div>
                       <span className={`inline-flex mt-1 items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${paymentStyle.bg} ${paymentStyle.text}`}>
                         {o.paymentStatus}
                       </span>
                    </td>
                    <td className="p-4">
                      <div className="text-xs font-semibold text-text-gray/80 line-clamp-1 flex items-center">
                        {o.deliveryMethod === 'Envío a domicilio' ? <Truck className="w-3 h-3 mr-1 inline" /> : <MapPin className="w-3 h-3 mr-1 inline" />}
                        {o.deliveryMethod}
                      </div>
                      {o.deliveryMethod === 'Envío a domicilio' && o.deliveryAddress && (
                        <div className="text-[10px] text-text-gray/50 line-clamp-1 w-32 mt-0.5">
                          {o.deliveryAddress.city}, {o.deliveryAddress.state}
                        </div>
                      )}
                      {o.deliveryMethod === 'Recoger en sucursal' && (
                        <div className="text-[10px] text-text-gray/50 line-clamp-1 mt-0.5">
                          {o.pickupBranch}
                        </div>
                      )}
                    </td>
                    <td className="p-4">
                      {canEdit ? (
                        <select 
                          value={o.orderStatus}
                          onChange={(e) => handleStatusChange(o.id, e.target.value as any)}
                          className={`text-xs font-bold rounded-full px-2 py-1 outline-none appearance-none border-r-[12px] border-transparent pr-4 cursor-pointer hover:opacity-80 transition ${statusStyle.bg} ${statusStyle.text}`}
                        >
                          {['Nuevo', 'Pagado', 'En preparación', 'Listo para recoger', 'Enviado', 'Entregado', 'Cancelado', 'Devuelto', 'Con incidencia'].map(st => (
                             <option key={st} value={st} className="bg-white text-black font-normal">{st}</option>
                          ))}
                        </select>
                      ) : (
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ${statusStyle.bg} ${statusStyle.text}`}>
                          {o.orderStatus}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedOrder(o)} className="h-8 w-8 p-0 inline-flex text-primary hover:bg-primary/10 rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition" title="Ver detalle">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-16 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-soft-gray/20 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-text-gray/30" />
              </div>
              <h3 className="text-text-gray font-bold text-lg">No se encontraron pedidos</h3>
              <p className="text-text-gray/50 text-sm mt-1 max-w-sm">No se encontraron pedidos con los filtros seleccionados.</p>
              <Button variant="outline" className="mt-4 rounded-[18px] border-[rgba(232,226,216,0.9)] text-text-gray" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            </div>
          )}
        </div>
      </Card>

      {selectedOrder && (
        <OrderModal 
          order={selectedOrder} 
          onClose={() => setSelectedOrder(null)} 
          canEdit={canEdit} 
        />
      )}
      {previewConfig && (
        <ReportPreviewModal
          isOpen={!!previewConfig}
          onClose={() => setPreviewConfig(null)}
          title={previewConfig.title}
          userName={currentUser?.name}
          columns={previewConfig.columns}
          data={previewConfig.data}
          onExportCsv={previewConfig.onExportCsv}
          filenamePrefix={previewConfig.filenamePrefix}
        />
      )}
    </div>
  );
}
