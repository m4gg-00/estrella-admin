import React, { useState, useEffect } from 'react';
import { Branch } from '@/types';
import { Button, Input } from '@/components/ui';
import { X, MapPin } from 'lucide-react';

interface BranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  branch: Branch | null;
  onSave: (branch: Partial<Branch>) => void;
}

const DEFAULT_SCHEDULE = [
  { day: "Lunes", open: "09:00", close: "19:00", closed: false },
  { day: "Martes", open: "09:00", close: "19:00", closed: false },
  { day: "Miércoles", open: "09:00", close: "19:00", closed: false },
  { day: "Jueves", open: "09:00", close: "19:00", closed: false },
  { day: "Viernes", open: "09:00", close: "19:00", closed: false },
  { day: "Sábado", open: "10:00", close: "18:00", closed: false },
  { day: "Domingo", open: "10:00", close: "16:00", closed: true }
];

export function BranchModal({ isOpen, onClose, branch, onSave }: BranchModalProps) {
  const [formData, setFormData] = useState<Partial<Branch>>({});
  const [initialData, setInitialData] = useState<Partial<Branch>>({});
  const [error, setError] = useState('');
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    if (branch) {
      setFormData(branch);
      setInitialData(branch);
    } else {
      const emptyBranch: Partial<Branch> = {
        name: '', code: '', type: 'Tienda física', manager: '',
        phone: '', whatsapp: '', email: '', status: 'active',
        ecommercePickup: false, orderPreparation: false, showInConfirmations: false, notifyManager: false,
        preparationTime: '', pickupInstructions: '', customerMessage: '',
        address: {
          street: '', exteriorNumber: '', interiorNumber: '', neighborhood: '',
          zipCode: '', city: '', state: '', country: 'México', references: '', mapsUrl: ''
        },
        schedule: JSON.parse(JSON.stringify(DEFAULT_SCHEDULE)),
        notes: ''
      };
      setFormData(emptyBranch);
      setInitialData(emptyBranch);
    }
    setError('');
    setShowCancelConfirm(false);
  }, [branch, isOpen]);

  // Keyboard shortcut for Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !showCancelConfirm) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, formData, initialData, showCancelConfirm]);

  if (!isOpen) return null;

  const handleChange = (field: keyof Branch, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddressChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, address: { ...(prev.address as any), [field]: value } }));
  };

  const handleScheduleChange = (index: number, field: string, value: any) => {
    const newSchedule = [...(formData.schedule || [])];
    newSchedule[index] = { ...newSchedule[index], [field]: value };
    setFormData(prev => ({ ...prev, schedule: newSchedule }));
  };

  const handleCopyWeekdaySchedule = () => {
    const monday = formData.schedule?.[0];
    if (!monday) return;
    
    const newSchedule = [...(formData.schedule || [])];
    for (let i = 1; i <= 4; i++) { // Tue to Fri
      newSchedule[i] = { ...newSchedule[i], open: monday.open, close: monday.close, closed: monday.closed };
    }
    setFormData(prev => ({ ...prev, schedule: newSchedule }));
  };

  const handleClose = () => {
    if (JSON.stringify(formData) !== JSON.stringify(initialData)) {
      setShowCancelConfirm(true);
    } else {
      onClose();
    }
  };

  const handleSave = () => {
    setError('');
    // Validation
    if (!formData.name || !formData.code || !formData.manager || !formData.phone || !formData.address?.city || !formData.address?.state) {
      setError('Por favor completa todos los campos obligatorios (*).');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      setError('El formato del correo electrónico no es válido.');
      return;
    }

    if (formData.status === 'inactive' && formData.ecommercePickup) {
      setError('Una sucursal inactiva no puede estar disponible para recolección e-commerce.');
      return;
    }

    // Checking schedule
    if (formData.schedule) {
      for (const day of formData.schedule) {
        if (!day.closed && day.open && day.close && day.open >= day.close) {
          setError(`El horario de cierre para ${day.day} debe ser posterior a la apertura.`);
          return;
        }
      }
    }

    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-text-gray/40 backdrop-blur-sm transition-opacity">
      <div className="absolute inset-0" onClick={handleClose} />
      
      <div className="relative w-[95vw] md:w-[90vw] lg:max-w-[1000px] bg-white h-auto max-h-[90vh] md:max-h-[85vh] rounded-2xl md:rounded-[20px] shadow-[0_12px_40px_rgba(47,58,64,0.15)] flex flex-col animate-in fade-in zoom-in-[0.96] slide-in-from-bottom-2 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-soft-gray bg-bg-warm rounded-t-2xl md:rounded-t-[20px] shrink-0">
          <div>
            <h2 className="text-xl font-bold text-text-gray">{branch ? 'Editar sucursal' : 'Nueva sucursal'}</h2>
            <p className="text-sm text-text-gray/60 mt-1">Configura la información operativa y ubicación de la sucursal.</p>
          </div>
          <button onClick={handleClose} className="p-2 hover:bg-soft-gray rounded-full transition text-text-gray/60 hover:text-text-gray">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-8 bg-white modal-body">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100 font-medium">
              {error}
            </div>
          )}

          {formData.status === 'maintenance' && (
            <div className="bg-yellow-50 text-yellow-800 p-3 rounded-lg text-sm border border-yellow-200 font-medium">
              Esta sucursal está marcada en mantenimiento.
            </div>
          )}

          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-4 border-b border-soft-gray pb-2">1. Información general</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Nombre de sucursal *</label>
                <Input value={formData.name || ''} onChange={e => handleChange('name', e.target.value)} placeholder="Ej: Sucursal Centro" />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Código interno *</label>
                <Input value={formData.code || ''} onChange={e => handleChange('code', e.target.value.toUpperCase())} placeholder="Ej: CENTRO" />
              </div>
              <div>
                 <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Tipo de sucursal *</label>
                 <select 
                   className="w-full rounded-xl border-[1.5px] border-soft-gray px-4 py-2 text-sm text-text-gray outline-none focus:border-primary bg-white h-[42px]"
                   value={formData.type || 'Tienda física'}
                   onChange={e => handleChange('type', e.target.value)}
                 >
                   <option value="Tienda física">Tienda física</option>
                   <option value="Almacén">Almacén</option>
                   <option value="Punto de recolección">Punto de recolección</option>
                   <option value="Oficina administrativa">Oficina administrativa</option>
                 </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Responsable *</label>
                <Input value={formData.manager || ''} onChange={e => handleChange('manager', e.target.value)} />
              </div>
              <div>
                 <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Estatus *</label>
                 <select 
                   className="w-full rounded-xl border-[1.5px] border-soft-gray px-4 py-2 text-sm text-text-gray outline-none focus:border-primary bg-white h-[42px]"
                   value={formData.status || 'active'}
                   onChange={e => handleChange('status', e.target.value)}
                 >
                   <option value="active">Activa</option>
                   <option value="inactive">Inactiva</option>
                   <option value="maintenance">En mantenimiento</option>
                 </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Teléfono *</label>
                <Input value={formData.phone || ''} onChange={e => handleChange('phone', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">WhatsApp</label>
                <Input value={formData.whatsapp || ''} onChange={e => handleChange('whatsapp', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Correo</label>
                <Input type="email" value={formData.email || ''} onChange={e => handleChange('email', e.target.value)} />
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-4 border-b border-soft-gray pb-2 flex items-center">
              <MapPin className="w-4 h-4 mr-2" /> 2. Dirección
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Calle</label>
                <Input value={formData.address?.street || ''} onChange={e => handleAddressChange('street', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Núm Ext / Int</label>
                <div className="flex gap-2">
                  <Input placeholder="Ext" value={formData.address?.exteriorNumber || ''} onChange={e => handleAddressChange('exteriorNumber', e.target.value)} />
                  <Input placeholder="Int" value={formData.address?.interiorNumber || ''} onChange={e => handleAddressChange('interiorNumber', e.target.value)} />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Colonia</label>
                <Input value={formData.address?.neighborhood || ''} onChange={e => handleAddressChange('neighborhood', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Código Postal</label>
                <Input value={formData.address?.zipCode || ''} onChange={e => handleAddressChange('zipCode', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Ciudad *</label>
                <Input value={formData.address?.city || ''} onChange={e => handleAddressChange('city', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Estado *</label>
                <Input value={formData.address?.state || ''} onChange={e => handleAddressChange('state', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">País</label>
                <Input value={formData.address?.country || 'México'} onChange={e => handleAddressChange('country', e.target.value)} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Referencias</label>
                <Input value={formData.address?.references || ''} onChange={e => handleAddressChange('references', e.target.value)} />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Link Google Maps (URL)</label>
                <Input type="url" value={formData.address?.mapsUrl || ''} onChange={e => handleAddressChange('mapsUrl', e.target.value)} placeholder="https://maps.google.com/..." />
              </div>
            </div>
          </section>

          <section>
            <div className="flex justify-between items-center mb-4 border-b border-soft-gray pb-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-primary">3. Horarios</h3>
              <button type="button" onClick={handleCopyWeekdaySchedule} className="text-xs font-semibold text-accent hover:underline">
                Copiar de Lunes a Viernes
              </button>
            </div>
            <div className="overflow-x-auto rounded-xl border border-soft-gray">
              <table className="w-full text-left text-sm bg-white">
                <thead className="bg-bg-warm">
                  <tr>
                    <th className="p-3 font-semibold text-text-gray/80 border-b border-soft-gray">Día</th>
                    <th className="p-3 font-semibold text-text-gray/80 border-b border-soft-gray">Apertura</th>
                    <th className="p-3 font-semibold text-text-gray/80 border-b border-soft-gray">Cierre</th>
                    <th className="p-3 font-semibold text-text-gray/80 border-b border-soft-gray text-center">Descansa/Cerrado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-soft-gray">
                  {formData.schedule?.map((daySlot, index) => (
                    <tr key={daySlot.day}>
                      <td className="p-3 font-medium text-text-gray w-32">{daySlot.day}</td>
                      <td className="p-3">
                        <Input type="time" disabled={daySlot.closed} value={daySlot.open} onChange={e => handleScheduleChange(index, 'open', e.target.value)} className="h-[38px] w-32" />
                      </td>
                      <td className="p-3">
                        <Input type="time" disabled={daySlot.closed} value={daySlot.close} onChange={e => handleScheduleChange(index, 'close', e.target.value)} className="h-[38px] w-32" />
                      </td>
                      <td className="p-3 text-center">
                        <input 
                          type="checkbox" 
                          checked={daySlot.closed}
                          onChange={e => handleScheduleChange(index, 'closed', e.target.checked)}
                          className="w-4 h-4 rounded border-soft-gray text-primary focus:ring-primary"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-4 border-b border-soft-gray pb-2">4. Configuración E-commerce</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 bg-soft-gray/10 rounded-xl border border-soft-gray/50">
              <div className="space-y-4">
                <label className="flex items-start space-x-3 cursor-pointer">
                  <input type="checkbox" disabled={formData.status === 'inactive'} checked={formData.ecommercePickup || false} onChange={e => handleChange('ecommercePickup', e.target.checked)} className="mt-1 w-4 h-4 text-primary rounded border-soft-gray" />
                  <div>
                    <p className="text-sm font-bold text-text-gray">Disponible para recolección e-commerce</p>
                    <p className="text-xs text-text-gray/60 mt-0.5">Permite a los clientes recoger pedidos aquí.</p>
                  </div>
                </label>
                
                <label className="flex items-start space-x-3 cursor-pointer">
                  <input type="checkbox" disabled={formData.status === 'inactive'} checked={formData.orderPreparation || false} onChange={e => handleChange('orderPreparation', e.target.checked)} className="mt-1 w-4 h-4 text-primary rounded border-soft-gray" />
                  <div>
                    <p className="text-sm font-bold text-text-gray">Permite preparación de pedidos</p>
                    <p className="text-xs text-text-gray/60 mt-0.5">Los pedidos web pueden ser despachados desde aquí.</p>
                  </div>
                </label>

                <label className="flex items-start space-x-3 cursor-pointer">
                  <input type="checkbox" checked={formData.showInConfirmations || false} onChange={e => handleChange('showInConfirmations', e.target.checked)} className="mt-1 w-4 h-4 text-primary rounded border-soft-gray" />
                  <div>
                    <p className="text-sm font-bold text-text-gray">Mostrar en confirmaciones</p>
                    <p className="text-xs text-text-gray/60 mt-0.5">Incluir datos en correos y comprobantes.</p>
                  </div>
                </label>

                <label className="flex items-start space-x-3 cursor-pointer">
                  <input type="checkbox" checked={formData.notifyManager || false} onChange={e => handleChange('notifyManager', e.target.checked)} className="mt-1 w-4 h-4 text-primary rounded border-soft-gray" />
                  <div>
                    <p className="text-sm font-bold text-text-gray">Notificar al responsable</p>
                    <p className="text-xs text-text-gray/60 mt-0.5">Alertar a '{formData.manager}' sobre nuevos pedidos.</p>
                  </div>
                </label>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Tiempo estimado para preparar</label>
                  <Input value={formData.preparationTime || ''} onChange={e => handleChange('preparationTime', e.target.value)} placeholder="Ej: 2 horas, 1 día hábil" disabled={!formData.orderPreparation} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Instrucciones para recolección</label>
                  <textarea 
                    className="w-full rounded-xl border-1.5 border-soft-gray px-4 py-2 text-sm text-text-gray outline-none focus:border-primary resize-y min-h-[60px]"
                    value={formData.pickupInstructions || ''} 
                    onChange={e => handleChange('pickupInstructions', e.target.value)}
                    disabled={!formData.ecommercePickup}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-gray/70 mb-1.5">Mensaje para el cliente</label>
                  <Input value={formData.customerMessage || ''} onChange={e => handleChange('customerMessage', e.target.value)} disabled={!formData.ecommercePickup} />
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-4 border-b border-soft-gray pb-2">5. Observaciones internas</h3>
            <textarea 
              className="w-full rounded-xl border-1.5 border-soft-gray px-4 py-3 text-sm text-text-gray outline-none focus:border-primary min-h-[80px]"
              value={formData.notes || ''} 
              onChange={e => handleChange('notes', e.target.value)}
              placeholder="Anotaciones extra solo visibles para administradores..."
            />
          </section>

        </div>

        {/* Footer */}
        <div className="p-4 px-6 border-t border-soft-gray bg-bg-warm flex justify-end space-x-3 shrink-0 rounded-b-2xl md:rounded-b-[20px]">
          <Button variant="ghost" onClick={handleClose} className="rounded-xl border border-soft-gray bg-white text-text-gray hover:bg-soft-gray/30 transition shadow-sm h-10 px-5">
            Cancelar
          </Button>
          <Button onClick={handleSave} className="px-8 h-10 rounded-xl shadow-[0_4px_12px_rgba(1,142,200,0.3)] bg-primary text-white font-semibold hover:bg-primary/90 transition text-sm">
            Guardar sucursal
          </Button>
        </div>
      </div>

      {showCancelConfirm && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center px-4">
           <div className="absolute inset-0 bg-text-gray/40 backdrop-blur-sm" />
           <div className="relative bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200 text-center">
             <h3 className="text-lg font-bold text-text-gray mb-2">Hay cambios sin guardar</h3>
             <p className="text-sm text-text-gray/70 mb-6">
               ¿Deseas salir sin guardar? Los cambios que hayas realizado se perderán.
             </p>
             <div className="flex space-x-3 justify-center">
               <Button variant="ghost" onClick={() => setShowCancelConfirm(false)}>Continuar editando</Button>
               <Button variant="danger" onClick={onClose} className="bg-red-500 hover:bg-red-600 shadow-[0_4px_12px_rgba(239,68,68,0.3)]">Salir sin guardar</Button>
             </div>
           </div>
        </div>
      )}
    </div>
  );
}
