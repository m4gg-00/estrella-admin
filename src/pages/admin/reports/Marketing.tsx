import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { 
   loadCampaignsFromLocalStorage, 
   loadCouponsFromLocalStorage,
   loadPromotionsFromLocalStorage,
   Campaign, Coupon, Promotion 
} from '@/lib/marketing';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Button, Badge } from '@/components/ui';
import { FileDown, Printer, Megaphone, Share2, Tag } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

const COLORS = ['#018EC8', '#F16604', '#10B981', '#F59E0B', '#EF4444', '#6366F1'];

export function AdminReportsMarketing() {
  const { orders, customers, currentUser, logAction } = useStore();
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [dateFilter, setDateFilter] = useState('30days');

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
     setCampaigns(loadCampaignsFromLocalStorage());
     setCoupons(loadCouponsFromLocalStorage());
  }, []);

  const canView = currentUser && ['super_admin', 'commercial_admin', 'viewer', 'marketing'].includes(currentUser.role);
  
  const hasLogged = React.useRef(false);
  useEffect(() => {
    if (canView && currentUser && !hasLogged.current) {
      logAction('Reporte visualizado', 'Reportes', `${currentUser.name} visualizó el Reporte de Marketing`);
      hasLogged.current = true;
    }
  }, [canView, currentUser, logAction]);

  const filteredOrders = useMemo(() => orders, [orders, dateFilter]);

  if (!canView) {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-xl m-8 border border-red-200">
        No tienes permisos para visualizar este reporte.
      </div>
    );
  }

  const formatMoney = (amount: number) => `$${amount.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

  const socialChannels = ['instagram', 'facebook', 'whatsapp', 'tiktok'];
  
  const socialOrders = filteredOrders.filter(o => {
     const ch = (o.sourceChannel || '').toLowerCase();
     return socialChannels.includes(ch) || ch === 'redes sociales';
  });
  const socialOrdersCount = socialOrders.length;
  const socialSales = socialOrders.reduce((sum, o) => sum + o.total, 0);

  const ordersWithCoupons = filteredOrders.filter(o => o.couponCode);
  const totalCouponsUsedInOrders = ordersWithCoupons.length;
  const couponSales = ordersWithCoupons.reduce((sum, o) => sum + o.total, 0);

  // Group by Channel
  const channelsMap = filteredOrders.reduce((acc, o) => {
    const ch = o.sourceChannel || 'Otro';
    if (!acc[ch]) acc[ch] = { name: ch, orders: 0, sales: 0 };
    acc[ch].orders += 1;
    acc[ch].sales += o.total;
    return acc;
  }, {} as Record<string, any>);
  const channelData: any[] = Object.values(channelsMap);
  const topChannel = channelData.sort((a: any, b: any) => b.sales - a.sales)[0]?.name || 'N/A';

  // Group by Campaign (from Orders or Marketing metrics)
  const activeCampaigns = campaigns.filter(c => c.status !== 'deleted');
  let topCampaign = activeCampaigns.sort((a,b) => (b.metrics?.generatedSales || 0) - (a.metrics?.generatedSales || 0))[0];

  const campaignSalesData = activeCampaigns.filter(c => (c.metrics?.generatedSales || 0) > 0).map(c => ({
     name: c.name,
     sales: c.metrics?.generatedSales || 0,
     roi: c.metrics?.estimatedROI || 0
  })).slice(0, 5);

  const totalCampaignSpend = activeCampaigns.reduce((sum, c) => sum + (c.actualSpend || 0), 0);
  const totalCampaignSales = activeCampaigns.reduce((sum, c) => sum + (c.metrics?.generatedSales || 0), 0);
  const globalROI = totalCampaignSpend > 0 ? ((totalCampaignSales - totalCampaignSpend) / totalCampaignSpend) : null;

  const handleExport = () => {
    logAction('Reporte exportado', 'Reportes', 'Reporte de marketing exportado');
    const headers = ['Canal', 'Campaña', 'Pedidos', 'Ventas Totales', 'Cupón Usado'];
    const csv = headers.join(',') + '\n' + filteredOrders.map(o => 
      `${o.sourceChannel || ''},${o.sourceCampaign || 'Orgánico'},${1},${o.total},${o.couponCode || 'Ninguno'}`
    ).join('\n');
    
    const uri = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    const link = document.createElement("a");
    link.href = uri;
    link.download = `reporte_marketing_zapateria_estrella_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const KpiCard = ({ title, value, color }: { title: string, value: any, color: 'blue'|'orange'|'green'|'gray' }) => {
     let bg = 'bg-blue-100';
     let text = 'text-blue-700';
     if (color === 'orange') { bg = 'bg-orange-100'; text = 'text-orange-700'; }
     if (color === 'green') { bg = 'bg-green-100'; text = 'text-green-700'; }
     if (color === 'gray') { bg = 'bg-gray-100'; text = 'text-gray-700'; }

     return (
       <div className={`p-4 rounded-[12px] border border-[rgba(232,226,216,0.9)] bg-white shadow-sm flex flex-col items-center justify-center text-center`}>
          <p className="text-xs font-bold text-text-gray/50 uppercase tracking-widest mb-1">{title}</p>
          <p className={`text-lg font-bold ${text} bg-opacity-20 px-2 py-0.5 rounded ${bg}`}>{value}</p>
       </div>
     );
  }

  return (
    <div className="p-4 md:p-8 pt-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-gray tracking-tight display-title">Reporte de marketing</h2>
          <p className="text-sm text-text-gray/60 mt-1 max-w-xl">
            Analiza campañas, canales digitales, redes sociales, cupones y desempeño comercial.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Filtro de fecha</label>
            <select 
               className="h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm px-3 bg-white focus:outline-none focus:border-primary w-40"
               value={dateFilter}
               onChange={e => setDateFilter(e.target.value)}
            >
               <option value="today">Hoy</option>
               <option value="30days">Últimos 30 días</option>
               <option value="thisMonth">Mes actual</option>
            </select>
          </div>
          <div className="flex items-center gap-2 mb-1 sm:mb-0 pb-0.5 sm:pb-0 h-10 mt-auto ml-auto">
            <Button variant="outline" className="h-10 bg-white border-[rgba(232,226,216,0.9)] rounded-[18px]" onClick={() => window.print()}>
              <Printer className="w-4 h-4 mr-2" /> Imprimir
            </Button>
            <Button className="h-10 rounded-[18px]" onClick={handleExport}>
              <FileDown className="w-4 h-4 mr-2" /> Exportar CSV
            </Button>
          </div>
        </div>
      </div>
      
      {dateFilter !== '30days' && (
         <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
            <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Fecha: {dateFilter}</Badge>
            <button onClick={() => setDateFilter('30days')} className="text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
               Limpiar filtro
            </button>
         </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3 mb-8">
        <KpiCard title="Ventas redes" value={formatMoney(socialSales)} color="blue" />
        <KpiCard title="Campañas" value={activeCampaigns.length} color="gray" />
        <KpiCard title="Mejor canal" value={topChannel} color="orange" />
        <KpiCard title="Cupones usos" value={totalCouponsUsedInOrders} color="green" />
        <KpiCard title="Ventas cupón" value={formatMoney(couponSales)} color="green" />
        <KpiCard title="Inversión" value={formatMoney(totalCampaignSpend)} color="blue" />
        <KpiCard title="Ingresos camp." value={formatMoney(totalCampaignSales)} color="green" />
        <KpiCard title="ROI Global" value={globalROI !== null ? `+${globalROI.toFixed(2)}x` : 'N/A'} color="orange" />
      </div>

      <div className="mb-8 bg-orange-50 border border-orange-100 rounded-[18px] p-6">
         <h3 className="text-sm font-bold text-orange-900 flex items-center gap-2 mb-3">
            <Share2 className="w-4 h-4" /> Insights de Canales y Campañas
         </h3>
         <ul className="text-sm text-orange-800 space-y-2">
            <li>• <strong>{topChannel}</strong> generó el mayor volumen de pedidos en general.</li>
            <li>• La campaña <strong>{topCampaign?.name || '-'}</strong> ha generado {formatMoney(topCampaign?.metrics?.generatedSales || 0)} en ventas.</li>
            <li>• Se utilizaron cupones en <strong>{totalCouponsUsedInOrders}</strong> pedidos.</li>
            <li>• El ROI general de marketing considerando campañas directas es de <strong>{globalROI !== null ? `${globalROI.toFixed(2)}x` : 'N/A'}</strong>.</li>
         </ul>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
         <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm">
            <h3 className="font-bold text-text-gray mb-6">Pedidos por canal</h3>
            <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie data={channelData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="orders">
                       {channelData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                 </PieChart>
               </ResponsiveContainer>
            </div>
         </div>

         <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm">
            <h3 className="font-bold text-text-gray mb-6">Ventas por Campaña Top 5</h3>
            <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={campaignSalesData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                    <XAxis type="number" stroke="#9CA3AF" fontSize={12} tickFormatter={(val) => `$${val/1000}k`} />
                    <YAxis dataKey="name" type="category" stroke="#9CA3AF" fontSize={12} width={100} />
                    <Tooltip formatter={(value: number) => formatMoney(value)} />
                    <Bar dataKey="sales" fill="#018EC8" radius={[0, 4, 4, 0]} />
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>
      </div>

      <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm mb-8">
         <h3 className="font-bold text-text-gray mb-6 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-primary" /> Rendimiento de Campañas
         </h3>
         <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap text-sm">
               <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-[rgba(232,226,216,0.9)]">
                 <tr>
                    <th className="px-4 py-3">Campaña</th>
                    <th className="px-4 py-3">Canal</th>
                    <th className="px-4 py-3 text-right">Inversión</th>
                    <th className="px-4 py-3 text-right">Ventas Generadas</th>
                    <th className="px-4 py-3 text-right">ROI Est.</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-[rgba(232,226,216,0.9)]">
                  {activeCampaigns.map(c => (
                     <tr key={c.id}>
                        <td className="px-4 py-3 font-bold text-text-gray">{c.name}</td>
                        <td className="px-4 py-3 text-text-gray/80">{c.mainChannel}</td>
                        <td className="px-4 py-3 text-right font-medium text-text-gray">{formatMoney(c.actualSpend)}</td>
                        <td className="px-4 py-3 text-right font-bold text-green-700">{formatMoney(c.metrics?.generatedSales || 0)}</td>
                        <td className="px-4 py-3 text-right text-text-gray/70">
                           {c.metrics?.estimatedROI !== null && c.metrics?.estimatedROI !== undefined 
                             ? `${c.metrics.estimatedROI.toFixed(2)}x` : '-'}
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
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
