import React, { useState } from 'react';
import { useStore } from '@/StoreContext';
import { Card, Input, Button, Badge } from '@/components/ui';
import { Search, Download, Filter, Eye, ArrowRight, ArrowLeft, RotateCcw, AlertTriangle, Plus, Minus, X } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';
import { InventoryMovement } from '@/types';

export function AdminInventoryMovements() {
  const { inventoryMovements } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [typeFilter, setTypeFilter] = useState('');
  
  const [selectedMovement, setSelectedMovement] = useState<InventoryMovement | null>(null);

  const filtered = inventoryMovements.filter(m => {
     const matchesSearch = m.productName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           m.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           m.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           m.user.toLowerCase().includes(searchTerm.toLowerCase());
     
     const matchesType = typeFilter ? m.type === typeFilter : true;
     
     return matchesSearch && matchesType;
  });

  const getMovementIcon = (type: string, qty: number) => {
     if (qty > 0) return <Plus className="w-4 h-4 text-green-600" />;
     if (qty < 0) return <Minus className="w-4 h-4 text-red-600" />;
     return <ArrowRight className="w-4 h-4 text-text-gray/50" />;
  };

  const getMovementColor = (type: string, qty: number) => {
     if (qty > 0) return 'text-green-600 bg-green-50 border-green-100';
     if (qty < 0) return 'text-red-600 bg-red-50 border-red-100';
     return 'text-text-gray/70 bg-soft-gray/20 border-soft-gray';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray">Movimientos de inventario</h1>
          <p className="text-sm text-text-gray/60">Consulta el historial de entradas, salidas, ventas, reservas, devoluciones y ajustes.</p>
        </div>
        <Button variant="outline" className="shrink-0 bg-white shadow-sm flex items-center">
          <Download className="w-4 h-4 mr-2" /> Exportar
        </Button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-soft-gray overflow-hidden">
        <div className="p-4 border-b border-soft-gray bg-bg-warm flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
            <Input 
              placeholder="Buscar por producto, SKU, referencia o usuario..." 
              className="pl-9 h-10 w-full bg-white"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="w-full md:w-auto flex items-center gap-3">
             <Filter className="w-4 h-4 text-text-gray/50 shrink-0" />
             <select 
               className="h-10 rounded-xl border border-soft-gray bg-white px-3 text-sm font-medium text-text-gray outline-none focus:border-primary w-full md:w-48"
               value={typeFilter}
               onChange={e => setTypeFilter(e.target.value)}
             >
                <option value="">Todos los movimientos</option>
                <option value="stock_entry">Entrada</option>
                <option value="stock_adjustment">Ajuste manual</option>
                <option value="daily_excel_update">Actualización por Excel</option>
                <option value="sale">Venta confirmada</option>
                <option value="reservation">Reserva temporal</option>
                <option value="return">Devolución</option>
                <option value="damage">Producto dañado</option>
                <option value="physical_count">Conteo físico</option>
                <option value="stock_policy_update">Actualización de configuración</option>
             </select>
          </div>
          <p className="text-xs font-bold text-text-gray/50 uppercase ml-auto hidden lg:block tracking-wider">
             {filtered.length} Registros
          </p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap text-sm">
             <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-soft-gray">
                <tr>
                   <th className="px-4 py-3">Fecha y Hora</th>
                   <th className="px-4 py-3">Tipo</th>
                   <th className="px-4 py-3 min-w-[200px]">Producto</th>
                   <th className="px-4 py-3 text-center">Variante</th>
                   <th className="px-4 py-3 text-center">Cant.</th>
                   <th className="px-4 py-3 text-center">Stock</th>
                   <th className="px-4 py-3">Ref / Origen</th>
                   <th className="px-4 py-3">Usuario</th>
                   <th className="px-4 py-3 text-right">Detalle</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-soft-gray/50">
               {filtered.length === 0 ? (
                  <tr>
                     <td colSpan={9} className="px-4 py-12 text-center text-text-gray/50 font-medium">
                        No se encontraron movimientos registrados
                     </td>
                  </tr>
               ) : (
                  filtered.map(m => (
                     <tr key={m.id} className="hover:bg-soft-gray/5 transition-colors">
                        <td className="px-4 py-3">
                           <p className="font-bold text-text-gray">{new Date(m.date).toLocaleDateString()}</p>
                           <p className="text-[11px] text-text-gray/50 font-mono mt-0.5">{new Date(m.date).toLocaleTimeString()}</p>
                        </td>
                        <td className="px-4 py-3">
                           <Badge variant="outline" className={`font-bold border bg-white ${m.quantity > 0 ? 'text-green-600 border-green-200' : m.quantity < 0 ? 'text-red-600 border-red-200' : 'text-text-gray border-soft-gray'}`}>
                              {m.typeLabel}
                           </Badge>
                        </td>
                        <td className="px-4 py-3">
                           <p className="font-bold text-text-gray truncate max-w-[200px]">{m.productName}</p>
                           <p className="text-[11px] text-text-gray/50 font-mono mt-0.5">{m.sku}</p>
                        </td>
                        <td className="px-4 py-3 text-center">
                           <div className="flex flex-col items-center">
                              <span className="font-bold text-text-gray">{m.size}</span>
                              <span className="text-[10px] text-text-gray/50">{m.color}</span>
                           </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                           <div className={`inline-flex items-center justify-center gap-1 px-2 py-1 rounded-lg border font-black ${getMovementColor(m.type, m.quantity)}`}>
                              {getMovementIcon(m.type, m.quantity)}
                              {Math.abs(m.quantity)}
                           </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                           <div className="flex items-center justify-center gap-2 text-xs font-mono">
                              <span className="text-text-gray/40">{m.previousStock}</span>
                              <ArrowRight className="w-3 h-3 text-text-gray/30" />
                              <span className="font-bold text-text-gray">{m.newStock}</span>
                           </div>
                        </td>
                        <td className="px-4 py-3">
                           <p className="font-bold text-text-gray font-mono text-xs">{m.reference}</p>
                           <p className="text-[10px] text-text-gray/50 uppercase mt-0.5">{m.sourceModule}</p>
                        </td>
                        <td className="px-4 py-3">
                           <p className="font-medium text-text-gray text-sm">{m.user}</p>
                        </td>
                        <td className="px-4 py-3 text-right">
                           <button onClick={() => setSelectedMovement(m)} className="p-2 text-primary hover:bg-primary/5 rounded-lg transition-colors">
                              <Eye className="w-4 h-4" />
                           </button>
                        </td>
                     </tr>
                  ))
               )}
             </tbody>
          </table>
        </div>
      </div>

      {/* Movement Detail Modal */}
      {selectedMovement && (
         <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
               <div className="p-4 border-b border-soft-gray bg-bg-warm flex justify-between items-center">
                  <h2 className="text-lg font-bold text-text-gray">Detalle de movimiento</h2>
                  <button onClick={() => setSelectedMovement(null)} className="p-2 text-text-gray/50 hover:bg-white rounded-lg">
                     <X className="w-5 h-5" />
                  </button>
               </div>
               <div className="p-6 space-y-6">
                  {/* ... detailed info grid ... */}
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                        <p className="text-[10px] uppercase font-bold text-text-gray/50 mb-1">Fecha</p>
                        <p className="font-bold text-text-gray">{new Date(selectedMovement.date).toLocaleString('es-MX')}</p>
                     </div>
                     <div>
                        <p className="text-[10px] uppercase font-bold text-text-gray/50 mb-1">Tipo</p>
                        <Badge variant="outline" className="bg-white">{selectedMovement.typeLabel}</Badge>
                     </div>
                  </div>

                  <div className="bg-soft-gray/10 p-3 rounded-xl border border-soft-gray/30 flex items-start gap-3">
                     <div className="w-10 h-10 rounded bg-white shadow-sm flex items-center justify-center font-bold text-primary shrink-0 border border-soft-gray/50">
                        {selectedMovement.size}
                     </div>
                     <div>
                        <p className="font-bold text-text-gray">{selectedMovement.productName}</p>
                        <p className="text-xs text-text-gray/60 font-mono mt-1">{selectedMovement.sku} • {selectedMovement.color}</p>
                     </div>
                  </div>

                  <div className="flex items-center justify-between bg-bg-warm p-4 rounded-xl border border-soft-gray">
                     <div className="text-center">
                        <p className="text-[10px] uppercase font-bold text-text-gray/50 mb-1">Stock Anterior</p>
                        <p className="text-xl font-bold text-text-gray/50">{selectedMovement.previousStock}</p>
                     </div>
                     <div className="text-center px-4 border-x border-soft-gray">
                        <p className="text-[10px] uppercase font-bold text-text-gray/50 mb-1">Cantidad</p>
                        <p className={`text-2xl font-black ${getMovementColor(selectedMovement.type, selectedMovement.quantity)} px-3 py-1 rounded-lg inline-block border`}>
                           {selectedMovement.quantity > 0 ? '+' : ''}{selectedMovement.quantity}
                        </p>
                     </div>
                     <div className="text-center">
                        <p className="text-[10px] uppercase font-bold text-primary/70 mb-1">Stock Nuevo</p>
                        <p className="text-2xl font-black text-text-gray">{selectedMovement.newStock}</p>
                     </div>
                  </div>

                  <div className="space-y-3">
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                           <p className="text-[10px] uppercase font-bold text-text-gray/50 mb-1">Motivo</p>
                           <p className="text-sm font-medium text-text-gray">{selectedMovement.reason}</p>
                        </div>
                        <div>
                           <p className="text-[10px] uppercase font-bold text-text-gray/50 mb-1">Módulo origen</p>
                           <p className="text-sm font-medium text-text-gray">{selectedMovement.sourceModule}</p>
                        </div>
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                           <p className="text-[10px] uppercase font-bold text-text-gray/50 mb-1">Referencia</p>
                           <p className="text-sm font-mono font-bold text-primary">{selectedMovement.reference}</p>
                        </div>
                        <div>
                           <p className="text-[10px] uppercase font-bold text-text-gray/50 mb-1">Usuario</p>
                           <p className="text-sm font-medium text-text-gray">{selectedMovement.user}</p>
                        </div>
                     </div>
                     {selectedMovement.notes && (
                        <div className="pt-2 border-t border-soft-gray">
                           <p className="text-[10px] uppercase font-bold text-text-gray/50 mb-1">Observaciones</p>
                           <p className="text-sm text-text-gray/80 bg-orange-50 p-3 rounded-lg text-orange-800 border border-orange-100">{selectedMovement.notes}</p>
                        </div>
                     )}
                  </div>
               </div>
               <div className="p-4 border-t border-soft-gray bg-bg-warm flex justify-end">
                  <Button onClick={() => setSelectedMovement(null)}>Cerrar</Button>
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
