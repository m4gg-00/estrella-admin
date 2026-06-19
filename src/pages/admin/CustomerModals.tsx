import React, { useState, useEffect } from 'react';
import { Customer, CustomerNote, Address } from '@/types';
import { Button, Input, Badge } from '@/components/ui';
import { X, Save, Edit, MessageCircle, MapPin, Search, Calendar, FileText, Ban, Trash2, Key, History, CreditCard, Box, ArrowLeftRight, LockOpen } from 'lucide-react';
import { useStore } from '@/StoreContext';

interface CustomerModalsProps { isOpen: boolean; onClose: () => void; customer: Customer | null; canEdit?: boolean; initialTab?: string; }

export function CustomerModals({ isOpen, onClose, customer, canEdit = true, initialTab = 'summary' }: CustomerModalsProps) {
  const { addCustomer, updateCustomer, logAction, currentUser, orders, payments, shipments, pickups, returns } = useStore();
  const [activeTab, setActiveTab] = useState(initialTab); 
  
  // Edit forms
  const [formData, setFormData] = useState<Partial<Customer>>({});
  const [error, setError] = useState('');

  useEffect(() => {
    if (customer) {
      setFormData(customer);
      setActiveTab(initialTab);
    } else {
      setFormData({ status: 'active', type: 'new', sourceChannel: 'manual', sourceLabel: 'Registro manual' });
      setActiveTab('edit'); // Force to edit mode for new customer
    }
    setError('');
  }, [customer, isOpen, initialTab]);

  if (!isOpen) return null;
  const isNew = !customer;

  // Filter linked data if customer exists
  const myOrders = customer ? orders.filter(o => o.customer.email === customer.email || o.customer.phone === customer.phone) : [];
  const myPayments = customer ? payments.filter(p => myOrders.some(mo => mo.id === p.orderId)) : [];
  const myShipments = customer ? shipments.filter(s => myOrders.some(mo => mo.id === s.orderId)) : [];
  const myPickups = customer ? pickups.filter(pk => myOrders.some(mo => mo.id === pk.orderId)) : [];
  const myReturns = customer ? returns.filter(rt => myOrders.some(mo => mo.id === rt.orderId)) : [];

  const handleSave = () => {
    if (!canEdit) return setError('No tienes permisos suficientes');
    if (!formData.name) return setError('El nombre es obligatorio');
    if (!formData.phone) return setError('El teléfono es obligatorio');
    if (!formData.email && !formData.phone) return setError('Se requiere teléfono o correo');
    if (!formData.sourceChannel) return setError('Selecciona un canal de origen');

    let label = '';
    switch (formData.sourceChannel) {
        case 'online_store': label = 'Tienda en línea'; break;
        case 'facebook': label = 'Facebook'; break;
        case 'instagram': label = 'Instagram'; break;
        case 'whatsapp': label = 'WhatsApp'; break;
        case 'tiktok': label = 'TikTok'; break;
        case 'campaign': label = 'Campaña digital'; break;
        case 'walk_in': label = 'Venta asistida'; break;
        case 'manual': label = 'Registro manual'; break;
    }

    const baseData = { ...formData, sourceLabel: label };

    if (isNew) {
      addCustomer({
        ...baseData,
        id: `customer-${Date.now()}`,
        addresses: baseData.addresses || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as Customer);
      logAction('Cliente creado', 'Clientes', `${currentUser?.name} registró a ${formData.name}.`);
    } else {
      updateCustomer(customer!.id, { ...baseData, updatedAt: new Date().toISOString() } as Customer);
      logAction('Cliente editado', 'Clientes', `${currentUser?.name} actualizó a ${formData.name}.`);
    }
    onClose();
  };
  
  const handleBlock = () => {
    if (!canEdit) return;
    const reason = prompt("Explica el motivo del bloqueo (ej. contracargo, fraude, comportamiento):");
    if (!reason) return;
    
    updateCustomer(customer!.id, { status: 'blocked', type: 'blocked', updatedAt: new Date().toISOString() });
    
    // Add note
    const newNote: CustomerNote = {
      id: `note-${Date.now()}`,
      date: new Date().toISOString(),
      user: currentUser?.name || 'Sistema',
      text: `Cliente BLOQUEADO. Motivo: ${reason}`,
      type: 'Atención al cliente'
    };
    
    const notes = customer?.notes || [];
    updateCustomer(customer!.id, { notes: [...notes, newNote] });
    
    logAction('Cliente bloqueado', 'Clientes', `${currentUser?.name} bloqueó a ${customer?.name} por: ${reason}`);
    onClose();
  };

  const handleUnblock = () => {
    if (!canEdit) return;
    updateCustomer(customer!.id, { status: 'active', type: 'recurring', updatedAt: new Date().toISOString() });
    logAction('Cliente desbloqueado', 'Clientes', `${currentUser?.name} desbloqueó a ${customer?.name}.`);
    onClose();
  };

  const formatMoney = (amount: number) => `$${amount.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl flex flex-col h-[90vh] md:h-[85vh] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-soft-gray shrink-0 bg-soft-gray/5">
          <div>
            <h2 className="text-xl font-bold text-text-gray flex items-center gap-3">
              {isNew ? 'Nuevo Cliente' : formData.name}
              {!isNew && formData.status === 'blocked' && <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">BLOQUEADO</Badge>}
            </h2>
            {!isNew && <p className="text-sm text-text-gray/60 mt-1">{formData.email} • {formData.phone}</p>}
          </div>
          <div className="flex items-center gap-2">
             {!isNew && formData.status !== 'blocked' && canEdit && (
                <Button variant="outline" onClick={handleBlock} className="border-red-200 hover:bg-red-50 text-red-600">
                   <Ban className="w-4 h-4 mr-2" />
                   Bloquear
                </Button>
             )}
             {!isNew && formData.status === 'blocked' && canEdit && (
                <Button variant="outline" onClick={handleUnblock} className="border-green-200 hover:bg-green-50 text-green-600">
                   <LockOpen className="w-4 h-4 mr-2" />
                   Desbloquear
                </Button>
             )}
             <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition"><X className="w-5 h-5 text-text-gray/50" /></button>
          </div>
        </div>
        
        {/* Navigation */}
        {!isNew && (
           <div className="flex border-b border-soft-gray/50 px-6 mt-2 shrink-0 overflow-x-auto no-scrollbar">
             {[
               { id: 'summary', icon: <FileText className="w-4 h-4 mr-2" />, label: 'Resumen' },
               { id: 'orders', icon: <Box className="w-4 h-4 mr-2" />, label: `Pedidos (${myOrders.length})` },
               { id: 'payments', icon: <CreditCard className="w-4 h-4 mr-2" />, label: `Pagos (${myPayments.length})` },
               { id: 'shipments', icon: <MapPin className="w-4 h-4 mr-2" />, label: `Envíos & Rec. (${myShipments.length + myPickups.length})` },
               { id: 'returns', icon: <ArrowLeftRight className="w-4 h-4 mr-2" />, label: `Devoluciones (${myReturns.length})` },
               { id: 'notes', icon: <MessageCircle className="w-4 h-4 mr-2" />, label: `Notas (${customer.notes?.length || 0})` },
               { id: 'edit', icon: <Edit className="w-4 h-4 mr-2" />, label: 'Editar datos' }
             ].map(tab => (
               <button 
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id)} 
                 className={`pb-3 px-4 font-bold text-sm border-b-2 transition flex items-center shrink-0 ${activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-text-gray/50 hover:text-text-gray'}`}
               >
                 {tab.icon} {tab.label}
               </button>
             ))}
           </div>
        )}

        <div className="flex-1 overflow-y-auto p-6 bg-white relative">
          
          {(activeTab === 'edit' || isNew) && (
             <div className="space-y-6 max-w-3xl mx-auto pb-10">
                {error && <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">{error}</div>}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Nombre completo *</label>
                    <Input value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Teléfono *</label>
                    <Input value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Correo electrónico</label>
                    <Input type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Canal de origen *</label>
                    <select 
                      className="w-full h-10 border border-soft-gray rounded-xl px-3 text-sm focus:border-primary focus:outline-none bg-white"
                      value={formData.sourceChannel || ''}
                      onChange={e => setFormData({...formData, sourceChannel: e.target.value as any})}
                    >
                      <option value="online_store">Tienda en línea</option>
                      <option value="facebook">Facebook</option>
                      <option value="instagram">Instagram</option>
                      <option value="whatsapp">WhatsApp</option>
                      <option value="tiktok">TikTok</option>
                      <option value="campaign">Campaña digital</option>
                      <option value="walk_in">Venta asistida</option>
                      <option value="manual">Registro manual</option>
                    </select>
                  </div>
   
                  <div>
                    <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Estatus</label>
                    <select 
                      className="w-full h-10 border border-soft-gray rounded-xl px-3 text-sm focus:border-primary focus:outline-none bg-white"
                      value={formData.status || ''}
                      onChange={e => setFormData({...formData, status: e.target.value as any})}
                    >
                      <option value="active">Activo</option>
                      <option value="inactive">Inactivo</option>
                      <option value="prospect">Prospecto</option>
                      <option value="blocked">Bloqueado</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Tipo de cliente</label>
                    <select 
                      className="w-full h-10 border border-soft-gray rounded-xl px-3 text-sm focus:border-primary focus:outline-none bg-white"
                      value={formData.type || ''}
                      onChange={e => setFormData({...formData, type: e.target.value as any})}
                    >
                      <option value="new">Nuevo</option>
                      <option value="recurring">Recurrente</option>
                      <option value="vip">VIP</option>
                      <option value="prospect">Prospecto</option>
                      <option value="inactive">Inactivo</option>
                      <option value="blocked">Bloqueado</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Ciudad</label>
                    <Input value={formData.city || ''} onChange={e => setFormData({...formData, city: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Estado</label>
                    <Input value={formData.state || ''} onChange={e => setFormData({...formData, state: e.target.value})} />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-soft-gray/50">
                   <Button variant="outline" onClick={onClose}>{canEdit ? 'Cancelar' : 'Cerrar'}</Button>
                   {canEdit && <Button onClick={handleSave}>Guardar cliente</Button>}
                </div>
             </div>
          )}

          {activeTab === 'summary' && !isNew && customer && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-6">
                   <div className="p-6 rounded-2xl border border-soft-gray shadow-sm flex flex-col items-center justify-center text-center">
                      <div className="w-20 h-20 rounded-full bg-primary/10 text-primary flex items-center justify-center text-3xl font-black tracking-tighter mb-4">
                         {customer.name.substring(0,2).toUpperCase()}
                      </div>
                      <h3 className="text-xl font-bold text-text-gray mb-1">{customer.name}</h3>
                      <p className="text-sm font-medium text-text-gray/60 mb-3">{customer.sourceLabel}</p>
                      
                      <div className="flex gap-2">
                         <Badge variant="outline">{customer.type?.toUpperCase()}</Badge>
                         <Badge variant={customer.status === 'active' ? 'success' : 'outline'}>{customer.status?.toUpperCase()}</Badge>
                      </div>
                   </div>

                   <div className="p-6 rounded-2xl border border-soft-gray shadow-sm space-y-4">
                     <h4 className="font-bold text-text-gray border-b border-soft-gray pb-2 mb-4">Información de Contacto</h4>
                     <div>
                        <p className="text-[10px] font-bold text-text-gray/50 uppercase tracking-wider">Teléfono</p>
                        <p className="font-medium text-text-gray">{customer.phone}</p>
                     </div>
                     <div>
                        <p className="text-[10px] font-bold text-text-gray/50 uppercase tracking-wider">Correo</p>
                        <p className="font-medium text-text-gray">{customer.email}</p>
                     </div>
                     <div>
                        <p className="text-[10px] font-bold text-text-gray/50 uppercase tracking-wider">Ubicación principal</p>
                        <p className="font-medium text-text-gray">{customer.city}, {customer.state}</p>
                     </div>
                     <div className="pt-4 border-t border-soft-gray/50">
                        <a href={`https://wa.me/52${customer.phone.replace(/\D/g,'')}`} target="_blank" rel="noreferrer" className="w-full flex items-center justify-center gap-2 p-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-xl transition font-bold text-sm">
                           <MessageCircle className="w-4 h-4" />
                           Enviar WhatsApp
                        </a>
                     </div>
                   </div>
                </div>

                <div className="col-span-2 space-y-6">
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 rounded-xl border border-soft-gray bg-soft-gray/5">
                        <p className="text-[10px] font-bold text-text-gray/50 uppercase tracking-wider">Total Gastado</p>
                        <p className="text-lg font-black text-primary">{formatMoney(customer.stats?.totalSpent || 0)}</p>
                      </div>
                      <div className="p-4 rounded-xl border border-soft-gray bg-soft-gray/5">
                        <p className="text-[10px] font-bold text-text-gray/50 uppercase tracking-wider">Pedidos completados</p>
                        <p className="text-lg font-black text-text-gray">{customer.stats?.completedOrders || 0}</p>
                      </div>
                      <div className="p-4 rounded-xl border border-soft-gray bg-soft-gray/5">
                        <p className="text-[10px] font-bold text-text-gray/50 uppercase tracking-wider">Ticket Promedio</p>
                        <p className="text-lg font-black text-text-gray">{formatMoney(customer.stats?.averageTicket || 0)}</p>
                      </div>
                      <div className="p-4 rounded-xl border border-soft-gray bg-soft-gray/5">
                        <p className="text-[10px] font-bold text-text-gray/50 uppercase tracking-wider">Última Compra</p>
                        <p className="text-sm font-bold text-text-gray mt-1">
                          {customer.stats?.lastPurchaseAt ? new Date(customer.stats.lastPurchaseAt).toLocaleDateString() : 'Ninguna'}
                        </p>
                      </div>
                   </div>

                   <div className="p-6 rounded-2xl border border-soft-gray shadow-sm">
                     <h4 className="font-bold text-text-gray border-b border-soft-gray pb-2 mb-4">Direcciones Registradas ({customer.addresses?.length || 0})</h4>
                     {customer.addresses && customer.addresses.length > 0 ? (
                        <div className="space-y-4">
                          {customer.addresses.map(a => (
                            <div key={a.id} className="p-4 rounded-xl border border-soft-gray">
                              <div className="flex items-center gap-2 mb-2">
                                 <Badge variant="outline">{a.label || 'Dirección'}</Badge>
                                 {a.isDefault && <Badge variant="success">Principal</Badge>}
                              </div>
                              <p className="text-sm text-text-gray">
                                {a.street} {a.exteriorNumber} {a.interiorNumber && `Int ${a.interiorNumber}`}<br/>
                                {a.neighborhood}, C.P. {a.zipCode}<br/>
                                {a.city}, {a.state}
                              </p>
                            </div>
                          ))}
                        </div>
                     ) : (
                       <p className="text-sm text-text-gray/50 italic">No hay direcciones registradas.</p>
                     )}
                   </div>
                </div>
             </div>
          )}

          {activeTab === 'orders' && (
             <div>
                <h3 className="font-bold text-lg mb-4">Historial de Pedidos</h3>
                {myOrders.length > 0 ? (
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-soft-gray/10 text-text-gray/60 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Folio</th>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Fecha</th>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Total</th>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Estatus</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-soft-gray/20">
                       {myOrders.map(o => (
                         <tr key={o.id}>
                            <td className="px-4 py-3 font-bold">#{o.folio || o.id.substring(0,8)}</td>
                            <td className="px-4 py-3">{new Date(o.date).toLocaleString()}</td>
                            <td className="px-4 py-3 font-medium">{formatMoney(o.total)}</td>
                            <td className="px-4 py-3"><Badge variant="outline">{o.status}</Badge></td>
                         </tr>
                       ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-text-gray/50 italic">No hay pedidos asociados a este cliente.</p>
                )}
             </div>
          )}

          {activeTab === 'notes' && customer && (
             <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="font-bold text-lg">Notas y Seguimiento</h3>
                   {canEdit && (
                     <Button onClick={() => {
                       const text = prompt("Ingresa la observación:");
                       if (!text) return;
                       const newNote: CustomerNote = {
                         id: `note-${Date.now()}`, date: new Date().toISOString(), user: currentUser?.name || 'Sistema', text, type: 'General'
                       };
                       updateCustomer(customer.id, { notes: [...(customer.notes||[]), newNote] });
                       logAction('Nota agregada', 'Clientes', `Se agregó nota a ${customer.name}`);
                     }}>+ Nueva nota</Button>
                   )}
                </div>
                
                <div className="space-y-4">
                  {[...(customer.notes || [])].reverse().map(n => (
                    <div key={n.id} className="p-4 rounded-xl border border-soft-gray shadow-sm relative">
                       <span className="absolute -top-3 left-4 bg-white px-2 text-[10px] font-bold text-text-gray/50 uppercase tracking-wider border border-soft-gray rounded-full">{n.type || 'General'}</span>
                       <p className="text-sm text-text-gray mt-2">{n.text}</p>
                       <div className="flex justify-between items-center mt-3 text-xs text-text-gray/40 font-medium">
                         <span>Por: {n.user}</span>
                         <span>{new Date(n.date).toLocaleString()}</span>
                       </div>
                    </div>
                  ))}
                  {(!customer.notes || customer.notes.length === 0) && (
                    <p className="text-text-gray/50 italic text-center py-8">No hay notas registradas para este cliente.</p>
                  )}
                </div>
             </div>
          )}

          {activeTab === 'payments' && (
             <div>
                <h3 className="font-bold text-lg mb-4">Historial de Pagos</h3>
                {myPayments.length > 0 ? (
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-soft-gray/10 text-text-gray/60 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Referencia</th>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Monto</th>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Método</th>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Estatus</th>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Fecha</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-soft-gray/20">
                       {myPayments.map(p => (
                         <tr key={p.id}>
                            <td className="px-4 py-3 font-bold text-text-gray">{p.id}</td>
                            <td className="px-4 py-3 font-medium text-text-gray">{formatMoney(p.amount)}</td>
                            <td className="px-4 py-3">{p.method?.toUpperCase() || '-'}</td>
                            <td className="px-4 py-3"><Badge variant={p.status === 'completado' ? 'success' : 'outline'}>{p.status}</Badge></td>
                            <td className="px-4 py-3">{p.date ? new Date(p.date).toLocaleDateString() : '-'}</td>
                         </tr>
                       ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-text-gray/50 italic">No hay pagos asociados a este cliente.</p>
                )}
             </div>
          )}

          {activeTab === 'shipments' && (
             <div className="space-y-8">
                <div>
                  <h3 className="font-bold text-lg mb-4">Envíos a Domicilio</h3>
                  {myShipments.length > 0 ? (
                    <table className="w-full text-left text-sm border-collapse">
                      <thead className="bg-soft-gray/10 text-text-gray/60 text-xs uppercase">
                        <tr>
                          <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Paquetería</th>
                          <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Guía</th>
                          <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Estatus</th>
                          <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Dirección</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-soft-gray/20">
                         {myShipments.map(s => (
                           <tr key={s.id}>
                              <td className="px-4 py-3 text-text-gray">{s.courier}</td>
                              <td className="px-4 py-3 font-medium text-text-gray">{s.trackingNumber || 'Pendiente'}</td>
                              <td className="px-4 py-3"><Badge variant="outline">{s.status}</Badge></td>
                              <td className="px-4 py-3 text-xs text-text-gray/70">{s.destinationAddress.city}, {s.destinationAddress.state}</td>
                           </tr>
                         ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-text-gray/50 italic text-sm">No hay envíos registrados.</p>
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-4">Recolecciones en Sucursal</h3>
                  {myPickups.length > 0 ? (
                    <table className="w-full text-left text-sm border-collapse">
                      <thead className="bg-soft-gray/10 text-text-gray/60 text-xs uppercase">
                        <tr>
                          <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Sucursal</th>
                          <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Código</th>
                          <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Estatus</th>
                          <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Fecha Límite</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-soft-gray/20">
                         {myPickups.map(s => (
                           <tr key={s.id}>
                              <td className="px-4 py-3 text-text-gray">{s.branchName}</td>
                              <td className="px-4 py-3 font-medium text-text-gray">{s.pickupCode || 'Pendiente'}</td>
                              <td className="px-4 py-3"><Badge variant="outline">{s.status}</Badge></td>
                              <td className="px-4 py-3 text-xs text-text-gray/70">{s.deadlineDate ? new Date(s.deadlineDate).toLocaleDateString() : '-'}</td>
                           </tr>
                         ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-text-gray/50 italic text-sm">No hay recolecciones en sucursal.</p>
                  )}
                </div>
             </div>
          )}
          
          {activeTab === 'returns' && (
             <div>
                <h3 className="font-bold text-lg mb-4">Cambios y Devoluciones</h3>
                {myReturns.length > 0 ? (
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-soft-gray/10 text-text-gray/60 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Folio Solicitud</th>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Tipo</th>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Motivo</th>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Estatus</th>
                        <th className="px-4 py-3 font-bold border-b border-soft-gray/40">Fecha</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-soft-gray/20">
                       {myReturns.map(r => (
                         <tr key={r.id}>
                            <td className="px-4 py-3 font-bold text-text-gray">{r.id}</td>
                            <td className="px-4 py-3"><Badge variant="outline">{r.type}</Badge></td>
                            <td className="px-4 py-3 text-text-gray truncate max-w-[200px]">{r.reason}</td>
                            <td className="px-4 py-3"><Badge variant="outline">{r.status}</Badge></td>
                            <td className="px-4 py-3">{new Date(r.createdAt || '').toLocaleDateString()}</td>
                         </tr>
                       ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-text-gray/50 italic">No hay solicitudes de cambio/devolución registradas.</p>
                )}
             </div>
          )}

        </div>
      </div>
    </div>
  );
}
