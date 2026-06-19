import React, { useState } from 'react';
import { useStore } from '@/StoreContext';
import { Card, Button, Input } from '@/components/ui';
import { X, Check } from 'lucide-react';
import { toast } from 'react-toastify';
import { Payment } from '@/types';

export function ManualPaymentModal({ onClose }: { onClose: () => void }) {
  const { orders, addPayment, updateOrder, logAction, currentUser } = useStore();
  const [orderQuery, setOrderQuery] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('manual');
  const [gateway, setGateway] = useState('manual');
  const [reference, setReference] = useState('');
  const [date, setDate] = useState(new Date().toISOString().substring(0, 16));
  const [notes, setNotes] = useState('');

  const selectedOrder = orders.find(o => o.folio?.toLowerCase() === orderQuery.toLowerCase() || o.id.toLowerCase() === orderQuery.toLowerCase());

  const handleSubmit = () => {
    if(!selectedOrder) return toast.error("El pedido no existe.");
    const amt = parseFloat(amount);
    if(isNaN(amt) || amt <= 0) return toast.error("Monto inválido");
    
    const paymentId = `payment-manual-${Date.now()}`;
    const newPayment: Payment = {
       id: paymentId,
       reference: reference || `REF-${Date.now()}`,
       orderId: selectedOrder.id,
       orderFolio: selectedOrder.folio,
       orderChannel: selectedOrder.salesChannel,
       customer: {
         name: selectedOrder.customer.name,
         phone: selectedOrder.customer.phone,
         email: selectedOrder.customer.email
       },
       amount: amt,
       currency: 'MXN',
       method: method as any,
       methodLabel: getMethodLabel(method),
       gateway: gateway as any,
       gatewayLabel: getGatewayLabel(gateway),
       status: 'paid',
       statusLabel: 'Pagado',
       createdAt: new Date().toISOString(),
       paidAt: new Date(date).toISOString(),
       reconciled: false,
       notes,
       history: [{ date: new Date().toISOString(), action: 'Pago manual registrado', user: currentUser?.name || 'Sistema' }]
    };

    addPayment(newPayment);
    if(selectedOrder.paymentStatus !== 'Pagado') {
       updateOrder(selectedOrder.id, { paymentStatus: 'Pagado', orderStatus: 'Nuevo' });
    }
    
    logAction('Pago manual', 'Pagos', `Se registró pago manual para pedido ${selectedOrder.folio || selectedOrder.id}`);
    toast.success('Pago manual registrado exitosamente.');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <Card className="w-full max-w-lg bg-white rounded-2xl shadow-xl flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-soft-gray flex justify-between items-center bg-soft-gray/5">
          <h2 className="text-xl font-bold text-text-gray">Registrar Pago Manual</h2>
          <button onClick={onClose} className="p-2 bg-soft-gray/30 hover:bg-soft-gray transition-colors rounded-full text-text-gray">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
           <div>
             <label className="block text-xs font-bold text-text-gray/60 mb-1">Folio o ID de Pedido Relacionado</label>
             <Input placeholder="Ej. PED-000123" value={orderQuery} onChange={e => setOrderQuery(e.target.value)} className="w-full h-10" />
             {selectedOrder ? (
               <p className="text-emerald-600 text-xs font-bold mt-1 inline-flex items-center"><Check className="w-3 h-3 mr-1"/> Pedido encontrado: {selectedOrder.customer.name}</p>
             ) : orderQuery ? (
               <p className="text-red-600 text-xs font-medium mt-1">Pedido no encontrado</p>
             ) : null}
           </div>

           <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-text-gray/60 mb-1">Monto ($)</label>
                <Input type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} className="w-full h-10" />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/60 mb-1">Fecha de Pago</label>
                <Input type="datetime-local" value={date} onChange={e => setDate(e.target.value)} className="w-full h-10" />
              </div>
           </div>

           <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-text-gray/60 mb-1">Método</label>
                <select className="w-full h-10 px-3 border border-soft-gray rounded-xl bg-white" value={method} onChange={e => setMethod(e.target.value)}>
                  <option value="card">Tarjeta</option>
                  <option value="spei">SPEI</option>
                  <option value="transfer">Transferencia</option>
                  <option value="payment_link">Link de pago</option>
                  <option value="cash_reference">Pago referenciado</option>
                  <option value="manual">Manual</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/60 mb-1">Pasarela</label>
                <select className="w-full h-10 px-3 border border-soft-gray rounded-xl bg-white" value={gateway} onChange={e => setGateway(e.target.value)}>
                  <option value="mercado_pago">Mercado Pago</option>
                  <option value="stripe">Stripe</option>
                  <option value="openpay">Openpay</option>
                  <option value="conekta">Conekta</option>
                  <option value="manual">Manual</option>
                </select>
              </div>
           </div>

           <div>
             <label className="block text-xs font-bold text-text-gray/60 mb-1">Referencia / Comprobante Múltiple</label>
             <Input placeholder="Opcional. Ej. CLAVE RASTREO" value={reference} onChange={e => setReference(e.target.value)} className="w-full h-10" />
           </div>

           <div>
             <label className="block text-xs font-bold text-text-gray/60 mb-1">Observaciones</label>
             <textarea className="w-full border border-soft-gray p-3 rounded-xl min-h-[80px]" placeholder="Notas internas..." value={notes} onChange={e => setNotes(e.target.value)}></textarea>
           </div>
        </div>
        <div className="p-4 border-t border-soft-gray bg-soft-gray/5 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} className="rounded-xl border-soft-gray">Cancelar</Button>
          <Button onClick={handleSubmit} className="rounded-xl bg-primary text-white hover:bg-primary/90" disabled={!selectedOrder || !amount}>Registrar Pago</Button>
        </div>
      </Card>
    </div>
  )
}

function getMethodLabel(val: string) {
  const l:any = { card: "Tarjeta", spei: "SPEI", transfer: "Transferencia", payment_link: "Link de pago", cash_reference: "Pago referenciado", manual: "Manual" };
  return l[val] || val;
}
function getGatewayLabel(val: string) {
  const g:any = { mercado_pago: "Mercado Pago", stripe: "Stripe", openpay: "Openpay", conekta: "Conekta", manual: "Manual" };
  return g[val] || val;
}
