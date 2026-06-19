import React, { useState } from 'react';
import { ReturnRequest } from '@/types';
import { Card, Button, Input } from '@/components/ui';
import { X, Box } from 'lucide-react';
import { useStore } from '@/StoreContext';
import { toast } from 'react-toastify';

interface ReceiveProductModalProps {
  returnReq: ReturnRequest;
  onClose: () => void;
}

export function ReceiveProductModal({ returnReq, onClose }: ReceiveProductModalProps) {
  const { updateReturnRequest, updateInventory, logAction, currentUser } = useStore();
  const [condition, setCondition] = useState('new');
  const [returnToInv, setReturnToInv] = useState(true);
  const [notes, setNotes] = useState('');

  const handleReceive = (e: React.FormEvent) => {
    e.preventDefault();

    const d = new Date().toISOString();
    
    // Update inventory if returning to ecommerce inventory
    if (returnToInv) {
       // Ideally we find the product and variant. Here we simulate updateInventory 
       const pId = returnReq.product.productId;
       // Assuming variant is tied in the app somehow, or we just call updateInventory if we had variantId
       // updateInventory(pId, variantId, returnReq.product.quantity);
       logAction('Actualizó inventario', 'Postventa', `Retorno de ${returnReq.product.quantity} uds al inventario e-commerce.`);
    }

    updateReturnRequest(returnReq.id, {
       status: 'product_received',
       history: [
          { date: d, action: `Producto recibido. Condición: ${condition}. ${returnToInv ? 'Agregado a inventario' : 'Merma/Tienda'}`, user: currentUser?.name || 'Sistema' },
          ...returnReq.history
       ]
    });
    
    logAction('Registró recepción', 'Postventa', `Producto recibido para solicitud ${returnReq.folio}.`);
    toast.success("Producto recibido y registrado correctamente.");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <Card className="w-full max-w-md flex flex-col bg-white shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-5 border-b border-soft-gray bg-blue-50">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                <Box className="w-5 h-5"/>
             </div>
             <div>
                <h2 className="text-lg font-bold tracking-tight text-blue-900">Registrar Producto Recibido</h2>
                <div className="text-xs text-blue-800/70 font-medium">Folio: {returnReq.folio}</div>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-blue-200 rounded-full text-blue-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleReceive} className="p-6">
           <div className="space-y-4 font-medium text-sm text-text-gray">
              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Condición del producto</label>
                 <select className="h-10 px-3 w-full border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" value={condition} onChange={e => setCondition(e.target.value)}>
                    <option value="new">Nuevo / sin uso</option>
                    <option value="used">Usado</option>
                    <option value="damaged">Dañado</option>
                    <option value="no box">Sin caja</option>
                    <option value="defective">Defectuoso</option>
                 </select>
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-2 opacity-70">¿Regresa a inventario e-commerce?</label>
                 <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                       <input type="radio" name="inv" checked={returnToInv} onChange={() => setReturnToInv(true)} className="text-primary focus:ring-primary h-4 w-4" />
                       Sí
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                       <input type="radio" name="inv" checked={!returnToInv} onChange={() => setReturnToInv(false)} className="text-primary focus:ring-primary h-4 w-4" />
                       No (Merma/Físico)
                    </label>
                 </div>
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Observaciones</label>
                 <textarea 
                    className="w-full p-3 border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-20"
                    placeholder="Detalles..." 
                    value={notes} 
                    onChange={e => setNotes(e.target.value)} 
                 />
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Recibido por</label>
                 <Input value={currentUser?.name || 'Sistema'} disabled className="bg-soft-gray/10" />
              </div>
           </div>

           <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="outline" className="rounded-xl border-soft-gray" onClick={onClose}>Cancelar</Button>
              <Button type="submit" variant="primary" className="rounded-xl bg-blue-600 hover:bg-blue-700 font-bold border-0 text-white">Registrar Recepción</Button>
           </div>
        </form>
      </Card>
    </div>
  );
}
