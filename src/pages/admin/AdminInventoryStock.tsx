import React, { useState } from 'react';
import { useStore } from '@/StoreContext';
import { Card, CardContent, Input, Button, Badge, MetricCard } from '@/components/ui';
import { Search, AlertCircle, Edit, Download, Plus, Eye, History, EyeOff, Target, Settings, ClipboardList } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';
import { InventoryItem, InventoryMovementType } from '@/types';
import { ConfigureStockModal } from './ConfigureStockModal';
import { PhysicalCountModal } from './PhysicalCountModal';

export function AdminInventoryStock() {
  const { inventory, currentUser, logAction } = useStore();
  const [activeTab, setActiveTab] = useState<'all' | 'available' | 'low_stock' | 'out_of_stock' | 'reorder_suggested' | 'excess' | 'diff' | 'no_count'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [countModalOpen, setCountModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const canEdit = currentUser && ['super_admin', 'commercial_admin', 'inventory_manager'].includes(currentUser.role);

  const [categoryFilter, setCategoryFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');

  const filteredInventory = inventory.filter(p => {
    const matchesSearch = p.productName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchesSearch) return false;
    if (categoryFilter && p.category !== categoryFilter) return false;
    if (brandFilter && p.brand !== brandFilter) return false;

    switch (activeTab) {
       case 'available': return p.availableStock > 0;
       case 'low_stock': return p.availableStock > 0 && p.availableStock <= p.minStock;
       case 'out_of_stock': return p.availableStock <= 0;
       case 'reorder_suggested': return p.availableStock > 0 && p.availableStock <= (p.reorderPoint || 0);
       case 'excess': return p.availableStock > (p.maxStock || 0);
       case 'diff': return (p.physicalStock || 0) - (p.ecommerceStock || 0) !== 0;
       case 'no_count': return !p.lastPhysicalCountAt;
       default: return true;
    }
  });

  const handleConfigOpen = (item: InventoryItem) => {
     if (!canEdit) return;
     setSelectedItem(item);
     setConfigModalOpen(true);
  };

  const handleCountOpen = (item: InventoryItem) => {
    if (!canEdit) return;
    setSelectedItem(item);
    setCountModalOpen(true);
  };

  const getStatusBadge = (item: InventoryItem) => {
     if (item.availableStock <= 0) return <Badge variant="error">Agotado</Badge>;
     if (item.availableStock <= item.minStock) return <Badge variant="warning">Bajo stock</Badge>;
     if (item.availableStock <= (item.reorderPoint || 0)) return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">Reorden sugerido</Badge>;
     if (item.availableStock > (item.maxStock || 0)) return <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100">Exceso</Badge>;
     return <Badge variant="success">Disponible</Badge>;
  };

  const kpis = {
    physical: inventory.reduce((acc, curr) => acc + (curr.physicalStock || 0), 0),
    ecommerce: inventory.reduce((acc, curr) => acc + (curr.ecommerceStock || 0), 0),
    available: inventory.reduce((acc, curr) => acc + curr.availableStock, 0),
    reserved: inventory.reduce((acc, curr) => acc + curr.reservedStock, 0),
    lowStock: inventory.filter(i => i.availableStock > 0 && i.availableStock <= i.minStock).length,
    outOfStock: inventory.filter(i => i.availableStock <= 0).length,
    reorderSuggested: inventory.filter(i => i.availableStock > 0 && i.availableStock <= (i.reorderPoint || 0)).length,
    value: inventory.reduce((acc, curr) => acc + (curr.availableStock * curr.unitCost), 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }),
  };

  const categories = Array.from(new Set(inventory.map(i => i.category))).sort();
  const brands = Array.from(new Set(inventory.map(i => i.brand))).sort();

  const handleExport = () => {
    const headers = ["Producto", "SKU", "Categoría", "Marca", "Talla", "Color", "Inv. Físico", "E-commerce", "Reservado", "Disponible", "Vendido", "Stock Mínimo", "Punto Reorden", "Stock Máximo", "Sugerido", "Estatus"];
    const rows = filteredInventory.map(item => [
      `"${item.productName}"`,
      `"${item.sku}"`,
      `"${item.category}"`,
      `"${item.brand}"`,
      `"${item.size}"`,
      `"${item.color}"`,
      item.physicalStock || 0,
      item.ecommerceStock || 0,
      item.reservedStock,
      item.availableStock,
      item.soldStock,
      item.minStock,
      item.reorderPoint || 0,
      item.maxStock || 0,
      item.suggestedReorderQty || 0,
      `"${item.status}"`
    ]);
    
    
    setPreviewConfig({
      title: 'Reporte de Stock e-commerce',
      filenamePrefix: 'stock_ecommerce_configuracion_zapateria_estrella',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
        const obj = {};
        headers.forEach((h, i) => obj[h] = typeof r[i] === 'string' ? r[i].replace(/^"|"$/g, '') : r[i]);
        return obj;
      }),
      onExportCsv: () => {
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "stock_ecommerce_configuracion_zapateria_estrella.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    });

    logAction('Exportar inventario', 'Inventario', 'Exportó reporte de stock con configuración e-commerce');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray display-title">Stock e-commerce</h1>
          <p className="text-sm text-text-gray/60">Configura mínimos, máximos, punto de reorden y realiza conteos físicos.</p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" className="shrink-0 bg-white shadow-sm flex items-center h-10 w-10 sm:w-auto p-0 sm:px-4 justify-center border-[rgba(232,226,216,0.9)] rounded-[18px]" onClick={handleExport}>
             <Download className="w-4 h-4 sm:mr-2" /> <span className="hidden sm:inline">Exportar</span>
           </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
         <MetricCard title="Físicas" value={kpis.physical} className="min-h-[110px]" />
         <MetricCard title="E-commerce" value={kpis.ecommerce} className="min-h-[110px]" />
         <MetricCard title="Disponibles" value={kpis.available} variant="positive" className="min-h-[110px]" />
         <MetricCard title="Reservadas" value={kpis.reserved} className="min-h-[110px]" />
         <MetricCard title="Reorden" value={kpis.reorderSuggested} variant="info" className="min-h-[110px]" />
         <MetricCard title="Bajo stock" value={kpis.lowStock} variant="alert" className="min-h-[110px]" />
         <MetricCard title="Agotadas" value={kpis.outOfStock} variant="critical" className="min-h-[110px]" />
         <MetricCard title="Valor Disp." value={kpis.value} className="min-h-[110px]" />
      </div>

      {!canEdit && (
        <div className="p-4 bg-yellow-50 text-yellow-800 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0" />
          <p className="text-sm font-medium">Modo solo lectura. No tienes permisos para modificar inventario.</p>
        </div>
      )}

      {/* Main Card */}
      <div className="bg-white rounded-[18px] shadow-sm border border-[rgba(232,226,216,0.9)] overflow-hidden flex flex-col">
          {/* Tabs */}
          <div className="flex overflow-x-auto border-b border-[rgba(232,226,216,0.9)] bg-bg-warm px-2 pt-2 scrollbar-hide rounded-t-[18px]">
             {[
                { id: 'all', label: 'Todo el stock' },
                { id: 'available', label: 'Disponible' },
                { id: 'reorder_suggested', label: 'Reorden sugerido' },
                { id: 'low_stock', label: 'Bajo stock' },
                { id: 'out_of_stock', label: 'Agotados' },
                { id: 'diff', label: 'Con diferencia' },
                { id: 'no_count', label: 'Sin conteo reciente' },
                { id: 'excess', label: 'Exceso' }
             ].map(t => (
                <button
                   key={t.id}
                   onClick={() => setActiveTab(t.id as any)}
                   className={`px-4 py-3 text-sm font-bold whitespace-nowrap transition-colors border-b-2 
                      ${activeTab === t.id ? 'border-primary text-primary bg-white rounded-t-lg shadow-sm' : 'border-transparent text-text-gray/60 hover:text-text-gray'}`}
                >
                   {t.label}
                </button>
             ))}
          </div>

          <div className="p-4 border-b border-[rgba(232,226,216,0.9)] bg-white space-y-4">
             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end">
                <div className="flex flex-col gap-1.5 md:col-span-2">
                   <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Buscar inventario</label>
                   <div className="relative">
                     <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
                     <Input 
                       placeholder="Producto, SKU..." 
                       className="pl-9 bg-white border-[rgba(232,226,216,0.9)] rounded-[18px] h-10 w-full"
                       value={searchTerm}
                       onChange={e => setSearchTerm(e.target.value)}
                     />
                   </div>
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Categoría</label>
                   <select 
                     className="h-10 rounded-[18px] border border-[rgba(232,226,216,0.9)] bg-white px-3 text-sm font-medium text-text-gray outline-none focus:border-primary w-full"
                     value={categoryFilter}
                     onChange={e => setCategoryFilter(e.target.value)}
                   >
                     <option value="">Todas las categorías</option>
                     {categories.map(c => <option key={c} value={c}>{c}</option>)}
                   </select>
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Marca</label>
                   <select 
                     className="h-10 rounded-[18px] border border-[rgba(232,226,216,0.9)] bg-white px-3 text-sm font-medium text-text-gray outline-none focus:border-primary w-full"
                     value={brandFilter}
                     onChange={e => setBrandFilter(e.target.value)}
                   >
                     <option value="">Todas las marcas</option>
                     {brands.map(b => <option key={b} value={b}>{b}</option>)}
                   </select>
                </div>
             </div>
             {(categoryFilter !== '' || brandFilter !== '') && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[rgba(232,226,216,0.5)]">
                   <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
                   {categoryFilter && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Categoría: {categoryFilter}</Badge>}
                   {brandFilter && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Marca: {brandFilter}</Badge>}
                   <button onClick={() => { setCategoryFilter(''); setBrandFilter(''); }} className="ml-auto text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
                      Limpiar filtros
                   </button>
                </div>
             )}
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
               <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-[rgba(232,226,216,0.9)]">
                  <tr>
                     <th className="px-4 py-3 min-w-[200px]">Producto</th>
                     <th className="px-4 py-3 text-center">Talla / Color</th>
                     <th className="px-4 py-3 text-center bg-soft-gray/20 border-l border-[rgba(232,226,216,0.9)]">Físico</th>
                     <th className="px-4 py-3 text-center bg-soft-gray/20">E-comm.</th>
                     <th className="px-4 py-3 text-center bg-soft-gray/20">Resv.</th>
                     <th className="px-4 py-3 text-center font-black text-primary border-r border-[rgba(232,226,216,0.9)] bg-primary/5">Disp.</th>
                     <th className="px-4 py-3 text-center">Vend.</th>
                     <th className="px-4 py-3 text-center">Mín.</th>
                     <th className="px-4 py-3 text-center">Reord.</th>
                     <th className="px-4 py-3 text-center">Máx.</th>
                     <th className="px-4 py-3 text-center">Sugerido</th>
                     <th className="px-4 py-3 text-center">Estatus</th>
                     <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-[rgba(232,226,216,0.9)] text-text-gray">
                  {filteredInventory.length === 0 ? (
                     <tr>
                        <td colSpan={14} className="px-4 py-12 text-center text-text-gray/50 font-medium">
                           No se encontraron productos
                        </td>
                     </tr>
                  ) : (
                     filteredInventory.map(item => (
                        <tr key={item.id} className="hover:bg-soft-gray/5 transition-colors">
                           <td className="px-4 py-3">
                              <p className="font-bold text-text-gray truncate max-w-[200px]">{item.productName}</p>
                              <p className="text-[11px] text-text-gray/50 font-mono mt-0.5">{item.sku}</p>
                           </td>
                           <td className="px-4 py-3 text-center">
                              <span className="font-bold text-text-gray">{item.size}</span>
                              <span className="text-text-gray/50 mx-1">/</span>
                              <span className="font-medium">{item.color}</span>
                           </td>
                           <td className="px-4 py-3 text-center bg-soft-gray/10 border-l border-soft-gray/30">
                              <span className="font-medium text-text-gray/80">{item.physicalStock || 0}</span>
                           </td>
                           <td className="px-4 py-3 text-center bg-soft-gray/10">
                              <span className="font-bold text-text-gray/90">{item.ecommerceStock || 0}</span>
                           </td>
                           <td className="px-4 py-3 text-center bg-soft-gray/10">
                              <span className="font-medium text-text-gray/70">{item.reservedStock}</span>
                           </td>
                           <td className="px-4 py-3 text-center bg-primary/5 border-r border-soft-gray/30">
                              <span className={`font-black text-base ${item.availableStock <= 0 ? 'text-red-500' : item.availableStock <= item.minStock ? 'text-orange-500' : 'text-primary'}`}>
                                 {item.availableStock}
                              </span>
                           </td>
                           <td className="px-4 py-3 text-center font-medium text-text-gray/70">
                              {item.soldStock}
                           </td>
                           <td className="px-4 py-3 text-center font-medium text-text-gray/70">
                              {item.minStock}
                           </td>
                           <td className="px-4 py-3 text-center font-medium text-text-gray/70">
                              {item.reorderPoint || 0}
                           </td>
                           <td className="px-4 py-3 text-center font-medium text-text-gray/70">
                              {item.maxStock || 0}
                           </td>
                           <td className="px-4 py-3 text-center">
                              {item.suggestedReorderQty > 0 ? (
                                 <span className="font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{item.suggestedReorderQty}</span>
                              ) : (
                                 <span className="text-text-gray/40">-</span>
                              )}
                           </td>
                           <td className="px-4 py-3 text-center">
                              {getStatusBadge(item)}
                           </td>
                           <td className="px-4 py-3 text-right">
                              {canEdit && (
                                <div className="flex gap-1 justify-end">
                                   <button 
                                     onClick={() => handleCountOpen(item)}
                                     className="text-text-gray/60 hover:text-primary hover:bg-primary/5 p-2 rounded transition-colors"
                                     title="Registrar conteo físico"
                                   >
                                     <ClipboardList className="w-4 h-4" />
                                   </button>
                                   <button 
                                     onClick={() => handleConfigOpen(item)}
                                     className="text-text-gray/60 hover:text-primary hover:bg-primary/5 p-2 rounded transition-colors"
                                     title="Configurar stock"
                                   >
                                     <Settings className="w-4 h-4" />
                                   </button>
                                </div>
                              )}
                           </td>
                        </tr>
                     ))
                  )}
               </tbody>
            </table>
          </div>
      </div>
      
      {selectedItem && configModalOpen && (
        <ConfigureStockModal 
          isOpen={configModalOpen} 
          onClose={() => { setConfigModalOpen(false); setSelectedItem(null); }} 
          item={selectedItem} 
        />
      )}

      {selectedItem && countModalOpen && (
        <PhysicalCountModal 
          isOpen={countModalOpen} 
          onClose={() => { setCountModalOpen(false); setSelectedItem(null); }} 
          item={selectedItem} 
        />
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
