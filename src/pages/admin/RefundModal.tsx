import React, { useState } from 'react';
import { ReturnRequest } from '@/types';
import { Card, Button, Input } from '@/components/ui';
import { X, CreditCard } from 'lucide-react';
import { useStore } from '@/StoreContext';
import { toast } from 'react-toastify';

interface RefundModalProps {
  returnReq: ReturnRequest;
  onClose: () => void;
}

export function RefundModal({ returnReq, onClose }: RefundModalProps) {
  const { updateReturnRequest, updateOrderStatus, addPayment, logAction, currentUser, orders } = useStore();
  const [amount, setAmount] = useState(returnReq.paymentImpact?.refundAmount || returnReq.product.unitPrice * returnReq.product.quantity);
  const [method, setMethod] = useState('card_refund');
  const [reference, setReference] = useState('');
  const [orderAction, setOrderAction] = useState('cancel');

  const maxAmount = returnReq.product.unitPrice * returnReq.product.quantity;

  const handleRefund = (e: React.FormEvent) => {
    e.preventDefault();

    if(amount > maxAmount) {
       return toast.error("El monto ingresado no puede superar el costo del producto devuelto.");
    }

    const d = new Date().toISOString();

    updateReturnRequest(returnReq.id, {
       status: 'refunded',
       paymentImpact: {
          requiresRefund: true,
          refundAmount: amount,
          refundStatus: 'refunded',
          paymentReference: reference
       },
       history: [
          { date: d, action: `Reembolso de $${amount} procesado vía ${method}.`, user: currentUser?.name || 'Sistema' },
          ...returnReq.history
       ]
    });

    // Handle Order
    if (orderAction === 'cancel') updateOrderStatus(returnReq.orderId, 'Cancelado');
    if (orderAction === 'returned') updateOrderStatus(returnReq.orderId, 'Devuelto');
    if (orderAction === 'incident') updateOrderStatus(returnReq.orderId, 'Con incidencia');
    
    // Add payment record
    addPayment({
       id: `refund-${Date.now()}`,
       orderId: returnReq.orderId,
       folio: `REF-${Math.floor(1000 + Math.random() * 9000).toString()}`,
       amount: -amount,
       method: method,
       status: 'completed',
       date: d,
       reference: reference || 'REF-REEMBOLSO'
    });

    logAction('Registró reembolso', 'Postventa', `Reembolso de $${amount} en solicitud ${returnReq.folio}.`);
    toast.success("Reembolso registrado correctamente.");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <Card className="w-full max-w-md flex flex-col bg-white shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-5 border-b border-soft-gray bg-amber-50">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                <CreditCard className="w-5 h-5"/>
             </div>
             <div>
                <h2 className="text-lg font-bold tracking-tight text-amber-900">Registrar Reembolso</h2>
                <div className="text-xs text-amber-800/70 font-medium">Folio: {returnReq.folio} • Máx: ${maxAmount.toLocaleString()}</div>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-amber-200 rounded-full text-amber-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleRefund} className="p-6">
           <div className="space-y-4 font-medium text-sm text-text-gray">
              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Monto del Reembolso <span className="text-red-500">*</span></label>
                 <Input type="number" min={1} max={maxAmount} step={0.01} value={amount} onChange={e => setAmount(Number(e.target.value))} required />
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Método <span className="text-red-500">*</span></label>
                 <select className="h-10 px-3 w-full border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amber-500" value={method} onChange={e => setMethod(e.target.value)} required>
                    <option value="card_refund">Reembolso a Tarjeta original</option>
                    <option value="bank_transfer">Transferencia SPEI</option>
                    <option value="mercadopago">MercadoPago</option>
                    <option value="store_credit">Monedero Electrónico</option>
                    <option value="cash">Efectivo en Tienda</option>
                 </select>
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Referencia</label>
                 <Input value={reference} onChange={e => setReference(e.target.value)} placeholder="Ej. T0012933..." />
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Impacto en Pedido Relacionado <span className="text-red-500">*</span></label>
                 <select className="h-10 px-3 w-full border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amber-500" value={orderAction} onChange={e => setOrderAction(e.target.value)} required>
                    <option value="none">No modificar pedido</option>
                    <option value="cancel">Marcar pedido como Cancelado</option>
                    <option value="returned">Marcar pedido como Devuelto</option>
                    <option value="incident">Marcar pedido Con Incidencia</option>
                 </select>
              </div>
           </div>

           <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="outline" className="rounded-xl border-soft-gray" onClick={onClose}>Cancelar</Button>
              <Button type="submit" variant="primary" className="rounded-xl bg-amber-600 hover:bg-amber-700 font-bold border-0 text-white">Procesar Reembolso</Button>
           </div>
        </form>
      </Card>
    </div>
  );
}
