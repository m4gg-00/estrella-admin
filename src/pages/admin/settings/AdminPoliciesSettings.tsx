import React, { useState, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { PolicyDefinition, loadPolicySettings, savePolicySettings, addAuditLog, defaultPolicySettings } from '@/lib/settings';
import { Card, Button, Badge } from '@/components/ui';
import { Save, RotateCcw, FileText, CheckCircle, Clock } from 'lucide-react';

export function AdminPoliciesSettings() {
  const { currentUser, logAction } = useStore();
  const [policies, setPolicies] = useState<PolicyDefinition[]>([]);
  const [activeTab, setActiveTab] = useState<string>('privacy');
  const [toastMessage, setToastMessage] = useState('');

  const canEdit = currentUser && ['super_admin', 'commercial_admin'].includes(currentUser.role);
  const canView = currentUser && ['super_admin', 'commercial_admin', 'viewer', 'support'].includes(currentUser.role);

  useEffect(() => {
    const loaded = loadPolicySettings();
    setPolicies(loaded.length ? loaded : defaultPolicySettings);
    if(loaded.length) {
       setActiveTab(loaded[0].id);
    }
  }, []);

  if (!canView) {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-xl m-8 border border-red-200">
        No tienes permisos para acceder a este módulo.
      </div>
    );
  }

  if (policies.length === 0) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleSaveDraft = () => {
    savePolicySettings(policies);
    logAction('Edición', 'Políticas', 'Guardó borrador de política');
    addAuditLog({
       user: currentUser?.name || 'Sistema',
       role: currentUser?.role || 'Sistema',
       module: 'Configuración Políticas',
       action: 'Guardar Borrador',
       detail: `Guardó borrador de política ${activeTab}`,
       type: 'configuracion',
       reference: 'CFG-POL',
       device: navigator.userAgent,
       ip: 'local'
    });
    showToast('Borrador guardado correctamente.');
  };

  const handlePublish = () => {
    if (!window.confirm("¿Publicar esta política? Los cambios serán visibles de inmediato.")) return;

    const newPolicies = policies.map(p => {
       if (p.id === activeTab) {
          const currentParts = p.version.split('.');
          const nextMinor = parseInt(currentParts[1] || '0') + 1;
          return {
             ...p,
             status: 'published' as const,
             version: `${currentParts[0]}.${nextMinor}`,
             updatedAt: new Date().toISOString(),
             updatedBy: currentUser?.name || 'Sistema'
          };
       }
       return p;
    });

    setPolicies(newPolicies);
    savePolicySettings(newPolicies);
    logAction('Edición', 'Políticas', `Publicó política ${activeTab}`);
    addAuditLog({
       user: currentUser?.name || 'Sistema',
       role: currentUser?.role || 'Sistema',
       module: 'Configuración Políticas',
       action: 'Publicar',
       detail: `Publicó política ${activeTab} a una nueva versión.`,
       type: 'configuracion',
       reference: 'CFG-POL',
       device: navigator.userAgent,
       ip: 'local'
    });
    showToast('Política publicada correctamente.');
  };

  const handleRestore = () => {
    if (window.confirm("¿Restaurar texto demo para esta política?")) {
       const def = defaultPolicySettings.find(x => x.id === activeTab);
       if(def) {
          const newPolicies = policies.map(p => p.id === activeTab ? {...p, content: def.content} : p);
          setPolicies(newPolicies);
          showToast('Texto demo restaurado para esta política.');
       }
    }
  };

  const activePolicy = policies.find(p => p.id === activeTab);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-green-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-in slide-in-from-top-4">
          <CheckCircle className="w-5 h-5" />
          <p className="text-sm font-medium">{toastMessage}</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray display-title">Políticas</h1>
          <p className="text-sm text-text-gray/60 max-w-2xl mt-1">Administra los textos legales y comerciales que respaldan la operación e-commerce.</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
         {/* Tabs Sidebar */}
         <div className="w-full lg:w-64 flex flex-col gap-1 overflow-x-auto lg:overflow-visible">
            {policies.map(p => (
               <button 
                  key={p.id}
                  onClick={() => setActiveTab(p.id)}
                  className={`text-left px-4 py-3 rounded-[18px] font-medium text-sm transition-colors flex items-center gap-2 whitespace-nowrap lg:whitespace-normal
                     ${activeTab === p.id ? 'bg-primary text-white shadow-sm' : 'bg-transparent text-text-gray hover:bg-soft-gray/20'}`}
               >
                  <FileText className="w-4 h-4" /> 
                  <span className="flex-1">{p.title}</span>
                  {p.status === 'published' ? (
                     <div className={`w-2 h-2 rounded-full ${activeTab === p.id ? 'bg-white' : 'bg-green-500'}`} />
                  ) : (
                     <div className={`w-2 h-2 rounded-full ${activeTab === p.id ? 'bg-white/50' : 'bg-gray-300'}`} />
                  )}
               </button>
            ))}
         </div>

         {/* Editor */}
         {activePolicy && (
            <Card className="flex-1 p-6 flex flex-col min-h-[500px] rounded-[18px] border border-[rgba(232,226,216,0.9)] shadow-sm">
               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-[rgba(232,226,216,0.9)]">
                  <div>
                     <h2 className="text-xl font-bold text-text-gray">{activePolicy.title}</h2>
                     <div className="flex items-center gap-3 mt-2 text-xs">
                        <span className={activePolicy.status === 'published' ? 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700' : 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600'}>
                           {activePolicy.status === 'published' ? 'Publicado' : 'Borrador'}
                        </span>
                        <span className="text-text-gray/50 flex items-center gap-1 font-mono uppercase">
                           v{activePolicy.version}
                        </span>
                        {activePolicy.updatedAt && (
                           <span className="text-text-gray/50 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Editado por {activePolicy.updatedBy} el {new Date(activePolicy.updatedAt).toLocaleDateString()}
                           </span>
                        )}
                     </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                     {canEdit && (
                        <>
                           <Button variant="outline" onClick={handleRestore} className="h-9 px-3 rounded-[18px] border-[rgba(232,226,216,0.9)]">
                              <RotateCcw className="w-4 h-4 md:mr-2" /> <span className="hidden md:inline">Restaurar Demo</span>
                           </Button>
                           <Button variant="outline" onClick={handleSaveDraft} className="h-9 px-3 rounded-[18px] border-[rgba(232,226,216,0.9)]">
                              <Save className="w-4 h-4 md:mr-2" /> <span className="hidden md:inline">Guardar Borrador</span>
                           </Button>
                           <Button onClick={handlePublish} className="h-9 px-3 bg-primary text-white rounded-[18px]">
                              <CheckCircle className="w-4 h-4 md:mr-2" /> <span className="hidden md:inline">Publicar Política</span>
                           </Button>
                        </>
                     )}
                  </div>
               </div>

               <div className="flex-1 flex flex-col relative">
                  <textarea 
                     className="w-full flex-1 p-4 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm bg-bg-warm/50 focus:bg-white focus:ring-2 ring-primary/20 outline-none resize-none min-h-[300px]"
                     value={activePolicy.content}
                     disabled={!canEdit}
                     onChange={e => {
                        const newPolicies = policies.map(p => p.id === activeTab ? {...p, content: e.target.value, status: 'draft'} : p);
                        setPolicies(newPolicies);
                     }}
                     placeholder="Escribe el contenido legal aquí..."
                  />
               </div>
            </Card>
         )}
      </div>

    </div>
  );
}
