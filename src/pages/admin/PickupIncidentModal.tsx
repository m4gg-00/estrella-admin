import React, { useState } from 'react';
import { Pickup } from '@/types';
import { Card, Button, Input } from '@/components/ui';
import { X, AlertTriangle } from 'lucide-react';
import { useStore } from '@/StoreContext';
import { toast } from 'react-toastify';

interface PickupIncidentModalProps {
  pickup: Pickup;
  onClose: () => void;
}

export function PickupIncidentModal({ pickup, onClose }: PickupIncidentModalProps) {
  const { updatePickup, updateOrderStatus, logAction, currentUser } = useStore();
  const [type, setType] = useState('Cliente no localizado');
  const [description, setDescription] = useState('');

  const types = [
    'Cliente no localizado',
    'Cliente solicita cambio de sucursal',
    'Producto no localizado',
    'Producto equivocado',
    'Pedido no pagado',
    'Código incorrecto',
    'Cliente no presenta identificación',
    'Recolección vencida',
    'Otro'
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const d = new Date().toISOString();
    updatePickup(pickup.id, {
       status: 'incident',
       statusLabel: 'Con incidencia',
       incident: {
          type,
          description,
          date: d,
          user: currentUser?.name || 'Sistema',
          status: 'active'
       },
       history: [
          { date: d, action: `Incidencia registrada: ${type}`, user: currentUser?.name || 'Sistema' },
          ...pickup.history
       ]
    });
    updateOrderStatus(pickup.orderId, 'Con incidencia');
    logAction('Registró incidencia', 'Recolección', `Incidencia en pedido ${pickup.orderFolio}: ${type}`);
    toast.success("Incidencia registrada correctamente.");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <Card className="w-full max-w-md flex flex-col bg-white shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between p-5 border-b border-soft-gray bg-rose-50">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600">
                <AlertTriangle className="w-5 h-5"/>
             </div>
             <div>
                <h2 className="text-lg font-bold tracking-tight text-rose-900">Registrar Incidencia</h2>
                <div className="text-xs text-rose-800/70 font-medium">Folio: {pickup.orderFolio}</div>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-rose-200 rounded-full text-rose-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6">
           <div className="space-y-4 font-medium text-sm text-text-gray">
              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Tipo de Incidencia <span className="text-red-500">*</span></label>
                 <select className="h-10 px-3 w-full border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-rose-500" value={type} onChange={e => setType(e.target.value)} required>
                    {types.map(t => <option key={t} value={t}>{t}</option>)}
                 </select>
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Descripción de la incidencia <span className="text-red-500">*</span></label>
                 <textarea 
                    className="w-full p-3 border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none h-24"
                    placeholder="Detalles de lo sucedido..." 
                    value={description} 
                    onChange={e => setDescription(e.target.value)} 
                    required 
                 />
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Responsable</label>
                 <Input value={currentUser?.name || 'Sistema'} disabled className="bg-soft-gray/10" />
              </div>
           </div>

           <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="outline" className="rounded-xl border-soft-gray" onClick={onClose}>Cancelar</Button>
              <Button type="submit" variant="primary" className="rounded-xl bg-rose-600 hover:bg-rose-700 font-bold">Registrar Incidencia</Button>
           </div>
        </form>
      </Card>
    </div>
  );
}
