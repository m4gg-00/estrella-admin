import React from 'react';
import { Shipment } from '@/types';
import { Card, Button, Badge } from '@/components/ui';
import { X, Package, Truck, Clock, MapPin, Printer, AlertCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { useStore } from '@/StoreContext';

export function ShipmentModal({ shipment, onClose }: { shipment: Shipment, onClose: () => void }) {
  const { logAction } = useStore();

  const handlePrint = () => {
    logAction('Imprimir envío', 'Envíos', `Se imprimió resumen del envío para pedido ${shipment.orderFolio || shipment.orderId}`);
    window.print();
  };

  const getStatusBadge = (status: string, label: string) => {
    const map: Record<string, string> = {
      pending_preparation: 'bg-blue-100 text-blue-700',
      preparing: 'bg-orange-100 text-orange-700',
      label_pending: 'bg-yellow-100 text-yellow-700',
      label_created: 'bg-sky-100 text-sky-700',
      picked_up: 'bg-purple-100 text-purple-700',
      in_transit: 'bg-indigo-100 text-indigo-700',
      delivered: 'bg-green-100 text-green-700',
      failed_delivery: 'bg-red-100 text-red-700',
      returned_to_origin: 'bg-gray-200 text-gray-700',
      cancelled: 'bg-stone-200 text-stone-700',
      incident: 'bg-rose-600 text-white',
    };
    return <Badge className={map[status] || 'bg-gray-100 text-gray-700'}>{label}</Badge>;
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col md:flex-row items-center justify-center p-0 md:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 print:bg-white print:p-0 print:block">
      <Card className="w-full md:max-w-2xl bg-white md:rounded-2xl shadow-xl flex flex-col max-h-[100dvh] md:max-h-[90vh] print:shadow-none print:w-full print:max-w-full print:h-auto overflow-hidden">
        
        {/* Header */}
        <div className="flex-shrink-0 p-4 md:p-6 border-b border-soft-gray flex justify-between items-center bg-soft-gray/5 print:hidden">
          <div>
             <h2 className="text-xl font-bold text-text-gray flex items-center gap-2">
                <Truck className="w-6 h-6 text-primary" />
                Detalles del Envío
             </h2>
             <p className="text-sm text-text-gray/60 mt-1 font-medium">Pedido: {shipment.orderFolio || shipment.orderId}</p>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="outline" className="border-soft-gray bg-white rounded-xl" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-2" />
                Imprimir
             </Button>
             <button onClick={onClose} className="p-2 hover:bg-soft-gray/20 transition-colors rounded-full text-text-gray/50 hover:text-text-gray">
               <X className="w-6 h-6" />
             </button>
          </div>
        </div>

        {/* Print Header */}
        <div className="hidden print:block p-8 pb-4 border-b border-gray-200">
           <h1 className="text-2xl font-bold">Zapatería Estrella - Resumen de Envío</h1>
           <p className="text-sm font-medium mt-1 text-gray-600">Pedido: {shipment.orderFolio || shipment.orderId}</p>
        </div>

        <div className="p-4 md:p-6 overflow-y-auto flex-1 bg-white print:overflow-visible">
          
          <div className="flex flex-wrap gap-4 items-center justify-between mb-8 p-4 bg-soft-gray/5 rounded-xl border border-soft-gray/30">
             <div>
                <p className="text-xs font-bold text-text-gray/50 uppercase tracking-wider mb-1">Estatus</p>
                {getStatusBadge(shipment.status, shipment.statusLabel)}
             </div>
             <div>
                <p className="text-xs font-bold text-text-gray/50 uppercase tracking-wider mb-1">Paquetería</p>
                <p className="font-bold text-text-gray">{shipment.carrierLabel}</p>
             </div>
             <div>
                <p className="text-xs font-bold text-text-gray/50 uppercase tracking-wider mb-1">Guía</p>
                <p className="font-bold text-text-gray font-mono">{shipment.trackingNumber || 'Pendiente'}</p>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
             <div>
                <h3 className="text-sm font-bold text-text-gray uppercase tracking-wider mb-3 flex items-center gap-2"><MapPin className="w-4 h-4 text-text-gray/50"/> Destino</h3>
                <div className="space-y-1 text-sm font-medium">
                   <p className="font-bold text-base">{shipment.customer.name}</p>
                   <p className="text-text-gray/70">{shipment.customer.phone} • {shipment.customer.email}</p>
                   <div className="pt-2">
                     <p>{shipment.address.street} {shipment.address.exteriorNumber} {shipment.address.interiorNumber}</p>
                     <p>{shipment.address.neighborhood}</p>
                     <p>{shipment.address.city}, {shipment.address.state} CP {shipment.address.zipCode}</p>
                     {shipment.address.references && (
                        <p className="text-text-gray/60 italic mt-1 text-xs">{shipment.address.references}</p>
                     )}
                   </div>
                </div>
             </div>

             <div>
                <h3 className="text-sm font-bold text-text-gray uppercase tracking-wider mb-3 flex items-center gap-2"><Clock className="w-4 h-4 text-text-gray/50"/> Tiempos</h3>
                <div className="space-y-3 text-sm font-medium">
                   <div className="flex justify-between border-b border-soft-gray/20 pb-2">
                      <span className="text-text-gray/60">Estimada:</span>
                      <span>{shipment.estimatedDeliveryDate ? new Date(shipment.estimatedDeliveryDate).toLocaleDateString() : 'Por definir'}</span>
                   </div>
                   <div className="flex justify-between border-b border-soft-gray/20 pb-2">
                      <span className="text-text-gray/60">Envío:</span>
                      <span>{shipment.shippedAt ? new Date(shipment.shippedAt).toLocaleString() : 'Pendiente'}</span>
                   </div>
                   <div className="flex justify-between pb-2">
                      <span className="text-text-gray/60">Entrega:</span>
                      <span>{shipment.deliveredAt ? new Date(shipment.deliveredAt).toLocaleString() : 'Pendiente'}</span>
                   </div>
                </div>
             </div>
          </div>

          <div className="mb-8">
             <h3 className="text-sm font-bold text-text-gray uppercase tracking-wider mb-3 flex items-center gap-2"><Package className="w-4 h-4 text-text-gray/50"/> Productos enviados</h3>
             <div className="overflow-x-auto rounded-xl border border-soft-gray/40">
               <table className="w-full text-sm font-medium overflow-hidden">
                  <thead className="bg-soft-gray/10 text-text-gray/60 text-xs uppercase">
                     <tr>
                        <th className="px-3 py-2 text-left shrink-0 min-w-[80px]">SKU</th>
                        <th className="px-3 py-2 text-left min-w-[200px]">Producto</th>
                        <th className="px-3 py-2 text-right shrink-0">Cant.</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-soft-gray/20">
                     {shipment.products.map((p, i) => (
                        <tr key={i}>
                           <td className="px-3 py-2 text-text-gray/60 font-mono text-xs">{p.sku || '-'}</td>
                           <td className="px-3 py-2">
                              {p.productName}
                              {(p.size || p.color) && (
                                 <span className="text-text-gray/50 text-xs ml-2">({p.color} {p.size})</span>
                              )}
                           </td>
                           <td className="px-3 py-2 text-right font-bold">{p.quantity}</td>
                        </tr>
                     ))}
                  </tbody>
               </table>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
             <div>
                <h3 className="text-sm font-bold text-text-gray uppercase tracking-wider mb-2">Costos referenciales</h3>
                <div className="text-sm font-medium space-y-2">
                   <div className="flex flex-wrap items-center gap-4">
                      <div>
                         <span className="text-text-gray/60 block text-xs">Costo logístico:</span>
                         <span className="font-bold">${shipment.shippingCost.toLocaleString()}</span>
                      </div>
                      <div>
                         <span className="text-text-gray/60 block text-xs">Cobrado a cliente:</span>
                         <span className="font-bold">${shipment.chargedToCustomer.toLocaleString()}</span>
                      </div>
                   </div>
                </div>
             </div>
             {shipment.packageInfo && (
               <div>
                  <h3 className="text-sm font-bold text-text-gray uppercase tracking-wider mb-2">Empaque</h3>
                  <div className="text-sm font-medium text-text-gray/80 space-y-1">
                     <p>Peso: {shipment.packageInfo.weightKg || '-'} kg</p>
                     <p>Medidas: {shipment.packageInfo.lengthCm || '-'}x{shipment.packageInfo.widthCm || '-'}x{shipment.packageInfo.heightCm || '-'} cm</p>
                     {shipment.packageInfo.packageType && <p>Tipo: {shipment.packageInfo.packageType}</p>}
                  </div>
               </div>
             )}
          </div>

          {shipment.incident && (
             <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl">
                <h3 className="text-sm font-bold text-rose-800 uppercase tracking-wider mb-2 flex items-center gap-2"><AlertCircle className="w-4 h-4"/> Incidencia Activa</h3>
                <div className="text-sm text-rose-900 space-y-1 font-medium">
                   <p><span className="font-bold">Tipo:</span> {shipment.incident.type}</p>
                   <p><span className="font-bold">Detalle:</span> {shipment.incident.description}</p>
                   <p className="text-xs text-rose-700/80 mt-2">Registrada el {new Date(shipment.incident.date).toLocaleString()} por {shipment.incident.user}</p>
                </div>
             </div>
          )}

          {shipment.notes && (
             <div className="mb-6">
                <h3 className="text-sm font-bold text-text-gray uppercase tracking-wider mb-2">Observaciones</h3>
                <p className="text-sm font-medium text-text-gray/80">{shipment.notes}</p>
             </div>
          )}

        </div>
      </Card>
    </div>
  )
}
