import React, { useState, useRef } from 'react';
import { useStore } from '@/StoreContext';
import { Card, Input, Button, Badge } from '@/components/ui';
import { Save, Search, AlertCircle, FileText, Download, Upload, X, Check, FileSpreadsheet } from 'lucide-react';
import { InventoryItem } from '@/types';
import * as XLSX from 'xlsx';

interface PreviewRow {
  sku: string;
  productName: string;
  size: string;
  color: string;
  physicalStock: number | null;
  ecommerceStock: number | null;
  minStock: number | null;
  reorderPoint: number | null;
  maxStock: number | null;
  notes: string;
  status: 'Actualizar' | 'Sin cambios' | 'Error' | 'Advertencia';
  errorMsg?: string;
  inventoryItemId?: string;
}

export function AdminInventoryDaily() {
  const { inventory, currentUser, setInventoryItem, addInventoryMovement, logAction } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [changes, setChanges] = useState<Record<string, number>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [summaryData, setSummaryData] = useState<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewData, setPreviewData] = useState<{
    rows: PreviewRow[];
    readCount: number;
    changesCount: number;
    unchanged: number;
    errors: number;
    warnings: number;
    filename: string;
  } | null>(null);

  const canEdit = currentUser && ['super_admin', 'commercial_admin', 'inventory_manager'].includes(currentUser.role);
  const canDownload = canEdit || (currentUser && ['viewer', 'orders_manager'].includes(currentUser.role));

  const productsToDisplay = Array.from(new Set(inventory.map(i => `${i.productId}|||${i.color}`))).map((key: string) => {
     const [pid, color] = key.split('|||');
     const variants = inventory.filter(i => i.productId === pid && i.color === color);
     if (variants.length === 0) return null;
     return {
        key,
        productId: pid,
        productName: variants[0].productName,
        skuBase: variants[0].sku.split('-').slice(0, 3).join('-'),
        category: variants[0].category,
        brand: variants[0].brand,
        color,
        variants: variants.sort((a,b) => a.size.localeCompare(b.size))
     };
  }).filter(Boolean) as any[];

  const filtered = productsToDisplay.filter(p => 
    p.productName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.skuBase.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStockChange = (invId: string, newStock: string) => {
    const val = parseInt(newStock);
    if (!isNaN(val) && val >= 0) {
      setChanges(prev => ({ ...prev, [invId]: val }));
    } else if (newStock === '') {
      const newChanges = { ...changes };
      delete newChanges[invId];
      setChanges(newChanges);
    }
  };

  const saveChanges = () => {
    let variantsModified = 0;
    const ref = `ACT-DIA-${Date.now().toString().slice(-6)}`;

    Object.entries(changes).forEach(([invId, rawStock]) => {
      const newStock = rawStock as number;
      const item = inventory.find(i => i.id === invId);
      if (item && item.ecommerceStock !== newStock) {
         variantsModified++;
         
         const diff = newStock - (item.ecommerceStock || 0);
         
         const availableStock = newStock - item.reservedStock;
         let status = item.status;
         
         if (availableStock <= 0) {
           status = 'out_of_stock';
         } else if (availableStock <= item.minStock) {
           status = 'low_stock';
         } else if ((item.reorderPoint || 0) > 0 && availableStock <= (item.reorderPoint || 0)) {
           status = 'reorder_suggested';
         } else if ((item.maxStock || 0) > 0 && availableStock > (item.maxStock || 0)) {
           status = 'excess';
         } else {
           status = 'available';
         }

         let suggestedReorderQty = 0;
         if ((item.maxStock || 0) > 0) {
            suggestedReorderQty = Math.max(0, (item.maxStock || 0) - availableStock);
         }

         setInventoryItem({
            ...item,
            ecommerceStock: newStock,
            availableStock,
            suggestedReorderQty,
            status,
            lastUpdated: new Date().toISOString(),
            updatedBy: currentUser?.name || 'Sistema'
         });

         addInventoryMovement({
            id: `mov-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            date: new Date().toISOString(),
            type: diff > 0 ? 'stock_entry' : 'stock_adjustment',
            productId: item.productId,
            productName: item.productName,
            sku: item.sku,
            variantId: item.id,
            quantity: diff,
            reference: ref,
            notes: 'Actualización diaria manual (ecommerceStock)',
            user: currentUser?.name || 'Sistema'
         });
      }
    });

    logAction('Actualización diaria', 'Inventario', `Actualizó ${variantsModified} variantes manualmente. Ref: ${ref}`);

    setSummaryData({
       filename: null,
       variantsModified,
       user: currentUser?.name || 'Sistema',
       time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
       ref
    });

    setChanges({});
    setShowSummary(true);
  };

  const handleDownloadTemplate = () => {
    const data = inventory.map(item => ({
      "SKU": item.sku,
      "Producto": item.productName,
      "Talla": item.size,
      "Color": item.color,
      "Inventario físico": item.physicalStock || 0,
      "Stock e-commerce": item.ecommerceStock || 0,
      "Stock mínimo": item.minStock,
      "Punto de reorden": item.reorderPoint || 0,
      "Stock máximo": item.maxStock || 0,
      "Observaciones": ""
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Inventario");
    
    const filename = `plantilla_actualizacion_inventario_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, filename);
    logAction('Descarga plantilla Excel', 'Inventario', `Descargó plantilla con config. de stock`);
  };

  const triggerFileUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    logAction('Carga archivo Excel', 'Inventario', `Cargó archivo: ${file.name}`);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet);

        parseExcelData(json, file.name);
      } catch (err) {
        console.error("Error reading Excel", err);
        alert("Ocurrió un error al leer el archivo Excel.");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const parseExcelData = (rows: any[], filename: string) => {
    let readCount = 0;
    let errors = 0;
    let warnings = 0;
    let changesCount = 0;
    let unchanged = 0;

    const parsedRows: PreviewRow[] = [];
    const seenSKUs = new Set<string>();

    rows.forEach(row => {
        const sku = row["SKU"] || row["sku"];
        readCount++;

        if (!sku) {
            parsedRows.push({
                sku: 'N/A', productName: 'Desconocido', size: '', color: '',
                physicalStock: null, ecommerceStock: null, minStock: null, reorderPoint: null, maxStock: null,
                status: 'Error', errorMsg: 'SKU faltante', notes: ''
            });
            errors++;
            return;
        }

        const item = inventory.find(i => i.sku === sku);
        if (!item) {
            parsedRows.push({
                sku, productName: row["Producto"] || 'Desconocido', size: row["Talla"] || '', color: row["Color"] || '',
                physicalStock: null, ecommerceStock: null, minStock: null, reorderPoint: null, maxStock: null,
                status: 'Error', errorMsg: 'SKU no existe', notes: ''
            });
            errors++;
            return;
        }

        if (seenSKUs.has(sku)) {
            parsedRows.push({
                sku, productName: item.productName, size: item.size, color: item.color,
                physicalStock: null, ecommerceStock: null, minStock: null, reorderPoint: null, maxStock: null,
                status: 'Error', errorMsg: 'SKU duplicado en archivo', notes: ''
            });
            errors++;
            return;
        }
        seenSKUs.add(sku);

        const parseNum = (val: any, original: number) => {
            if (val === undefined || val === '') return original;
            const num = Number(val);
            if (isNaN(num) || num < 0) return null;
            return num;
        };

        const phys = parseNum(row["Inventario físico"], item.physicalStock || 0);
        const ecom = parseNum(row["Stock e-commerce"], item.ecommerceStock || 0);
        const min = parseNum(row["Stock mínimo"], item.minStock || 0);
        const rpt = parseNum(row["Punto de reorden"], item.reorderPoint || 0);
        const max = parseNum(row["Stock máximo"], item.maxStock || 0);
        const notes = row["Observaciones"] || "";

        if (phys === null || ecom === null || min === null || rpt === null || max === null) {
            parsedRows.push({
                sku, productName: item.productName, size: item.size, color: item.color,
                physicalStock: phys, ecommerceStock: ecom, minStock: min, reorderPoint: rpt, maxStock: max,
                status: 'Error', errorMsg: 'Valores numéricos inválidos', notes, inventoryItemId: item.id
            });
            errors++;
            return;
        }

        if (rpt < min) {
            parsedRows.push({
                sku, productName: item.productName, size: item.size, color: item.color,
                physicalStock: phys, ecommerceStock: ecom, minStock: min, reorderPoint: rpt, maxStock: max,
                status: 'Error', errorMsg: 'Punto de reorden < stock mínimo', notes, inventoryItemId: item.id
            });
            errors++;
            return;
        }
        if (max > 0 && max < rpt) {
            parsedRows.push({
                sku, productName: item.productName, size: item.size, color: item.color,
                physicalStock: phys, ecommerceStock: ecom, minStock: min, reorderPoint: rpt, maxStock: max,
                status: 'Error', errorMsg: 'Stock máximo < punto reorden', notes, inventoryItemId: item.id
            });
            errors++;
            return;
        }

        let isWarning = false;
        let errorMsg = '';
        if (ecom > phys) {
            isWarning = true;
            errorMsg = 'Stock e-commerce > Inventario físico';
            warnings++;
        }

        const hasChanges = (
          phys !== (item.physicalStock || 0) ||
          ecom !== (item.ecommerceStock || 0) ||
          min !== (item.minStock || 0) ||
          rpt !== (item.reorderPoint || 0) ||
          max !== (item.maxStock || 0)
        );

        if (hasChanges) {
           changesCount++;
           parsedRows.push({
                sku, productName: item.productName, size: item.size, color: item.color,
                physicalStock: phys, ecommerceStock: ecom, minStock: min, reorderPoint: rpt, maxStock: max,
                status: isWarning ? 'Advertencia' : 'Actualizar', errorMsg, notes, inventoryItemId: item.id
           });
        } else {
           unchanged++;
           parsedRows.push({
                sku, productName: item.productName, size: item.size, color: item.color,
                physicalStock: phys, ecommerceStock: ecom, minStock: min, reorderPoint: rpt, maxStock: max,
                status: 'Sin cambios', notes, inventoryItemId: item.id
           });
        }
    });

    setPreviewData({
      rows: parsedRows,
      readCount,
      changesCount,
      unchanged,
      errors,
      warnings,
      filename
    });
    setShowSummary(false);
  };

  const renderBadge = (status: string) => {
    switch(status) {
       case 'Actualizar': return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">Actualizar</Badge>;
       case 'Sin cambios': return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">Sin cambios</Badge>;
       case 'Error': return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Error</Badge>;
       case 'Advertencia': return <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100">Advertencia</Badge>;
       default: return null;
    }
  };

  const confirmExcelUpdate = () => {
    if (!previewData) return;
    if (previewData.errors > 0) {
       alert("Hay errores críticos en el archivo. Por favor, corrige los errores y vuelve a cargar el archivo.");
       return;
    }

    if (previewData.warnings > 0) {
       const confirmed = window.confirm("Se detectaron advertencias (Stock e-commerce mayor a Inventario físico). ¿Deseas continuar?");
       if (!confirmed) return;
    }

    const ref = `EXCEL-${Date.now().toString().slice(-6)}`;
    
    let variantsModified = 0;

    previewData.rows.filter(r => ['Actualizar', 'Advertencia'].includes(r.status)).forEach(row => {
       if (!row.inventoryItemId) return;
       const item = inventory.find(i => i.id === row.inventoryItemId);
       if (!item) return;

       variantsModified++;

       const newPhys = row.physicalStock || 0;
       const newEcom = row.ecommerceStock || 0;
       const newAvailable = newEcom - item.reservedStock;
       
       let status = item.status;
       if (newAvailable <= 0) status = 'out_of_stock';
       else if (newAvailable <= (row.minStock || 0)) status = 'low_stock';
       else if ((row.reorderPoint || 0) > 0 && newAvailable <= (row.reorderPoint || 0)) status = 'reorder_suggested';
       else if ((row.maxStock || 0) > 0 && newAvailable > (row.maxStock || 0)) status = 'excess';
       else status = 'available';

       let suggestedReorderQty = 0;
       if ((row.maxStock || 0) > 0) {
          suggestedReorderQty = Math.max(0, (row.maxStock || 0) - newAvailable);
       }

       setInventoryItem({
          ...item,
          physicalStock: newPhys,
          ecommerceStock: newEcom,
          minStock: row.minStock || 0,
          reorderPoint: row.reorderPoint || 0,
          maxStock: row.maxStock || 0,
          availableStock: newAvailable,
          suggestedReorderQty,
          status,
          lastUpdated: new Date().toISOString(),
          updatedBy: currentUser?.name || 'Sistema'
       });

       if (newEcom !== (item.ecommerceStock || 0) || newPhys !== (item.physicalStock || 0)) {
           addInventoryMovement({
              id: `mov-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              date: new Date().toISOString(),
              type: 'daily_excel_update',
              productId: item.productId,
              productName: item.productName,
              variantId: item.id,
              sku: item.sku,
              quantity: newEcom - (item.ecommerceStock || 0),
              reference: ref,
              notes: `Actualización vía Excel. ${row.notes}`,
              user: currentUser?.name || 'Sistema'
           });
       }
    });

    logAction('Actualización por Excel', 'Inventario', `Aplicó Excel con config stock (${variantsModified} vars). Ref: ${ref}`);

    setSummaryData({
       filename: previewData.filename,
       readCount: previewData.readCount,
       variantsModified,
       user: currentUser?.name || 'Sistema',
       time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
       ref,
       previewRows: previewData.rows
    });

    setPreviewData(null);
    setShowSummary(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray display-title">Actualización diaria</h1>
          <p className="text-sm text-text-gray/60">Actualiza stock e-commerce y configuraciones masivamente con Excel.</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full lg:w-auto">
          {canDownload && (
            <Button variant="outline" onClick={handleDownloadTemplate} className="bg-white shadow-sm flex-1 lg:flex-none border-[rgba(232,226,216,0.9)] rounded-[18px]">
              <Download className="w-4 h-4 mr-2" /> Descargar plantilla Excel
            </Button>
          )}
          {canEdit && (
             <>
               <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} />
               <Button variant="outline" onClick={triggerFileUpload} className="bg-white shadow-sm border-[rgba(232,226,216,0.9)] border-primary/30 text-primary hover:bg-primary/5 flex-1 lg:flex-none rounded-[18px]">
                 <Upload className="w-4 h-4 mr-2" /> Cargar archivo Excel
               </Button>
             </>
          )}
        </div>
      </div>

      {!previewData && !showSummary && (
        <Card className="bg-white rounded-[18px] shadow-sm border border-[rgba(232,226,216,0.9)] overflow-hidden">
           <div className="p-4 border-b border-[rgba(232,226,216,0.9)] bg-bg-warm space-y-4 rounded-t-[18px]">
             <div className="flex flex-col sm:flex-row gap-4 items-end">
               <div className="flex flex-col gap-1.5 flex-1 max-w-md">
                 <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Buscar producto</label>
                 <div className="relative">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
                   <Input 
                     placeholder="Nombre, SKU..." 
                     className="pl-9 h-10 w-full border-[rgba(232,226,216,0.9)] rounded-[18px]"
                     value={searchTerm}
                     onChange={e => setSearchTerm(e.target.value)}
                   />
                 </div>
               </div>
               {(Object.keys(changes).length > 0) && (
                 <Button onClick={saveChanges} className="bg-primary hover:bg-primary-dark rounded-[18px]">
                    <Save className="w-4 h-4 mr-2" /> Guardar ({Object.keys(changes).length})
                 </Button>
               )}
             </div>
           </div>
           
           <div className="overflow-x-auto">
             <table className="w-full text-left whitespace-nowrap text-sm">
                <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-[rgba(232,226,216,0.9)]">
                   <tr>
                      <th className="px-4 py-3">Producto</th>
                      <th className="px-4 py-3">Marc/Cat</th>
                      <th className="px-4 py-3">Color</th>
                      <th className="px-4 py-3 min-w-[300px]">Stock e-commerce por Talla</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(232,226,216,0.9)]">
                  {filtered.length === 0 ? (
                     <tr>
                        <td colSpan={4} className="px-4 py-12 text-center text-text-gray/50 font-medium">No hay resultados</td>
                     </tr>
                  ) : filtered.map(p => (
                     <tr key={p.key} className="hover:bg-soft-gray/5 transition-colors">
                        <td className="px-4 py-3">
                           <p className="font-bold text-text-gray">{p.productName}</p>
                           <p className="text-[11px] text-text-gray/50 font-mono mt-0.5">{p.skuBase}</p>
                        </td>
                        <td className="px-4 py-3">
                           <p className="font-medium text-text-gray">{p.brand}</p>
                           <p className="text-[11px] text-text-gray/50">{p.category}</p>
                        </td>
                        <td className="px-4 py-3">
                           <span className="font-bold">{p.color}</span>
                        </td>
                        <td className="px-4 py-3">
                           <div className="flex gap-2 flex-wrap max-w-xl">
                              {p.variants.map((v: any) => {
                                 const hasChange = changes[v.id] !== undefined;
                                 return (
                                    <div key={v.id} className="flex flex-col gap-1 w-16">
                                      <div className="text-center text-[10px] uppercase font-bold text-text-gray/70">{v.size}</div>
                                      <input 
                                         type="number"
                                         disabled={!canEdit}
                                         min="0"
                                         className={`w-full text-center border rounded-[8px] text-sm py-1 outline-none transition-colors 
                                            ${hasChange ? 'border-primary ring-1 ring-primary text-primary font-bold bg-primary/5' : 'border-[rgba(232,226,216,0.9)] text-text-gray bg-white focus:border-text-gray/40'}`}
                                         placeholder={v.ecommerceStock?.toString() || '0'}
                                         value={hasChange ? changes[v.id] : ''}
                                         onChange={e => handleStockChange(v.id, e.target.value)}
                                      />
                                      {!hasChange && <div className="text-center text-[10px] text-text-gray/50">Act: {v.ecommerceStock || 0}</div>}
                                    </div>
                                 );
                              })}
                           </div>
                        </td>
                     </tr>
                  ))}
                </tbody>
             </table>
           </div>
        </Card>
      )}

      {/* Preview Section */}
      {previewData && (
         <div className="space-y-4">
             <div className="flex justify-between items-center bg-white p-4 rounded-[18px] border border-[rgba(232,226,216,0.9)] shadow-sm">
                <div>
                   <h2 className="text-lg font-bold text-text-gray">Previsualización de Excel</h2>
                   <p className="text-sm text-text-gray/60">Se actualizarán configuraciones y stock para las filas válidas.</p>
                </div>
                <div className="flex gap-2">
                   <Button variant="outline" className="border-[rgba(232,226,216,0.9)] rounded-[18px]" onClick={() => setPreviewData(null)}>Cancelar</Button>
                   <Button onClick={confirmExcelUpdate} disabled={previewData.errors > 0} className="bg-primary text-white rounded-[18px]">Aplicar cambios</Button>
                </div>
             </div>
             
             <div className="bg-white rounded-[18px] shadow-sm border border-[rgba(232,226,216,0.9)] overflow-hidden">
                <div className="overflow-x-auto">
                   <table className="w-full text-left whitespace-nowrap text-sm">
                      <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold border-b border-[rgba(232,226,216,0.9)]">
                         <tr>
                            <th className="px-3 py-2">SKU</th>
                            <th className="px-3 py-2">Producto</th>
                            <th className="px-3 py-2">Físico</th>
                            <th className="px-3 py-2">E-comm.</th>
                            <th className="px-3 py-2">Mínimo</th>
                            <th className="px-3 py-2">Reorden</th>
                            <th className="px-3 py-2">Máximo</th>
                            <th className="px-3 py-2">Estatus</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgba(232,226,216,0.9)]">
                         {previewData.rows.map((r,i) => (
                            <tr key={i} className={r.status === 'Error' ? 'bg-red-50/50' : r.status === 'Advertencia' ? 'bg-orange-50/50' : ''}>
                               <td className="px-3 py-2 font-mono text-xs">{r.sku}</td>
                               <td className="px-3 py-2 truncate max-w-[150px]">{r.productName}</td>
                               <td className="px-3 py-2 text-center font-medium">{r.physicalStock !== null ? r.physicalStock : '-'}</td>
                               <td className="px-3 py-2 text-center font-bold">{r.ecommerceStock !== null ? r.ecommerceStock : '-'}</td>
                               <td className="px-3 py-2 text-center">{r.minStock !== null ? r.minStock : '-'}</td>
                               <td className="px-3 py-2 text-center">{r.reorderPoint !== null ? r.reorderPoint : '-'}</td>
                               <td className="px-3 py-2 text-center">{r.maxStock !== null ? r.maxStock : '-'}</td>
                               <td className="px-3 py-2">
                                  <div className="flex gap-2 items-center">
                                     {renderBadge(r.status)}
                                     {r.errorMsg && <span className="text-xs text-red-600 font-medium">{r.errorMsg}</span>}
                                  </div>
                               </td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
         </div>
      )}

      {/* Summary Section */}
      {showSummary && summaryData && (
         <div className="space-y-4">
             <Card className="bg-green-50 border-green-200">
               <div className="p-6 text-center space-y-2">
                  <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                     <Check className="w-6 h-6 text-green-600" />
                  </div>
                  <h2 className="text-xl font-bold text-green-900">¡Actualización exitosa!</h2>
                  <p className="text-green-800">Se modificaron {summaryData.variantsModified} variantes. Ref: {summaryData.ref}</p>
                  <div className="mt-6 flex justify-center">
                     <Button variant="outline" onClick={() => setShowSummary(false)} className="bg-white">Volver a actualizar</Button>
                  </div>
               </div>
             </Card>
         </div>
      )}

    </div>
  );
}
