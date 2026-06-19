import React from 'react';
import { Shipment, TrackingEvent } from '@/types';
import { Card, Button } from '@/components/ui';
import { X, Package, Truck, CheckCircle2, AlertCircle, Calendar, MapPin, Copy } from 'lucide-react';
import { toast } from 'react-toastify';

export function ShipmentTimelineModal({ shipment, onClose }: { shipment: Shipment, onClose: () => void }) {
  
  const handleCopyTracking = () => {
    if (shipment.trackingNumber) {
      navigator.clipboard.writeText(shipment.trackingNumber);
      toast.success('Número de guía copiado al portapapeles');
    }
  };

  // Mocking tracking events based on status if shipment doesn't have trackingEvents property explicitly.
  const generateMockEvents = (s: Shipment): TrackingEvent[] => {
    const events: TrackingEvent[] = [];
    events.push({
      id: 'evt-created',
      type: 'order_confirmed',
      title: 'Pedido confirmado',
      description: 'El pedido fue confirmado y registrado.',
      date: s.createdAt,
      source: 'Sistema'
    });

    if (s.status !== 'pending_preparation') {
      events.push({
        id: 'evt-prep',
        type: 'preparing',
        title: 'En preparación',
        description: 'El pedido está siendo preparado para su envío.',
        date: s.shippedAt || s.createdAt,
        source: 'Almacén'
      });
    }

    if (s.trackingNumber) {
      events.push({
        id: 'evt-guide',
        type: 'guide_generated',
        title: 'Guía generada',
        description: `Se generó la guía con ${s.carrierLabel}.`,
        date: s.shippedAt || s.createdAt,
        source: 'Sistema'
      });
    }

    if (s.shippedAt && (s.status === 'in_transit' || s.status === 'delivered')) {
       events.push({
         id: 'evt-transit',
         type: 'in_transit',
         title: 'En tránsito',
         description: 'El paquete ha salido del centro logístico.',
         date: s.shippedAt,
         source: 'Paquetería'
       });
    }

    if (s.status === 'incident' && s.incident) {
      events.push({
        id: 'evt-inc',
        type: 'incident',
        title: 'Incidencia reportada',
        description: `Motivo: ${s.incident.type} - ${s.incident.description || s.incident.status}`,
        date: s.incident.date,
        source: 'Logística'
      });
    }

    if (s.status === 'delivered' && s.deliveredAt) {
      events.push({
        id: 'evt-del',
        type: 'delivered',
        title: 'Entregado',
        description: 'El paquete fue entregado al cliente.',
        date: s.deliveredAt,
        source: 'Paquetería'
      });
    }

    return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const trackingEvents = (shipment as any).trackingEvents || generateMockEvents(shipment);

  const getEventIcon = (type: string, isLatest: boolean) => {
    if (type === 'delivered') return <CheckCircle2 className="w-5 h-5 text-green-600" />;
    if (type === 'incident' || type === 'failed_delivery') return <AlertCircle className="w-5 h-5 text-rose-600" />;
    if (type === 'in_transit') return <Truck className="w-5 h-5 text-sky-600" />;
    if (isLatest) return <MapPin className="w-5 h-5 text-primary" />;
    return <CheckCircle2 className="w-5 h-5 text-text-gray/40" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <Card className="w-full max-w-4xl bg-white rounded-[24px] shadow-xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-[rgba(232,226,216,0.9)] flex justify-between items-start bg-bg-warm">
          <div>
            <h2 className="text-2xl font-bold text-text-gray display-title">Seguimiento del envío</h2>
            <p className="text-sm text-text-gray/60 mt-1 max-w-xl">Consulta el avance logístico del paquete, su guía, eventos registrados y estatus actual.</p>
          </div>
          <button onClick={onClose} className="p-2 bg-white border border-[rgba(232,226,216,0.9)] hover:bg-soft-gray/20 transition-colors rounded-full text-text-gray">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
          {/* Summary Section (Left) */}
          <div className="lg:w-1/3 bg-soft-gray/5 border-r border-[rgba(232,226,216,0.9)] p-6 overflow-y-auto hidden-scroll hidden lg:block">
            <h3 className="font-bold text-text-gray mb-4 flex items-center gap-2">
               <Package className="w-5 h-5 text-primary" /> Resumen del envío
            </h3>
            
            <div className="space-y-4">
               <div>
                 <p className="text-[10px] uppercase font-bold text-text-gray/50 tracking-wider">Folio del pedido</p>
                 <p className="text-sm font-medium text-text-gray">{shipment.orderFolio || shipment.orderId}</p>
               </div>
               <div>
                 <p className="text-[10px] uppercase font-bold text-text-gray/50 tracking-wider">Cliente</p>
                 <p className="text-sm font-medium text-text-gray">{shipment.customer.name}</p>
                 <p className="text-xs text-text-gray/60">{shipment.customer.phone}</p>
               </div>
               <div>
                 <p className="text-[10px] uppercase font-bold text-text-gray/50 tracking-wider">Destino</p>
                 <p className="text-sm font-medium text-text-gray">{shipment.address.city}, {shipment.address.state}</p>
                 <p className="text-xs text-text-gray/60 line-clamp-2">{shipment.address.street} {shipment.address.exteriorNumber} {shipment.address.interiorNumber ? `Int ${shipment.address.interiorNumber}` : ''}, Col. {shipment.address.neighborhood}, C.P. {shipment.address.zipCode}</p>
               </div>
               <div className="bg-white p-3 rounded-[12px] border border-[rgba(232,226,216,0.9)] mt-4">
                 <p className="text-[10px] uppercase font-bold text-text-gray/50 tracking-wider">Paquetería y Guía</p>
                 <p className="text-sm font-bold text-text-gray mt-1">{shipment.carrierLabel}</p>
                 {shipment.trackingNumber ? (
                   <div className="flex items-center justify-between mt-1">
                     <span className="text-xs font-mono bg-soft-gray/20 px-2 py-1 rounded text-text-gray">{shipment.trackingNumber}</span>
                     <button onClick={handleCopyTracking} className="text-text-gray/50 hover:text-primary transition-colors p-1" title="Copiar guía">
                        <Copy className="w-3.5 h-3.5" />
                     </button>
                   </div>
                 ) : (
                   <p className="text-xs text-text-gray/50 mt-1">Sin guía asignada</p>
                 )}
               </div>
               <div className="bg-white p-3 rounded-[12px] border border-[rgba(232,226,216,0.9)]">
                 <p className="text-[10px] uppercase font-bold text-text-gray/50 tracking-wider">Fechas</p>
                 <div className="flex items-center gap-2 mt-1">
                    <Calendar className="w-3.5 h-3.5 text-text-gray/50" />
                    <span className="text-xs text-text-gray">Est: {shipment.estimatedDeliveryDate ? new Date(shipment.estimatedDeliveryDate).toLocaleDateString() : 'Por definir'}</span>
                 </div>
               </div>
               {shipment.notes && (
                 <div>
                   <p className="text-[10px] uppercase font-bold text-text-gray/50 tracking-wider">Observaciones</p>
                   <p className="text-xs text-text-gray bg-yellow-50 p-2 rounded-[8px] border border-yellow-100">{shipment.notes}</p>
                 </div>
               )}
            </div>
          </div>

          {/* Timeline Section (Right) */}
          <div className="lg:w-2/3 p-6 overflow-y-auto hidden-scroll flex-1 bg-white">
             {/* Mobile Summary Snippet */}
             <div className="lg:hidden mb-6 bg-soft-gray/5 border border-[rgba(232,226,216,0.9)] p-4 rounded-[18px]">
                <div className="flex justify-between items-start mb-2">
                   <div>
                     <p className="text-xs text-text-gray/50 font-bold uppercase">Folio</p>
                     <p className="font-medium text-sm text-text-gray">{shipment.orderFolio || shipment.orderId}</p>
                   </div>
                   <div className="text-right">
                     <p className="text-xs text-text-gray/50 font-bold uppercase">Paquetería</p>
                     <p className="font-medium text-sm text-text-gray">{shipment.carrierLabel}</p>
                   </div>
                </div>
                {shipment.trackingNumber && (
                   <div className="flex items-center gap-2 mt-3 p-2 bg-white rounded-[12px] border border-[rgba(232,226,216,0.9)]">
                      <span className="text-xs text-text-gray font-mono">{shipment.trackingNumber}</span>
                      <button onClick={handleCopyTracking} className="ml-auto text-text-gray/50 hover:text-primary">
                         <Copy className="w-4 h-4" />
                      </button>
                   </div>
                )}
             </div>

             <h3 className="font-bold text-text-gray mb-6">Historial de Seguimiento</h3>

             <div className="relative border-l border-[rgba(232,226,216,0.9)] ml-4 space-y-8 pb-8">
               {trackingEvents.map((event, idx) => {
                 const isFirst = idx === 0;
                 return (
                   <div key={event.id || idx} className="relative pl-8">
                     <div className={`absolute -left-3.5 top-0 w-7 h-7 rounded-full flex items-center justify-center bg-white border-2 
                        ${isFirst ? 'border-primary ring-4 ring-primary/10' : 'border-[rgba(232,226,216,0.9)]'}`}
                     >
                       {getEventIcon(event.type, isFirst)}
                     </div>
                     <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div>
                          <p className={`font-bold ${isFirst ? 'text-primary' : 'text-text-gray'}`}>{event.title} {isFirst && <span className="ml-2 text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase tracking-wider">Actual</span>}</p>
                          <p className="text-sm text-text-gray/70 mt-1">{event.description}</p>
                          {event.source && (
                             <p className="text-xs text-text-gray/50 mt-1">Registrado por: {event.source}</p>
                          )}
                        </div>
                        <div className="text-left sm:text-right whitespace-nowrap">
                           <p className="text-xs font-bold text-text-gray/60">{new Date(event.date).toLocaleDateString('es-MX')}</p>
                           <p className="text-xs text-text-gray/40">{new Date(event.date).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                     </div>
                   </div>
                 );
               })}
             </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
