import React, { useState, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { StoreSettings } from '@/types';
import { Card, Input, Button } from '@/components/ui';
import { CheckCircle2, AlertCircle, Upload, Image as ImageIcon, Trash2 } from 'lucide-react';
import { DEFAULT_STORE_SETTINGS } from '@/data';

export function StoreSettingsForm() {
  const { storeSettings, updateStoreSettings, currentUser, logAction, resetStoreSettings } = useStore();
  const [formData, setFormData] = useState<StoreSettings>(storeSettings);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const canEdit = currentUser && ['super_admin', 'commercial_admin'].includes(currentUser.role);

  useEffect(() => {
    setFormData(storeSettings);
  }, [storeSettings]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleIdentityChange = (field: keyof StoreSettings, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddressChange = (field: keyof StoreSettings['address'], value: string) => {
    setFormData(prev => ({ ...prev, address: { ...prev.address, [field]: value } }));
  };

  const handleBrandingChange = (field: keyof StoreSettings['branding'], value: string | null) => {
    setFormData(prev => ({ ...prev, branding: { ...prev.branding, [field]: value } }));
  };

  const handleScheduleChange = (index: number, field: string, value: any) => {
    const updatedSchedule = [...formData.schedule];
    updatedSchedule[index] = { ...updatedSchedule[index], [field]: value };
    setFormData(prev => ({ ...prev, schedule: updatedSchedule }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!canEdit) return;
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast('La imagen excede el tamaño máximo permitido de 2 MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        handleBrandingChange('logo', reader.result as string);
        logAction('Cambio de Logo', 'Configuración', 'El usuario actualizó el logo de la tienda.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!formData.commercialName || !formData.phone || !formData.whatsapp) {
      showToast('Por favor completa los campos obligatorios: Nombre comercial, Teléfono y WhatsApp.', 'error');
      return;
    }
    
    // Log meaningful changes
    if (formData.commercialName !== storeSettings.commercialName) {
      logAction('Cambio de Información', 'Configuración', `Cambió el nombre comercial a ${formData.commercialName}`);
    }
    if (formData.phone !== storeSettings.phone) {
      logAction('Cambio de Contacto', 'Configuración', `Cambió el teléfono principal a ${formData.phone}`);
    }

    updateStoreSettings(formData);
    showToast('Datos de la tienda actualizados correctamente.');
  };

  if (!canEdit && currentUser?.role !== 'viewer') {
    return (
      <div className="p-8 text-center text-text-gray/60 font-semibold bg-white rounded-2xl shadow-sm border border-soft-gray">
        No tienes permisos para visualizar o modificar la configuración de la tienda.
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-[100px] relative">
      {toast && (
        <div className={`fixed top-20 right-8 z-50 flex items-center p-4 rounded-lg shadow-xl animate-in fade-in slide-in-from-top-4 ${toast.type === 'success' ? 'bg-white border-l-4 border-green-500 text-text-gray' : 'bg-red-50 border-l-4 border-red-500 text-red-700'}`}>
           {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5 mr-3 text-green-500" /> : <AlertCircle className="w-5 h-5 mr-3 text-red-500" />}
           <strong className="text-sm font-semibold">{toast.message}</strong>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-text-gray">Datos de la tienda</h1>
        <p className="text-text-gray/60 mt-1">Administra la información general, identidad visual y datos de contacto de Zapatería Estrella.</p>
        {!canEdit && (
          <p className="mt-2 text-sm font-semibold text-red-500 bg-red-50/50 p-2 px-4 rounded-lg inline-block border border-red-100">
            Vista de solo lectura. No tienes permisos para modificar.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* 1. Identidad de la tienda */}
          <Card className="p-6">
            <h2 className="text-lg font-bold text-text-gray border-b border-soft-gray pb-3 mb-5">1. Identidad de la tienda</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Nombre comercial *</label>
                <Input value={formData.commercialName} onChange={(e) => handleIdentityChange('commercialName', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Razón social</label>
                <Input value={formData.businessName} onChange={(e) => handleIdentityChange('businessName', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">RFC</label>
                <Input value={formData.rfc} onChange={(e) => handleIdentityChange('rfc', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Eslogan</label>
                <Input value={formData.slogan} onChange={(e) => handleIdentityChange('slogan', e.target.value)} disabled={!canEdit} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Descripción breve</label>
                <Input value={formData.shortDescription} onChange={(e) => handleIdentityChange('shortDescription', e.target.value)} disabled={!canEdit} />
              </div>
            </div>
          </Card>

          {/* 3. Datos de contacto */}
          <Card className="p-6">
            <h2 className="text-lg font-bold text-text-gray border-b border-soft-gray pb-3 mb-5">3. Datos de contacto</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Teléfono principal *</label>
                <Input value={formData.phone} onChange={(e) => handleIdentityChange('phone', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">WhatsApp *</label>
                <Input value={formData.whatsapp} onChange={(e) => handleIdentityChange('whatsapp', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Correo de atención</label>
                <Input type="email" value={formData.customerEmail} onChange={(e) => handleIdentityChange('customerEmail', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Correo administrativo</label>
                <Input type="email" value={formData.adminEmail} onChange={(e) => handleIdentityChange('adminEmail', e.target.value)} disabled={!canEdit} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Sitio web</label>
                <Input value={formData.website} onChange={(e) => handleIdentityChange('website', e.target.value)} disabled={!canEdit} />
              </div>
            </div>
          </Card>

          {/* 4. Dirección */}
          <Card className="p-6">
            <h2 className="text-lg font-bold text-text-gray border-b border-soft-gray pb-3 mb-5">4. Dirección principal</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Calle</label>
                <Input value={formData.address.street} onChange={(e) => handleAddressChange('street', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Número ext/int</label>
                <div className="flex gap-2">
                  <Input placeholder="Ext" value={formData.address.exteriorNumber} onChange={(e) => handleAddressChange('exteriorNumber', e.target.value)} disabled={!canEdit} />
                  <Input placeholder="Int" value={formData.address.interiorNumber} onChange={(e) => handleAddressChange('interiorNumber', e.target.value)} disabled={!canEdit} />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Colonia</label>
                <Input value={formData.address.neighborhood} onChange={(e) => handleAddressChange('neighborhood', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">C.P.</label>
                <Input value={formData.address.zipCode} onChange={(e) => handleAddressChange('zipCode', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Ciudad</label>
                <Input value={formData.address.city} onChange={(e) => handleAddressChange('city', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Estado</label>
                <Input value={formData.address.state} onChange={(e) => handleAddressChange('state', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">País</label>
                <Input value={formData.address.country} onChange={(e) => handleAddressChange('country', e.target.value)} disabled={!canEdit} />
              </div>
            </div>
          </Card>

          {/* 5. Horarios */}
          <Card className="p-6">
            <h2 className="text-lg font-bold text-text-gray border-b border-soft-gray pb-3 mb-5">5. Horarios de atención</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-soft-gray/20 text-text-gray/60 uppercase tracking-wider text-xs">
                    <th className="p-3 font-bold border-b border-soft-gray/50">Día</th>
                    <th className="p-3 font-bold border-b border-soft-gray/50">Apertura</th>
                    <th className="p-3 font-bold border-b border-soft-gray/50">Cierre</th>
                    <th className="p-3 font-bold border-b border-soft-gray/50 text-center">Cerrado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-soft-gray">
                  {formData.schedule.map((slot, index) => (
                    <tr key={slot.day}>
                      <td className="p-3 font-semibold text-text-gray">{slot.day}</td>
                      <td className="p-3">
                        <Input type="time" value={slot.open} onChange={(e) => handleScheduleChange(index, 'open', e.target.value)} disabled={!canEdit || slot.closed} className="h-9" />
                      </td>
                      <td className="p-3">
                        <Input type="time" value={slot.close} onChange={(e) => handleScheduleChange(index, 'close', e.target.value)} disabled={!canEdit || slot.closed} className="h-9" />
                      </td>
                      <td className="p-3 text-center">
                        <input 
                          type="checkbox" 
                          checked={slot.closed} 
                          onChange={(e) => handleScheduleChange(index, 'closed', e.target.checked)} 
                          disabled={!canEdit}
                          className="w-4 h-4 text-primary rounded border-soft-gray focus:ring-primary"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          {/* 2. Logo */}
          <Card className="p-6">
            <h2 className="text-lg font-bold text-text-gray border-b border-soft-gray pb-3 mb-5">2. Logo e imagen institucional</h2>
            
            <div className="flex flex-col items-center justify-center p-6 bg-soft-gray/20 border-2 border-dashed border-soft-gray rounded-xl mb-4 relative overflow-hidden group">
              {formData.branding.logo ? (
                <img src={formData.branding.logo} alt="Logo" className="max-w-[200px] max-h-[160px] object-contain" />
              ) : (
                <div className="flex flex-col items-center text-text-gray/40">
                  <ImageIcon className="w-12 h-12 mb-2" />
                  <span className="font-semibold text-sm">Sin logo principal</span>
                </div>
              )}
            </div>

            {canEdit && (
              <div className="space-y-3">
                <label className="flex items-center justify-center w-full px-4 py-2 bg-white border border-primary text-primary font-semibold rounded-xl cursor-pointer hover:bg-primary/5 transition">
                  <Upload className="w-4 h-4 mr-2" />
                  Cambiar logo
                  <input type="file" accept="image/png, image/jpeg, image/svg+xml" onChange={handleLogoUpload} className="hidden" />
                </label>
                {formData.branding.logo && (
                  <button onClick={() => handleBrandingChange('logo', null)} className="flex items-center justify-center w-full px-4 py-2 text-red-500 font-semibold rounded-xl hover:bg-red-50 transition border border-transparent">
                    <Trash2 className="w-4 h-4 mr-2" /> Eliminar logo
                  </button>
                )}
                <p className="text-[11px] text-text-gray/50 text-center px-2">
                  Formatos recomendados: PNG, JPG o SVG. Tamaño sugerido: 500x500 px. (Máx 2MB)
                </p>
              </div>
            )}
          </Card>

          {/* 6. Settings */}
          <Card className="p-6">
            <h2 className="text-lg font-bold text-text-gray border-b border-soft-gray pb-3 mb-5">Redes Sociales</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Facebook</label>
                <Input value={formData.facebook} onChange={(e) => handleIdentityChange('facebook', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Instagram</label>
                <Input value={formData.instagram} onChange={(e) => handleIdentityChange('instagram', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">TikTok</label>
                <Input value={formData.tiktok} onChange={(e) => handleIdentityChange('tiktok', e.target.value)} disabled={!canEdit} />
              </div>
            </div>
          </Card>
        </div>
      </div>

      {canEdit && (
        <div className="fixed bottom-0 left-0 right-0 md:left-64 bg-white border-t border-soft-gray p-4 px-6 flex justify-between items-center shadow-[0_-4px_20px_rgba(47,58,64,0.05)] z-20">
          <Button variant="ghost" onClick={() => { setFormData(DEFAULT_STORE_SETTINGS); resetStoreSettings(); showToast('Valores demo restaurados.'); }} className="text-text-gray/60 font-semibold text-sm">
            Restaurar demo
          </Button>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setFormData(storeSettings)}>Cancelar</Button>
            <Button onClick={handleSave} className="shadow-[0_4px_12px_rgba(1,142,200,0.3)] bg-primary px-8 text-white font-semibold flex items-center">
               <CheckCircle2 className="w-4 h-4 mr-2" /> Guardar cambios
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
