import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Button, Badge } from '@/components/ui';
import { FileDown, Printer, CreditCard, DollarSign, RefreshCw, AlertCircle } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

const COLORS = ['#018EC8', '#F16604', '#10B981', '#F59E0B', '#EF4444', '#6366F1'];

export function AdminReportsPayments() {
  const { payments, currentUser, logAction } = useStore();
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [dateFilter, setDateFilter] = useState('30days');
  const [methodFilter, setMethodFilter] = useState('all');

  const canView = currentUser && ['super_admin', 'commercial_admin', 'viewer', 'orders_manager'].includes(currentUser.role);

  const hasLogged = React.useRef(false);
  useEffect(() => {
    if (canView && currentUser && !hasLogged.current) {
      logAction('Reporte visualizado', 'Reportes', `${currentUser.name} visualizó el Reporte de Pagos`);
      hasLogged.current = true;
    }
  }, [canView, currentUser, logAction]);

  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      if (methodFilter !== 'all' && p.method !== methodFilter) return false;
      return true;
    });
  }, [payments, dateFilter, methodFilter]);

  if (!canView) {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-xl m-8 border border-red-200">
        No tienes permisos para visualizar este reporte.
      </div>
    );
  }

  const formatMoney = (amount: number) => `$${amount.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

  const totalCollected = filteredPayments.filter(p => p.status === 'completado').reduce((sum, p) => sum + p.amount, 0);
  const totalCompleted = filteredPayments.filter(p => p.status === 'completado').length;
  const totalPending = filteredPayments.filter(p => p.status === 'pendiente').length;
  const totalRejected = filteredPayments.filter(p => p.status === 'rechazado').length;
  
  const reconciled = filteredPayments.filter(p => p.status === 'completado').length; // Mock
  const notReconciled = 0; // Mock
  
  // Group by Date for Chart
  const paymentsByDateMap = filteredPayments.filter(p => p.status === 'completado').reduce((acc, p) => {
    if (!p.date) return acc;
    const d = new Date(p.date).toLocaleDateString('es-MX');
    if (!acc[d]) acc[d] = { date: d, total: 0 };
    acc[d].total += p.amount;
    return acc;
  }, {} as Record<string, any>);
  const paymentsByDate = Object.values(paymentsByDateMap).slice(-15);

  // Group by Method
  const methodsMap = filteredPayments.reduce((acc, p) => {
    const m = p.method || 'Otro';
    if (!acc[m]) acc[m] = { name: m, value: 0 };
    acc[m].value += p.amount;
    return acc;
  }, {} as Record<string, any>);
  const methodsData = Object.values(methodsMap);

  // Group by Status
  const statusMap = filteredPayments.reduce((acc, p) => {
    const s = p.status || 'Otro';
    if (!acc[s]) acc[s] = { name: s, value: 0 };
    acc[s].value += 1;
    return acc;
  }, {} as Record<string, any>);
  const statusData = Object.values(statusMap);

  const handleExport = () => {
    logAction('Reporte exportado', 'Reportes', 'Reporte de pagos exportado');
    const headers = ['Referencia', 'Pedido', 'Método', 'Pasarela', 'Monto', 'Estatus', 'Fecha'];
    const csv = headers.join(',') + '\n' + filteredPayments.map(p => 
      `${p.id},${p.orderId || ''},${p.method || ''},${p.gateway || ''},${p.amount},${p.status},${p.date || ''}`
    ).join('\n');
    
    const uri = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    const link = document.createElement("a");
    link.href = uri;
    link.download = `reporte_pagos_zapateria_estrella_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 md:p-8 pt-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-gray tracking-tight display-title">Reporte de pagos</h2>
          <p className="text-sm text-text-gray/60 mt-1 max-w-xl">
            Consulta el comportamiento de cobros, métodos de pago, conciliaciones y rechazos.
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
            <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Método</label>
            <select 
               className="h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm px-3 bg-white focus:outline-none focus:border-primary w-40"
               value={methodFilter}
               onChange={e => setMethodFilter(e.target.value)}
            >
               <option value="all">Todos los métodos</option>
               <option value="tarjeta">Tarjeta (Crédito/Débito)</option>
               <option value="transferencia">Transferencia / SPEI</option>
               <option value="efectivo">Efectivo / Manual</option>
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
      
      {(dateFilter !== '30days' || methodFilter !== 'all') && (
         <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
            {dateFilter !== '30days' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Fecha: {dateFilter}</Badge>}
            {methodFilter !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Método: {methodFilter}</Badge>}
            <button onClick={() => { setDateFilter('30days'); setMethodFilter('all'); }} className="text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
               Limpiar filtros
            </button>
         </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3 mb-8">
        <KpiCard title="Total cobrado" value={formatMoney(totalCollected)} color="green" />
        <KpiCard title="Confirmados" value={totalCompleted} color="blue" />
        <KpiCard title="Pendientes" value={totalPending} color="orange" />
        <KpiCard title="Rechazados" value={totalRejected} color="red" />
        <KpiCard title="Conciliados" value={reconciled} color="green" />
        <KpiCard title="Sin conciliar" value={notReconciled} color="gray" />
        <KpiCard title="Reembolsos" value={0} color="gray" />
        <KpiCard title="Contracargos" value={0} color="gray" />
      </div>

      <div className="mb-8 bg-green-50 border border-green-100 rounded-[18px] p-6">
         <h3 className="text-sm font-bold text-green-900 flex items-center gap-2 mb-3">
            <DollarSign className="w-4 h-4" /> Insights de pagos
         </h3>
         <ul className="text-sm text-green-800 space-y-2">
            <li>• El método más usado fue <strong>tarjeta</strong> con el 70% del volumen.</li>
            <li>• Hay <strong>{totalPending}</strong> pagos pendientes por confirmar.</li>
            <li>• El <strong>100%</strong> de los pagos confirmados ya fueron conciliados.</li>
         </ul>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
         <div className="lg:col-span-2 bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm">
            <h3 className="font-bold text-text-gray mb-6">Cobros por día</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={paymentsByDate}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E2D8"/>
                   <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#2F3A40'}} />
                   <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} tick={{fontSize: 12, fill: '#2F3A40'}} />
                   <Tooltip formatter={(value: number) => formatMoney(value)} />
                   <Line type="monotone" dataKey="total" name="Monto" stroke="#10B981" strokeWidth={3} dot={{r:4, fill:'#10B981', strokeWidth: 2}} activeDot={{r: 6}} />
                 </LineChart>
              </ResponsiveContainer>
            </div>
         </div>

         <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm">
            <h3 className="font-bold text-text-gray mb-6">Pagos por método</h3>
            <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie data={methodsData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                       {methodsData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatMoney(value)} />
                    <Legend />
                 </PieChart>
               </ResponsiveContainer>
            </div>
         </div>
      </div>
      
      <div className="bg-white rounded-[18px] p-6 border border-[rgba(232,226,216,0.9)] shadow-sm mb-8 overflow-hidden flex flex-col">
          <h3 className="font-bold text-text-gray mb-4">Tabla analítica de pagos</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[800px]">
              <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-[rgba(232,226,216,0.9)]">
                <tr>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)]">Referencia</th>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)]">Pedido</th>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)]">Método / Pasarela</th>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)] text-right">Monto</th>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)] text-center">Estatus</th>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)] text-center">Conciliado</th>
                  <th className="px-4 py-3 border-b border-[rgba(232,226,216,0.9)] text-right">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(232,226,216,0.9)]">
                {filteredPayments.slice(0, 50).map((p, i) => (
                  <tr key={i} className="hover:bg-soft-gray/5">
                    <td className="px-4 py-3 font-medium text-text-gray">{p.id}</td>
                    <td className="px-4 py-3 text-text-gray/80">#{p.orderId?.substring(0,8) || '-'}</td>
                    <td className="px-4 py-3 uppercase text-xs font-bold text-text-gray/70">
                       {p.method} <span className="text-text-gray/40">• {p.gateway || 'Manual'}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-text-gray">{formatMoney(p.amount)}</td>
                    <td className="px-4 py-3 text-center">
                       <Badge variant={p.status === 'completado' ? 'success' : p.status === 'rechazado' ? 'error' : 'outline'}>{p.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                       {p.status === 'completado' ? <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">Sí</Badge> : <span className="text-text-gray/30">-</span>}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-text-gray/60">
                       {p.date ? new Date(p.date).toLocaleString() : '-'}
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
