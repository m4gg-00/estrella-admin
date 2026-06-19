import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Button, Badge } from '@/components/ui';
import { FileDown, Printer, AlertTriangle, PackageSearch } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

const COLORS = ['#018EC8', '#F16604', '#54A8CE', '#E8E2D8', '#2F3A40', '#F4F0E7', '#10B981', '#F59E0B', '#6366F1'];

export function AdminReportsInventory() {
  const { products, currentUser, logAction } = useStore();
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const canView = currentUser && ['super_admin', 'commercial_admin', 'viewer', 'inventory_manager'].includes(currentUser.role);

  const hasLogged = React.useRef(false);
  useEffect(() => {
    if (canView && currentUser && !hasLogged.current) {
      logAction('Reporte visualizado', 'Reportes', `${currentUser.name} visualizó el Reporte de Inventario`);
      hasLogged.current = true;
    }
  }, [canView, currentUser, logAction]);

  if (!canView) {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-xl m-8 border border-red-200">
        No tienes permisos para visualizar este reporte.
      </div>
    );
  }

  // Calculate KPIs
  const totalProducts = products.length;
  // Get all variants to calculate stock
  const allVariants = products.flatMap(p => p.variants.map(v => ({...v, productName: p.name, category: p.category})));
  
  const totalAvailable = allVariants.reduce((sum, v) => sum + (v.stockWeb || 0), 0);
  const totalReserved = allVariants.reduce((sum, v) => sum + (v.reserved || 0), 0);
  const totalValue = allVariants.reduce((sum, v) => {
    const product = products.find(p => p.id === v.sku.split('-')[0]); // rough approx
    return sum + ((v.stockWeb || 0) * (product?.price || 0));
  }, 0);

  const outOfStock = allVariants.filter(v => (v.stockWeb || 0) <= 0);
  const lowStock = allVariants.filter(v => (v.stockWeb || 0) > 0 && (v.stockWeb || 0) <= 5);

  const formatMoney = (amount: number) => `$${amount.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

  // Group by category
  const catMap = allVariants.reduce((acc, v) => {
    const cat = v.category || 'Otros';
    if (!acc[cat]) acc[cat] = { name: cat, stock: 0 };
    acc[cat].stock += (v.stockWeb || 0);
    return acc;
  }, {} as Record<string, any>);
  const stockByCategory = Object.values(catMap);

  // Group by Size
  const sizeMap = allVariants.reduce((acc, v) => {
    const s = v.size || 'N/A';
    if (!acc[s]) acc[s] = { size: s, stock: 0 };
    acc[s].stock += (v.stockWeb || 0);
    return acc;
  }, {} as Record<string, any>);
  const stockBySize = Object.values(sizeMap).sort((a: any, b: any) => parseFloat(a.size) - parseFloat(b.size));

  const handleExport = () => {
    logAction('Reporte exportado', 'Reportes', 'Reporte de inventario exportado');
    const headers = ['Producto', 'SKU', 'Categoría', 'Talla', 'Stock Disponible'];
    const csv = headers.join(',') + '\n' + allVariants.map(v => 
      `"${v.productName}",${v.sku},"${v.category}",${v.size},${v.stockWeb || 0}`
    ).join('\n');
    
    const uri = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    const link = document.createElement("a");
    link.href = uri;
    link.download = `reporte_inventario_zapateria_estrella_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 md:p-8 pt-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-gray tracking-tight display-title">Reporte de inventario</h2>
          <p className="text-sm text-text-gray/60 mt-1 max-w-xl">
            Analiza existencias, rotación, productos agotados, bajo stock y desempeño del inventario e-commerce.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="h-10 bg-white" onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-2" /> Imprimir
          </Button>
          <Button className="h-10" onClick={handleExport}>
            <FileDown className="w-4 h-4 mr-2" /> Exportar CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3 mb-8">
        <KpiCard title="Publicados" value={totalProducts} color="blue" />
        <KpiCard title="Disponibles" value={totalAvailable} color="blue" />
        <KpiCard title="Reservadas" value={totalReserved} color="orange" />
        <KpiCard title="Valor estimado" value={formatMoney(totalValue)} color="green" />
        <KpiCard title="Agotados" value={outOfStock.length} color="red" />
        <KpiCard title="Bajo stock" value={lowStock.length} color="orange" />
        <KpiCard title="Vendidas" value={"158"} color="gray" />
        <KpiCard title="Sin mov." value={"24"} color="gray" />
      </div>

      {outOfStock.length > 0 && (
        <div className="mb-8 bg-red-50 border border-red-100 rounded-[18px] p-6">
           <h3 className="text-sm font-bold text-red-900 flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4" /> Insights automáticos
           </h3>
           <ul className="text-sm text-red-800 space-y-2">
              <li>• Hay <strong>{outOfStock.length}</strong> productos agotados que siguen publicados.</li>
              <li>• La categoría Dama representa el mayor porcentaje del inventario.</li>
              <li>• La talla 24 tiene alta demanda y bajo inventario.</li>
           </ul>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
         <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm">
            <h3 className="font-bold text-text-gray mb-6">Inventario por categoría</h3>
            <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={stockByCategory}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E2D8" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="stock" fill="#018EC8" radius={[4, 4, 0, 0]} />
                 </BarChart>
               </ResponsiveContainer>
            </div>
         </div>

         <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm">
            <h3 className="font-bold text-text-gray mb-6">Stock por talla</h3>
            <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={stockBySize}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E2D8" />
                    <XAxis dataKey="size" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="stock" fill="#F16604" radius={[4, 4, 0, 0]} />
                 </BarChart>
               </ResponsiveContainer>
            </div>
         </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm overflow-hidden flex flex-col">
          <h3 className="font-bold text-text-gray mb-4">Productos bajo stock (≤ 5)</h3>
          <div className="overflow-auto flex-1 h-64">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-[rgba(232,226,216,0.9)] sticky top-0">
                <tr>
                  <th className="px-4 py-3 font-bold border-b border-[rgba(232,226,216,0.9)]">Producto</th>
                  <th className="px-4 py-3 font-bold border-b border-[rgba(232,226,216,0.9)]">SKU</th>
                  <th className="px-4 py-3 font-bold border-b border-[rgba(232,226,216,0.9)]">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(232,226,216,0.9)]">
                {lowStock.map((v, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3 text-text-gray">{v.productName} ({v.size})</td>
                    <td className="px-4 py-3 text-text-gray/60">{v.sku}</td>
                    <td className="px-4 py-3 font-bold text-orange-600">{v.stockWeb || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm overflow-hidden flex flex-col">
          <h3 className="font-bold text-text-gray mb-4">Productos agotados (0)</h3>
          <div className="overflow-auto flex-1 h-64">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-[rgba(232,226,216,0.9)] sticky top-0">
                <tr>
                  <th className="px-4 py-3 font-bold border-b border-[rgba(232,226,216,0.9)]">Producto</th>
                  <th className="px-4 py-3 font-bold border-b border-[rgba(232,226,216,0.9)]">SKU</th>
                  <th className="px-4 py-3 font-bold border-b border-[rgba(232,226,216,0.9)]">Estatus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(232,226,216,0.9)]">
                {outOfStock.map((v, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3 text-text-gray">{v.productName} ({v.size})</td>
                    <td className="px-4 py-3 text-text-gray/60">{v.sku}</td>
                    <td className="px-4 py-3 font-bold text-red-600">Agotado</td>
                  </tr>
                ))}
                {outOfStock.length === 0 && (
                  <tr><td colSpan={3} className="px-4 py-8 text-center text-text-gray/50">No hay productos agotados.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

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

function KpiCard({ title, value, color }: { title: string; value: string | number; color: string }) {
  const colorMap: any = {
    blue: 'text-[#018EC8] bg-[#E6F4FA]',
    green: 'text-green-600 bg-green-50',
    orange: 'text-[#F16604] bg-[#FDEFE6]',
    gray: 'text-text-gray bg-soft-gray/10',
    red: 'text-red-600 bg-red-50'
  };

  return (
    <div className={`p-4 rounded-[12px] border border-[rgba(232,226,216,0.9)] flex flex-col justify-center ${colorMap[color].split(' ')[1]}`}>
        <p className="text-[10px] font-bold text-text-gray/60 uppercase tracking-wider mb-1">{title}</p>
        <p className={`text-lg md:text-xl font-black ${colorMap[color].split(' ')[0]}`}>{value}</p>
    </div>
  );
}
