import React, { useState } from 'react';
import { Pickup } from '@/types';
import { Card, Button, Input, Badge } from '@/components/ui';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';
import { useStore } from '@/StoreContext';
import { toast } from 'react-toastify';

interface ValidateDeliveryModalProps {
  pickup: Pickup;
  onClose: () => void;
}

export function ValidateDeliveryModal({ pickup, onClose }: ValidateDeliveryModalProps) {
  const { updatePickup, updateOrderStatus, logAction, currentUser } = useStore();
  const [code, setCode] = useState('');
  const [receivedBy, setReceivedBy] = useState(pickup.customer.name);
  const [phone, setPhone] = useState(pickup.customer.phone);
  const [idType, setIdType] = useState('INE');
  const [idLast4, setIdLast4] = useState('');
  const [notes, setNotes] = useState('');

  const handleValidate = (e: React.FormEvent) => {
    e.preventDefault();

    if (pickup.paymentStatus !== 'paid' && pickup.paymentStatus !== 'Pagado') {
      return toast.error("El pedido no está pagado. No se puede entregar.");
    }
    if (pickup.status === 'cancelled') {
       return toast.error("El pedido está cancelado. No se puede entregar.");
    }
    if (pickup.incident && pickup.incident.status !== 'resolved') {
       return toast.error("El pedido tiene una incidencia activa. Resuélvela antes de entregar.");
    }
    if (code.trim().toUpperCase() !== pickup.pickupCode) {
       return toast.error("El código de recolección es incorrecto.");
    }

    const d = new Date().toISOString();
    updatePickup(pickup.id, {
       status: 'picked_up',
       statusLabel: 'Recogido',
       pickedUpAt: d,
       deliveredBy: currentUser?.name || 'Sistema',
       receivedBy: receivedBy,
       receiverIdType: idType,
       receiverIdLast4: idLast4,
       notes: notes ? (pickup.notes ? `${pickup.notes}\nEntrega: ${notes}` : `Entrega: ${notes}`) : pickup.notes,
       history: [
          { date: d, action: `Pedido entregado a ${receivedBy}`, user: currentUser?.name || 'Sistema' },
          ...pickup.history
       ]
    });
    updateOrderStatus(pickup.orderId, 'Entregado');
    logAction('Validó entrega', 'Recolección', `Pedido ${pickup.orderFolio} entregado a ${receivedBy} en ${pickup.branch.name}.`);
    toast.success("Pedido entregado correctamente.");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <Card className="w-full max-w-md flex flex-col bg-white shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between p-5 border-b border-soft-gray bg-soft-gray/5">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                <CheckCircle2 className="w-5 h-5"/>
             </div>
             <div>
                <h2 className="text-lg font-bold tracking-tight text-accent">Validar Entrega</h2>
                <div className="text-xs text-text-gray/60 font-medium">Folio: {pickup.orderFolio}</div>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-soft-gray/20 rounded-full text-text-gray transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleValidate} className="p-6">
           {pickup.paymentStatus !== 'paid' && pickup.paymentStatus !== 'Pagado' && (
              <div className="mb-4 flex gap-2 items-center p-3 rounded-xl border border-red-200 bg-red-50 text-red-800 text-sm font-semibold">
                 <AlertCircle className="w-5 h-5"/>
                 El pedido no aparece como pagado.
              </div>
           )}

           <div className="space-y-4 font-medium text-sm text-text-gray">
              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Código de Recolección <span className="text-red-500">*</span></label>
                 <Input className="uppercase" placeholder="Ej. REC-1234" value={code} onChange={e => setCode(e.target.value.toUpperCase())} required autoFocus />
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Nombre de quien recibe <span className="text-red-500">*</span></label>
                 <Input placeholder="Nombre completo" value={receivedBy} onChange={e => setReceivedBy(e.target.value)} required />
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Identificación</label>
                 <div className="flex gap-2">
                    <select className="h-10 px-3 border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary w-1/2" value={idType} onChange={e => setIdType(e.target.value)}>
                       <option value="INE">INE</option>
                       <option value="Licencia">Licencia</option>
                       <option value="Pasaporte">Pasaporte</option>
                       <option value="Credencial escolar">Cred. Escolar</option>
                       <option value="Otro">Otro</option>
                    </select>
                    <Input className="w-1/2" placeholder="Últimos 4 dígitos" maxLength={4} value={idLast4} onChange={e => setIdLast4(e.target.value.replace(/\D/g, ''))} />
                 </div>
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Persona que entrega</label>
                 <Input value={currentUser?.name || 'Sistema'} disabled className="bg-soft-gray/10" />
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Observaciones (Opcional)</label>
                 <Input placeholder="Notas sobre la entrega..." value={notes} onChange={e => setNotes(e.target.value)} />
              </div>
           </div>

           <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="outline" className="rounded-xl border-soft-gray" onClick={onClose}>Cancelar</Button>
              <Button type="submit" variant="primary" className="rounded-xl bg-green-600 hover:bg-green-700 font-bold">Marcar como Entregado</Button>
           </div>
        </form>
      </Card>
    </div>
  );
}
