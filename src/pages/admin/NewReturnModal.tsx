import React, { useState } from 'react';
import { ReturnRequest, ReturnType } from '@/types';
import { Card, Button, Input } from '@/components/ui';
import { X, Search } from 'lucide-react';
import { useStore } from '@/StoreContext';
import { toast } from 'react-toastify';

interface NewReturnModalProps {
  onClose: () => void;
}

export function NewReturnModal({ onClose }: NewReturnModalProps) {
  const { addReturnRequest, orders, logAction, currentUser, products } = useStore();
  const [step, setStep] = useState(1);
  
  const [orderQuery, setOrderQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  
  const [type, setType] = useState<ReturnType>('exchange_size');
  const [reason, setReason] = useState('No le quedó la talla');
  const [notes, setNotes] = useState('');
  
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const [newSize, setNewSize] = useState('');
  const [refundAmount, setRefundAmount] = useState(0);

  const tLabels: Record<ReturnType, string> = {
      exchange_size: 'Cambio de talla',
      exchange_product: 'Cambio de producto',
      return_refund: 'Devolución con reembolso',
      return_store_credit: 'Devolución con saldo a favor',
      defective_product: 'Producto defectuoso',
      wrong_product: 'Producto equivocado'
  };

  const handleSearchOrder = () => {
     const o = orders.find(x => x.folio.toLowerCase() === orderQuery.toLowerCase() || x.id === orderQuery);
     if (o) {
        setSelectedOrder(o);
        setStep(2);
     } else {
        toast.error("Pedido no encontrado.");
     }
  };

  const handleSave = (e: React.FormEvent) => {
     e.preventDefault();
     if (!selectedProduct) return toast.error("Selecciona un producto.");
     
     const id = `return-${Date.now()}`;
     const folio = `DEV-${Math.floor(10000 + Math.random() * 90000)}`;
     const d = new Date().toISOString();

     const req: ReturnRequest = {
        id,
        folio,
        createdAt: d,
        updatedAt: d,
        orderId: selectedOrder.id,
        orderFolio: selectedOrder.folio,
        salesChannel: 'online_store',
        channelLabel: 'Canal',
        customer: selectedOrder.customer,
        type,
        typeLabel: tLabels[type],
        reason,
        status: 'requested',
        resolution: 'pending',
        product: {
           productId: selectedProduct.productId,
           productName: selectedProduct.name,
           sku: selectedProduct.sku,
           size: selectedProduct.size,
           color: selectedProduct.color,
           quantity: selectedProduct.quantity,
           unitPrice: selectedProduct.price
        },
        requestedChange: type === 'exchange_size' ? { newSize } : {},
        paymentImpact: {
           requiresRefund: type === 'return_refund',
           refundAmount: type === 'return_refund' ? refundAmount : 0,
           refundStatus: ''
        },
        logistics: {
           originalDeliveryMethod: selectedOrder.shipping.method === 'pickup' ? 'pickup' : 'shipping',
           returnMethod: 'customer_dropoff',
           shippingCostResponsibility: 'customer'
        },
        evidence: [],
        history: [
           { date: d, action: 'Solicitud creada', user: currentUser?.name || 'Sistema' }
        ],
        notes
     };

     addReturnRequest(req);
     logAction('Creó solicitud postventa', 'Postventa', `Nueva solicitud ${folio} del pedido ${selectedOrder.folio}.`);
     toast.success("Solicitud creada.");
     onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-5 border-b border-soft-gray bg-soft-gray/5">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-accent">Nueva Solicitud</h2>
            <div className="text-xs text-text-gray/50 font-medium mt-1">Registra un cambio, devolución o incidencia.</div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-soft-gray/20 rounded-full text-text-gray transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
           {step === 1 && (
              <div className="space-y-4">
                 <label className="block text-sm font-bold text-text-gray">Buscar Pedido</label>
                 <div className="flex gap-2">
                    <div className="relative flex-1">
                       <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-gray/40" />
                       <Input 
                          placeholder="Folio de pedido (Ej. PED-000001)..." 
                          className="pl-9 h-10 w-full"
                          value={orderQuery}
                          onChange={e => setOrderQuery(e.target.value)}
                       />
                    </div>
                    <Button variant="primary" onClick={handleSearchOrder} className="rounded-xl px-6">Buscar</Button>
                 </div>
                 
                 <div className="mt-8 border border-soft-gray rounded-xl p-6 text-center text-text-gray/50">
                    Puedes usar <strong>PED-000001</strong> o cualqueir folio existente para crear una nueva solicitud.
                 </div>
              </div>
           )}

           {step === 2 && selectedOrder && (
              <form onSubmit={handleSave} className="space-y-6">
                 
                 <div>
                    <h3 className="text-sm font-bold border-b border-soft-gray pb-2 mb-3">1. Seleccionar Producto</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                       {selectedOrder.items.map((it:any) => (
                          <div 
                             key={it.productId + it.sku} 
                             className={`p-3 rounded-xl border cursor-pointer border-soft-gray transition-colors ${selectedProduct?.sku === it.sku ? 'bg-primary/5 border-primary' : 'hover:bg-soft-gray/5'}`}
                             onClick={() => { setSelectedProduct(it); setRefundAmount(it.price * it.quantity); }}
                          >
                             <div className="font-bold text-sm text-text-gray">{it.name}</div>
                             <div className="text-xs text-text-gray/60">{it.sku} • T: {it.size || '-'}</div>
                             <div className="font-bold text-accent mt-1">${it.price.toLocaleString()} x{it.quantity}</div>
                          </div>
                       ))}
                    </div>
                 </div>

                 {selectedProduct && (
                    <>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                             <h3 className="text-sm font-bold border-b border-soft-gray pb-2 mb-3">2. Motivo y Tipo</h3>
                             <div className="space-y-3">
                                <div>
                                   <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Tipo de Solicitud</label>
                                   <select className="h-10 px-3 w-full border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary" value={type} onChange={e => setType(e.target.value as any)}>
                                      {Object.entries(tLabels).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
                                   </select>
                                </div>
                                <div>
                                   <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Motivo</label>
                                   <select className="h-10 px-3 w-full border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary" value={reason} onChange={e => setReason(e.target.value)}>
                                      <option>No le quedó la talla</option>
                                      <option>Solicita otra talla</option>
                                      <option>Solicita otro color</option>
                                      <option>Solicita otro modelo</option>
                                      <option>Producto defectuoso</option>
                                      <option>Producto equivocado</option>
                                      <option>Producto llegó dañado</option>
                                      <option>Cliente se arrepintió</option>
                                      <option>Otro</option>
                                   </select>
                                </div>
                             </div>
                          </div>

                          <div>
                             <h3 className="text-sm font-bold border-b border-soft-gray pb-2 mb-3">3. Detalles Específicos</h3>
                             <div className="space-y-3">
                                {type === 'exchange_size' && (
                                   <div>
                                      <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Nueva Talla Solicitada</label>
                                      <Input value={newSize} onChange={e => setNewSize(e.target.value)} placeholder="Ej. 25" required />
                                   </div>
                                )}
                                {type === 'return_refund' && (
                                   <div>
                                      <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Monto del Reembolso</label>
                                      <Input type="number" min={1} value={refundAmount} onChange={e => setRefundAmount(Number(e.target.value))} required />
                                   </div>
                                )}
                                <div>
                                   <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Descripción / Notas</label>
                                   <textarea 
                                      className="w-full p-3 border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary resize-none h-16"
                                      value={notes} 
                                      onChange={e => setNotes(e.target.value)} 
                                   />
                                </div>
                             </div>
                          </div>
                       </div>
                    </>
                 )}

                 {selectedProduct && (
                    <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-soft-gray">
                       <Button type="button" variant="outline" className="rounded-xl border-soft-gray" onClick={() => setStep(1)}>Atrás</Button>
                       <Button type="submit" variant="primary" className="rounded-xl font-bold">Crear Solicitud</Button>
                    </div>
                 )}
              </form>
           )}

        </div>
      </Card>
    </div>
  );
}
