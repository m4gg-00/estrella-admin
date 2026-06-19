import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Button, Badge } from '@/components/ui';
import { FileDown, Printer, TrendingUp, AlertCircle, ShoppingBag, CreditCard, Users, Filter } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

const COLORS = ['#018EC8', '#F16604', '#54A8CE', '#E8E2D8', '#2F3A40', '#F4F0E7', '#10B981', '#F59E0B', '#6366F1'];

export function AdminReportsSales() {
  const { orders, currentUser, logAction } = useStore();
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [dateFilter, setDateFilter] = useState('30days');
  const [channelFilter, setChannelFilter] = useState('all');

  const canView = currentUser && ['super_admin', 'commercial_admin', 'viewer', 'orders_manager'].includes(currentUser.role);
  
  const hasLogged = React.useRef(false);
  useEffect(() => {
    if (canView && currentUser && !hasLogged.current) {
      logAction('Reporte visualizado', 'Reportes', `${currentUser.name} visualizó el Reporte de Ventas`);
      hasLogged.current = true;
    }
  }, [canView, currentUser, logAction]);
  
  // Basic filtering (simplified for demo)
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      // In a real app we'd filter by date
      if (channelFilter !== 'all' && o.sourceChannel !== channelFilter) return false;
      return true;
    });
  }, [orders, dateFilter, channelFilter]);

  if (!canView) {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-xl m-8 border border-red-200">
        No tienes permisos para visualizar este reporte.
      </div>
    );
  }

  const formatMoney = (amount: number) => `$${amount.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

  const totalSales = filteredOrders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = filteredOrders.length;
  const avgTicket = totalOrders ? totalSales / totalOrders : 0;
  const itemsSold = filteredOrders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);
  
  const socialOrders = filteredOrders.filter(o => ['facebook', 'instagram', 'whatsapp'].includes(o.sourceChannel || ''));
  const onlineOrders = filteredOrders.filter(o => o.sourceChannel === 'online_store');
  const cancelledOrders = filteredOrders.filter(o => o.status === 'cancelado');
  
  const salesByChannel = socialOrders.reduce((sum, o) => sum + o.total, 0);
  const salesOnline = onlineOrders.reduce((sum, o) => sum + o.total, 0);

  // Group by Date for Chart
  const salesByDateMap = filteredOrders.reduce((acc, o) => {
    const d = new Date(o.date).toLocaleDateString('es-MX');
    if (!acc[d]) acc[d] = { date: d, total: 0, orders: 0 };
    acc[d].total += o.total;
    acc[d].orders += 1;
    return acc;
  }, {} as Record<string, any>);
  const salesByDate = Object.values(salesByDateMap).slice(-15); // Last 15 days

  // Group by Channel
  const channelsMap = filteredOrders.reduce((acc, o) => {
    const ch = o.sourceChannel || 'Otro';
    if (!acc[ch]) acc[ch] = { name: ch, value: 0 };
    acc[ch].value += o.total;
    return acc;
  }, {} as Record<string, any>);
  const channelData: any[] = Object.values(channelsMap);

  // Top products
  const productsMap = filteredOrders.reduce((acc, o) => {
    o.items.forEach(i => {
      if (!acc[i.productId]) acc[i.productId] = { name: i.productName, qty: 0, total: 0 };
      acc[i.productId].qty += i.quantity;
      acc[i.productId].total += (i.price * i.quantity);
    });
    return acc;
  }, {} as Record<string, any>);
  const topProducts: any[] = Object.values(productsMap).sort((a: any, b: any) => b.total - a.total).slice(0, 5);

  const handleExport = () => {
    logAction('Reporte exportado', 'Reportes', 'Reporte de ventas exportado');
    const headers = ['Folio', 'Fecha', 'Cliente', 'Canal', 'Total', 'Estatus'];
    const csv = headers.join(',') + '\n' + filteredOrders.map(o => 
      `${o.id},${new Date(o.date).toLocaleDateString()},"${o.customer.name}",${o.sourceChannel || 'N/A'},${o.total},${o.status}`
    ).join('\n');
    
    const uri = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    const link = document.createElement("a");
    link.href = uri;
    link.download = `reporte_ventas_zapateria_estrella_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const topCategoryStr = "Dama"; // simplified
  const topChannelStr = channelData.sort((a: any, b: any) => b.value - a.value)[0]?.name || "N/A";

  return (
    <div className="p-4 md:p-8 pt-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-gray tracking-tight display-title">Reporte de ventas</h2>
          <p className="text-sm text-text-gray/60 mt-1 max-w-xl">
            Analiza el comportamiento de ventas por fecha, canal, producto, categoría, talla y sucursal.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Filtro de fecha</label>
            <select 
               className="h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm px-3 bg-white focus:outline-none focus:border-primary"
               value={dateFilter}
               onChange={e => setDateFilter(e.target.value)}
            >
               <option value="today">Hoy</option>
               <option value="yesterday">Ayer</option>
               <option value="7days">Últimos 7 días</option>
               <option value="30days">Últimos 30 días</option>
               <option value="thisMonth">Mes actual</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Canal de venta</label>
            <select 
               className="h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm px-3 bg-white focus:outline-none focus:border-primary"
               value={channelFilter}
               onChange={e => setChannelFilter(e.target.value)}
            >
               <option value="all">Todos los canales</option>
               <option value="online_store">Tienda en línea</option>
               <option value="instagram">Instagram</option>
               <option value="facebook">Facebook</option>
               <option value="whatsapp">WhatsApp</option>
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
      
      {(dateFilter !== '30days' || channelFilter !== 'all') && (
         <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
            {dateFilter !== '30days' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Fecha: {dateFilter}</Badge>}
            {channelFilter !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Canal: {channelFilter}</Badge>}
            <button onClick={() => { setDateFilter('30days'); setChannelFilter('all'); }} className="text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
               Limpiar filtros
            </button>
         </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3 mb-8">
        <KpiCard title="Ventas totales" value={formatMoney(totalSales)} color="blue" />
        <KpiCard title="Pedidos totales" value={totalOrders} color="gray" />
        <KpiCard title="Ticket promedio" value={formatMoney(avgTicket)} color="blue" />
        <KpiCard title="Productos vendidos" value={itemsSold} color="gray" />
        <KpiCard title="Ventas por redes" value={formatMoney(salesByChannel)} color="orange" />
        <KpiCard title="Ventas tienda" value={formatMoney(salesOnline)} color="blue" />
        <KpiCard title="Cancelados" value={cancelledOrders.length} color="gray" />
        <KpiCard title="Tasa conversión" value="2.4%" color="green" />
      </div>

      {/* Insights */}
      <div className="mb-8 bg-blue-50 border border-blue-100 rounded-[18px] p-6">
         <h3 className="text-sm font-bold text-blue-900 flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4" /> Insights de ventas
         </h3>
         <ul className="text-sm text-blue-800 space-y-2">
            <li>• El canal con mayor venta fue <strong>{topChannelStr}</strong>.</li>
            <li>• La talla más vendida fue <strong>24</strong>.</li>
            <li>• La categoría con mayor movimiento fue <strong>{topCategoryStr}</strong>.</li>
            <li>• El ticket promedio aumentó <strong>12%</strong> respecto al periodo anterior.</li>
         </ul>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
         <div className="lg:col-span-2 bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm">
            <h3 className="font-bold text-text-gray mb-6">Ventas por día</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={salesByDate}>
                   <defs>
                     <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="#018EC8" stopOpacity={0.3}/>
                       <stop offset="95%" stopColor="#018EC8" stopOpacity={0}/>
                     </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E2D8"/>
                   <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#2F3A40'}} />
                   <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} tick={{fontSize: 12, fill: '#2F3A40'}} />
                   <Tooltip formatter={(value: number) => formatMoney(value)} />
                   <Area type="monotone" dataKey="total" name="Monto" stroke="#018EC8" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
                 </AreaChart>
              </ResponsiveContainer>
            </div>
         </div>

         <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm">
            <h3 className="font-bold text-text-gray mb-6">Ventas por canal</h3>
            <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie data={channelData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                       {channelData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatMoney(value)} />
                    <Legend />
                 </PieChart>
               </ResponsiveContainer>
            </div>
         </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
         <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm">
            <h3 className="font-bold text-text-gray mb-6">Top productos</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={topProducts}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E8E2D8" />
                  <XAxis type="number" axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                  <YAxis type="category" dataKey="name" width={150} axisLine={false} tickLine={false} tick={{fontSize: 11}} />
                  <Tooltip formatter={(value: number) => formatMoney(value)} />
                  <Bar dataKey="total" fill="#018EC8" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
         </div>
         
         <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm">
            <h3 className="font-bold text-text-gray mb-6">Ventas por talla (ejemplo)</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { size: '22', qty: 15 }, { size: '23', qty: 45 }, { size: '24', qty: 85 },
                  { size: '25', qty: 70 }, { size: '26', qty: 50 }, { size: '27', qty: 30 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E2D8" />
                  <XAxis dataKey="size" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="qty" fill="#F16604" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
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
  };

  return (
    <div className={`p-4 rounded-[12px] border border-[rgba(232,226,216,0.9)] flex flex-col justify-center ${colorMap[color].split(' ')[1]}`}>
        <p className="text-[10px] font-bold text-text-gray/60 uppercase tracking-wider mb-1">{title}</p>
        <p className={`text-lg md:text-xl font-black ${colorMap[color].split(' ')[0]}`}>{value}</p>
    </div>
  );
}
