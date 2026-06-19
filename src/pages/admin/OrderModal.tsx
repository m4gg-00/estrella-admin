import React, { useState } from 'react';
import { Order } from '@/types';
import { Button, Input, Badge } from '@/components/ui';
import { X, Package, MapPin, CreditCard, Clock, User, FileText, CheckCircle2, TrendingUp, Link as LinkIcon, Edit2, Bookmark, Truck } from 'lucide-react';
import { useStore } from '@/StoreContext';

interface OrderModalProps {
  order: Order;
  onClose: () => void;
  canEdit: boolean;
}

export function OrderModal({ order, onClose, canEdit }: OrderModalProps) {
  const { updateOrder, updateOrderStatus, logAction } = useStore();
  const [shippingCarrier, setShippingCarrier] = useState(order.shippingCarrier || '');
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber || '');
  const [deliveryDate, setDeliveryDate] = useState(order.deliveryDate || '');
  const [notes, setNotes] = useState(order.notes || '');
  const [isEditingShipping, setIsEditingShipping] = useState(false);

  const handleSaveShipping = () => {
    updateOrder(order.id, {
      shippingCarrier,
      trackingNumber,
      deliveryDate
    });
    logAction('Actualización de envío', 'Ventas', `Se registraron datos de envío para el pedido ${order.folio || order.id}`);
    setIsEditingShipping(false);
  };

  const handleSaveNotes = () => {
    updateOrder(order.id, { notes });
    logAction('Actualización de notas', 'Ventas', `Se actualizaron notas internas del pedido ${order.folio || order.id}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text-gray/50 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl bg-bg-warm h-auto max-h-[90vh] rounded-[20px] shadow-2xl flex flex-col animate-in fade-in zoom-in-[0.98] duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-soft-gray bg-white rounded-t-[20px] shrink-0">
          <div>
            <h2 className="text-xl font-bold text-text-gray flex items-center gap-2">
              Pedido {order.folio || order.id}
            </h2>
            <div className="flex items-center gap-2 mt-1 text-sm">
              <span className="text-text-gray/60">{new Date(order.date).toLocaleString()}</span>
              <span className="text-soft-gray">•</span>
              <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">{order.salesChannel}</Badge>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-soft-gray/20 rounded-full transition text-text-gray/50">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="md:col-span-2 space-y-6">
              {/* Products */}
              <div className="bg-white rounded-xl border border-soft-gray p-5 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-wider text-text-gray/70 mb-4 flex items-center"><Package className="w-4 h-4 mr-2" /> Productos</h3>
                <div className="space-y-4">
                  {order.items.map(item => (
                    <div key={item.id} className="flex gap-4 items-center">
                      <div className="w-16 h-16 bg-soft-gray/10 rounded-lg border border-soft-gray overflow-hidden shrink-0">
                        {item.product.images[0] && <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-text-gray text-sm line-clamp-1">{item.product.name}</p>
                        <p className="text-xs text-text-gray/60 mt-0.5">Talla: {item.variant.size} • Color: {item.variant.color}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-text-gray">${item.product.regularPrice}</p>
                        <p className="text-xs text-text-gray/50">Cant: {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                  <div className="border-t border-soft-gray pt-4 mt-4 text-sm">
                    <div className="flex justify-between mb-2 text-text-gray/70">
                      <span>Subtotal</span>
                      <span>${order.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between mb-2 text-text-gray/70">
                      <span>Envío</span>
                      <span>${order.shippingCost.toFixed(2)}</span>
                    </div>
                    {order.discount > 0 && (
                      <div className="flex justify-between mb-2 text-green-600">
                        <span>Descuento</span>
                        <span>-${order.discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-lg text-text-gray mt-3 pt-3 border-t border-soft-gray/50">
                      <span>Total</span>
                      <span>${order.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Shipping Form */}
              {order.deliveryMethod === 'Envío a domicilio' && (
                <div className="bg-white rounded-xl border border-soft-gray p-5 shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-text-gray/70 flex items-center"><Truck className="w-4 h-4 mr-2" /> Logística de envío</h3>
                    {canEdit && !isEditingShipping && (
                      <Button variant="ghost" size="sm" onClick={() => setIsEditingShipping(true)} className="h-8 text-primary">
                        <Edit2 className="w-3 h-3 mr-1" /> Editar
                      </Button>
                    )}
                  </div>
                  
                  {isEditingShipping ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-text-gray/70 mb-1">Paquetería</label>
                          <Input value={shippingCarrier} onChange={e => setShippingCarrier(e.target.value)} placeholder="Ej. Estafeta, FedEx" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-text-gray/70 mb-1">Fecha est. de entrega</label>
                          <Input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} />
                        </div>
                        <div className="col-span-2">
                          <label className="block text-xs font-bold text-text-gray/70 mb-1">Número de rastreo</label>
                          <Input value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} placeholder="Ej. 123456789ABC" />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setIsEditingShipping(false)}>Cancelar</Button>
                        <Button size="sm" onClick={handleSaveShipping} className="bg-primary text-white">Guardar</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-y-4 text-sm">
                      <div>
                        <p className="text-xs text-text-gray/50">Paquetería</p>
                        <p className="font-medium text-text-gray">{order.shippingCarrier || 'No asignada'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-text-gray/50">Fecha est. de entrega</p>
                        <p className="font-medium text-text-gray">{order.deliveryDate || 'No asignada'}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs text-text-gray/50">Número de rastreo</p>
                        <p className="font-mono text-primary font-medium">{order.trackingNumber || 'No asignado'}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-6">
              {/* Customer */}
              <div className="bg-white rounded-xl border border-soft-gray p-5 shadow-sm text-sm">
                <h3 className="text-sm font-bold uppercase tracking-wider text-text-gray/70 mb-4 flex items-center"><User className="w-4 h-4 mr-2" /> Cliente</h3>
                <div className="space-y-3">
                  <div>
                    <p className="font-bold text-text-gray">{order.customer.name}</p>
                    <p className="text-text-gray/60">{order.customer.email}</p>
                    <p className="text-text-gray/60">{order.customer.phone}</p>
                  </div>
                </div>
              </div>

              {/* Delivery */}
              <div className="bg-white rounded-xl border border-soft-gray p-5 shadow-sm text-sm">
                <h3 className="text-sm font-bold uppercase tracking-wider text-text-gray/70 mb-4 flex items-center"><MapPin className="w-4 h-4 mr-2" /> Entrega</h3>
                <p className="font-medium mb-2">{order.deliveryMethod}</p>
                {order.deliveryMethod === 'Envío a domicilio' && order.deliveryAddress && (
                  <div className="text-text-gray/70">
                    <p>{order.deliveryAddress.street} {order.deliveryAddress.exteriorNumber}</p>
                    <p>{order.deliveryAddress.neighborhood}</p>
                    <p>{order.deliveryAddress.city}, {order.deliveryAddress.state} {order.deliveryAddress.zipCode}</p>
                  </div>
                )}
                {order.deliveryMethod === 'Recoger en sucursal' && order.pickupBranch && (
                  <p className="text-text-gray/70">{order.pickupBranch}</p>
                )}
              </div>

              {/* Notes */}
              <div className="bg-white rounded-xl border border-soft-gray p-5 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-wider text-text-gray/70 mb-4 flex items-center"><FileText className="w-4 h-4 mr-2" /> Notas internas</h3>
                <textarea 
                  className="w-full text-sm border border-soft-gray p-3 rounded-lg outline-none focus:border-primary min-h-[100px] resize-y"
                  placeholder="Agregar nota interna al pedido..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  disabled={!canEdit}
                ></textarea>
                {canEdit && (
                  <Button variant="outline" size="sm" onClick={handleSaveNotes} className="w-full mt-2 text-primary border-primary hover:bg-primary/5">Guardar notas</Button>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
