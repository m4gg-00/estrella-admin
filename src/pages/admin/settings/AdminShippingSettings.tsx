import React, { useState, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { ShippingSettings, loadShippingSettings, saveShippingSettings, addAuditLog, defaultShippingSettings } from '@/lib/settings';
import { Card, Button, Input, Badge } from '@/components/ui';
import { Save, RotateCcw, Truck, Package, Map, Store, MessageSquare } from 'lucide-react';

export function AdminShippingSettings() {
  const { currentUser, logAction } = useStore();
  const [settings, setSettings] = useState<ShippingSettings | null>(null);
  const [activeTab, setActiveTab] = useState<'methods' | 'carriers' | 'rates' | 'pickup' | 'messages'>('methods');
  const [toastMessage, setToastMessage] = useState('');

  const canEdit = currentUser && ['super_admin', 'commercial_admin', 'orders'].includes(currentUser.role);
  const canView = currentUser && ['super_admin', 'commercial_admin', 'viewer', 'orders', 'support'].includes(currentUser.role);

  useEffect(() => {
    setSettings(loadShippingSettings());
  }, []);

  if (!canView) {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-xl m-8 border border-red-200">
        No tienes permisos para acceder a este módulo.
      </div>
    );
  }

  if (!settings) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleSave = () => {
    saveShippingSettings(settings);
    logAction('Edición', 'Configuración Envíos', 'Actualizó configuración de envíos y paqueterías');
    addAuditLog({
       user: currentUser?.name || 'Sistema',
       role: currentUser?.role || 'Sistema',
       module: 'Configuración Envíos',
       action: 'Guardar',
       detail: 'Actualizó la configuración global de envíos',
       type: 'configuracion',
       reference: 'CFG-SHIP',
       device: navigator.userAgent,
       ip: 'local'
    });
    showToast('Configuración de envíos actualizada correctamente.');
  };

  const handleRestore = () => {
    if (window.confirm("¿Restaurar a valores demo? Se perderán los cambios no guardados.")) {
       setSettings(defaultShippingSettings);
       showToast('Valores demo restaurados. Haz clic en Guardar para confirmar.');
    }
  };

  const renderMethods = () => (
    <div className="space-y-4">
       {settings.deliveryMethods.map((dm, idx) => (
          <Card key={dm.id} className="p-4 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center border-[rgba(232,226,216,0.9)] rounded-[18px]">
             <div>
                <h4 className="font-bold text-text-gray">{dm.name}</h4>
                <p className="text-sm text-text-gray/60 mb-2">{dm.description} • ETA: {dm.estimatedTime}</p>
                <div className="flex gap-1 flex-wrap">
                   {dm.channels.map((ch: string) => <span key={ch}><Badge className="bg-soft-gray/20 text-xs text-text-gray/60">{ch}</Badge></span>)}
                </div>
             </div>
             <div className="flex items-center gap-3">
                <span className="text-sm text-text-gray/50">{dm.active ? 'Activo' : 'Inactivo'}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={dm.active} disabled={!canEdit} onChange={e => {
                     const updated = [...settings.deliveryMethods];
                     updated[idx].active = e.target.checked;
                     setSettings({...settings, deliveryMethods: updated});
                  }} />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
             </div>
          </Card>
       ))}
    </div>
  );

  const renderCarriers = () => (
    <div className="space-y-4">
       {settings.carriers.map((cr, idx) => (
          <Card key={cr.id} className="p-4 border-l-4 border-l-primary flex flex-col gap-4 border-y border-r border-[rgba(232,226,216,0.9)] rounded-[18px]">
             <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                   <h4 className="font-bold text-text-gray">{cr.name}</h4>
                   <Badge className="bg-gray-100 text-gray-700">{cr.code}</Badge>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={cr.active} disabled={!canEdit} onChange={e => {
                     const updated = [...settings.carriers];
                     updated[idx].active = e.target.checked;
                     setSettings({...settings, carriers: updated});
                  }} />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm mt-2">
                <div>
                  <p className="text-text-gray/60 mb-1">Costo Base ($)</p>
                  <Input type="number" disabled={!canEdit} value={cr.baseCost} onChange={e => {
                     const updated = [...settings.carriers];
                     updated[idx].baseCost = parseFloat(e.target.value)||0;
                     setSettings({...settings, carriers: updated});
                  }} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
                </div>
                <div>
                  <p className="text-text-gray/60 mb-1">Tiempo Estimado</p>
                  <Input disabled={!canEdit} value={cr.estimatedDays} onChange={e => {
                     const updated = [...settings.carriers];
                     updated[idx].estimatedDays = e.target.value;
                     setSettings({...settings, carriers: updated});
                  }} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
                </div>
                <div className="lg:col-span-3">
                  <p className="text-text-gray/60 mb-1">URL Rastreo (usa {'{trackingNumber}'})</p>
                  <Input disabled={!canEdit} value={cr.trackingUrlTemplate} onChange={e => {
                     const updated = [...settings.carriers];
                     updated[idx].trackingUrlTemplate = e.target.value;
                     setSettings({...settings, carriers: updated});
                  }} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
                </div>
             </div>
          </Card>
       ))}
    </div>
  );

  const renderRates = () => (
    <div className="space-y-6">
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white p-6 rounded-[18px] border border-[rgba(232,226,216,0.9)] shadow-sm">
         <div>
            <label className="block text-sm text-text-gray mb-1">Tarifa Nacional Base ($)</label>
            <Input type="number" value={settings.ratesAndZones.nationalRate} disabled={!canEdit} onChange={e => setSettings({...settings, ratesAndZones: {...settings.ratesAndZones, nationalRate: parseFloat(e.target.value)||0}})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
         </div>
         <div>
            <label className="block text-sm text-text-gray mb-1">Tarifa Local ($)</label>
            <Input type="number" value={settings.ratesAndZones.localRate} disabled={!canEdit} onChange={e => setSettings({...settings, ratesAndZones: {...settings.ratesAndZones, localRate: parseFloat(e.target.value)||0}})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
         </div>
         <div>
            <label className="block text-sm text-text-gray mb-1">Envío Gratis Desde ($)</label>
            <Input type="number" value={settings.ratesAndZones.freeShippingThreshold} disabled={!canEdit} onChange={e => setSettings({...settings, ratesAndZones: {...settings.ratesAndZones, freeShippingThreshold: parseFloat(e.target.value)||0}})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
         </div>
       </div>

       <div className="bg-white rounded-[18px] border border-[rgba(232,226,216,0.9)] shadow-sm overflow-hidden">
          <table className="w-full text-left whitespace-nowrap text-sm">
               <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-[rgba(232,226,216,0.9)]">
                 <tr>
                    <th className="px-4 py-3">Zona</th>
                    <th className="px-4 py-3">Región</th>
                    <th className="px-4 py-3">Costo</th>
                    <th className="px-4 py-3">ETA</th>
                    <th className="px-4 py-3">Activa</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-[rgba(232,226,216,0.9)]">
                   {settings.ratesAndZones.zones.map((z, idx) => (
                      <tr key={z.id}>
                         <td className="px-4 py-3 font-medium text-text-gray">{z.name}</td>
                         <td className="px-4 py-3 text-text-gray/80">{z.region}</td>
                         <td className="px-4 py-3 text-text-gray font-bold">${z.cost}</td>
                         <td className="px-4 py-3 text-text-gray/80">{z.estimatedTime}</td>
                         <td className="px-4 py-3">
                            <label className="relative inline-flex items-center cursor-pointer">
                               <input type="checkbox" className="sr-only peer" checked={z.active} disabled={!canEdit} onChange={e => {
                                  const updated = [...settings.ratesAndZones.zones];
                                  updated[idx].active = e.target.checked;
                                  setSettings({...settings, ratesAndZones: {...settings.ratesAndZones, zones: updated}});
                               }} />
                               <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                         </td>
                      </tr>
                   ))}
               </tbody>
          </table>
       </div>
    </div>
  );

  const renderPickup = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-[18px] border border-[rgba(232,226,216,0.9)] shadow-sm">
       <div className="space-y-4">
          <label className="flex items-center gap-2 cursor-pointer text-sm font-bold border-b border-[rgba(232,226,216,0.9)] pb-2">
             <input type="checkbox" className="w-4 h-4 text-primary rounded" checked={settings.pickupRules.allowPickup} disabled={!canEdit} onChange={e => setSettings({...settings, pickupRules: {...settings.pickupRules, allowPickup: e.target.checked}})} />
             Permitir Recolección en Sucursal
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-sm">
             <input type="checkbox" className="w-4 h-4 text-primary rounded" checked={settings.pickupRules.requiresId} disabled={!canEdit} onChange={e => setSettings({...settings, pickupRules: {...settings.pickupRules, requiresId: e.target.checked}})} />
             Requiere Identificación Oficial
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-sm">
             <input type="checkbox" className="w-4 h-4 text-primary rounded" checked={settings.pickupRules.requiresCode} disabled={!canEdit} onChange={e => setSettings({...settings, pickupRules: {...settings.pickupRules, requiresCode: e.target.checked}})} />
             Requiere Código / Folio del pedido
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-sm">
             <input type="checkbox" className="w-4 h-4 text-primary rounded" checked={settings.pickupRules.allowOtherPerson} disabled={!canEdit} onChange={e => setSettings({...settings, pickupRules: {...settings.pickupRules, allowOtherPerson: e.target.checked}})} />
             Permitir recolectar a otra persona
          </label>
       </div>
       <div className="space-y-4">
          <div>
            <label className="block text-sm text-text-gray mb-1">Días límite para recoger</label>
            <Input type="number" value={settings.pickupRules.maxDaysToPickup} disabled={!canEdit} onChange={e => setSettings({...settings, pickupRules: {...settings.pickupRules, maxDaysToPickup: parseInt(e.target.value)||0}})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
          </div>
          <div>
            <label className="block text-sm text-text-gray mb-1">Mensaje de Instrucciones</label>
            <textarea className="w-full px-3 py-2 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white min-h-[60px] outline-none focus:border-primary" disabled={!canEdit} value={settings.pickupRules.instructionsMsg} onChange={e => setSettings({...settings, pickupRules: {...settings.pickupRules, instructionsMsg: e.target.value}})} />
          </div>
       </div>
    </div>
  );

  const renderMessages = () => (
    <div className="bg-white p-6 rounded-[18px] border border-[rgba(232,226,216,0.9)] shadow-sm space-y-4">
       {Object.entries(settings.messages).map(([key, msg]) => (
          <div key={key}>
            <label className="block text-sm text-text-gray font-medium mb-1 uppercase tracking-wide opacity-80">{key.replace(/_/g,' ')}</label>
            <textarea 
               className="w-full px-3 py-2 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white min-h-[50px] outline-none focus:border-primary" 
               disabled={!canEdit}
               value={msg as string}
               onChange={e => setSettings({...settings, messages: {...settings.messages, [key]: e.target.value}})}
            />
          </div>
       ))}
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-green-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-in slide-in-from-top-4">
          <MessageSquare className="w-5 h-5" />
          <p className="text-sm font-medium">{toastMessage}</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray display-title">Configuración de envíos</h1>
          <p className="text-sm text-text-gray/60 max-w-2xl mt-1">Define métodos de entrega, paqueterías, tarifas, zonas de cobertura y reglas de envío para pedidos e-commerce.</p>
        </div>
        <div className="flex gap-2">
          {canEdit && (
            <>
              <Button variant="outline" onClick={handleRestore} className="bg-white shadow-sm flex items-center h-10 border-[rgba(232,226,216,0.9)] rounded-[18px]">
                <RotateCcw className="w-4 h-4 mr-2" /> Restaurar valores demo
              </Button>
              <Button onClick={handleSave} className="bg-primary text-white shadow-sm h-10 rounded-[18px]">
                <Save className="w-4 h-4 mr-2" /> Guardar configuración
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="flex border-b border-[rgba(232,226,216,0.9)] mb-6 gap-6 overflow-x-auto">
         <button className={`pb-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'methods' ? 'border-primary text-primary' : 'border-transparent text-text-gray/60 hover:text-text-gray'}`} onClick={() => setActiveTab('methods')}><Truck className="w-4 h-4" /> Métodos de entrega</button>
         <button className={`pb-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'carriers' ? 'border-primary text-primary' : 'border-transparent text-text-gray/60 hover:text-text-gray'}`} onClick={() => setActiveTab('carriers')}><Package className="w-4 h-4" /> Paqueterías</button>
         <button className={`pb-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'rates' ? 'border-primary text-primary' : 'border-transparent text-text-gray/60 hover:text-text-gray'}`} onClick={() => setActiveTab('rates')}><Map className="w-4 h-4" /> Tarifas y Zonas</button>
         <button className={`pb-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'pickup' ? 'border-primary text-primary' : 'border-transparent text-text-gray/60 hover:text-text-gray'}`} onClick={() => setActiveTab('pickup')}><Store className="w-4 h-4" /> Recolección</button>
         <button className={`pb-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'messages' ? 'border-primary text-primary' : 'border-transparent text-text-gray/60 hover:text-text-gray'}`} onClick={() => setActiveTab('messages')}><MessageSquare className="w-4 h-4" /> Mensajes</button>
      </div>

      <div className="pb-8">
         {activeTab === 'methods' && renderMethods()}
         {activeTab === 'carriers' && renderCarriers()}
         {activeTab === 'rates' && renderRates()}
         {activeTab === 'pickup' && renderPickup()}
         {activeTab === 'messages' && renderMessages()}
      </div>

    </div>
  );
}
