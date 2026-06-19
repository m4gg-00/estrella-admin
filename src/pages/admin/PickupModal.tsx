import React from 'react';
import { Pickup } from '@/types';
import { Card, Button, Badge } from '@/components/ui';
import { X, Store, Box, ExternalLink, Printer } from 'lucide-react';

interface PickupModalProps {
  pickup: Pickup;
  onClose: () => void;
}

export function PickupModal({ pickup, onClose }: PickupModalProps) {
  
  const getStatusBadge = (status: Pickup['status'], label: string) => {
    const map = {
      pending_preparation: 'bg-blue-100 text-blue-700',
      preparing: 'bg-orange-100 text-orange-700',
      ready_for_pickup: 'bg-sky-100 text-sky-700',
      customer_notified: 'bg-indigo-100 text-indigo-700',
      picked_up: 'bg-green-100 text-green-700',
      expired_pickup: 'bg-red-100 text-red-700',
      cancelled: 'bg-stone-200 text-stone-700',
      incident: 'bg-rose-600 text-white',
    };
    return <Badge className={map[status] || 'bg-gray-100 text-gray-700'} >{label}</Badge>;
  };

  const isExpired = pickup.pickupDeadline && new Date(pickup.pickupDeadline) < new Date() && pickup.status !== 'picked_up' && pickup.status !== 'cancelled' && pickup.status !== 'expired_pickup';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <Card className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-white shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between p-5 border-b border-soft-gray bg-soft-gray/5">
          <div className="flex items-center gap-4">
             <div>
                <h2 className="text-xl font-bold tracking-tight text-accent flex items-center gap-2">
                   Detalle de recolección
                   {isExpired ? getStatusBadge('expired_pickup', 'Vencido') : getStatusBadge(pickup.status, pickup.statusLabel || '')}
                </h2>
                <div className="text-xs text-text-gray/50 mt-1 font-medium">Consulta el avance del pedido, valida datos del cliente y registra la entrega en sucursal.</div>
             </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="h-8 rounded-xl" onClick={() => window.print()}>
               <Printer className="w-4 h-4 mr-2" />
               Imprimir
            </Button>
            <button onClick={onClose} className="p-2 hover:bg-soft-gray/20 rounded-full text-text-gray transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 text-sm">
           <div className="bg-soft-gray/5 border border-soft-gray/30 rounded-xl p-4 mb-6 flex flex-wrap gap-6 justify-between items-center">
              <div>
                 <div className="text-[10px] text-text-gray/50 uppercase font-bold tracking-wider mb-1">Folio</div>
                 <div className="font-bold text-accent text-lg">{pickup.orderFolio || pickup.orderId}</div>
              </div>
              <div>
                 <div className="text-[10px] text-text-gray/50 uppercase font-bold tracking-wider mb-1">Código Recolección</div>
                 <div className="font-bold font-mono text-text-gray">{pickup.pickupCode || 'PENDIENTE'}</div>
              </div>
              <div>
                 <div className="text-[10px] text-text-gray/50 uppercase font-bold tracking-wider mb-1">Fecha Límite</div>
                 <div className={`font-bold ${isExpired ? 'text-red-600' : 'text-text-gray'}`}>{pickup.pickupDeadline ? new Date(pickup.pickupDeadline).toLocaleDateString() : 'Por definir'}</div>
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <div className="space-y-6">
                 <div>
                    <h3 className="font-bold text-text-gray uppercase text-xs tracking-wider border-b border-soft-gray pb-2 mb-3">Datos del Cliente</h3>
                    <div className="space-y-2 text-text-gray font-medium">
                       <div className="flex justify-between"><span className="text-text-gray/50">Nombre</span> <span>{pickup.customer.name}</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Teléfono</span> <span>{pickup.customer.phone}</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Correo</span> <span>{pickup.customer.email}</span></div>
                    </div>
                 </div>

                 <div>
                    <h3 className="font-bold text-text-gray uppercase text-xs tracking-wider border-b border-soft-gray pb-2 mb-3">Datos de Sucursal</h3>
                    <div className="space-y-2 text-text-gray font-medium">
                       <div className="flex justify-between"><span className="text-text-gray/50">Sucursal</span> <span>{pickup.branch.name} ({pickup.branch.code})</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Ciudad</span> <span>{pickup.branch.city}, {pickup.branch.state}</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Responsable</span> <span>{pickup.branch.manager || '-'}</span></div>
                    </div>
                 </div>

                 <div>
                    <h3 className="font-bold text-text-gray uppercase text-xs tracking-wider border-b border-soft-gray pb-2 mb-3">Fechas y Preparación</h3>
                    <div className="space-y-2 text-text-gray font-medium">
                       <div className="flex justify-between"><span className="text-text-gray/50">Creado</span> <span>{new Date(pickup.createdAt).toLocaleString()}</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Preparado por</span> <span>{pickup.preparedBy || '-'}</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Listo desde</span> <span>{pickup.readyAt ? new Date(pickup.readyAt).toLocaleString() : '-'}</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Notificación</span> <span>{pickup.notifiedAt ? new Date(pickup.notifiedAt).toLocaleString() : '-'}</span></div>
                       <div className="flex justify-between"><span className="text-text-gray/50">Límite recolección</span> <span className={isExpired ? 'text-red-600 font-bold' : ''}>{pickup.pickupDeadline && !isNaN(new Date(pickup.pickupDeadline).getTime()) ? new Date(pickup.pickupDeadline).toLocaleDateString() : 'Por definir'}</span></div>
                    </div>
                 </div>

                 {pickup.status === 'picked_up' && pickup.pickedUpAt && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                       <h3 className="font-bold text-emerald-800 uppercase text-xs tracking-wider mb-3">Validación de Entrega</h3>
                       <div className="space-y-2 text-emerald-900 font-medium text-xs">
                          <div className="flex justify-between"><span className="opacity-70">Entregado el</span> <span className="font-bold">{new Date(pickup.pickedUpAt).toLocaleString()}</span></div>
                          <div className="flex justify-between"><span className="opacity-70">Entregado por</span> <span>{pickup.deliveredBy}</span></div>
                          <div className="flex justify-between"><span className="opacity-70">Recibido por</span> <span>{pickup.receivedBy}</span></div>
                          <div className="flex justify-between"><span className="opacity-70">Identificación</span> <span>{pickup.receiverIdType} {pickup.receiverIdLast4 ? `terminación ${pickup.receiverIdLast4}` : ''}</span></div>
                       </div>
                    </div>
                 )}

                 {pickup.incident && (
                    <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                       <h3 className="font-bold text-rose-800 uppercase text-xs tracking-wider mb-2">Incidencia Activa</h3>
                       <div className="font-bold text-rose-900 mb-1">{pickup.incident.type}</div>
                       <p className="text-xs text-rose-800">{pickup.incident.description}</p>
                       <div className="text-[10px] text-rose-700/70 mt-2 font-medium">Registrado por {pickup.incident.user} el {new Date(pickup.incident.date).toLocaleString()}</div>
                    </div>
                 )}
              </div>

              <div>
                 <h3 className="font-bold text-text-gray uppercase text-xs tracking-wider border-b border-soft-gray pb-2 mb-3">Productos a Entregar</h3>
                 <div className="space-y-3">
                    {pickup.products.map((p, i) => (
                       <div key={i} className="flex gap-3 items-center p-3 rounded-lg border border-soft-gray/30 bg-soft-gray/5">
                          <div className="w-10 h-10 rounded-md bg-white border border-soft-gray flex items-center justify-center shrink-0">
                             <Box className="w-5 h-5 text-text-gray/40"/>
                          </div>
                          <div className="flex-1">
                             <div className="font-bold text-text-gray line-clamp-2">{p.productName}</div>
                             <div className="text-xs text-text-gray/60 font-medium mt-0.5">
                                <span className="font-mono bg-white px-1 border border-soft-gray/20 rounded mr-2">{p.sku}</span>
                                {p.size && `Talla: ${p.size}`} {p.color && `· Color: ${p.color}`}
                             </div>
                          </div>
                          <div className="text-lg font-black text-accent shrink-0">
                             x{p.quantity}
                          </div>
                       </div>
                    ))}
                 </div>

                 <div className="mt-8">
                    <h3 className="font-bold text-text-gray uppercase text-xs tracking-wider border-b border-soft-gray pb-2 mb-4">Historial</h3>
                    <div className="space-y-4 relative before:absolute before:inset-0 before:ml-[5px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-soft-gray before:to-transparent">
                      {pickup.history.map((item, idx) => (
                        <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                          <div className="flex items-center justify-center w-3 h-3 rounded-full border-2 border-white bg-soft-gray/40 group-[.is-active]:bg-primary shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm"></div>
                          <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] bg-soft-gray/5 p-3 rounded-xl border border-soft-gray/30 shadow-sm transition-all duration-200">
                             <div className="font-bold text-text-gray text-xs">{item.action}</div>
                             <div className="flex justify-between items-center mt-1">
                                <div className="text-[10px] text-text-gray/50">{item.user}</div>
                                <div className="text-[10px] font-mono text-text-gray/40">{new Date(item.date).toLocaleDateString()} {new Date(item.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                             </div>
                          </div>
                        </div>
                      ))}
                    </div>
                 </div>

              </div>

           </div>
        </div>
      </Card>
    </div>
  );
}
