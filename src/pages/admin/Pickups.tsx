import React, { useState, useMemo } from 'react';
import { useStore } from '@/StoreContext';
import { Card, Button, Input, Badge, MetricCard } from '@/components/ui';
import { Search, ExternalLink, Download, CheckCircle2, AlertCircle, RefreshCw, Undo2, Store, Clock, Printer, MessageCircle } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';
import { Pickup, PickupStatus } from '@/types';
import { toast } from 'react-toastify';
import { PickupModal } from './PickupModal';
import { ValidateDeliveryModal } from './ValidateDeliveryModal';
import { PickupIncidentModal } from './PickupIncidentModal';

export function AdminPickups() {
  const { pickups, branches, updatePickup, updateOrderStatus, logAction, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [filterDate, setFilterDate] = useState<string>('today');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<PickupStatus | 'all'>('all');
  const [filterBranch, setFilterBranch] = useState<string>('all');
  const [filterChannel, setFilterChannel] = useState<string>('all');

  const [selectedPickup, setSelectedPickup] = useState<Pickup | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isValidateModalOpen, setIsValidateModalOpen] = useState(false);
  const [isIncidentModalOpen, setIsIncidentModalOpen] = useState(false);

  const canEdit = currentUser?.role === 'super_admin' || currentUser?.role === 'commercial_admin' || currentUser?.role === 'orders_manager' || currentUser?.role === 'store_admin';

  const isSameLocalDay = (dateValue: string | null | undefined, targetDate = new Date()) => {
    if (!dateValue) return false;
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return false;
    return (
      date.getFullYear() === targetDate.getFullYear() &&
      date.getMonth() === targetDate.getMonth() &&
      date.getDate() === targetDate.getDate()
    );
  };

  const formatPickupDate = (dateValue: string | null | undefined) => {
    if (!dateValue) return "Por definir";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "Por definir";
    if (isSameLocalDay(dateValue)) return "Hoy";
    return date.toLocaleDateString("es-MX", { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const getPickupTargetDate = (p: Pickup) => {
    // @ts-ignore
    return p.pickupDate || p.pickupDeadline || p.scheduledPickupDate || p.deliveryDate || p.createdAt;
  };

  const statuses = [
    { value: 'all', label: 'Todos' },
    { value: 'pending_preparation', label: 'Pendiente de preparación' },
    { value: 'preparing', label: 'En preparación' },
    { value: 'ready_for_pickup', label: 'Listo para recoger' },
    { value: 'customer_notified', label: 'Cliente notificado' },
    { value: 'picked_up', label: 'Recogido' },
    { value: 'expired_pickup', label: 'Recolección vencida' },
    { value: 'cancelled', label: 'Cancelado' },
    { value: 'incident', label: 'Con incidencia' },
  ];

  const activeBranches = useMemo(() => {
    return branches.filter(b => b.status === 'active' && b.ecommercePickup);
  }, [branches]);

  const channels = [
    { value: 'all', label: 'Todos' },
    { value: 'online_store', label: 'Tienda en línea' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'campaign', label: 'Campaña' }
  ];

  const dateFilteredPickups = useMemo(() => {
    return pickups.filter(p => {
       if (filterDate === 'all') return true;
       
       const pd = getPickupTargetDate(p);
       if (!pd) return filterDate === 'all';

       if (filterDate === 'today') {
          return isSameLocalDay(pd);
       }
       if (filterDate === 'thisWeek') {
          const d = new Date(pd);
          const now = new Date();
          const startOfWeek = new Date(now);
          startOfWeek.setDate(now.getDate() - now.getDay());
          startOfWeek.setHours(0,0,0,0);
          return d >= startOfWeek;
       }
       if (filterDate === 'thisMonth') {
          const d = new Date(pd);
          const now = new Date();
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
       }
       if (filterDate === 'custom') {
          const d = new Date(pd);
          d.setHours(0,0,0,0);
          if (startDate) {
             const sd = new Date(startDate);
             sd.setHours(0,0,0,0);
             // We adjust for local timezone offset if needed, or simply string compare if standard.
             // Just doing standard > < is fine
             // However timezone parsing of YYYY-MM-DD creates UTC midnight. 
             // To fix local timezone issues with input type=date:
             const sdStr = startDate.split('-');
             const sdLocal = new Date(parseInt(sdStr[0]), parseInt(sdStr[1])-1, parseInt(sdStr[2]));
             if (sdLocal > d) return false;
          }
          if (endDate) {
             const edStr = endDate.split('-');
             const edLocal = new Date(parseInt(edStr[0]), parseInt(edStr[1])-1, parseInt(edStr[2]));
             if (edLocal < d) return false;
          }
          return true;
       }
       return true;
    });
  }, [pickups, filterDate, startDate, endDate]);

  const filtered = useMemo(() => {
    return dateFilteredPickups.filter(p => {
      const sMatch = searchTerm.toLowerCase();
      const matchSearch = searchTerm === '' || 
        p.orderFolio?.toLowerCase().includes(sMatch) ||
        p.customer.name.toLowerCase().includes(sMatch) ||
        p.customer.email.toLowerCase().includes(sMatch) ||
        p.customer.phone.toLowerCase().includes(sMatch) ||
        p.branch.name.toLowerCase().includes(sMatch) ||
        p.products.some(prod => prod.productName.toLowerCase().includes(sMatch));
      
      const matchStatus = filterStatus === 'all' || p.status === filterStatus;
      const matchBranch = filterBranch === 'all' || p.branch.id === filterBranch;
      const matchChannel = filterChannel === 'all' || p.salesChannel === filterChannel;

      return matchSearch && matchStatus && matchBranch && matchChannel;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [dateFilteredPickups, searchTerm, filterStatus, filterBranch, filterChannel]);

    const { total, pendingPrep, preparing, ready, notified, pickedUpToday, incidents, expired } = useMemo(() => {
    let pendingPrep = 0, preparing = 0, ready = 0, notified = 0, pickedUpToday = 0, incidents = 0, expired = 0, total = 0;
    
    // Picked up today
    const startOfToday = new Date();
    startOfToday.setHours(0,0,0,0);
    
    dateFilteredPickups.forEach(p => {
      total++;
      if (p.status === 'pending_preparation') pendingPrep++;
      if (p.status === 'preparing') preparing++;
      if (p.status === 'ready_for_pickup') ready++;
      if (p.status === 'customer_notified') notified++;
      if (p.status === 'incident') incidents++;
      
      const isExpired = p.pickupDeadline && new Date(p.pickupDeadline).getTime() < new Date().getTime() && p.status !== 'picked_up' && p.status !== 'cancelled' && p.status !== 'expired_pickup';
      if (p.status === 'expired_pickup' || isExpired) expired++;
      
      if (p.status === 'picked_up' && p.pickedUpAt && new Date(p.pickedUpAt) >= startOfToday) {
        pickedUpToday++;
      }
    });

    return { total, pendingPrep, preparing, ready, notified, pickedUpToday, incidents, expired };
  }, [dateFilteredPickups]);

  const handleExportCSV = () => {
    logAction('Exportar recolecciones', 'Recolección', `Se exportaron ${filtered.length} recolecciones`);
    const csvRows = [];
    csvRows.push(['Pedido','Fecha pedido','Cliente','Teléfono','Correo','Canal','Sucursal','Ciudad','Código','Productos','Estatus','Fecha listo','Notificación','Límite','Entrega','Entregado por','Recibido por','Incidencia'].join(','));
    
    filtered.forEach(p => {
      csvRows.push([
        p.orderFolio || p.orderId,
        new Date(p.orderDate).toLocaleString(),
        `"${p.customer.name}"`,
        p.customer.phone,
        p.customer.email,
        p.salesChannel || '',
        `"${p.branch.name}"`,
        `"${p.branch.city}"`,
        p.pickupCode || '',
        `"${p.products.map(prod => `${prod.quantity}x ${prod.productName}`).join('; ')}"`,
        p.statusLabel,
        p.readyAt ? new Date(p.readyAt).toLocaleString() : '',
        p.notifiedAt ? new Date(p.notifiedAt).toLocaleString() : '',
        p.pickupDeadline && !isNaN(new Date(p.pickupDeadline).getTime()) ? new Date(p.pickupDeadline).toLocaleString() : '',
        p.pickedUpAt ? new Date(p.pickedUpAt).toLocaleString() : '',
        `"${p.deliveredBy || ''}"`,
        `"${p.receivedBy || ''}"`,
        p.incident ? `"${p.incident.type} - ${p.incident.status}"` : ''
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
      title: 'Reporte de Recolección',
      filenamePrefix: 'recolecciones_zapateria_estrella',
      columns: headers.map(h => ({ header: h, key: h })),
      data: dataRows,
      onExportCsv: () => {
        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `recolecciones_zapateria_estrella.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success("Exportado correctamente");
      }
    });

  };

  const getStatusBadge = (status: PickupStatus, label: string) => {
    const map = {
      pending_preparation: 'bg-blue-100 text-blue-700',
      preparing: 'bg-orange-100 text-orange-700',
      ready_for_pickup: 'bg-sky-100 text-sky-700',
      customer_notified: 'bg-indigo-100 text-indigo-700',
      picked_up: 'bg-green-100 text-green-700',
      expired_pickup: 'bg-red-100 text-red-700',
      cancelled: 'bg-stone-200 text-stone-700',
      incident: 'bg-rose-600 text-white',
    };
    const css = map[status] || 'bg-gray-100 text-gray-700';
    return <Badge className={css}>{label}</Badge>;
  };

  const openAction = (pickup: Pickup, action: 'detail' | 'validate' | 'incident') => {
    setSelectedPickup(pickup);
    if(action === 'detail') setIsDetailModalOpen(true);
    if(action === 'validate') {
       if(!canEdit) return toast.error("No tienes permisos.");
       setIsValidateModalOpen(true);
    }
    if(action === 'incident') {
       if(!canEdit) return toast.error("No tienes permisos.");
       setIsIncidentModalOpen(true);
    }
  }

  const markPreparing = (pickup: Pickup) => {
     if(!canEdit) return toast.error("No tienes permisos.");
     updatePickup(pickup.id, {
        status: 'preparing',
        statusLabel: 'En preparación',
        history: [{ date: new Date().toISOString(), action: 'Pedido marcado en preparación', user: currentUser?.name || 'Sistema' }, ...pickup.history]
     });
     updateOrderStatus(pickup.orderId, 'En preparación');
     logAction('Marcó en preparación', 'Recolección', `Pedido ${pickup.orderFolio || pickup.orderId} en preparación.`);
     toast.success("Pedido marcado en preparación.");
  }

  const markReadyForPickup = (pickup: Pickup) => {
     if(!canEdit) return toast.error("No tienes permisos.");
     const d = new Date();
     d.setDate(d.getDate() + 3); // 3 days deadline
     updatePickup(pickup.id, {
        status: 'ready_for_pickup',
        statusLabel: 'Listo para recoger',
        readyAt: new Date().toISOString(),
        preparedBy: currentUser?.name || 'Sistema',
        pickupDeadline: pickup.pickupDeadline || d.toISOString(),
        pickupCode: pickup.pickupCode || `REC-${Math.floor(1000 + Math.random() * 9000)}`,
        history: [{ date: new Date().toISOString(), action: 'Pedido marcado listo para recoger', user: currentUser?.name || 'Sistema' }, ...pickup.history]
     });
     updateOrderStatus(pickup.orderId, 'Listo para recoger');
     logAction('Marcó listo para recoger', 'Recolección', `Pedido ${pickup.orderFolio || pickup.orderId} listo.`);
     toast.success("Pedido listo para recoger.");
  }

  const notifyClient = (pickup: Pickup) => {
     if(!canEdit) return toast.error("No tienes permisos.");
     const phone = pickup.customer.phone.replace(/\D/g, '');
     let msg = `Hola ${pickup.customer.name}, tu pedido ${pickup.orderFolio} de Zapatería Estrella ya está listo para recoger en ${pickup.branch.name}. `;
     msg += `Código de recolección: ${pickup.pickupCode}. `;
     msg += `Recuerda presentar tu folio e identificación. Fecha límite: ${formatPickupDate(getPickupTargetDate(pickup))}.`;
     
     if(pickup.status === 'ready_for_pickup') {
         updatePickup(pickup.id, {
            status: 'customer_notified',
            statusLabel: 'Cliente notificado',
            notifiedAt: new Date().toISOString(),
            history: [{ date: new Date().toISOString(), action: 'Cliente notificado por WhatsApp', user: currentUser?.name || 'Sistema' }, ...pickup.history]
         });
     }

     window.open(`https://wa.me/52${phone}?text=${encodeURIComponent(msg)}`, '_blank');
     logAction('Notificó cliente', 'Recolección', `Envió WhatsApp a ${pickup.customer.name} para recolección.`);
  }

  const sendGeneralWhatsApp = (pickup: Pickup) => {
     const phone = pickup.customer.phone.replace(/\D/g, '');
     const msg = `Hola ${pickup.customer.name}, te contactamos de Zapatería Estrella sobre tu pedido ${pickup.orderFolio}. Estatus actual: ${pickup.statusLabel}. Sucursal: ${pickup.branch.name}.`;
     window.open(`https://wa.me/52${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray tracking-tight display-title">Recolección en sucursal</h1>
          <p className="text-sm font-medium text-text-gray/60 mt-1">Gestiona pedidos que serán recogidos en sucursal, valida códigos de recolección y registra entregas de forma segura.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" className="rounded-xl border-soft-gray" onClick={handleExportCSV} disabled={!filtered.length}>
            <Download className="w-4 h-4 mr-2" />
            Reportes
          </Button>
          <Button variant="primary" className="rounded-xl" onClick={() => {
             const code = prompt("Ingresa el folio o código de recolección:");
             if(code) {
                const found = pickups.find(p => p.orderFolio?.toUpperCase() === code.toUpperCase() || p.pickupCode?.toUpperCase() === code.toUpperCase() || p.orderId.toUpperCase() === code.toUpperCase());
                if(found) {
                   setSelectedPickup(found);
                   if(found.status === 'picked_up') return toast.info("Este pedido ya fue recogido.");
                   setIsValidateModalOpen(true);
                } else {
                   toast.error("No se encontró una recolección activa con ese folio o código.");
                }
             }
          }}>
            <Store className="w-4 h-4 mr-2" />
            Validar entrega
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
         <MetricCard title="Pendientes" value={pendingPrep} variant="info" className="min-h-[110px]" />
         <MetricCard title="Listos para recoger" value={ready} variant="info" className="min-h-[110px]" />
         <MetricCard title="Notificados" value={notified} className="min-h-[110px]" />
         <MetricCard title="Vencidos" value={expired} variant="critical" className="min-h-[110px]" />
         <MetricCard title="Con incidencia" value={incidents} variant="critical" className="min-h-[110px]" />
         <MetricCard title="Recogidos hoy" value={pickedUpToday} variant="positive" className="min-h-[110px]" />
      </div>

      <Card className="rounded-[18px]">
        <div className="p-4 border-b border-[rgba(232,226,216,0.9)] bg-soft-gray/5 rounded-t-[18px] space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
             <div className="flex flex-col gap-1.5 lg:col-span-1">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Buscar recolección</label>
                <div className="relative">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-gray/40" />
                   <Input 
                      placeholder="Folio, cliente, sucursal, producto..." 
                      className="pl-9 h-10 w-full rounded-xl"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                   />
                </div>
             </div>
             <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Fecha de recolección</label>
                <select className="h-10 px-3 border border-[rgba(232,226,216,0.9)] rounded-xl bg-white text-sm font-medium outline-none text-text-gray" value={filterDate} onChange={e => setFilterDate(e.target.value)}>
                   <option value="today">Hoy</option>
                   <option value="thisWeek">Esta semana</option>
                   <option value="thisMonth">Este mes</option>
                   <option value="all">Todas las fechas</option>
                   <option value="custom">Personalizado</option>
                </select>
             </div>
             <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Estatus</label>
                <select className="h-10 px-3 border border-[rgba(232,226,216,0.9)] rounded-xl bg-white text-sm font-medium outline-none text-text-gray" value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)}>
                   {statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
             </div>
             <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Sucursal</label>
                <select className="h-10 px-3 border border-[rgba(232,226,216,0.9)] rounded-xl bg-white text-sm font-medium outline-none text-text-gray" value={filterBranch} onChange={e => setFilterBranch(e.target.value as any)}>
                   <option value="all">Todas las sucursales</option>
                   {activeBranches.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
             </div>
             <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Canal</label>
                <select className="h-10 px-3 border border-[rgba(232,226,216,0.9)] rounded-xl bg-white text-sm font-medium outline-none text-text-gray" value={filterChannel} onChange={e => setFilterChannel(e.target.value)}>
                   {channels.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
             </div>
          </div>
          {filterDate === 'custom' && (
            <div className="flex flex-col sm:flex-row gap-3 animate-in fade-in duration-200 lg:ml-auto lg:w-fit mt-2">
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
          {(filterDate !== 'today' || filterStatus !== 'all' || filterBranch !== 'all' || filterChannel !== 'all') && (
             <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[rgba(232,226,216,0.5)]">
                <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
                {filterDate !== 'today' && filterDate !== 'custom' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Fecha: {filterDate === 'all' ? 'Todas' : filterDate === 'thisWeek' ? 'Esta semana' : 'Este mes'}</Badge>}
                {filterDate === 'custom' && (startDate || endDate) && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Fecha: Del {startDate || '-'} al {endDate || '-'}</Badge>}
                {filterStatus !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Estatus: {statuses.find(s => s.value === filterStatus)?.label}</Badge>}
                {filterBranch !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Sucursal: {activeBranches.find(s => s.id === filterBranch)?.name}</Badge>}
                {filterChannel !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Canal: {channels.find(s => s.value === filterChannel)?.label}</Badge>}
                <button onClick={() => { setFilterDate('today'); setStartDate(''); setEndDate(''); setFilterStatus('all'); setFilterBranch('all'); setFilterChannel('all'); setSearchTerm(''); }} className="ml-auto text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
                   Limpiar filtros
                </button>
             </div>
          )}
        </div>

        <div className="p-4 bg-soft-gray/5">
          {filtered.length === 0 ? (
             <div className="flex flex-col items-center justify-center py-12 text-center text-text-gray/50">
               <Store className="w-12 h-12 mb-3 text-soft-gray" />
               <p className="font-semibold text-lg text-text-gray">
                 {filterDate === 'today' ? "No hay recolecciones programadas para hoy." : "No hay recolecciones con estos filtros"}
               </p>
               <p className="text-sm mt-1">Intenta ajustar tu búsqueda o limpiar los filtros.</p>
               <div className="flex gap-2 mt-5">
                 {filterDate === 'today' ? (
                   <Button variant="outline" className="rounded-xl border-soft-gray" onClick={() => {
                      setFilterDate('all');
                   }}>
                     Ver todas las fechas
                   </Button>
                 ) : (
                   <Button variant="outline" className="rounded-xl border-soft-gray" onClick={() => {
                      setSearchTerm('');
                      setFilterDate('today');
                      setFilterStatus('all');
                      setFilterBranch('all');
                      setFilterChannel('all');
                   }}>
                     Limpiar filtros
                   </Button>
                 )}
               </div>
             </div>
          ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
               {filtered.map(pick => {
                 const isExpired = pick.pickupDeadline && new Date(pick.pickupDeadline).getTime() < new Date().getTime() && pick.status !== 'picked_up' && pick.status !== 'cancelled' && pick.status !== 'expired_pickup';
                 const totalItems = pick.products.reduce((acc, p) => acc + p.quantity, 0);

                 return (
                   <Card key={pick.id} className="flex flex-col border-[rgba(232,226,216,0.9)] rounded-[16px] shadow-sm hover:shadow-md transition-all overflow-hidden bg-white">
                     <div className="p-4 border-b border-soft-gray/30 flex justify-between items-start gap-4">
                       <div>
                         <div className="font-bold text-lg text-text-gray leading-none mb-1">{pick.orderFolio || pick.orderId}</div>
                         <div className="text-[11px] font-bold text-text-gray/50 uppercase tracking-wide">
                            Límite: <span className={isExpired ? 'text-red-500' : ''}>{formatPickupDate(getPickupTargetDate(pick))}</span>
                         </div>
                       </div>
                       <div className="self-start">
                         {isExpired ? getStatusBadge('expired_pickup', 'Vencido') : getStatusBadge(pick.status, pick.statusLabel || '')}
                       </div>
                     </div>

                     <div className="p-4 flex-1 flex flex-col gap-3">
                       <div>
                         <div className="font-bold text-text-gray text-sm">{pick.customer.name}</div>
                         <div className="text-xs text-text-gray/60 font-medium">{pick.customer.phone}</div>
                       </div>
                       
                       <div className="flex items-center gap-2 text-xs font-semibold text-text-gray/80 bg-soft-gray/10 p-2 rounded-lg">
                         <Store className="w-4 h-4 text-text-gray/50" />
                         <span className="truncate">{pick.branch.name} · {pick.branch.city}</span>
                       </div>

                       <div className="text-xs text-text-gray/80 font-medium">
                         <span className="font-bold">{totalItems} {totalItems === 1 ? 'artículo' : 'artículos'}</span>
                         <div className="truncate mt-1 text-text-gray/60">{pick.products[0].productName} {pick.products[0].size && `· Talla ${pick.products[0].size}`}</div>
                       </div>
                     </div>

                     <div className="p-3 border-t border-soft-gray/30 bg-soft-gray/5 flex items-center justify-between gap-2">
                        <div className="flex-1">
                           {pick.status === 'pending_preparation' && (
                              <Button variant="outline" className="w-full text-xs h-9 rounded-xl border-orange-200 text-orange-700 hover:bg-orange-50" onClick={() => markPreparing(pick)}>
                                 Marcar en preparación
                              </Button>
                           )}
                           {pick.status === 'preparing' && (
                              <Button variant="primary" className="w-full text-xs h-9 rounded-xl" onClick={() => markReadyForPickup(pick)}>
                                 Marcar listo
                              </Button>
                           )}
                           {pick.status === 'ready_for_pickup' && (
                              <Button variant="primary" className="w-full text-xs h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700" onClick={() => notifyClient(pick)}>
                                 Notificar cliente
                              </Button>
                           )}
                           {pick.status === 'customer_notified' && (
                              <Button variant="primary" className="w-full text-xs h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700" onClick={() => openAction(pick, 'validate')}>
                                 Validar entrega
                              </Button>
                           )}
                           {pick.status === 'picked_up' && (
                              <Button variant="outline" className="w-full text-xs h-9 rounded-xl border-green-200 text-green-700 hover:bg-green-50" onClick={() => openAction(pick, 'detail')}>
                                 Ver comprobante
                              </Button>
                           )}
                           {isExpired && pick.status !== 'picked_up' && pick.status !== 'cancelled' && (
                              <Button variant="outline" className="w-full text-xs h-9 rounded-xl border-red-200 text-red-700 hover:bg-red-50" onClick={() => openAction(pick, 'detail')}>
                                 Revisar vencido
                              </Button>
                           )}
                           {pick.status === 'incident' && (
                              <Button variant="outline" className="w-full text-xs h-9 rounded-xl border-rose-200 text-rose-700 hover:bg-rose-50" onClick={() => openAction(pick, 'incident')}>
                                 Ver incidencia
                              </Button>
                           )}
                        </div>

                        <div className="flex items-center gap-1">
                           <button className="h-9 w-9 flex items-center justify-center hover:bg-soft-gray/20 rounded-xl text-text-gray transition-colors" title="Ver detalle" onClick={() => openAction(pick, 'detail')}>
                             <ExternalLink className="w-4 h-4" />
                           </button>
                           {pick.status !== 'picked_up' && pick.status !== 'cancelled' && (
                              <button className="h-9 w-9 flex items-center justify-center hover:bg-green-50 rounded-xl text-green-600 transition-colors" title="WhatsApp" onClick={() => sendGeneralWhatsApp(pick)}>
                                <MessageCircle className="w-4 h-4" />
                              </button>
                           )}
                        </div>
                     </div>
                   </Card>
                 );
               })}
             </div>
          )}
        </div>
      </Card>

      {isDetailModalOpen && selectedPickup && (
        <PickupModal pickup={selectedPickup} onClose={() => setIsDetailModalOpen(false)} />
      )}
      {isValidateModalOpen && selectedPickup && (
        <ValidateDeliveryModal pickup={selectedPickup} onClose={() => setIsValidateModalOpen(false)} />
      )}
      {isIncidentModalOpen && selectedPickup && (
        <PickupIncidentModal pickup={selectedPickup} onClose={() => setIsIncidentModalOpen(false)} />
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
