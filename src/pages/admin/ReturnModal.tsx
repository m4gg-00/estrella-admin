import React from 'react';
import { ReturnRequest } from '@/types';
import { Card, Button, Badge } from '@/components/ui';
import { X, Printer, Camera } from 'lucide-react';

interface ReturnModalProps {
  returnReq: ReturnRequest;
  onClose: () => void;
}

export function ReturnModal({ returnReq, onClose }: ReturnModalProps) {
  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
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
    const sLabels: Record<string, string> = {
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
    return <Badge className={map[status] || 'bg-gray-100 text-gray-700'}>{sLabels[status] || status}</Badge>;
  };

  const getResolutionBadge = (resolution: string) => {
     const map: Record<string, any> = {
        pending: { css: 'bg-soft-gray/20 text-text-gray', label: 'Pendiente' },
        exchange_authorized: { css: 'bg-purple-100 text-purple-700', label: 'Cambio autorizado' },
        refund_authorized: { css: 'bg-sky-100 text-sky-700', label: 'Reembolso autorizado' },
        rejected: { css: 'bg-red-100 text-red-700', label: 'Rechazado' },
        store_credit_authorized: { css: 'bg-emerald-100 text-emerald-700', label: 'Saldo a favor' },
        closed: { css: 'bg-stone-200 text-stone-700', label: 'Cerrado' },
     };
     const conf = map[resolution] || map.pending;
     return <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${conf.css}`}>{conf.label}</span>;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <Card className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-white shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between p-5 border-b border-soft-gray bg-soft-gray/5">
          <div className="flex flex-col gap-1">
             <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold tracking-tight text-accent flex items-center gap-2">
                   {returnReq.folio}
                   {getStatusBadge(returnReq.status)}
                </h2>
                {getResolutionBadge(returnReq.resolution)}
             </div>
             <div className="text-xs text-text-gray/50 font-medium">Pedido: <span className="font-bold text-accent">{returnReq.orderFolio}</span> • {new Date(returnReq.createdAt).toLocaleString()}</div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="h-8 rounded-xl bg-white" onClick={() => window.print()}>
               <Printer className="w-4 h-4 mr-2" />
               Imprimir
            </Button>
            <button onClick={onClose} className="p-2 hover:bg-soft-gray/20 rounded-full text-text-gray transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 text-sm">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <div className="space-y-6">
                 <div>
                    <h3 className="font-bold text-text-gray uppercase text-xs tracking-wider border-b border-soft-gray pb-2 mb-3">Datos del Pedido y Cliente</h3>
                    <div className="space-y-2 text-text-gray font-medium">
                       <div className="flex justify-between"><span className="text-text-gray/50">Cliente</span> <span>{returnReq.customer.name}</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Teléfono</span> <span>{returnReq.customer.phone}</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Correo</span> <span>{returnReq.customer.email}</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Canal de Venta</span> <span>{returnReq.salesChannel}</span></div>
                    </div>
                 </div>

                 <div>
                    <h3 className="font-bold text-text-gray uppercase text-xs tracking-wider border-b border-soft-gray pb-2 mb-3">Solicitud de Postventa</h3>
                    <div className="space-y-2 text-text-gray font-medium">
                       <div className="flex justify-between"><span className="text-text-gray/50">Tipo</span> <span className="font-bold">{returnReq.typeLabel}</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Motivo</span> <span>{returnReq.reason}</span></div>
                       {returnReq.requestedChange?.newSize && <div className="flex justify-between"><span className="text-text-gray/50">Talla Solicitada</span> <span>{returnReq.requestedChange.newSize}</span></div>}
                       {returnReq.requestedChange?.newColor && <div className="flex justify-between"><span className="text-text-gray/50">Color Solicitado</span> <span>{returnReq.requestedChange.newColor}</span></div>}
                       {returnReq.paymentImpact?.requiresRefund && <div className="flex justify-between"><span className="text-text-gray/50">Monto Reembolso</span> <span className="text-emerald-600 font-bold">${returnReq.paymentImpact.refundAmount.toLocaleString()}</span></div>}
                    </div>
                    {returnReq.notes && (
                       <div className="mt-3 p-3 bg-soft-gray/5 rounded-xl border border-soft-gray/30 text-xs text-text-gray/80">
                          <span className="font-bold block mb-1">Notas del cliente:</span>
                          {returnReq.notes}
                       </div>
                    )}
                 </div>

                 {returnReq.evidence && returnReq.evidence.length > 0 && (
                    <div>
                       <h3 className="font-bold text-text-gray uppercase text-xs tracking-wider border-b border-soft-gray pb-2 mb-3">Evidencia</h3>
                       <div className="flex gap-2 mt-2">
                          {returnReq.evidence.map((ev, i) => (
                             <div key={i} className="w-16 h-16 rounded-lg bg-soft-gray/10 border border-soft-gray/30 flex items-center justify-center overflow-hidden relative group">
                                {ev.url ? <img src={ev.url} alt="Evidencia" className="w-full h-full object-cover" /> : <Camera className="w-6 h-6 text-text-gray/30"/>}
                                <div className="absolute inset-0 bg-primary/80 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer text-white text-[10px] font-bold">Ver</div>
                             </div>
                          ))}
                       </div>
                    </div>
                 )}

                 {returnReq.incident && (
                    <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                       <h3 className="font-bold text-rose-800 uppercase text-xs tracking-wider mb-2">Incidencia Activa</h3>
                       <div className="font-bold text-rose-900 mb-1">{returnReq.incident.type}</div>
                       <p className="text-xs text-rose-800">{returnReq.incident.description}</p>
                       <div className="text-[10px] text-rose-700/70 mt-2 font-medium">Registrado por {returnReq.incident.user} el {new Date(returnReq.incident.date).toLocaleString()}</div>
                    </div>
                 )}
              </div>

              <div>
                 <h3 className="font-bold text-text-gray uppercase text-xs tracking-wider border-b border-soft-gray pb-2 mb-3">Producto Involucrado</h3>
                 <div className="flex gap-3 items-center p-3 rounded-lg border border-soft-gray/30 bg-soft-gray/5 mb-6">
                    <div className="w-12 h-12 rounded-lg bg-white border border-soft-gray flex items-center justify-center shrink-0">
                       <span className="font-bold text-text-gray/40 text-xs">IMG</span>
                    </div>
                    <div className="flex-1">
                       <div className="font-bold text-text-gray line-clamp-2">{returnReq.product.productName}</div>
                       <div className="text-xs text-text-gray/60 font-medium mt-0.5">
                          <span className="font-mono bg-white px-1 border border-soft-gray/20 rounded mr-2">{returnReq.product.sku}</span>
                          {returnReq.product.size && `Talla: ${returnReq.product.size}`} {returnReq.product.color && `· ${returnReq.product.color}`}
                       </div>
                    </div>
                    <div className="text-right shrink-0">
                       <div className="font-bold text-accent">${returnReq.product.unitPrice.toLocaleString()}</div>
                       <div className="text-xs text-text-gray/50">x{returnReq.product.quantity}</div>
                    </div>
                 </div>

                 <div>
                    <h3 className="font-bold text-text-gray uppercase text-xs tracking-wider border-b border-soft-gray pb-2 mb-3">Logística y Recepción</h3>
                    <div className="space-y-2 text-text-gray font-medium">
                       <div className="flex justify-between"><span className="text-text-gray/50">Entrega original</span> <span>{returnReq.logistics?.originalDeliveryMethod}</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Método de retorno</span> <span>{returnReq.logistics?.returnMethod} {returnReq.logistics?.returnBranch && `(${returnReq.logistics.returnBranch})`}</span></div>
                       {returnReq.logistics?.replacementMethod && <div className="flex justify-between"><span className="text-text-gray/50">Método de reemplazo</span> <span>{returnReq.logistics?.replacementMethod}</span></div>}
                    </div>
                 </div>

                 {returnReq.review?.reviewedBy && (
                   <div className="mt-6 p-4 rounded-xl border border-soft-gray/30 bg-soft-gray/5">
                      <h3 className="font-bold text-text-gray uppercase text-xs tracking-wider mb-2">Revisión Interna</h3>
                      <div className="space-y-2 text-text-gray font-medium text-xs">
                         <div className="flex justify-between"><span className="text-text-gray/50">Revisado por</span> <span>{returnReq.review.reviewedBy}</span></div>
                         <div className="flex justify-between"><span className="text-text-gray/50">Decisión</span> <span className="font-bold">{returnReq.review.decision}</span></div>
                         {returnReq.review.rejectionReason && <div className="flex justify-between"><span className="text-text-gray/50">Motivo rechazo</span> <span>{returnReq.review.rejectionReason}</span></div>}
                      </div>
                      {returnReq.review.internalNotes && <div className="mt-2 text-xs italic text-text-gray/70">"{returnReq.review.internalNotes}"</div>}
                   </div>
                 )}

                 <div className="mt-8">
                    <h3 className="font-bold text-text-gray uppercase text-xs tracking-wider border-b border-soft-gray pb-2 mb-4">Historial</h3>
                    <div className="space-y-4 relative before:absolute before:inset-0 before:ml-[5px] before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-soft-gray before:to-transparent">
                      {returnReq.history.map((item, idx) => (
                        <div key={idx} className="relative flex items-center justify-between group is-active pl-6">
                          <div className="absolute left-0 w-3 h-3 rounded-full border-2 border-white bg-soft-gray/40 group-[.is-active]:bg-primary shadow-sm"></div>
                          <div className="w-full bg-soft-gray/5 p-3 rounded-xl border border-soft-gray/30 shadow-sm transition-all duration-200">
                             <div className="font-bold text-text-gray text-xs">{item.action}</div>
                             <div className="flex justify-between items-center mt-1">
                                <div className="text-[10px] text-text-gray/50">{item.user}</div>
                                <div className="text-[10px] font-mono text-text-gray/40">{new Date(item.date).toLocaleDateString()} {new Date(item.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                             </div>
                          </div>
                        </div>
                      ))}
                    </div>
                 </div>

              </div>

           </div>
        </div>
      </Card>
    </div>
  );
}
