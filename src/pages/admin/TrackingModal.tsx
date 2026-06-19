import React, { useState } from 'react';
import { Shipment } from '@/types';
import { Card, Button, Input } from '@/components/ui';
import { X } from 'lucide-react';
import { toast } from 'react-toastify';
import { useStore } from '@/StoreContext';

export function TrackingModal({ shipment, onClose }: { shipment: Shipment, onClose: () => void }) {
  const { updateShipment, updateOrderStatus, logAction, currentUser } = useStore();
  
  const [carrier, setCarrier] = useState(shipment.carrier);
  const [trackingNumber, setTrackingNumber] = useState(shipment.trackingNumber || '');
  const [shippingCost, setShippingCost] = useState(shipment.shippingCost || 0);
  const [chargedToCustomer, setChargedToCustomer] = useState(shipment.chargedToCustomer || 0);
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState(shipment.estimatedDeliveryDate || '');
  
  const [weight, setWeight] = useState(shipment.packageInfo?.weightKg || '');
  const [length, setLength] = useState(shipment.packageInfo?.lengthCm || '');
  const [width, setWidth] = useState(shipment.packageInfo?.widthCm || '');
  const [height, setHeight] = useState(shipment.packageInfo?.heightCm || '');
  const [packageType, setPackageType] = useState(shipment.packageInfo?.packageType || '');
  
  const [notes, setNotes] = useState(shipment.notes || '');
  const [status, setStatus] = useState<any>(shipment.status);

  const statuses:any = {
    pending_preparation: 'Pendiente de preparación',
    preparing: 'En preparación',
    label_pending: 'Guía pendiente',
    label_created: 'Guía generada',
    picked_up: 'Recolectado',
    in_transit: 'En tránsito',
    delivered: 'Entregado',
    failed_delivery: 'Entrega fallida',
    returned_to_origin: 'Devuelto a origen',
    cancelled: 'Cancelado',
    incident: 'Con incidencia'
  };

  const carriers:any = {
    estafeta: 'Estafeta',
    dhl: 'DHL',
    fedex: 'FedEx',
    paquetexpress: 'Paquetexpress',
    redpack: 'Redpack',
    '99minutos': '99 Minutos',
    correos_mexico: 'Correos de México',
    local_delivery: 'Entrega local',
    manual: 'Manual',
    unassigned: 'Sin asignar'
  };

  const handleSave = () => {
    let updateData: Partial<Shipment> = {
       carrier,
       carrierLabel: carriers[carrier],
       trackingNumber,
       shippingCost: Number(shippingCost),
       chargedToCustomer: Number(chargedToCustomer),
       status,
       statusLabel: statuses[status],
       packageInfo: {
          weightKg: Number(weight) || undefined,
          lengthCm: Number(length) || undefined,
          widthCm: Number(width) || undefined,
          heightCm: Number(height) || undefined,
          packageType
       },
       notes
    };

    if (estimatedDeliveryDate) {
       updateData.estimatedDeliveryDate = estimatedDeliveryDate;
    }

    if (status === 'delivered' && shipment.status !== 'delivered') {
       updateData.deliveredAt = new Date().toISOString();
       updateOrderStatus(shipment.orderId, 'Entregado');
    }
    if (status === 'in_transit' && shipment.status !== 'in_transit' && !shipment.shippedAt) {
       updateData.shippedAt = new Date().toISOString();
       updateOrderStatus(shipment.orderId, 'Enviado');
    }
    if (status === 'returned_to_origin') {
       updateOrderStatus(shipment.orderId, 'Devuelto');
    }
    if (status === 'incident') {
       updateOrderStatus(shipment.orderId, 'Con incidencia');
    }

    if(trackingNumber && !shipment.trackingNumber && status !== 'in_transit' && status !== 'delivered') {
        updateData.status = 'label_created';
        updateData.statusLabel = 'Guía generada';
        updateData.history = [{ date: new Date().toISOString(), action: 'Guía registrada', user: currentUser?.name || 'Sistema' }, ...shipment.history];
    } else {
        let msgAction = 'Se actualizó registro de envío';
        if(status !== shipment.status) msgAction = `Cambió estatus a ${statuses[status]}`;
        updateData.history = [{ date: new Date().toISOString(), action: msgAction, user: currentUser?.name || 'Sistema' }, ...shipment.history];
    }

    updateShipment(shipment.id, updateData);
    logAction('Actualización de envío', 'Envíos', `Envío actualizado para pedido ${shipment.orderFolio || shipment.orderId}`);
    toast.success(trackingNumber && !shipment.trackingNumber ? 'Guía registrada correctamente.' : 'Envío actualizado.');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <Card className="w-full max-w-2xl bg-white rounded-2xl shadow-xl flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-soft-gray flex justify-between items-center bg-soft-gray/5">
          <h2 className="text-xl font-bold text-text-gray">Actualizar Seguimiento</h2>
          <button onClick={onClose} className="p-2 bg-soft-gray/30 hover:bg-soft-gray transition-colors rounded-full text-text-gray">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-text-gray/60 mb-1">Estatus</label>
                <select className="w-full h-10 px-3 border border-soft-gray rounded-xl bg-white font-medium" value={status} onChange={e => setStatus(e.target.value)}>
                  {Object.keys(statuses).map(k => <option key={k} value={k}>{statuses[k]}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/60 mb-1">Paquetería</label>
                <select className="w-full h-10 px-3 border border-soft-gray rounded-xl bg-white font-medium" value={carrier} onChange={e => setCarrier(e.target.value as any)}>
                  {Object.keys(carriers).map(k => <option key={k} value={k}>{carriers[k]}</option>)}
                </select>
              </div>
           </div>

           <div>
              <label className="block text-xs font-bold text-text-gray/60 mb-1">Número de Guía / Tracking</label>
              <Input placeholder="Ej. EST123456789" value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} className="w-full h-10 font-mono tracking-wide" />
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-text-gray/60 mb-1">Costo Envío ($)</label>
                <Input type="number" step="0.01" value={shippingCost} onChange={e => setShippingCost(Number(e.target.value))} className="w-full h-10" />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/60 mb-1">Costo Cobrado ($)</label>
                <Input type="number" step="0.01" value={chargedToCustomer} onChange={e => setChargedToCustomer(Number(e.target.value))} className="w-full h-10" />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/60 mb-1">Fecha Entrega Est.</label>
                <Input type="date" value={estimatedDeliveryDate ? estimatedDeliveryDate.split('T')[0] : ''} onChange={e => setEstimatedDeliveryDate(e.target.value)} className="w-full h-10" />
              </div>
           </div>

           <div>
              <h3 className="text-xs font-bold text-text-gray/60 mb-3 border-b border-soft-gray/30 pb-1">Información de Empaque (Opcional)</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                 <div>
                    <label className="block text-[10px] uppercase text-text-gray/60 mb-1">Peso (kg)</label>
                    <Input type="number" step="0.1" value={weight} onChange={e => setWeight(e.target.value)} className="w-full h-8 text-sm" />
                 </div>
                 <div>
                    <label className="block text-[10px] uppercase text-text-gray/60 mb-1">Largo (cm)</label>
                    <Input type="number" value={length} onChange={e => setLength(e.target.value)} className="w-full h-8 text-sm" />
                 </div>
                 <div>
                    <label className="block text-[10px] uppercase text-text-gray/60 mb-1">Ancho (cm)</label>
                    <Input type="number" value={width} onChange={e => setWidth(e.target.value)} className="w-full h-8 text-sm" />
                 </div>
                 <div>
                    <label className="block text-[10px] uppercase text-text-gray/60 mb-1">Alto (cm)</label>
                    <Input type="number" value={height} onChange={e => setHeight(e.target.value)} className="w-full h-8 text-sm" />
                 </div>
                 <div>
                    <label className="block text-[10px] uppercase text-text-gray/60 mb-1">Tipo</label>
                    <select className="w-full h-8 px-2 border border-soft-gray rounded-lg bg-white text-xs" value={packageType} onChange={e => setPackageType(e.target.value)}>
                       <option value="">N/A</option>
                       <option value="Caja">Caja</option>
                       <option value="Sobre">Sobre</option>
                       <option value="Bolsa">Bolsa</option>
                    </select>
                 </div>
              </div>
           </div>

           <div>
             <label className="block text-xs font-bold text-text-gray/60 mb-1">Observaciones</label>
             <textarea className="w-full border border-soft-gray p-3 rounded-xl min-h-[80px]" placeholder="Notas internas..." value={notes} onChange={e => setNotes(e.target.value)}></textarea>
           </div>
        </div>
        <div className="p-4 border-t border-soft-gray bg-soft-gray/5 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} className="rounded-xl border-soft-gray">Cancelar</Button>
          <Button onClick={handleSave} className="rounded-xl bg-primary text-white hover:bg-primary/90">Guardar Cambios</Button>
        </div>
      </Card>
    </div>
  )
}
