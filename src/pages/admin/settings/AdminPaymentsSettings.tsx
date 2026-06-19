import React, { useState, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { PaymentSettings, loadPaymentSettings, savePaymentSettings, addAuditLog, defaultPaymentSettings } from '@/lib/settings';
import { Card, Button, Input, Badge } from '@/components/ui';
import { Save, RotateCcw, CreditCard, Key, ShieldCheck, RefreshCw, MessageSquare, PlayCircle } from 'lucide-react';

export function AdminPaymentsSettings() {
  const { currentUser, logAction } = useStore();
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [activeTab, setActiveTab] = useState<'methods' | 'gateways' | 'rules' | 'refunds' | 'messages'>('methods');
  const [toastMessage, setToastMessage] = useState('');

  const canEdit = currentUser && ['super_admin', 'commercial_admin'].includes(currentUser.role);
  const canView = currentUser && ['super_admin', 'commercial_admin', 'viewer'].includes(currentUser.role);

  useEffect(() => {
    setSettings(loadPaymentSettings());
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
    savePaymentSettings(settings);
    logAction('Edición', 'Configuración Pagos', 'Actualizó configuración de pagos');
    addAuditLog({
       user: currentUser?.name || 'Sistema',
       role: currentUser?.role || 'Sistema',
       module: 'Configuración Pagos',
       action: 'Guardar',
       detail: 'Actualizó la configuración global de pagos',
       type: 'configuracion',
       reference: 'CFG-PAG',
       device: navigator.userAgent,
       ip: 'local'
    });
    showToast('Configuración de pagos actualizada correctamente.');
  };

  const handleRestore = () => {
    if (window.confirm("¿Restaurar a valores demo? Se perderán los cambios no guardados.")) {
       setSettings(defaultPaymentSettings);
       showToast('Valores demo restaurados. Haz clic en Guardar para confirmar.');
    }
  };

  const testConnection = () => {
    showToast('Conexión demo validada correctamente.');
  };

  const renderMethods = () => (
    <div className="space-y-4">
       {settings.paymentMethods.map((pm, idx) => (
          <Card key={pm.id} className="p-4 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center border-[rgba(232,226,216,0.9)] rounded-[18px]">
             <div>
                <h4 className="font-bold text-text-gray">{pm.name}</h4>
                <p className="text-sm text-text-gray/60 mb-2">Expira en: {pm.expirationHours} hrs • Confrmación manual: {pm.requiresManualConfirmation ? 'Sí' : 'No'}</p>
                <div className="flex gap-1 flex-wrap">
                   {pm.channels.map((ch: string) => <span key={ch}><Badge className="bg-soft-gray/20 text-xs text-text-gray/60">{ch}</Badge></span>)}
                </div>
             </div>
             <div className="flex items-center gap-3">
                <span className="text-sm text-text-gray/50">{pm.active ? 'Activo' : 'Inactivo'}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={pm.active} disabled={!canEdit} onChange={e => {
                     const newMethods = [...settings.paymentMethods];
                     newMethods[idx].active = e.target.checked;
                     setSettings({...settings, paymentMethods: newMethods});
                  }} />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
             </div>
          </Card>
       ))}
    </div>
  );

  const renderGateways = () => (
    <div className="space-y-4">
       {settings.gateways.map((gw, idx) => (
          <Card key={gw.id} className="p-4 border-l-4 border-l-primary flex flex-col gap-4 border-[rgba(232,226,216,0.9)] rounded-[18px]">
             <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                   <h4 className="font-bold text-text-gray">{gw.name}</h4>
                   <Badge className={gw.mode === 'demo' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}>{gw.mode}</Badge>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={gw.active} disabled={!canEdit} onChange={e => {
                     const newGw = [...settings.gateways];
                     newGw[idx].active = e.target.checked;
                     setSettings({...settings, gateways: newGw});
                  }} />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mt-2">
                <div>
                  <p className="text-text-gray/60 mb-1">Llave pública</p>
                  <Input disabled value={gw.publicKey} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
                </div>
                <div>
                  <p className="text-text-gray/60 mb-1">Llave secreta</p>
                  <Input disabled value="••••••••••••••••" type="password" className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
                </div>
                <div>
                  <p className="text-text-gray/60 mb-1">URL Webhook</p>
                  <Input disabled value={gw.webhookUrl} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
                </div>
                <div className="flex items-end">
                   <Button variant="outline" onClick={testConnection} className="border-[rgba(232,226,216,0.9)] rounded-[8px]"><PlayCircle className="w-4 h-4 mr-2"/> Probar conexión demo</Button>
                </div>
             </div>
          </Card>
       ))}
    </div>
  );

  const renderRules = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-[18px] border border-[rgba(232,226,216,0.9)] shadow-sm">
      <div className="space-y-4">
         <div>
            <label className="block text-sm text-text-gray mb-1">Tiempo de reserva de inventario (horas)</label>
            <Input type="number" value={settings.inventoryReservationHours} disabled={!canEdit} onChange={e => setSettings({...settings, inventoryReservationHours: parseInt(e.target.value)||0})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
         </div>
         <div>
            <label className="block text-sm text-text-gray mb-1">Liberar inventario al expirar</label>
            <select className="w-full px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white" disabled={!canEdit} value={settings.releaseInventoryOnExpiration ? 'yes' : 'no'} onChange={e => setSettings({...settings, releaseInventoryOnExpiration: e.target.value === 'yes'})}>
               <option value="yes">Sí, liberar</option>
               <option value="no">No liberar (mantener apartado)</option>
            </select>
         </div>
         <div>
            <label className="block text-sm text-text-gray mb-1">Confirmación automática de pasarela</label>
            <select className="w-full px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white" disabled={!canEdit} value={settings.autoConfirmGatewayPayments ? 'yes' : 'no'} onChange={e => setSettings({...settings, autoConfirmGatewayPayments: e.target.value === 'yes'})}>
               <option value="yes">Sí, confirmar y procesar</option>
               <option value="no">No, requerir validación</option>
            </select>
         </div>
      </div>
      <div className="space-y-4">
          <div>
            <label className="block text-sm text-text-gray mb-1">Permitir reintentos de pago</label>
            <select className="w-full px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white" disabled={!canEdit} value={settings.allowRetries ? 'yes' : 'no'} onChange={e => setSettings({...settings, allowRetries: e.target.value === 'yes'})}>
               <option value="yes">Sí</option>
               <option value="no">No</option>
            </select>
         </div>
         <div>
            <label className="block text-sm text-text-gray mb-1">Máximo de reintentos</label>
            <Input type="number" value={settings.maxRetries} disabled={!canEdit || !settings.allowRetries} onChange={e => setSettings({...settings, maxRetries: parseInt(e.target.value)||0})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
         </div>
         <div>
            <label className="block text-sm text-text-gray mb-1">Al expirar pago pendiente</label>
            <select className="w-full px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white" disabled={!canEdit} value={settings.cancelOrderOnExpiration ? 'yes' : 'no'} onChange={e => setSettings({...settings, cancelOrderOnExpiration: e.target.value === 'yes'})}>
               <option value="yes">Cancelar pedido</option>
               <option value="no">Mantener pedido pendiente</option>
            </select>
         </div>
      </div>
    </div>
  );

  const renderRefunds = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-[18px] border border-[rgba(232,226,216,0.9)] shadow-sm">
       <div className="space-y-4">
          <label className="flex items-center gap-2 cursor-pointer text-sm">
             <input type="checkbox" className="w-4 h-4 text-primary rounded" checked={settings.refundRules.allowFullRefund} disabled={!canEdit} onChange={e => setSettings({...settings, refundRules: {...settings.refundRules, allowFullRefund: e.target.checked}})} />
             Permitir reembolso total
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-sm">
             <input type="checkbox" className="w-4 h-4 text-primary rounded" checked={settings.refundRules.allowPartialRefund} disabled={!canEdit} onChange={e => setSettings({...settings, refundRules: {...settings.refundRules, allowPartialRefund: e.target.checked}})} />
             Permitir reembolso parcial
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-sm">
             <input type="checkbox" className="w-4 h-4 text-primary rounded" checked={settings.refundRules.requiresAdminAuth} disabled={!canEdit} onChange={e => setSettings({...settings, refundRules: {...settings.refundRules, requiresAdminAuth: e.target.checked}})} />
             Requiere autorización de administrador
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-sm">
             <input type="checkbox" className="w-4 h-4 text-primary rounded" checked={settings.refundRules.automaticOrderImpact} disabled={!canEdit} onChange={e => setSettings({...settings, refundRules: {...settings.refundRules, automaticOrderImpact: e.target.checked}})} />
             Impacto automático en pedido
          </label>
       </div>
       <div className="space-y-4">
          <div>
            <label className="block text-sm text-text-gray mb-1">Días máximos para solicitar reembolso</label>
            <Input type="number" value={settings.refundRules.maxDaysForRefund} disabled={!canEdit} onChange={e => setSettings({...settings, refundRules: {...settings.refundRules, maxDaysForRefund: parseInt(e.target.value)||0}})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
          </div>
          <div>
            <label className="block text-sm text-text-gray mb-1">Mensaje interno</label>
            <Input value={settings.refundRules.internalPolicyMsg} disabled={!canEdit} onChange={e => setSettings({...settings, refundRules: {...settings.refundRules, internalPolicyMsg: e.target.value}})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
          </div>
       </div>
    </div>
  );

  const renderMessages = () => (
    <div className="bg-white p-6 rounded-[18px] border border-[rgba(232,226,216,0.9)] shadow-sm space-y-4">
       {Object.entries(settings.messages).map(([key, msg]) => (
          <div key={key}>
            <label className="block text-sm text-text-gray font-medium mb-1 uppercase tracking-wide opacity-80">{key.replace('_',' ')}</label>
            <textarea 
               className="w-full px-3 py-2 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white min-h-[60px] outline-none focus:border-primary" 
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
          <ShieldCheck className="w-5 h-5" />
          <p className="text-sm font-medium">{toastMessage}</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray display-title">Configuración de pagos</h1>
          <p className="text-sm text-text-gray/60 max-w-2xl mt-1">Define métodos de pago, pasarelas, reglas de reserva, confirmación y reembolsos para la operación e-commerce.</p>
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
         <button className={`pb-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'methods' ? 'border-primary text-primary' : 'border-transparent text-text-gray/60 hover:text-text-gray'}`} onClick={() => setActiveTab('methods')}><CreditCard className="w-4 h-4" /> Métodos de pago</button>
         <button className={`pb-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'gateways' ? 'border-primary text-primary' : 'border-transparent text-text-gray/60 hover:text-text-gray'}`} onClick={() => setActiveTab('gateways')}><Key className="w-4 h-4" /> Pasarelas</button>
         <button className={`pb-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'rules' ? 'border-primary text-primary' : 'border-transparent text-text-gray/60 hover:text-text-gray'}`} onClick={() => setActiveTab('rules')}><ShieldCheck className="w-4 h-4" /> Reglas de pago</button>
         <button className={`pb-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'refunds' ? 'border-primary text-primary' : 'border-transparent text-text-gray/60 hover:text-text-gray'}`} onClick={() => setActiveTab('refunds')}><RefreshCw className="w-4 h-4" /> Reembolsos</button>
         <button className={`pb-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'messages' ? 'border-primary text-primary' : 'border-transparent text-text-gray/60 hover:text-text-gray'}`} onClick={() => setActiveTab('messages')}><MessageSquare className="w-4 h-4" /> Mensajes</button>
      </div>

      <div className="pb-8">
         {activeTab === 'methods' && renderMethods()}
         {activeTab === 'gateways' && renderGateways()}
         {activeTab === 'rules' && renderRules()}
         {activeTab === 'refunds' && renderRefunds()}
         {activeTab === 'messages' && renderMessages()}
      </div>

    </div>
  );
}
