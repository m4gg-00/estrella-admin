import React, { useState } from 'react';
import { ReturnRequest } from '@/types';
import { Card, Button, Input } from '@/components/ui';
import { X, Send, Store } from 'lucide-react';
import { useStore } from '@/StoreContext';
import { toast } from 'react-toastify';

interface SendReplacementModalProps {
  returnReq: ReturnRequest;
  onClose: () => void;
}

export function SendReplacementModal({ returnReq, onClose }: SendReplacementModalProps) {
  const { updateReturnRequest, logAction, currentUser, updateInventory } = useStore();
  const [method, setMethod] = useState<'ship' | 'pickup'>('ship');
  
  // ship
  const [carrier, setCarrier] = useState('Estafeta');
  const [tracking, setTracking] = useState('');
  
  // pickup
  const [branch, setBranch] = useState('Sucursal Centro');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();

    const d = new Date().toISOString();

    // Deduct inventory for replacement (Simulated)
    // updateInventory(returnReq.requestedChange?.newProductId, newVariantId, -1);
    
    if (method === 'ship') {
       updateReturnRequest(returnReq.id, {
          status: 'replacement_sent',
          history: [
             { date: d, action: `Cambio enviado vía ${carrier}. Guía: ${tracking}.`, user: currentUser?.name || 'Sistema' },
             ...returnReq.history
          ]
       });
       logAction('Registró envío de cambio', 'Postventa', `Nuevo producto enviado en solicitud ${returnReq.folio}.`);
       toast.success("Envío de producto registrado.");
    } else {
       updateReturnRequest(returnReq.id, {
          status: 'ready_for_pickup',
          history: [
             { date: d, action: `Cambio listo para recoger en ${branch}.`, user: currentUser?.name || 'Sistema' },
             ...returnReq.history
          ]
       });
       logAction('Registró cambio en sucursal', 'Postventa', `Cambio listo para recoger en ${branch}.`);
       toast.success("Producto listo para recolección.");
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <Card className="w-full max-w-md flex flex-col bg-white shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-5 border-b border-soft-gray bg-purple-50">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                <Send className="w-5 h-5"/>
             </div>
             <div>
                <h2 className="text-lg font-bold tracking-tight text-purple-900">Entregar Cambio</h2>
                <div className="text-xs text-purple-800/70 font-medium">Folio: {returnReq.folio}</div>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-purple-200 rounded-full text-purple-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSend} className="p-6">
           <div className="space-y-4 font-medium text-sm text-text-gray">
              <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer bg-soft-gray/5 border border-soft-gray p-3 rounded-xl flex-1">
                     <input type="radio" checked={method === 'ship'} onChange={() => setMethod('ship')} className="text-primary focus:ring-primary h-4 w-4" />
                     <Send className="w-4 h-4" />
                     Enviar Paquetería
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer bg-soft-gray/5 border border-soft-gray p-3 rounded-xl flex-1">
                     <input type="radio" checked={method === 'pickup'} onChange={() => setMethod('pickup')} className="text-primary focus:ring-primary h-4 w-4" />
                     <Store className="w-4 h-4" />
                     Recoger Tienda
                  </label>
               </div>

              {method === 'ship' && (
                 <>
                    <div>
                       <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Paquetería <span className="text-red-500">*</span></label>
                       <select className="h-10 px-3 w-full border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-purple-500" value={carrier} onChange={e => setCarrier(e.target.value)} required>
                          <option value="Estafeta">Estafeta</option>
                          <option value="FedEx">FedEx</option>
                          <option value="DHL">DHL</option>
                          <option value="Redpack">Redpack</option>
                          <option value="Servicio Local">Servicio de Entrega Local</option>
                       </select>
                    </div>

                    <div>
                       <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Número de Guía</label>
                       <Input value={tracking} onChange={e => setTracking(e.target.value)} placeholder="Ej. 1Z99999..." required />
                    </div>
                 </>
              )}

              {method === 'pickup' && (
                 <div>
                    <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Sucursal <span className="text-red-500">*</span></label>
                    <select className="h-10 px-3 w-full border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-purple-500" value={branch} onChange={e => setBranch(e.target.value)} required>
                       <option value="Sucursal Centro">Sucursal Centro</option>
                       <option value="Sucursal Norte">Sucursal Norte</option>
                       <option value="Sucursal Sur">Sucursal Sur</option>
                    </select>
                 </div>
              )}
              
           </div>

           <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="outline" className="rounded-xl border-soft-gray" onClick={onClose}>Cancelar</Button>
              <Button type="submit" variant="primary" className="rounded-xl bg-purple-600 hover:bg-purple-700 font-bold border-0 text-white">Registrar {method === 'ship' ? 'Envío' : 'Recolección'}</Button>
           </div>
        </form>
      </Card>
    </div>
  );
}
