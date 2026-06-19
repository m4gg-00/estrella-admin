import React, { useState, useMemo } from 'react';
import { useStore } from '@/StoreContext';
import { Card, Button, Input, Badge, MetricCard } from '@/components/ui';
import { Search, ExternalLink, Download, Plus, AlertCircle, CheckCircle2, MessageCircle, XCircle, Box, CreditCard, RotateCcw } from 'lucide-react';
import { ReturnRequest, ReturnStatus, ReturnType, ReturnResolution } from '@/types';
import { toast } from 'react-toastify';
import { ReturnModal } from './ReturnModal';
import { NewReturnModal } from './NewReturnModal';
import { ReviewReturnModal } from './ReviewReturnModal';
import { RejectReturnModal } from './CloseReturnModal';
import { ReceiveProductModal } from './ReceiveProductModal';
import { SendReplacementModal } from './SendReplacementModal';
import { RefundModal } from './RefundModal';
import { ReturnIncidentModal } from './ReturnIncidentModal';
import { CloseReturnModal } from './CloseReturnModal';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

export function AdminReturns() {
  const { returns, logAction, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<ReturnStatus | 'all'>('all');
  const [filterType, setFilterType] = useState<ReturnType | 'all'>('all');
  const [filterResolution, setFilterResolution] = useState<ReturnResolution | 'all'>('all');

  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);

  const [selectedReturn, setSelectedReturn] = useState<ReturnRequest | null>(null);
  
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [isReceiveOpen, setIsReceiveOpen] = useState(false);
  const [isSendRepOpen, setIsSendRepOpen] = useState(false);
  const [isRefundOpen, setIsRefundOpen] = useState(false);
  const [isCloseOpen, setIsCloseOpen] = useState(false);
  const [isIncidentOpen, setIsIncidentOpen] = useState(false);

  const canEdit = currentUser?.role === 'super_admin' || currentUser?.role === 'commercial_admin' || currentUser?.role === 'orders_manager';

  const types = [
    { value: 'all', label: 'Todos' },
    { value: 'exchange_size', label: 'Cambio de talla' },
    { value: 'exchange_product', label: 'Cambio de producto' },
    { value: 'return_refund', label: 'Devolución con reembolso' },
    { value: 'return_store_credit', label: 'Devolución con saldo a favor' },
    { value: 'defective_product', label: 'Producto defectuoso' },
    { value: 'wrong_product', label: 'Producto equivocado' }
  ];

  const statuses = [
    { value: 'all', label: 'Todos' },
    { value: 'requested', label: 'Solicitado' },
    { value: 'under_review', label: 'En revisión' },
    { value: 'approved', label: 'Aprobado' },
    { value: 'rejected', label: 'Rechazado' },
    { value: 'waiting_product', label: 'Esperando producto' },
    { value: 'product_received', label: 'Producto recibido' },
    { value: 'replacement_sent', label: 'Cambio enviado' },
    { value: 'ready_for_pickup', label: 'Cambio listo para recoger' },
    { value: 'refund_pending', label: 'Reembolso pendiente' },
    { value: 'refunded', label: 'Reembolsado' },
    { value: 'closed', label: 'Cerrado' },
    { value: 'incident', label: 'Con incidencia' },
  ];

  const resolutions = [
    { value: 'all', label: 'Todas' },
    { value: 'pending', label: 'Pendiente' },
    { value: 'exchange_authorized', label: 'Cambio autorizado' },
    { value: 'refund_authorized', label: 'Reembolso autorizado' },
    { value: 'rejected', label: 'Rechazado' },
    { value: 'store_credit_authorized', label: 'Saldo a favor' },
    { value: 'closed', label: 'Cerrado' }
  ];

  const filtered = useMemo(() => {
    return returns.filter(r => {
      const sMatch = searchTerm.toLowerCase();
      const matchSearch = searchTerm === '' || 
        r.folio.toLowerCase().includes(sMatch) ||
        r.orderFolio?.toLowerCase().includes(sMatch) ||
        r.customer.name.toLowerCase().includes(sMatch) ||
        r.customer.email.toLowerCase().includes(sMatch) ||
        r.customer.phone.toLowerCase().includes(sMatch) ||
        r.product.productName.toLowerCase().includes(sMatch);
      
      const matchStatus = filterStatus === 'all' || r.status === filterStatus;
      const matchType = filterType === 'all' || r.type === filterType;
      const matchResolution = filterResolution === 'all' || r.resolution === filterResolution;

      return matchSearch && matchStatus && matchType && matchResolution;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [returns, searchTerm, filterStatus, filterType, filterResolution]);

  const metrics = useMemo(() => {
    const total = returns.length;
    const underReview = returns.filter(r => r.status === 'requested' || r.status === 'under_review').length;
    const approved = returns.filter(r => r.status === 'approved' || r.status === 'waiting_product' || r.status === 'product_received').length;
    const rejected = returns.filter(r => r.status === 'rejected').length;
    const pendingRefund = returns.filter(r => r.status === 'refund_pending').length;
    const exchanging = returns.filter(r => r.status === 'replacement_sent' || r.status === 'ready_for_pickup').length;
    const closed = returns.filter(r => r.status === 'closed').length;
    const incidents = returns.filter(r => r.status === 'incident').length;
    
    return { total, underReview, approved, rejected, pendingRefund, exchanging, closed, incidents };
  }, [returns]);

  // Derived metrics
  const topReason = useMemo(() => {
     const counts: Record<string, number> = {};
     returns.forEach(r => { counts[r.reason] = (counts[r.reason] || 0) + 1; });
     let max = 0; let n = '-';
     for(const k in counts) { if(counts[k] > max) { max = counts[k]; n = k; } }
     return n || '-';
  }, [returns]);

  const topType = useMemo(() => {
      const counts: Record<string, number> = {};
      returns.forEach(r => { counts[r.typeLabel || ''] = (counts[r.typeLabel || ''] || 0) + 1; });
      let max = 0; let n = '-';
      for(const k in counts) { if(counts[k] > max) { max = counts[k]; n = k; } }
      return n || '-';
  }, [returns]);

  const avgResolutionTime = useMemo(() => {
     let hrCount = 0;
     let hrTotal = 0;
     returns.forEach(r => {
        if(r.status === 'closed' || r.status === 'rejected') {
           hrTotal += (new Date(r.updatedAt).getTime() - new Date(r.createdAt).getTime()) / (1000 * 60 * 60 * 24);
           hrCount++;
        }
     });
     return hrCount > 0 ? (hrTotal / hrCount).toFixed(1) : '0';
  }, [returns]);

  const pendingRefundTotal = useMemo(() => {
    return returns.filter(r => r.status === 'refund_pending' && r.paymentImpact).reduce((acc, r) => acc + (r.paymentImpact?.refundAmount || 0), 0);
  }, [returns]);

  const handleExportCSV = () => {
    logAction('Exportar solicitudes postventa', 'Postventa', `Se exportaron ${filtered.length} solicitudes`);
    const csvRows = [];
    csvRows.push(['Folio','Fecha','Pedido','Cliente','Teléfono','Correo','Canal','Tipo','Motivo','Producto','SKU','Talla','Color','Estatus','Resolución','Monto Reembolso','Estatus Reembolso','Observaciones'].join(','));
    
    filtered.forEach(r => {
      csvRows.push([
        r.folio,
        new Date(r.createdAt).toLocaleString(),
        r.orderFolio,
        `"${r.customer.name}"`,
        r.customer.phone,
        r.customer.email,
        r.salesChannel || '',
        r.typeLabel,
        `"${r.reason}"`,
        `"${r.product.productName}"`,
        r.product.sku,
        r.product.size || '',
        r.product.color || '',
        r.status,
        r.resolution,
        r.paymentImpact?.refundAmount || 0,
        r.paymentImpact?.refundStatus || '',
        `"${r.notes || ''}"`
      ].join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cambios_devoluciones_zapateria_estrella.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Archivo CSV exportado con éxito');
  };

  const handleOpenPreview = () => {
    logAction('Visualizar reporte de cambios', 'Postventa', `Generó vista previa de cambios y devoluciones`);
    setIsReportPreviewOpen(true);
  };

  const getStatusBadge = (status: ReturnStatus, label?: string) => {
    const map: Record<ReturnStatus, string> = {
      requested: 'bg-blue-100 text-blue-700',
      under_review: 'bg-orange-100 text-orange-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      waiting_product: 'bg-yellow-100 text-yellow-800',
      product_received: 'bg-blue-100 text-blue-800',
      replacement_sent: 'bg-purple-100 text-purple-700',
      ready_for_pickup: 'bg-sky-100 text-sky-700',
      refund_pending: 'bg-orange-100 text-orange-700',
      refunded: 'bg-green-100 text-green-800',
      closed: 'bg-stone-200 text-stone-700',
      incident: 'bg-rose-600 text-white',
    };
    
    const sLabels: Record<ReturnStatus, string> = {
      requested: 'Solicitado',
      under_review: 'En revisión',
      approved: 'Aprobado',
      rejected: 'Rechazado',
      waiting_product: 'Esperando producto',
      product_received: 'Producto recibido',
      replacement_sent: 'Cambio enviado',
      ready_for_pickup: 'Cambio listo para recoger',
      refund_pending: 'Reembolso pendiente',
      refunded: 'Reembolsado',
      closed: 'Cerrado',
      incident: 'Con incidencia',
    };

    return <Badge className={map[status] || 'bg-gray-100 text-gray-700'}>{label || sLabels[status] || status}</Badge>;
  };

  const getResolutionBadge = (resolution: ReturnResolution) => {
     const map = {
        pending: { css: 'bg-soft-gray/20 text-text-gray', label: 'Pendiente' },
        exchange_authorized: { css: 'bg-purple-100 text-purple-700', label: 'Cambio autorizado' },
        refund_authorized: { css: 'bg-sky-100 text-sky-700', label: 'Reembolso autorizado' },
        rejected: { css: 'bg-red-100 text-red-700', label: 'Rechazado' },
        store_credit_authorized: { css: 'bg-emerald-100 text-emerald-700', label: 'Saldo a favor' },
        closed: { css: 'bg-stone-200 text-stone-700', label: 'Cerrado' },
     };
     const conf = map[resolution] || map.pending;
     return <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider inline-block ${conf.css}`}>{conf.label}</div>;
  };

  const getTypeBadge = (type: ReturnType, label?: string) => {
     return <Badge className="bg-soft-gray/10 text-text-gray border border-soft-gray/20 shadow-sm">{label || type}</Badge>;
  }

  const openAction = (req: ReturnRequest, action: string) => {
    setSelectedReturn(req);
    if(action === 'detail') setIsDetailOpen(true);
    if(action === 'review') { if(!canEdit) return toast.error("No tienes permisos."); setIsReviewOpen(true); }
    if(action === 'reject') { if(!canEdit) return toast.error("No tienes permisos."); setIsRejectOpen(true); }
    if(action === 'receive') { setIsReceiveOpen(true); } // Inventory role can do this
    if(action === 'send_rep') { if(!canEdit) return toast.error("No tienes permisos."); setIsSendRepOpen(true); }
    if(action === 'refund') { if(!canEdit) return toast.error("No tienes permisos."); setIsRefundOpen(true); }
    if(action === 'close') { if(!canEdit) return toast.error("No tienes permisos."); setIsCloseOpen(true); }
    if(action === 'incident') { if(!canEdit) return toast.error("No tienes permisos."); setIsIncidentOpen(true); }
  }

  const sendGeneralWhatsApp = (req: ReturnRequest) => {
     const phone = req.customer.phone.replace(/\D/g, '');
     const msg = `Hola ${req.customer.name}, te contactamos de Zapatería Estrella sobre tu solicitud de postventa ${req.folio} relacionada al pedido ${req.orderFolio}. Estatus actual: ${req.status}. Motivo: ${req.reason}.`;
     window.open(`https://wa.me/52${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray tracking-tight display-title">Cambios y devoluciones</h1>
          <p className="text-sm font-medium text-text-gray/60 mt-1">Administra solicitudes postventa relacionadas con cambios de talla, devoluciones y reembolsos.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-xl border-soft-gray" onClick={handleOpenPreview} disabled={!filtered.length}>
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          {canEdit && (
            <Button variant="primary" className="rounded-xl font-bold shadow-sm" onClick={() => setIsNewOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Nueva solicitud
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
         <MetricCard title="Total" value={metrics.total} className="min-h-[110px]" />
         <MetricCard title="Pendientes Rev." value={metrics.underReview} variant="alert" className="min-h-[110px]" />
         <MetricCard title="Aprobadas" value={metrics.approved} variant="positive" className="min-h-[110px]" />
         <MetricCard title="Rechazadas" value={metrics.rejected} variant="critical" className="min-h-[110px]" />
         <MetricCard title="Reembolsos Pen." value={metrics.pendingRefund} variant="alert" className="min-h-[110px]" />
         <MetricCard title="Cambios Proc." value={metrics.exchanging} className="min-h-[110px]" />
         <MetricCard title="Cerradas" value={metrics.closed} className="min-h-[110px]" />
         <MetricCard title="Incidencia" value={metrics.incidents} variant="critical" className="min-h-[110px]" />
      </div>

      <Card className="rounded-[18px]">
        <div className="p-4 border-b border-[rgba(232,226,216,0.9)] bg-soft-gray/5 rounded-t-[18px] space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
             <div className="flex flex-col gap-1.5 lg:col-span-1">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Buscar solicitud</label>
                <div className="relative">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-gray/40" />
                   <Input 
                      placeholder="Folio, pedido, cliente, producto..." 
                      className="pl-9 h-10 w-full rounded-xl"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                   />
                </div>
             </div>
             <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Tipo</label>
                <select className="h-10 px-3 border border-[rgba(232,226,216,0.9)] rounded-xl bg-white text-sm font-medium outline-none text-text-gray" value={filterType} onChange={e => setFilterType(e.target.value as any)}>
                   {types.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
             </div>
             <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Estatus</label>
                <select className="h-10 px-3 border border-[rgba(232,226,216,0.9)] rounded-xl bg-white text-sm font-medium outline-none text-text-gray" value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)}>
                   {statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
             </div>
             <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Resolución</label>
                <select className="h-10 px-3 border border-[rgba(232,226,216,0.9)] rounded-xl bg-white text-sm font-medium outline-none text-text-gray" value={filterResolution} onChange={e => setFilterResolution(e.target.value as any)}>
                   {resolutions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
             </div>
          </div>
          {(filterStatus !== 'all' || filterType !== 'all' || filterResolution !== 'all') && (
             <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[rgba(232,226,216,0.5)]">
                <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
                {filterType !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Tipo: {types.find(s => s.value === filterType)?.label}</Badge>}
                {filterStatus !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Estatus: {statuses.find(s => s.value === filterStatus)?.label}</Badge>}
                {filterResolution !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Resolución: {resolutions.find(s => s.value === filterResolution)?.label}</Badge>}
                <button onClick={() => { setFilterStatus('all'); setFilterType('all'); setFilterResolution('all'); }} className="ml-auto text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
                   Limpiar filtros
                </button>
             </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-soft-gray/5 border-b border-soft-gray text-text-gray/60 uppercase text-xs tracking-wider border-[rgba(232,226,216,0.9)]">
              <tr>
                <th className="px-4 py-4 text-left font-bold">Solicitud</th>
                <th className="px-4 py-4 text-left font-bold">Pedido</th>
                <th className="px-4 py-4 text-left font-bold">Cliente</th>
                <th className="px-4 py-4 text-left font-bold">Tipo & Motivo</th>
                <th className="px-4 py-4 text-left font-bold">Producto</th>
                <th className="px-4 py-4 text-left font-bold">Estatus</th>
                <th className="px-4 py-4 text-left font-bold">Resolución</th>
                <th className="px-4 py-4 text-right font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soft-gray/30 font-medium whitespace-nowrap">
               {filtered.map(req => {
                 return (
                 <tr key={req.id} className="hover:bg-soft-gray/5 transition-colors border-[rgba(232,226,216,0.9)]">
                   <td className="px-4 py-3">
                      <div className="font-bold text-accent">{req.folio}</div>
                      <div className="text-xs text-text-gray/50 mt-0.5">{new Date(req.createdAt).toLocaleString().replace(':00 ', ' ')}</div>
                   </td>
                   <td className="px-4 py-3">
                      <div className="font-bold text-text-gray">{req.orderFolio}</div>
                      <div className="text-[10px] text-text-gray/50 mt-0.5">{req.salesChannel}</div>
                   </td>
                   <td className="px-4 py-3">
                      <div className="truncate w-32">{req.customer.name}</div>
                      <div className="text-xs text-text-gray/50 mt-0.5">{req.customer.phone}</div>
                   </td>
                   <td className="px-4 py-3">
                      <div className="mb-1">{getTypeBadge(req.type, req.typeLabel)}</div>
                      <div className="text-xs text-text-gray/60 truncate w-40" title={req.reason}>{req.reason}</div>
                   </td>
                   <td className="px-4 py-3">
                      <div className="text-xs font-bold text-text-gray truncate w-40" title={req.product.productName}>{req.product.productName}</div>
                      <div className="text-[10px] text-text-gray/50 mt-0.5 flex gap-2">
                         <span className="font-mono bg-soft-gray/10 px-1 rounded">{req.product.sku}</span>
                         {req.product.size && <span>T: {req.product.size}</span>}
                      </div>
                   </td>
                   <td className="px-4 py-3 w-36">
                      {getStatusBadge(req.status)}
                   </td>
                   <td className="px-4 py-3">
                      {getResolutionBadge(req.resolution)}
                   </td>
                   <td className="px-4 py-3 text-right">
                     <div className="flex items-center justify-end gap-1">
                        <button className="p-1 hover:bg-soft-gray/20 rounded-md text-text-gray transition-colors" title="Ver detalle" onClick={() => openAction(req, 'detail')}>
                          <ExternalLink className="w-4 h-4" />
                        </button>
                        
                        {(req.status === 'requested' || req.status === 'under_review') && (
                          <button className="p-1 hover:bg-green-50 text-green-600 rounded-md transition-colors" title="Revisar/Aprobar" onClick={() => openAction(req, 'review')}>
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        {(req.status === 'requested' || req.status === 'under_review') && (
                          <button className="p-1 hover:bg-red-50 text-red-600 rounded-md transition-colors" title="Rechazar" onClick={() => openAction(req, 'reject')}>
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}

                        {(req.status === 'approved' || req.status === 'waiting_product') && (
                           <button className="p-1 hover:bg-blue-50 text-blue-600 rounded-md transition-colors" title="Registrar producto recibido" onClick={() => openAction(req, 'receive')}>
                              <Box className="w-4 h-4" />
                           </button>
                        )}

                        {req.status === 'product_received' && req.resolution === 'exchange_authorized' && (
                           <button className="p-1 hover:bg-purple-50 text-purple-600 rounded-md transition-colors" title="Registrar cambio enviado" onClick={() => openAction(req, 'send_rep')}>
                              <RotateCcw className="w-4 h-4" />
                           </button>
                        )}

                        {(req.status === 'approved' || req.status === 'refund_pending' || req.status === 'product_received') && req.resolution === 'refund_authorized' && (
                           <button className="p-1 hover:bg-emerald-50 text-emerald-600 rounded-md transition-colors" title="Registrar reembolso" onClick={() => openAction(req, 'refund')}>
                              <CreditCard className="w-4 h-4" />
                           </button>
                        )}
                        
                        <button className="p-1 hover:bg-green-50 rounded-md text-green-600 transition-colors" title="Enviar WhatsApp al cliente" onClick={() => sendGeneralWhatsApp(req)}>
                          <MessageCircle className="w-4 h-4" />
                        </button>

                        {req.status !== 'closed' && req.status !== 'rejected' && req.status !== 'incident' && (
                          <button className="p-1 hover:bg-stone-100 rounded-md text-stone-600 transition-colors" title="Cerrar solicitud" onClick={() => openAction(req, 'close')}>
                            <CheckCircle2 className="w-4 h-4 opacity-50" />
                          </button>
                        )}

                        {req.status !== 'closed' && req.status !== 'rejected' && (
                          <button className="p-1 hover:bg-rose-50 rounded-md text-rose-500 transition-colors" title="Registrar incidencia" onClick={() => openAction(req, 'incident')}>
                            <AlertCircle className="w-4 h-4" />
                          </button>
                        )}
                     </div>
                   </td>
                 </tr>
               )})}
               {filtered.length === 0 && (
                 <tr>
                   <td colSpan={8} className="px-6 py-12 text-center text-text-gray/50">
                     <div className="flex flex-col items-center justify-center">
                       <RotateCcw className="w-12 h-12 mb-3 text-soft-gray" />
                       <p className="font-semibold text-lg">No hay solicitudes</p>
                       <p className="text-sm">Intenta ajustar tu búsqueda o filtros.</p>
                     </div>
                   </td>
                 </tr>
               )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modals placeholders for now */}
      {isDetailOpen && selectedReturn && <ReturnModal returnReq={selectedReturn} onClose={() => setIsDetailOpen(false)} />}
      {isNewOpen && <NewReturnModal onClose={() => setIsNewOpen(false)} />}
      {isReviewOpen && selectedReturn && <ReviewReturnModal returnReq={selectedReturn} onClose={() => setIsReviewOpen(false)} />}
      {isRejectOpen && selectedReturn && <RejectReturnModal returnReq={selectedReturn} onClose={() => setIsRejectOpen(false)} />}
      {isReceiveOpen && selectedReturn && <ReceiveProductModal returnReq={selectedReturn} onClose={() => setIsReceiveOpen(false)} />}
      {isSendRepOpen && selectedReturn && <SendReplacementModal returnReq={selectedReturn} onClose={() => setIsSendRepOpen(false)} />}
      {isRefundOpen && selectedReturn && <RefundModal returnReq={selectedReturn} onClose={() => setIsRefundOpen(false)} />}
      {isCloseOpen && selectedReturn && <CloseReturnModal returnReq={selectedReturn} onClose={() => setIsCloseOpen(false)} />}
      {isIncidentOpen && selectedReturn && <ReturnIncidentModal returnReq={selectedReturn} onClose={() => setIsIncidentOpen(false)} />}

      <ReportPreviewModal
        isOpen={isReportPreviewOpen}
        onClose={() => setIsReportPreviewOpen(false)}
        title="Reporte de cambios y devoluciones"
        userName={currentUser?.name}
        onExportCsv={handleExportCSV}
        filters={[
           { label: 'Estatus', value: filterStatus === 'all' ? 'Todos' : statuses.find(s => s.value === filterStatus)?.label || '' },
           { label: 'Tipo', value: filterType === 'all' ? 'Todos' : types.find(t => t.value === filterType)?.label || '' },
           { label: 'Resolución', value: filterResolution === 'all' ? 'Todas' : resolutions.find(r => r.value === filterResolution)?.label || '' },
        ]}
        summary={[
           { label: 'Total', value: metrics.total },
           { label: 'Pendientes Revisión', value: metrics.requested },
           { label: 'Aprobadas', value: metrics.approved },
           { label: 'Rechazadas', value: metrics.rejected },
           { label: 'Reembolsos Pendientes', value: metrics.refundPending },
           { label: 'Cerradas', value: metrics.closed },
        ]}
        columns={[
          { header: 'Solicitud', key: 'folio' },
          { header: 'Pedido', key: 'orderFolio' },
          { header: 'Cliente', key: 'customer', render: (r) => r.customer?.name },
          { header: 'Tipo', key: 'typeLabel' },
          { header: 'Motivo', key: 'reason' },
          { header: 'Producto', key: 'product', render: (r) => r.product?.productName },
          { header: 'Estatus', key: 'status', render: (r) => getStatusBadge(r.status, (typeof r.statusLabel === 'string' ? r.statusLabel : undefined)) },
          { header: 'Resolución', key: 'resolution', render: (r) => getResolutionBadge(r.resolution) }
        ]}
        data={filtered}
      />
    </div>
  );
}
