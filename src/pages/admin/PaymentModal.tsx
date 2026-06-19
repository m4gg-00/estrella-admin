import React, { useState } from 'react';
import { Payment, Order } from '@/types';
import { useStore } from '@/StoreContext';
import { Card, Button, Input, Badge } from '@/components/ui';
import { X, ExternalLink, ShieldCheck, CornerUpLeft, Clock, History, CreditCard } from 'lucide-react';
import { toast } from 'react-toastify';

export function PaymentModal({ payment, onClose, canEdit }: { payment: Payment, onClose: () => void, canEdit: boolean }) {
  const { updatePayment, updateOrder, orders, logAction, currentUser, updateInventory } = useStore();
  const [activeTab, setActiveTab] = useState<'detail'|'refund'|'history'>('detail');
  const [refundAmount, setRefundAmount] = useState(payment.amount.toString());
  const [refundReason, setRefundReason] = useState('');
  const [refundRef, setRefundRef] = useState('');
  const [orderImpact, setOrderImpact] = useState('cancelled'); // cancelled, devuelto, incidencia, none

  const orderRelated = orders.find(o => o.id === payment.orderId || o.folio === payment.orderFolio);

  const handleMarkPaid = () => {
    if (!canEdit) return toast.error("No tienes permisos.");
    const date = new Date().toISOString();
    updatePayment(payment.id, {
      status: 'paid',
      statusLabel: 'Pagado',
      paidAt: date,
      history: [{ date, action: "Pago confirmado manualmente", user: currentUser?.name || 'Sistema' }, ...payment.history]
    });
    if (orderRelated && orderRelated.paymentStatus !== 'Pagado') {
      updateOrder(orderRelated.id, { paymentStatus: 'Pagado', orderStatus: 'Nuevo' }); // Assuming New status goes forward
    }
    logAction('Confirmar pago', 'Pagos', `Se confirmó manual. el pago ${payment.reference}`);
    toast.success('Pago confirmado correctamente.');
    onClose();
  };

  const handleMarkExpired = () => {
    if (!canEdit) return toast.error("No tienes permisos.");
    const date = new Date().toISOString();
    updatePayment(payment.id, {
      status: 'expired',
      statusLabel: 'Expirado',
      history: [{ date, action: "Pago marcado como expirado", user: currentUser?.name || 'Sistema' }, ...payment.history]
    });
    if (orderRelated) {
      updateOrder(orderRelated.id, { paymentStatus: 'Expirado', orderStatus: 'Cancelado' });
      // Logic for inventory returning could go here
    }
    logAction('Expirar pago', 'Pagos', `Se expiró manual. el pago ${payment.reference}`);
    toast.success('Pago expirado.');
    onClose();
  };

  const handleReconcile = () => {
    if (!canEdit) return toast.error("No tienes permisos.");
    const date = new Date().toISOString();
    updatePayment(payment.id, {
      reconciled: true,
      reconciledAt: date,
      reconciledBy: currentUser?.name,
      history: [{ date, action: "Pago conciliado", user: currentUser?.name || 'Sistema' }, ...payment.history]
    });
    logAction('Conciliar pago', 'Pagos', `Se concilió el pago ${payment.reference}`);
    toast.success('Pago conciliado correctamente.');
    onClose();
  };

  const handleRefund = () => {
    if (!canEdit) return toast.error("No tienes permisos.");
    const amt = parseFloat(refundAmount);
    if (isNaN(amt) || amt <= 0 || amt > payment.amount) {
      return toast.error("Monto de reembolso inválido.");
    }
    const isPartial = amt < payment.amount;
    const date = new Date().toISOString();
    updatePayment(payment.id, {
      status: isPartial ? 'partial_refund' : 'refunded',
      statusLabel: isPartial ? 'Reem. Parcial' : 'Reembolsado',
      refund: {
        amount: amt,
        reason: refundReason,
        reference: refundRef,
        date,
        user: currentUser?.name || 'Sistema'
      },
      history: [{ date, action: "Reembolso " + (isPartial?"parcial":"total") + ` $${amt}`, user: currentUser?.name || 'Sistema' }, ...payment.history]
    });

    if (orderRelated && orderImpact !== 'none') {
       if (orderImpact === 'cancelled') updateOrder(orderRelated.id, { paymentStatus: 'Reembolsado', orderStatus: 'Cancelado' });
       if (orderImpact === 'devuelto') updateOrder(orderRelated.id, { paymentStatus: 'Reembolsado', orderStatus: 'Devuelto' });
       if (orderImpact === 'incidencia') updateOrder(orderRelated.id, { paymentStatus: 'Reembolsado', orderStatus: 'Con incidencia' });
    }
    
    logAction('Reembolsar pago', 'Pagos', `Se reembolsó ${amt} del pago ${payment.reference}`);
    toast.success('Reembolso registrado correctamente.');
    onClose();
  };

  const stStyle = getStatusStyle(payment.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <Card className="w-full max-w-2xl bg-white rounded-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-soft-gray flex justify-between items-start bg-soft-gray/5">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-xl font-bold text-text-gray inline-flex items-center">
                Pago {payment.reference}
              </h2>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border ${stStyle.bg} ${stStyle.text}`}>
                 {stStyle.label}
              </span>
            </div>
            <p className="text-sm text-text-gray/60 font-mono">{payment.transactionId || 'Sin ID trans.'}</p>
          </div>
          <button onClick={onClose} className="p-2 bg-soft-gray/30 hover:bg-soft-gray transition-colors rounded-full text-text-gray">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-soft-gray px-6">
          <button className={`py-3 px-4 font-semibold text-sm border-b-2 transition-colors ${activeTab === 'detail' ? 'border-primary text-primary' : 'border-transparent text-text-gray/50 hover:text-text-gray/80'}`} onClick={() => setActiveTab('detail')}>Detalles</button>
          <button className={`py-3 px-4 font-semibold text-sm border-b-2 transition-colors ${activeTab === 'refund' ? 'border-primary text-primary' : 'border-transparent text-text-gray/50 hover:text-text-gray/80'}`} onClick={() => setActiveTab('refund')}>Reembolso</button>
          <button className={`py-3 px-4 font-semibold text-sm border-b-2 transition-colors ${activeTab === 'history' ? 'border-primary text-primary' : 'border-transparent text-text-gray/50 hover:text-text-gray/80'}`} onClick={() => setActiveTab('history')}>Historial</button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'detail' && (
            <div className="space-y-6">
              {/* Resumen */}
              <div className="flex flex-wrap gap-4 items-center bg-primary/5 p-4 rounded-xl border border-primary/20">
                 <div className="flex-1">
                   <p className="text-xs text-primary font-bold uppercase tracking-wider mb-1">Monto Total</p>
                   <p className="text-3xl font-black text-primary">${payment.amount.toLocaleString()} <span className="text-sm font-bold text-primary/70">{payment.currency}</span></p>
                 </div>
                 <div className="text-right">
                   <p className="text-xs text-text-gray/60 font-medium mb-1">Creado: {new Date(payment.createdAt).toLocaleString('es-MX')}</p>
                   {payment.paidAt && <p className="text-xs text-text-gray/60 font-medium">Pagado: {new Date(payment.paidAt).toLocaleString('es-MX')}</p>}
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-text-gray/50 mb-3 flex items-center"><UserIcon /> Datos del Cliente</h3>
                  <div className="bg-soft-gray/10 p-4 rounded-xl space-y-2 border border-soft-gray/30">
                    <p className="font-bold text-text-gray text-sm">{payment.customer.name}</p>
                    <p className="text-sm text-text-gray/80">{payment.customer.email}</p>
                    <p className="text-sm text-text-gray/80">{payment.customer.phone}</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-text-gray/50 mb-3 flex items-center"><PackageIcon /> Pedido Relacionado</h3>
                  <div className="bg-soft-gray/10 p-4 rounded-xl space-y-2 border border-soft-gray/30 flex flex-col items-start">
                    <p className="font-bold text-text-gray text-sm">{payment.orderFolio || payment.orderId}</p>
                    <p className="text-sm text-text-gray/80">Canal: {payment.orderChannel || 'Desconocido'}</p>
                    {orderRelated && (
                      <span className="mt-1 inline-flex text-xs font-bold bg-soft-gray/20 px-2 py-0.5 rounded text-text-gray/80 border border-soft-gray">Estatus Pedido: {orderRelated?.orderStatus}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-text-gray/50 mb-3 flex items-center"><MethodIcon /> Datos del Pago</h3>
                  <div className="space-y-3 p-4 border border-soft-gray/30 rounded-xl">
                     <div className="flex justify-between text-sm"><span className="text-text-gray/60">Método</span><span className="font-bold">{payment.methodLabel}</span></div>
                     <div className="flex justify-between text-sm"><span className="text-text-gray/60">Pasarela</span><span className="font-bold">{payment.gatewayLabel}</span></div>
                     {payment.gatewayResponse && <div className="flex justify-between text-sm"><span className="text-text-gray/60">Respuesta</span><span className="font-medium text-right max-w-[150px]">{payment.gatewayResponse}</span></div>}
                     {payment.expiresAt && <div className="flex justify-between text-sm"><span className="text-text-gray/60">Expira</span><span className="text-red-600 font-bold">{new Date(payment.expiresAt).toLocaleString('es-MX')}</span></div>}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-text-gray/50 mb-3 flex items-center"><ShieldCheck className="w-4 h-4 mr-1"/> Conciliación</h3>
                  <div className="p-4 border border-soft-gray/30 rounded-xl space-y-3">
                     <div className="flex justify-between text-sm items-center">
                       <span className="text-text-gray/60">Estado</span>
                       {payment.reconciled ? <Badge className="bg-emerald-100 text-emerald-800">Conciliado</Badge> : <Badge className="bg-orange-100 text-orange-800">No conciliado</Badge>}
                     </div>
                     {payment.reconciled && (
                       <>
                         <div className="flex justify-between text-sm"><span className="text-text-gray/60">Fecha</span><span className="font-medium">{new Date(payment.reconciledAt!).toLocaleString('es-MX')}</span></div>
                         <div className="flex justify-between text-sm"><span className="text-text-gray/60">Por</span><span className="font-medium truncate ml-2">{payment.reconciledBy}</span></div>
                       </>
                     )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'refund' && (
            <div className="space-y-4">
               {payment.refund ? (
                 <div className="bg-slate-50 p-6 border border-slate-200 rounded-xl space-y-4">
                   <div className="flex items-center gap-2 text-slate-800 font-bold mb-2"><CornerUpLeft className="w-5 h-5"/> Reembolso Aplicado</div>
                   <div className="flex justify-between text-sm"><span className="text-slate-500">Monto</span><span className="font-black text-lg text-slate-800">${payment.refund.amount.toLocaleString()}</span></div>
                   <div className="flex justify-between text-sm"><span className="text-slate-500">Motivo</span><span className="font-bold text-slate-800 text-right">{payment.refund.reason}</span></div>
                   <div className="flex justify-between text-sm"><span className="text-slate-500">Referencia</span><span className="font-medium">{payment.refund.reference}</span></div>
                   <div className="flex justify-between text-sm"><span className="text-slate-500">Fecha</span><span className="font-medium">{new Date(payment.refund.date).toLocaleString('es-MX')}</span></div>
                   <div className="flex justify-between text-sm"><span className="text-slate-500">Autoriza</span><span className="font-medium">{payment.refund.user}</span></div>
                 </div>
               ) : (
                 <div className="space-y-4">
                   {['paid','partial_refund'].includes(payment.status) ? (
                      canEdit ? (
                        <div className="bg-white border text-sm text-text-gray border-soft-gray p-6 rounded-xl space-y-4">
                           <p className="font-bold mb-2">Registrar Reembolso a Cliente</p>
                           <div>
                             <label className="block text-xs font-bold text-text-gray/60 mb-1">Monto a reembolsar ($)</label>
                             <Input type="number" step="0.01" max={payment.amount} value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} className="w-full h-10" />
                           </div>
                           <div>
                             <label className="block text-xs font-bold text-text-gray/60 mb-1">Motivo</label>
                             <Input placeholder="Ej. Cambio solicitado por cliente" value={refundReason} onChange={(e) => setRefundReason(e.target.value)} className="w-full h-10" />
                           </div>
                           <div>
                             <label className="block text-xs font-bold text-text-gray/60 mb-1">Referencia Pasarela / Folio Reembolso</label>
                             <Input placeholder="Folio de operación en pasarela" value={refundRef} onChange={(e) => setRefundRef(e.target.value)} className="w-full h-10" />
                           </div>
                           <div>
                             <label className="block text-xs font-bold text-text-gray/60 mb-1">Impacto en Pedido</label>
                             <select className="w-full h-10 px-3 border border-soft-gray rounded-xl bg-white" value={orderImpact} onChange={(e) => setOrderImpact(e.target.value)}>
                               <option value="cancelled">Marcar pedido como cancelado</option>
                               <option value="devuelto">Marcar pedido como devuelto</option>
                               <option value="incidencia">Marcar pedido con incidencia</option>
                               <option value="none">No cambiar pedido</option>
                             </select>
                           </div>
                           <Button onClick={handleRefund} className="w-full h-10 bg-slate-800 text-white hover:bg-slate-900 rounded-xl" disabled={!refundAmount || !refundReason}>Ejecutar Reembolso</Button>
                        </div>
                      ) : <div className="p-6 bg-orange-50 text-orange-800 rounded-xl text-center">No tienes permisos para registrar reembolsos.</div>
                   ) : (
                     <div className="p-6 border border-soft-gray border-dashed rounded-xl text-center text-text-gray/50 text-sm">
                       Solo se pueden realizar reembolsos de pagos pagados o parcialmente reembolsados.
                     </div>
                   )}
                 </div>
               )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
               {payment.history.map((h, i) => (
                 <div key={i} className="flex gap-4 p-4 hover:bg-soft-gray/5 rounded-xl transition">
                   <div className="w-10 h-10 bg-soft-gray/20 border border-soft-gray rounded-full flex items-center justify-center shrink-0">
                     <History className="w-4 h-4 text-text-gray/50"/>
                   </div>
                   <div className="flex-1">
                     <p className="font-bold text-text-gray text-sm">{h.action}</p>
                     <p className="text-xs text-text-gray/50">{h.user} • {new Date(h.date).toLocaleString('es-MX')}</p>
                   </div>
                 </div>
               ))}
               {payment.history.length === 0 && <p className="text-center text-text-gray/50 text-sm py-6">Sin historial registrado.</p>}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-soft-gray bg-soft-gray/5 flex flex-wrap justify-between items-center gap-2">
          {activeTab === 'detail' && (
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
               {payment.status === 'pending' && canEdit && (
                 <>
                   <Button variant="outline" className="rounded-xl border-emerald-500 text-emerald-700 hover:bg-emerald-50" onClick={handleMarkPaid}>Marcar Pagado</Button>
                   <Button variant="outline" className="rounded-xl border-gray-300 text-gray-700 hover:bg-gray-100" onClick={handleMarkExpired}>Marcar Expirado</Button>
                 </>
               )}
               {['paid', 'partial_refund'].includes(payment.status) && !payment.reconciled && canEdit && (
                 <Button variant="outline" className="rounded-xl border-primary text-primary hover:bg-primary/10" onClick={handleReconcile}>
                   <ShieldCheck className="w-4 h-4 mr-1"/> Conciliar
                 </Button>
               )}
               {payment.reconciled && <span className="font-bold text-xs text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-full flex items-center"><ShieldCheck className="w-4 h-4 mr-1"/> Conciliado</span>}
            </div>
          )}
          <div className="hidden sm:block"></div>
        </div>
      </Card>
    </div>
  );
}

// Helpers
function UserIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
}
function PackageIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
}
function MethodIcon() {
  return <CreditCard className="w-4 h-4 mr-1" />
}
function getStatusStyle(status: string) {
  switch (status) {
    case 'pending': return { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Pendiente' };
    case 'paid': return { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'Pagado' };
    case 'rejected': return { bg: 'bg-red-100', text: 'text-red-800', label: 'Rechazado' };
    case 'expired': return { bg: 'bg-gray-200', text: 'text-gray-800', label: 'Expirado' };
    case 'refunded': return { bg: 'bg-slate-200', text: 'text-slate-800', label: 'Reembolsado' };
    case 'partial_refund': return { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Reem. Parcial' };
    case 'chargeback': return { bg: 'bg-red-200', text: 'text-red-900', label: 'Contracargo' };
    case 'cancelled': return { bg: 'bg-gray-200', text: 'text-gray-800', label: 'Cancelado' };
    default: return { bg: 'bg-gray-100', text: 'text-gray-800', label: status };
  }
}
