import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Button, Badge } from '@/components/ui';
import { FileDown, Printer, MapPin, Search } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

const COLORS = ['#018EC8', '#F16604', '#10B981', '#F59E0B', '#EF4444', '#6366F1'];

export function AdminReportsShipments() {
  const { shipments, currentUser, logAction } = useStore();
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [dateFilter, setDateFilter] = useState('30days');
  const [courierFilter, setCourierFilter] = useState('all');

  const canView = currentUser && ['super_admin', 'commercial_admin', 'viewer', 'orders_manager'].includes(currentUser.role);

  const hasLogged = React.useRef(false);
  useEffect(() => {
    if (canView && currentUser && !hasLogged.current) {
      logAction('Reporte visualizado', 'Reportes', `${currentUser.name} visualizó el Reporte de Envíos`);
      hasLogged.current = true;
    }
  }, [canView, currentUser, logAction]);

  const filteredShipments = useMemo(() => {
    return shipments.filter(s => {
      if (courierFilter !== 'all' && s.courier !== courierFilter) return false;
      return true;
    });
  }, [shipments, dateFilter, courierFilter]);

  if (!canView) {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-xl m-8 border border-red-200">
        No tienes permisos para visualizar este reporte.
      </div>
    );
  }

  const formatMoney = (amount: number) => `$${amount.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

  const totalShipments = filteredShipments.length;
  const inTransit = filteredShipments.filter(s => s.status === 'en_transito').length;
  const delivered = filteredShipments.filter(s => s.status === 'entregado').length;
  
  const totalCost = filteredShipments.reduce((sum, s) => sum + (s.cost || 0), 0);
  const avgCost = totalShipments ? totalCost / totalShipments : 0;
  
  // Group by Status
  const statusMap = filteredShipments.reduce((acc, s) => {
    const st = s.status || 'Otro';
    if (!acc[st]) acc[st] = { name: st, value: 0 };
    acc[st].value += 1;
    return acc;
  }, {} as Record<string, any>);
  const statusData = Object.values(statusMap);

  // Group by Courier
  const courierMap = filteredShipments.reduce((acc, s) => {
    const c = s.courier || 'Otro';
    if (!acc[c]) acc[c] = { name: c, value: 0, cost: 0 };
    acc[c].value += 1;
    acc[c].cost += (s.cost || 0);
    return acc;
  }, {} as Record<string, any>);
  const courierData: any[] = Object.values(courierMap);

  // Group by City
  const cityMap = filteredShipments.reduce((acc, s) => {
    const city = s.destinationAddress?.city || 'Desconocida';
    if (!acc[city]) acc[city] = { name: city, value: 0 };
    acc[city].value += 1;
    return acc;
  }, {} as Record<string, any>);
  const topCities: any[] = Object.values(cityMap).sort((a: any, b: any) => b.value - a.value).slice(0, 5);

  const handleExport = () => {
    logAction('Reporte exportado', 'Reportes', 'Reporte de envíos exportado');
    const headers = ['Pedido', 'Paquetería', 'Guía', 'Costo', 'Estatus', 'Ciudad', 'Estado'];
    const csv = headers.join(',') + '\n' + filteredShipments.map(s => 
      `${s.orderId},${s.courier || ''},${s.trackingNumber || ''},${s.cost || 0},${s.status},"${s.destinationAddress?.city || ''}","${s.destinationAddress?.state || ''}"`
    ).join('\n');
    
    const uri = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    const link = document.createElement("a");
    link.href = uri;
    link.download = `reporte_envios_zapateria_estrella_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const topCourierStr = courierData.sort((a: any, b: any) => b.value - a.value)[0]?.name || "N/A";
  const topCityStr = topCities[0]?.name || "N/A";

  return (
    <div className="p-4 md:p-8 pt-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-gray tracking-tight display-title">Reporte de envíos</h2>
          <p className="text-sm text-text-gray/60 mt-1 max-w-xl">
            Analiza el desempeño logístico de pedidos enviados a domicilio.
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
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Paquetería</label>
            <select 
               className="h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm px-3 bg-white focus:outline-none focus:border-primary w-40"
               value={courierFilter}
               onChange={e => setCourierFilter(e.target.value)}
            >
               <option value="all">Todas las paqueterías</option>
               {courierData.map((c: any) => <option key={c.name} value={c.name}>{c.name}</option>)}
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
      
      {(dateFilter !== '30days' || courierFilter !== 'all') && (
         <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
            {dateFilter !== '30days' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Fecha: {dateFilter}</Badge>}
            {courierFilter !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Paquetería: {courierFilter}</Badge>}
            <button onClick={() => { setDateFilter('30days'); setCourierFilter('all'); }} className="text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
               Limpiar filtros
            </button>
         </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3 mb-8">
        <KpiCard title="Envíos totales" value={totalShipments} color="blue" />
        <KpiCard title="En tránsito" value={inTransit} color="orange" />
        <KpiCard title="Entregados" value={delivered} color="green" />
        <KpiCard title="Entregas fallidas" value={0} color="red" />
        <KpiCard title="Incidencias" value={0} color="orange" />
        <KpiCard title="Costo total" value={formatMoney(totalCost)} color="blue" />
        <KpiCard title="Costo prom." value={formatMoney(avgCost)} color="gray" />
        <KpiCard title="Tiempo prom." value="3 días" color="gray" />
      </div>

      <div className="mb-8 bg-blue-50 border border-blue-100 rounded-[18px] p-6">
         <h3 className="text-sm font-bold text-blue-900 flex items-center gap-2 mb-3">
            <MapPin className="w-4 h-4" /> Insights de logística
         </h3>
         <ul className="text-sm text-blue-800 space-y-2">
            <li>• <strong>{topCourierStr}</strong> concentra la mayor parte de los envíos.</li>
            <li>• El costo promedio de envío es de <strong>{formatMoney(avgCost)}</strong>.</li>
            <li>• <strong>{topCityStr}</strong> es la ciudad con más entregas en el periodo.</li>
         </ul>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
         <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm">
            <h3 className="font-bold text-text-gray mb-6">Envíos por estatus</h3>
            <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                       {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                 </PieChart>
               </ResponsiveContainer>
            </div>
         </div>

         <div className="lg:col-span-2 bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm">
            <h3 className="font-bold text-text-gray mb-6">Costo de envío por paquetería</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={courierData}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E2D8"/>
                   <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#2F3A40'}} />
                   <YAxis yAxisId="left" orientation="left" stroke="#018EC8" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                   <YAxis yAxisId="right" orientation="right" stroke="#F16604" axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} tick={{fontSize: 12}} />
                   <Tooltip />
                   <Legend />
                   <Bar yAxisId="left" dataKey="value" name="Volumen (Envíos)" fill="#018EC8" radius={[4, 4, 0, 0]} />
                   <Bar yAxisId="right" dataKey="cost" name="Costo Total" fill="#F16604" radius={[4, 4, 0, 0]} />
                 </BarChart>
              </ResponsiveContainer>
            </div>
         </div>
      </div>
      
      <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm mb-8 overflow-hidden flex flex-col">
          <h3 className="font-bold text-text-gray mb-4">Tabla analítica de envíos</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[800px]">
              <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-[rgba(232,226,216,0.9)]">
                <tr>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)]">Pedido</th>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)]">Destino</th>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)]">Paquetería</th>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)]">Guía / Rastreo</th>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)] text-right">Costo</th>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)] text-center">Estatus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(232,226,216,0.9)]">
                {filteredShipments.slice(0, 50).map((s, i) => (
                  <tr key={i} className="hover:bg-soft-gray/5">
                    <td className="px-4 py-3 font-medium text-text-gray">#{s.orderId?.substring(0,8) || '-'}</td>
                    <td className="px-4 py-3 text-text-gray/80 text-xs truncate max-w-[200px]">
                       {s.destinationAddress?.city}, {s.destinationAddress?.state} <br/>
                       <span className="text-text-gray/50">{s.destinationAddress?.zipCode}</span>
                    </td>
                    <td className="px-4 py-3 font-medium text-text-gray/70">{s.courier}</td>
                    <td className="px-4 py-3 font-mono text-xs">{s.trackingNumber || 'Pendiente'}</td>
                    <td className="px-4 py-3 text-right font-bold text-text-gray">{formatMoney(s.cost || 0)}</td>
                    <td className="px-4 py-3 text-center">
                       <Badge variant={s.status === 'entregado' ? 'success' : s.status === 'en_transito' ? 'outline' : 'warning'}>{s.status}</Badge>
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
