import React, { useState, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { AdvancedAuditLog, loadAuditLog } from '@/lib/settings';
import { exportToCsv } from '@/lib/marketing';
import { Card, Button, Input, Badge } from '@/components/ui';
import { Search, Download, History, Eye, X, Monitor, ShieldAlert } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

export function AdminAuditLog() {
  const { currentUser, logAction } = useStore();
  const [logs, setLogs] = useState<AdvancedAuditLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [filterModule, setFilterModule] = useState('');
  const [filterType, setFilterType] = useState('');
  const [selectedLog, setSelectedLog] = useState<AdvancedAuditLog | null>(null);

  // According to requirements:
  // Pueden ver: Super Administrador. Dirección / Consulta.
  // Puede ver limitada: Administrador Comercial.
  // No pueden ver: Marketing. Inventario. Atención al Cliente. Responsable de Pedidos
  const canView = currentUser && ['super_admin', 'viewer', 'commercial_admin'].includes(currentUser.role);

  useEffect(() => {
    setLogs(loadAuditLog());
  }, []);

  if (!canView) {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-xl m-8 border border-red-200">
        No tienes permisos para acceder a este módulo.
      </div>
    );
  }

  const filteredLogs = logs.filter(l => {
     let matchSearch = l.user.toLowerCase().includes(searchTerm.toLowerCase()) || 
                       l.detail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       (l.reference && l.reference.toLowerCase().includes(searchTerm.toLowerCase()));
     let matchModule = filterModule ? l.module === filterModule : true;
     let matchType = filterType ? l.type === filterType : true;
     return matchSearch && matchModule && matchType;
  });

  const getTypeBadge = (type: string) => {
     switch(type) {
        case 'access': return <Badge className="bg-blue-100 text-blue-700">Acceso</Badge>;
        case 'creation': return <Badge className="bg-green-100 text-green-700">Creación</Badge>;
        case 'edition': return <Badge className="bg-orange-100 text-orange-700">Edición</Badge>;
        case 'deletion': return <Badge className="bg-red-100 text-red-700">Eliminación</Badge>;
        case 'export': return <Badge className="bg-purple-100 text-purple-700">Exportación</Badge>;
        case 'configuracion': return <Badge className="bg-indigo-100 text-indigo-700">Configuración</Badge>;
        case 'warning': return <Badge className="bg-yellow-100 text-yellow-800">Advertencia</Badge>;
        case 'error': return <Badge className="bg-red-100 text-red-800">Error</Badge>;
        case 'security': return <Badge className="bg-red-600 text-white">Seguridad</Badge>;
        default: return <Badge className="bg-gray-100 text-gray-700">Info</Badge>;
     }
  };

  const handleExport = () => {
    const headers = ["ID", "Fecha", "Usuario", "Rol", "Módulo", "Acción", "Detalle", "Tipo", "Referencia"];
    const rows = filteredLogs.map(l => [
       l.id, new Date(l.date).toLocaleString(), l.user, l.role, l.module, l.action, l.detail, l.type, l.reference || ''
    ]);
    
      setPreviewConfig({
        title: 'Reporte de Bitácora',
        filenamePrefix: 'bitacora_zapateria_estrella',
        columns: Array.isArray(headers) ? headers.map(h => ({ header: h, key: h })) : [],
        data: rows.map(r => {
           const obj = {};
           if (Array.isArray(headers)) {
               headers.forEach((h, i) => obj[h] = r[i]);
           }
           return obj;
        }),
        onExportCsv: () => exportToCsv("bitacora_zapateria_estrella.csv", headers, rows)
      });
      // Logging skipped in inject, handled visually
  
  };

  const uniqueModules = Array.from(new Set(logs.map(l => l.module)));

  return (
    <div className="space-y-6 animate-in fade-in duration-300">

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray display-title">Bitácora del sistema</h1>
          <p className="text-sm text-text-gray/60 max-w-2xl mt-1">Consulta el historial de acciones realizadas por usuarios dentro del sistema administrativo.</p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" onClick={handleExport} className="bg-white shadow-sm flex items-center h-10 border-[rgba(232,226,216,0.9)] rounded-[18px]">
              <Download className="w-4 h-4 mr-2" /> Exportar a CSV
           </Button>
        </div>
      </div>

      <Card className="bg-white rounded-[18px] shadow-sm border border-[rgba(232,226,216,0.9)] overflow-hidden">
        <div className="p-4 border-b border-[rgba(232,226,216,0.9)] bg-bg-warm flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
            <Input 
              placeholder="Buscar por usuario, acción, detalle o folio..." 
              className="pl-9 bg-white border-[rgba(232,226,216,0.9)] rounded-[18px]"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select className="px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm bg-white text-text-gray outline-none focus:border-primary" value={filterModule} onChange={e => setFilterModule(e.target.value)}>
              <option value="">Módulo: Todos</option>
              {uniqueModules.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <select className="px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm bg-white text-text-gray outline-none focus:border-primary" value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="">Tipo: Todos</option>
              <option value="access">Acceso</option>
              <option value="creation">Creación</option>
              <option value="edition">Edición</option>
              <option value="deletion">Eliminación</option>
              <option value="export">Exportación</option>
              <option value="configuracion">Configuración</option>
              <option value="security">Seguridad</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left whitespace-nowrap text-sm">
             <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-[rgba(232,226,216,0.9)]">
               <tr>
                 <th className="px-4 py-3">Fecha y Hora</th>
                 <th className="px-4 py-3">Usuario</th>
                 <th className="px-4 py-3">Módulo</th>
                 <th className="px-4 py-3">Acción</th>
                 <th className="px-4 py-3">Detalle</th>
                 <th className="px-4 py-3">Tipo</th>
                 <th className="px-4 py-3 text-right"></th>
               </tr>
             </thead>
             <tbody className="divide-y divide-[rgba(232,226,216,0.9)]">
               {filteredLogs.map((l) => (
                 <tr key={l.id} className="hover:bg-soft-gray/5 transition-colors">
                   <td className="px-4 py-3">
                      <p className="font-mono text-text-gray">{new Date(l.date).toLocaleString('es-MX', {dateStyle:'short', timeStyle:'medium'})}</p>
                   </td>
                   <td className="px-4 py-3">
                      <p className="font-bold text-text-gray">{l.user}</p>
                      <p className="text-[10px] text-text-gray/50">{l.role}</p>
                   </td>
                   <td className="px-4 py-3">
                      <p className="font-medium text-text-gray">{l.module}</p>
                      {l.reference && <p className="text-[10px] font-mono text-text-gray/60">{l.reference}</p>}
                   </td>
                   <td className="px-4 py-3 text-text-gray">{l.action}</td>
                   <td className="px-4 py-3">
                       <p className="text-text-gray/80 truncate max-w-xs">{l.detail}</p>
                   </td>
                   <td className="px-4 py-3">
                     {getTypeBadge(l.type)}
                   </td>
                   <td className="px-4 py-3 text-right space-x-2">
                     <Button variant="outline" className="px-2 py-1 h-8 bg-white border-[rgba(232,226,216,0.9)] rounded-[8px]" onClick={() => setSelectedLog(l)}>
                       <Eye className="w-4 h-4" />
                     </Button>
                   </td>
                 </tr>
               ))}
               {filteredLogs.length === 0 && (
                 <tr>
                   <td colSpan={7} className="px-4 py-12 text-center text-text-gray/50">
                      <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      No se encontraron registros en la bitácora.
                   </td>
                 </tr>
               )}
             </tbody>
          </table>
        </div>
      </Card>

      {/* Modal de Detalle */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-200">
           <div className="bg-white rounded-[18px] shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
             <div className="flex items-center justify-between p-4 sm:p-6 border-b border-[rgba(232,226,216,0.9)] bg-bg-warm">
               <h2 className="text-xl font-bold text-text-gray flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-primary" />
                  Detalle de Evento
               </h2>
               <button onClick={() => setSelectedLog(null)} className="p-2 hover:bg-soft-gray/20 rounded-full transition-colors">
                 <X className="w-5 h-5 text-text-gray/60" />
               </button>
             </div>

             <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                   <div className="bg-soft-gray/10 p-3 rounded-[8px] border border-[rgba(232,226,216,0.9)]">
                       <p className="text-xs text-text-gray/50 uppercase font-bold mb-1">Fecha</p>
                       <p className="text-sm font-mono text-text-gray">{new Date(selectedLog.date).toLocaleString('es-MX')}</p>
                   </div>
                   <div className="bg-soft-gray/10 p-3 rounded-[8px] border border-[rgba(232,226,216,0.9)]">
                       <p className="text-xs text-text-gray/50 uppercase font-bold mb-1">Usuario</p>
                       <p className="text-sm font-bold text-text-gray">{selectedLog.user}</p>
                       <p className="text-xs text-text-gray/60">{selectedLog.role}</p>
                   </div>
                   <div className="bg-soft-gray/10 p-3 rounded-[8px] border border-[rgba(232,226,216,0.9)]">
                       <p className="text-xs text-text-gray/50 uppercase font-bold mb-1">Módulo</p>
                       <p className="text-sm font-bold text-text-gray">{selectedLog.module}</p>
                   </div>
                   <div className="bg-soft-gray/10 p-3 rounded-[8px] border border-[rgba(232,226,216,0.9)]">
                       <p className="text-xs text-text-gray/50 uppercase font-bold mb-1">Tipo</p>
                       <div>{getTypeBadge(selectedLog.type)}</div>
                   </div>
                </div>

                <div>
                   <h3 className="text-sm font-bold text-text-gray mb-2">Descripción del Evento</h3>
                   <div className="bg-bg-warm p-4 rounded-[12px] border border-[rgba(232,226,216,0.9)]">
                      <p className="font-bold text-text-gray mb-1">{selectedLog.action}</p>
                      <p className="text-sm text-text-gray/80">{selectedLog.detail}</p>
                      {selectedLog.reference && (
                         <div className="mt-3 inline-block px-2 py-1 bg-white border border-[rgba(232,226,216,0.9)] rounded-[8px] text-xs font-mono text-text-gray/60">
                            Ref: {selectedLog.reference}
                         </div>
                      )}
                   </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <div className="flex items-start gap-3 bg-white p-3 rounded-[12px] border border-[rgba(232,226,216,0.9)] shadow-sm">
                      <Monitor className="w-5 h-5 text-text-gray/40 shrink-0 mt-0.5" />
                      <div>
                         <p className="text-xs font-bold text-text-gray/50 uppercase">Dispositivo</p>
                         <p className="text-sm text-text-gray line-clamp-2" title={selectedLog.device}>{selectedLog.device}</p>
                      </div>
                   </div>
                   <div className="flex items-start gap-3 bg-white p-3 rounded-[12px] border border-[rgba(232,226,216,0.9)] shadow-sm">
                      <ShieldAlert className="w-5 h-5 text-text-gray/40 shrink-0 mt-0.5" />
                      <div>
                         <p className="text-xs font-bold text-text-gray/50 uppercase">Dirección IP</p>
                         <p className="text-sm font-mono text-text-gray">{selectedLog.ip}</p>
                      </div>
                   </div>
                </div>
             </div>

             <div className="p-4 sm:p-6 border-t border-[rgba(232,226,216,0.9)] bg-bg-warm flex justify-end">
               <Button onClick={() => setSelectedLog(null)} className="h-10 bg-white border-[rgba(232,226,216,0.9)] rounded-[18px]">
                  Cerrar
               </Button>
             </div>
           </div>
        </div>
      )}
      {previewConfig && (
        <ReportPreviewModal
          isOpen={!!previewConfig}
          onClose={() => setPreviewConfig(null)}
          title={previewConfig.title}
          columns={previewConfig.columns}
          data={previewConfig.data}
          onExportCsv={previewConfig.onExportCsv}
          filenamePrefix={previewConfig.filenamePrefix}
        />
      )}
    </div>
  );
}
