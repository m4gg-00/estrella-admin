import React, { useState } from 'react';
import { Shipment } from '@/types';
import { Card, Button, Input } from '@/components/ui';
import { X, AlertCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { useStore } from '@/StoreContext';

export function IncidentModal({ shipment, onClose }: { shipment: Shipment, onClose: () => void }) {
  const { updateShipment, updateOrderStatus, logAction, currentUser } = useStore();
  
  const [type, setType] = useState('Dirección incompleta');
  const [description, setDescription] = useState('');
  
  const incidentTypes = [
     'Dirección incompleta',
     'Cliente no localizado',
     'Paquete dañado',
     'Paquetería retrasada',
     'Intento de entrega fallido',
     'Producto equivocado',
     'Guía incorrecta',
     'Otro'
  ];

  const handleSave = () => {
    if(!description) return toast.error("La descripción es requerida.");

    const incidentData = {
       type,
       description,
       user: currentUser?.name || 'Sistema',
       date: new Date().toISOString(),
       status: 'Abierta'
    };

    updateShipment(shipment.id, {
        status: 'incident',
        statusLabel: 'Con incidencia',
        incident: incidentData,
        history: [{ date: new Date().toISOString(), action: `Incidencia: ${type}`, user: currentUser?.name || 'Sistema' }, ...shipment.history]
    });
    
    updateOrderStatus(shipment.orderId, 'Con incidencia');
    logAction('Incidencia registrada', 'Envíos', `Se registró incidencia (${type}) en envío para pedido ${shipment.orderFolio || shipment.orderId}`);
    
    toast.success('Incidencia registrada correctamente.');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <Card className="w-full max-w-lg bg-white rounded-2xl shadow-xl flex flex-col">
        <div className="p-6 border-b border-rose-200 flex justify-between items-center bg-rose-50">
          <h2 className="text-xl font-bold text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" /> Registrar Incidencia
          </h2>
          <button onClick={onClose} className="p-2 bg-rose-100 hover:bg-rose-200 transition-colors rounded-full text-rose-800">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto space-y-4">
           
           <p className="text-sm font-medium text-text-gray/80 mb-2">Se registrará una incidencia para el envío del pedido <strong className="text-text-gray">{shipment.orderFolio || shipment.orderId}</strong>.</p>

           <div>
              <label className="block text-xs font-bold text-text-gray/60 mb-1">Tipo de incidencia</label>
              <select className="w-full h-10 px-3 border border-soft-gray rounded-xl bg-white font-medium" value={type} onChange={e => setType(e.target.value)}>
                {incidentTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
           </div>

           <div>
             <label className="block text-xs font-bold text-text-gray/60 mb-1">Descripción detallada</label>
             <textarea 
               className="w-full border border-soft-gray p-3 rounded-xl min-h-[120px]" 
               placeholder="Menciona detalles de la incidencia..." 
               value={description} 
               onChange={e => setDescription(e.target.value)}
             />
           </div>

        </div>
        <div className="p-4 border-t border-soft-gray bg-soft-gray/5 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} className="rounded-xl border-soft-gray">Cancelar</Button>
          <Button onClick={handleSave} className="rounded-xl bg-rose-600 text-white hover:bg-rose-700">Registrar Incidencia</Button>
        </div>
      </Card>
    </div>
  )
}
