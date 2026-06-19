import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { Card, Button, Input, Badge, MetricCard } from '@/components/ui';
import { Search, ExternalLink, Download, Plus, Filter, Package, AlertCircle, RefreshCw, Undo2, CheckCircle2, ChevronDown, Check, Info, Clock, MapPin } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';
import { Shipment, ShipmentStatus, ShipmentCarrier } from '@/types';
import { toast } from 'react-toastify';
import { ShipmentModal } from './ShipmentModal';
import { TrackingModal } from './TrackingModal';
import { IncidentModal } from './IncidentModal';
import { ShipmentTimelineModal } from './ShipmentTimelineModal';

export function AdminShipments() {
  const { shipments, orders, updateShipment, updateOrderStatus, logAction, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState<ShipmentStatus | 'all'>('all');
  const [filterCarrier, setFilterCarrier] = useState<ShipmentCarrier | 'all'>('all');
  const [filterChannel, setFilterChannel] = useState<string>('all');
  
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [isIncidentModalOpen, setIsIncidentModalOpen] = useState(false);
  const [isTimelineModalOpen, setIsTimelineModalOpen] = useState(false);
  
  const canEdit = currentUser?.role === 'super_admin' || currentUser?.role === 'commercial_admin' || currentUser?.role === 'orders_manager' || currentUser?.role === 'store_admin';

  const statuses = [
    { value: 'all', label: 'Todos' },
    { value: 'pending_preparation', label: 'Pendiente de preparación' },
    { value: 'preparing', label: 'En preparación' },
    { value: 'label_pending', label: 'Guía pendiente' },
    { value: 'label_created', label: 'Guía generada' },
    { value: 'picked_up', label: 'Recolectado' },
    { value: 'in_transit', label: 'En tránsito' },
    { value: 'delivered', label: 'Entregado' },
    { value: 'failed_delivery', label: 'Entrega fallida' },
    { value: 'returned_to_origin', label: 'Devuelto a origen' },
    { value: 'cancelled', label: 'Cancelado' },
    { value: 'incident', label: 'Con incidencia' },
  ];

  const carriers = [
    { value: 'all', label: 'Todas' },
    { value: 'estafeta', label: 'Estafeta' },
    { value: 'dhl', label: 'DHL' },
    { value: 'fedex', label: 'FedEx' },
    { value: 'paquetexpress', label: 'Paquetexpress' },
    { value: 'redpack', label: 'Redpack' },
    { value: '99minutos', label: '99 Minutos' },
    { value: 'correos_mexico', label: 'Correos de México' },
    { value: 'local_delivery', label: 'Entrega local' },
    { value: 'manual', label: 'Manual' },
  ];

  const channels = [
    { value: 'all', label: 'Todos' },
    { value: 'online_store', label: 'Tienda en línea' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'campaign', label: 'Campaña' }
  ];

  const filtered = useMemo(() => {
    return shipments.filter(s => {
      const pMatch = searchTerm.toLowerCase();
      const matchSearch = searchTerm === '' || 
        s.orderFolio?.toLowerCase().includes(pMatch) ||
        s.customer.name.toLowerCase().includes(pMatch) ||
        s.customer.email.toLowerCase().includes(pMatch) ||
        s.customer.phone.toLowerCase().includes(pMatch) ||
        s.trackingNumber?.toLowerCase().includes(pMatch) ||
        s.address.city.toLowerCase().includes(pMatch) ||
        s.address.state.toLowerCase().includes(pMatch) ||
        s.carrierLabel.toLowerCase().includes(pMatch);
        
      const matchStatus = filterStatus === 'all' || s.status === filterStatus;
      const matchCarrier = filterCarrier === 'all' || s.carrier === filterCarrier;
      const matchChannel = filterChannel === 'all' || s.salesChannel === filterChannel;
      
      return matchSearch && matchStatus && matchCarrier && matchChannel;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [shipments, searchTerm, filterStatus, filterCarrier, filterChannel]);

  const metrics = useMemo(() => {
    const total = shipments.length;
    const pendingPrep = shipments.filter(s => s.status === 'pending_preparation').length;
    const labelPending = shipments.filter(s => s.status === 'label_pending').length;
    const inTransit = shipments.filter(s => s.status === 'in_transit').length;
    const delivered = shipments.filter(s => s.status === 'delivered').length;
    const incidents = shipments.filter(s => s.status === 'incident').length;
    const returned = shipments.filter(s => s.status === 'returned_to_origin').length;
    
    // Additional logistic metrics
    let totalCost = 0;
    let costCount = 0;
    let totalDays = 0;
    let daysCount = 0;
    const carrierCount: Record<string, number> = {};

    shipments.forEach(s => {
       if(s.shippingCost) {
          totalCost += s.shippingCost;
          costCount++;
       }
       if(s.carrier && s.carrierLabel) {
          carrierCount[s.carrierLabel] = (carrierCount[s.carrierLabel] || 0) + 1;
       }
       if(s.status === 'delivered' && s.shippedAt && s.deliveredAt) {
          const d1 = new Date(s.shippedAt).getTime();
          const d2 = new Date(s.deliveredAt).getTime();
          if(d2 > d1) {
             totalDays += (d2 - d1) / (1000 * 3600 * 24);
             daysCount++;
          }
       }
    });

    let topCarrier = 'N/A';
    let maxCarrier = 0;
    for(const c in carrierCount) {
       if(carrierCount[c] > maxCarrier) {
          maxCarrier = carrierCount[c];
          topCarrier = c;
       }
    }

    return {
      total, pendingPrep, labelPending, inTransit, delivered, incidents, returned,
      totalCost,
      avgCost: costCount ? (totalCost / costCount).toFixed(0) : 0,
      avgDays: daysCount ? (totalDays / daysCount).toFixed(1) : 0,
      topCarrier
    }
  }, [shipments]);

  const handleExportCSV = () => {
    logAction('Exportar envíos', 'Envíos', `Se exportaron ${filtered.length} envíos`);
    const csvRows = [];
    csvRows.push(['Pedido','Fecha pedido','Cliente','Teléfono','Correo','Canal','Ciudad','Estado','C.P.','Paquetería','Guía','Costo envío','Costo cobrado','Estatus','Fecha estimada','Fecha envío','Fecha entrega','Incidencia'].join(','));
    
    filtered.forEach(s => {
      csvRows.push([
        s.orderFolio || s.orderId,
        new Date(s.orderDate).toLocaleString(),
        `"${s.customer.name}"`,
        s.customer.phone,
        s.customer.email,
        s.salesChannel || '',
        `"${s.address.city}"`,
        `"${s.address.state}"`,
        s.address.zipCode,
        `"${s.carrierLabel}"`,
        s.trackingNumber || '',
        s.shippingCost,
        s.chargedToCustomer,
        s.statusLabel,
        s.estimatedDeliveryDate ? new Date(s.estimatedDeliveryDate).toLocaleDateString() : '',
        s.shippedAt ? new Date(s.shippedAt).toLocaleDateString() : '',
        s.deliveredAt ? new Date(s.deliveredAt).toLocaleDateString() : '',
        s.incident ? `"${s.incident.type} - ${s.incident.status}"` : ''
      ].join(','));
    });

    
    const headers = csvRows[0].split(',');
    const dataRows = csvRows.slice(1).map(rowStr => {
      // Very basic CSV splitting, ignores quoting
      const parts = rowStr.split(',');
      const obj = {};
      headers.forEach((h, i) => obj[h] = parts[i]);
      return obj;
    });

    setPreviewConfig({
      title: 'Reporte de Envíos',
      filenamePrefix: 'envios_zapateria_estrella',
      columns: headers.map(h => ({ header: h, key: h })),
      data: dataRows,
      onExportCsv: () => {
        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `envios_zapateria_estrella.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success("Exportado correctamente");
      }
    });

  };

  const getStatusBadge = (status: ShipmentStatus, label: string) => {
    const map: Record<string, string> = {
      pending_preparation: 'bg-blue-100 text-blue-700',
      preparing: 'bg-orange-100 text-orange-700',
      label_pending: 'bg-yellow-100 text-yellow-700',
      label_created: 'bg-sky-100 text-sky-700',
      picked_up: 'bg-purple-100 text-purple-700',
      in_transit: 'bg-indigo-100 text-indigo-700',
      delivered: 'bg-green-100 text-green-700',
      failed_delivery: 'bg-red-100 text-red-700',
      returned_to_origin: 'bg-gray-200 text-gray-700',
      cancelled: 'bg-stone-200 text-stone-700',
      incident: 'bg-rose-600 text-white',
    };
    const css = map[status] || 'bg-gray-100 text-gray-700';
    return (
      <Badge className={css}>{label}</Badge>
    );
  };

  const openAction = (shipment: Shipment, action: 'detail' | 'tracking' | 'incident' | 'timeline') => {
    setSelectedShipment(shipment);
    if(action === 'detail') setIsDetailModalOpen(true);
    if(action === 'tracking') {
       if(!canEdit) return toast.error("No tienes permisos.");
       setIsTrackingModalOpen(true);
    }
    if(action === 'incident') {
       if(!canEdit) return toast.error("No tienes permisos.");
       setIsIncidentModalOpen(true);
    }
    if(action === 'timeline') {
       logAction('Seguimiento', 'Envíos', `Administrador ${currentUser?.name} consultó el seguimiento del envío ${shipment.orderFolio || shipment.orderId}`);
       setIsTimelineModalOpen(true);
    }
  }

  const markDelivered = (shipment: Shipment) => {
     if(!canEdit) return toast.error("No tienes permisos.");
     if(!window.confirm(`¿Confirmas que el envío ${shipment.trackingNumber || shipment.id} fue entregado al cliente?`)) return;
     updateShipment(shipment.id, {
        status: 'delivered',
        statusLabel: 'Entregado',
        deliveredAt: new Date().toISOString(),
        history: [{ date: new Date().toISOString(), action: 'Envío marcado como entregado', user: currentUser?.name || 'Sistema' }, ...shipment.history]
     });
     updateOrderStatus(shipment.orderId, 'Entregado');
     logAction('Entrega confirmada', 'Envíos', `Se confirmó entrega de envío para pedido ${shipment.orderFolio || shipment.orderId}`);
     toast.success("Envío marcado como entregado.");
  }

  const generateWhatsApp = (shipment: Shipment) => {
     const phone = shipment.customer.phone.replace(/\D/g, '');
     let msg = `Hola ${shipment.customer.name}, te contactamos de Zapatería Estrella para informarte sobre tu pedido ${shipment.orderFolio}. `;
     if(shipment.trackingNumber) {
        msg += `Tu envío se encuentra en estatus: ${shipment.statusLabel}. Guía: ${shipment.trackingNumber} (${shipment.carrierLabel}).`;
     } else {
        msg += `Tu envío se encuentra en preparación.`;
     }
     window.open(`https://wa.me/52${phone}?text=${encodeURIComponent(msg)}`, '_blank');
     logAction('WhatsApp', 'Envíos', `Generó WhatsApp para cliente ${shipment.customer.name}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray tracking-tight display-title">Envíos</h1>
          <p className="text-sm font-medium text-text-gray/60 mt-1">Administra la preparación, guías, paqueterías y seguimiento operativo de pedidos enviados a domicilio.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-xl border-soft-gray" onClick={handleExportCSV} disabled={!filtered.length}>
            <Download className="w-4 h-4 mr-2" />
            Exportar CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
         <MetricCard title="Total" value={metrics.total} className="min-h-[110px]" />
         <MetricCard title="Pendientes de preparar" value={metrics.pendingPrep} variant="info" className="min-h-[110px]" />
         <MetricCard title="Guías pendientes" value={metrics.labelPending} variant="alert" className="min-h-[110px]" />
         <MetricCard title="En tránsito" value={metrics.inTransit} variant="info" className="min-h-[110px]" />
         <MetricCard title="Entregados" value={metrics.delivered} variant="positive" className="min-h-[110px]" />
         <MetricCard title="Incidencia" value={metrics.incidents} variant="critical" className="min-h-[110px]" />
         <MetricCard title="Devueltos" value={metrics.returned} variant="alert" className="min-h-[110px]" />
      </div>

      <Card className="rounded-[18px]">
        <div className="p-4 border-b border-[rgba(232,226,216,0.9)] bg-soft-gray/5 rounded-t-[18px] space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
             <div className="flex flex-col gap-1.5 lg:col-span-1">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Buscar envío</label>
                <div className="relative">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-gray/40" />
                   <Input 
                      placeholder="Folio, cliente, correo, guía..." 
                      className="pl-9 h-10 w-full rounded-xl"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                   />
                </div>
             </div>
             <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Estatus</label>
                <select className="h-10 px-3 border border-soft-gray rounded-xl bg-white text-sm font-medium outline-none text-text-gray" value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)}>
                   {statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
             </div>
             <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Paquetería</label>
                <select className="h-10 px-3 border border-soft-gray rounded-xl bg-white text-sm font-medium outline-none text-text-gray" value={filterCarrier} onChange={e => setFilterCarrier(e.target.value as any)}>
                   {carriers.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
             </div>
             <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Canal</label>
                <select className="h-10 px-3 border border-soft-gray rounded-xl bg-white text-sm font-medium outline-none text-text-gray" value={filterChannel} onChange={e => setFilterChannel(e.target.value)}>
                   {channels.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
             </div>
          </div>
          {(filterStatus !== 'all' || filterCarrier !== 'all' || filterChannel !== 'all') && (
             <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[rgba(232,226,216,0.5)]">
                <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
                {filterStatus !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Estatus: {statuses.find(s => s.value === filterStatus)?.label}</Badge>}
                {filterCarrier !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Paquetería: {carriers.find(s => s.value === filterCarrier)?.label}</Badge>}
                {filterChannel !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Canal: {channels.find(s => s.value === filterChannel)?.label}</Badge>}
                <button onClick={() => { setFilterStatus('all'); setFilterCarrier('all'); setFilterChannel('all'); }} className="ml-auto text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
                   Limpiar filtros
                </button>
             </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-soft-gray/5 border-b border-soft-gray text-text-gray/60 uppercase text-xs tracking-wider border-[rgba(232,226,216,0.9)]">
              <tr>
                <th className="px-4 py-4 text-left font-bold">Pedido</th>
                <th className="px-4 py-4 text-left font-bold">Cliente</th>
                <th className="px-4 py-4 text-left font-bold">Dirección</th>
                <th className="px-4 py-4 text-left font-bold">Paquetería / Guía</th>
                <th className="px-4 py-4 text-left font-bold">Costo</th>
                <th className="px-4 py-4 text-left font-bold">Estatus</th>
                <th className="px-4 py-4 text-left font-bold">Fecha Est.</th>
                <th className="px-4 py-4 text-right font-bold w-40">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soft-gray/30 font-medium">
               {filtered.map(ship => (
                 <tr key={ship.id} className="hover:bg-soft-gray/5 transition-colors border-[rgba(232,226,216,0.9)]">
                   <td className="px-4 py-3 cursor-pointer" onClick={() => openAction(ship, 'timeline')}>
                      <div className="font-bold text-accent hover:underline">{ship.orderFolio || ship.orderId}</div>
                      <div className="text-xs text-text-gray/50 mt-0.5">{new Date(ship.orderDate).toLocaleDateString()}</div>
                   </td>
                   <td className="px-4 py-3">
                      <div>{ship.customer.name}</div>
                      <div className="text-xs text-text-gray/50 mt-0.5">{ship.customer.phone}</div>
                   </td>
                   <td className="px-4 py-3">
                      <div className="line-clamp-1">{ship.address.city}, {ship.address.state}</div>
                      <div className="text-xs text-text-gray/50 mt-0.5">CP {ship.address.zipCode}</div>
                   </td>
                   <td className="px-4 py-3 cursor-pointer" onClick={() => openAction(ship, 'timeline')}>
                      {ship.carrier !== 'unassigned' ? (
                        <div>
                          <div className="font-bold flex items-center gap-1.5"><Package className="w-3.5 h-3.5 text-text-gray/50"/> {ship.carrierLabel}</div>
                          {ship.trackingNumber ? (
                            <div className="text-xs font-mono bg-soft-gray/20 px-1.5 py-0.5 rounded text-text-gray mt-1 inline-block">{ship.trackingNumber}</div>
                          ) : (
                            <div className="text-xs text-yellow-600 mt-1 flex items-center gap-1"><Clock className="w-3 h-3"/>Pendiente</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-text-gray/40">Sin asignar</span>
                      )}
                   </td>
                   <td className="px-4 py-3">
                      ${ship.shippingCost.toLocaleString()} MXN
                   </td>
                   <td className="px-4 py-3 w-36">
                      {getStatusBadge(ship.status, ship.statusLabel)}
                   </td>
                   <td className="px-4 py-3 text-text-gray/70">
                      {ship.estimatedDeliveryDate ? new Date(ship.estimatedDeliveryDate).toLocaleDateString() : 'Por definir'}
                   </td>
                   <td className="px-4 py-3 text-right">
                     <div className="flex items-center justify-end gap-1">
                        <button className="p-1.5 hover:bg-soft-gray/20 rounded-md text-text-gray transition-colors" title="Ver detalle" onClick={() => openAction(ship, 'detail')}>
                          <ExternalLink className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 hover:bg-primary/10 rounded-md text-primary transition-colors" title="Ver seguimiento" onClick={() => openAction(ship, 'timeline')}>
                          <MapPin className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 hover:bg-soft-gray/20 rounded-md text-sky-600 transition-colors" title="Registrar guía / Seguimiento" onClick={() => openAction(ship, 'tracking')}>
                          <RefreshCw className="w-4 h-4" />
                        </button>
                        {ship.status !== 'delivered' && ship.status !== 'cancelled' && ship.status !== 'returned_to_origin' && (
                          <button className="p-1.5 hover:bg-green-50 rounded-md text-green-600 transition-colors" title="Marcar entregado" onClick={() => markDelivered(ship)}>
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        <button className="p-1.5 hover:bg-red-50 rounded-md text-rose-500 transition-colors" title="Registrar incidencia" onClick={() => openAction(ship, 'incident')}>
                          <AlertCircle className="w-4 h-4" />
                        </button>
                     </div>
                     <div className="mt-1 flex items-center justify-end gap-1">
                        <button className="text-[10px] text-green-600 hover:underline inline-flex items-center" onClick={() => generateWhatsApp(ship)}>
                          WhatsApp
                        </button>
                     </div>
                   </td>
                 </tr>
               ))}
               {filtered.length === 0 && (
                 <tr>
                   <td colSpan={8} className="px-6 py-12 text-center text-text-gray/50">
                     <div className="flex flex-col items-center justify-center">
                       <Package className="w-12 h-12 mb-3 text-soft-gray" />
                       <p className="font-semibold text-lg text-text-gray">No se encontraron envíos</p>
                       <p className="text-sm mt-1">No se encontraron envíos con los filtros seleccionados.</p>
                       <Button variant="outline" className="mt-4 rounded-xl border-soft-gray text-text-gray hover:bg-soft-gray/20" onClick={() => {
                          setSearchTerm('');
                          setFilterStatus('all');
                          setFilterCarrier('all');
                          setFilterChannel('all');
                       }}>
                         Limpiar filtros
                       </Button>
                     </div>
                   </td>
                 </tr>
               )}
            </tbody>
          </table>
        </div>
      </Card>

      {isDetailModalOpen && selectedShipment && (
        <ShipmentModal shipment={selectedShipment} onClose={() => setIsDetailModalOpen(false)} />
      )}
      {isTrackingModalOpen && selectedShipment && (
        <TrackingModal shipment={selectedShipment} onClose={() => setIsTrackingModalOpen(false)} />
      )}
      {isTimelineModalOpen && selectedShipment && (
        <ShipmentTimelineModal shipment={selectedShipment} onClose={() => setIsTimelineModalOpen(false)} />
      )}
      {isIncidentModalOpen && selectedShipment && (
        <IncidentModal shipment={selectedShipment} onClose={() => setIsIncidentModalOpen(false)} />
      )}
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
