import React, { useState } from 'react';
import { useStore } from '@/StoreContext';
import { Card, CardContent, CardHeader, CardTitle, Badge, MetricCard } from '@/components/ui';
import { DollarSign, ShoppingBag, Package, AlertCircle } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function Dashboard() {
  const { orders, products } = useStore();
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  
  // Calculate stats
  const today = new Date().toISOString().split('T')[0];
  const todayOrders = orders.filter(o => o.date.startsWith(today));
  const todaySales = todayOrders.reduce((acc, o) => acc + o.total, 0);
  
  const pendingOrders = orders.filter(o => ['Nuevo', 'Pagado'].includes(o.orderStatus)).length;
  
  const outOfStockVariants = products.flatMap(p => p.variants).filter(v => v.stockWeb === 0).length;
  const lowStockVariants = products.flatMap(p => p.variants).filter(v => v.stockWeb > 0 && v.stockWeb <= 3).length;

  const chartData = [
    { name: 'Lun', ventas: 4000 },
    { name: 'Mar', ventas: 3000 },
    { name: 'Mie', ventas: 2000 },
    { name: 'Jue', ventas: 2780 },
    { name: 'Vie', ventas: 1890 },
    { name: 'Sab', ventas: 2390 },
    { name: 'Dom', ventas: todaySales || 3490 },
  ];

  return (
    <div className="space-y-6">
      {/* Alertas */}
      {(outOfStockVariants > 0 || pendingOrders > 0) && (
        <div className="bg-red-50 border-l-4 border-l-red-500 p-4 rounded-xl flex items-start space-x-3 shadow-sm">
          <AlertCircle className="text-red-500 mt-0.5" />
          <div>
            <h3 className="text-red-800 font-bold">Atención requerida</h3>
            <ul className="text-sm text-red-700 mt-1 list-disc list-inside">
              {pendingOrders > 0 && <li>Hay {pendingOrders} pedidos pagados pendientes de preparación.</li>}
              {outOfStockVariants > 0 && <li>Hay {outOfStockVariants} variantes de productos agotadas publicadas en web.</li>}
            </ul>
          </div>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Ventas del día" 
          value={`$${todaySales.toLocaleString(undefined, {minimumFractionDigits: 2})}`} 
          icon={DollarSign} 
          variant="positive"
          description="+12.5% vs periodo anterior" 
        />
        <MetricCard 
          title="Pedidos nuevos" 
          value={todayOrders.length.toString()} 
          icon={ShoppingBag} 
          variant="info"
          description="+5.2% vs periodo anterior" 
        />
        <MetricCard 
          title="Pendientes preparar" 
          value={pendingOrders.toString()} 
          icon={Package} 
          variant={pendingOrders > 0 ? "alert" : "normal"} 
        />
        <MetricCard 
          title="Bajo stock" 
          value={lowStockVariants.toString()} 
          icon={AlertCircle} 
          variant={lowStockVariants > 0 ? "critical" : "normal"} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="lg:col-span-2 rounded-[18px]">
          <CardHeader>
            <CardTitle>Ventas de la semana</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#018EC8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#018EC8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#a0aec0" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#a0aec0" fontSize={12} tickLine={false} axisLine={false} tickFormatter={value => `$${value}`} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontFamily: 'var(--font-sans)' }} />
                <Area type="monotone" dataKey="ventas" stroke="#018EC8" strokeWidth={3} fillOpacity={1} fill="url(#colorVentas)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Últimos pedidos */}
        <Card className="rounded-[18px]">
          <CardHeader>
            <CardTitle>Últimos Pedidos</CardTitle>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-sm text-text-gray/50 text-center py-8">No hay pedidos recientes</p>
            ) : (
              <div className="space-y-4">
                {orders.slice(0, 5).map(o => (
                  <div key={o.id} className="flex justify-between items-center pb-4 border-b border-soft-gray last:border-0">
                    <div>
                      <p className="font-semibold text-sm">{o.id}</p>
                      <p className="text-xs text-text-gray/60">{o.customer.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary text-sm">${o.total.toFixed(2)}</p>
                      <Badge 
                        variant={['Nuevo', 'Pagado'].includes(o.orderStatus) ? 'accent' : 'success'} 
                        className="text-[10px]"
                      >
                        {o.orderStatus}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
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
