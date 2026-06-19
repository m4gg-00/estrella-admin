import React, { useState, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { Coupon, loadCouponsFromLocalStorage, saveCouponsToLocalStorage, exportToCsv } from '@/lib/marketing';
import { Card, Button, Badge, Input, MetricCard } from '@/components/ui';
import { Plus, Search, Tag, Trash2, Edit2, Download, Ticket, CheckCircle, XCircle, X } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

export function AdminCupones() {
  const { currentUser, logAction } = useStore();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [filterChannel, setFilterChannel] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  const canEdit = currentUser && ['super_admin', 'commercial_admin', 'marketing'].includes(currentUser.role);
  const canView = currentUser && ['super_admin', 'commercial_admin', 'marketing', 'viewer'].includes(currentUser.role);

  useEffect(() => {
    setCoupons(loadCouponsFromLocalStorage());
  }, []);

  const handleSaveToLocal = (newCoupons: Coupon[]) => {
    setCoupons(newCoupons);
    saveCouponsToLocalStorage(newCoupons);
  };

  const filteredCoupons = coupons.filter(c => {
    const matchesSearch = c.code.toLowerCase().includes(searchTerm.toLowerCase()) || c.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesChannel = filterChannel ? c.applicableChannels.includes(filterChannel) || c.applicableChannels.includes('Todos') : true;
    const matchesStatus = filterStatus ? c.status === filterStatus : true;
    return matchesSearch && matchesChannel && matchesStatus && c.status !== 'deleted';
  });

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'active': return <Badge className="bg-green-100 text-green-700">Activo</Badge>;
      case 'scheduled': return <Badge className="bg-blue-100 text-blue-700">Programado</Badge>;
      case 'ended': return <Badge className="bg-gray-100 text-gray-700">Vencido</Badge>;
      case 'inactive': return <Badge className="bg-orange-100 text-orange-700">Inactivo</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const currentSummary = {
    total: coupons.filter(c => c.status !== 'deleted').length,
    active: coupons.filter(c => c.status === 'active').length,
    uses: coupons.reduce((sum, c) => sum + (c.currentUses || 0), 0),
    topCoupon: coupons.sort((a,b) => b.currentUses - a.currentUses)[0]
  };

  const currentDay = new Date().toISOString().split('T')[0];

  const handleExport = () => {
    const headers = ["ID", "Código", "Nombre", "Tipo", "Valor", "Mínimo Compra", "Inicio", "Fin", "Usos", "Límite", "Estatus"];
    const rows = filteredCoupons.map(c => [
       c.id, c.code, c.name, c.discountType, 
       c.discountType === 'percentage' ? `${c.discountValue}%` : (c.discountType === 'shipping' ? 'Envío gratis' : `$${c.discountValue}`),
       c.minPurchaseAmount, c.startDate, c.endDate, 
       c.currentUses, c.usageLimit || 'Ilimitado', c.status
    ]);
    
      setPreviewConfig({
        title: 'Reporte de Cupones',
        filenamePrefix: 'cupones_zapateria_estrella',
        columns: Array.isArray(headers) ? headers.map(h => ({ header: h, key: h })) : [],
        data: rows.map(r => {
           const obj = {};
           if (Array.isArray(headers)) {
               headers.forEach((h, i) => obj[h] = r[i]);
           }
           return obj;
        }),
        onExportCsv: () => exportToCsv("cupones_zapateria_estrella.csv", headers, rows)
      });
      // Logging skipped in inject, handled visually
  
  };

  const handleDelete = (id: string) => {
    if(window.confirm('¿Eliminar cupón?')) {
      const c = coupons.find(x => x.id === id);
      const newCoupons = coupons.map(c => c.id === id ? { ...c, status: 'deleted' } : c);
      handleSaveToLocal(newCoupons);
      logAction('Eliminación', 'Marketing', `Eliminó lógicamente cupón ${c?.code}`);
    }
  };

  const toggleStatus = (c: Coupon) => {
     const newStatus = c.status === 'active' ? 'inactive' : 'active';
     handleSaveToLocal(coupons.map(cx => cx.id === c.id ? { ...cx, status: newStatus } : cx));
     logAction('Edición', 'Marketing', `Cambió estatus del cupón ${c.code} a ${newStatus}`);
  };

  const saveCoupon = (c: Coupon) => {
    if (editingCoupon?.id) {
       handleSaveToLocal(coupons.map(cx => cx.id === c.id ? c : cx));
       logAction('Edición', 'Marketing', `Editó cupón ${c.code}`);
    } else {
       handleSaveToLocal([...coupons, c]);
       logAction('Creación', 'Marketing', `Creó cupón ${c.code}`);
    }
    setIsModalOpen(false);
  };

  if (!canView) {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-xl m-8 border border-red-200">
        No tienes permisos para consultar Marketing.
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray display-title">Cupones</h1>
          <p className="text-sm text-text-gray/60">Administra códigos de descuento y reglas de uso.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport} className="bg-white shadow-sm flex items-center h-10 border-[rgba(232,226,216,0.9)] rounded-[18px]">
            <Download className="w-4 h-4 sm:mr-2" /> <span className="hidden sm:inline">Exportar</span>
          </Button>
          {canEdit && (
             <Button onClick={() => { setEditingCoupon(null); setIsModalOpen(true); }} className="bg-primary text-white shadow-sm h-10 rounded-[18px]">
              <Plus className="w-4 h-4 mr-2" /> Nuevo cupón
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
         <MetricCard title="Cupones totales" value={currentSummary.total} icon={Ticket} className="min-h-[110px]" />
         <MetricCard title="Activos" value={currentSummary.active} variant="positive" icon={CheckCircle} className="min-h-[110px]" />
         <MetricCard title="Usos totales" value={currentSummary.uses} variant="info" icon={Tag} className="min-h-[110px]" />
         
        <Card className="p-4 bg-white shadow-sm flex flex-col justify-center rounded-[18px] border-[rgba(232,226,216,0.9)] min-h-[110px]">
             <p className="text-sm text-text-gray/50 font-medium">Cupón más usado</p>
             <div className="flex items-center gap-2 mt-1">
                <span className="font-bold text-text-gray font-mono bg-soft-gray/30 px-2 py-0.5 rounded-[8px] text-sm">{currentSummary.topCoupon?.code || '-'}</span>
                <span className="text-xs text-text-gray/50">{currentSummary.topCoupon?.currentUses || 0} usos</span>
             </div>
        </Card>
      </div>

      <Card className="bg-white rounded-[18px] shadow-sm border border-[rgba(232,226,216,0.9)] overflow-hidden">
        <div className="p-4 border-b border-[rgba(232,226,216,0.9)] bg-bg-warm flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
            <Input 
              placeholder="Buscar por código o nombre..." 
              className="pl-9 h-10 border-[rgba(232,226,216,0.9)] rounded-[18px]"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select className="px-3 py-2 border border-soft-gray rounded-lg text-sm bg-white" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">Status: Todos</option>
              <option value="active">Activos</option>
              <option value="scheduled">Programados</option>
              <option value="inactive">Inactivos</option>
              <option value="ended">Vencidos</option>
            </select>
            <select className="px-3 py-2 border border-soft-gray rounded-lg text-sm bg-white" value={filterChannel} onChange={e => setFilterChannel(e.target.value)}>
              <option value="">Canal: Todos</option>
              <option value="Tienda en línea">Tienda en línea</option>
              <option value="Instagram">Instagram</option>
              <option value="Facebook">Facebook</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap text-sm">
             <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-soft-gray">
               <tr>
                 <th className="px-4 py-3">Código</th>
                 <th className="px-4 py-3">Beneficio</th>
                 <th className="px-4 py-3">Canales</th>
                 <th className="px-4 py-3 text-center">Usos</th>
                 <th className="px-4 py-3">Estatus</th>
                 <th className="px-4 py-3 text-right">Acciones</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-soft-gray/50">
               {filteredCoupons.map((c) => {
                 let status = c.status;
                 if (status !== 'inactive' && status !== 'deleted') {
                    if (c.endDate < currentDay) status = 'ended';
                    else if (c.startDate > currentDay) status = 'scheduled';
                    else status = 'active';
                 }

                 return (
                 <tr key={c.id} className="hover:bg-soft-gray/5 transition-colors">
                   <td className="px-4 py-3">
                      <p className="font-bold text-primary font-mono tracking-wide">{c.code}</p>
                      <p className="text-xs text-text-gray/50">{c.name}</p>
                   </td>
                   <td className="px-4 py-3">
                     <p className="text-text-gray font-medium">
                        {c.discountType === 'percentage' ? `${c.discountValue}% dto.` : 
                         c.discountType === 'shipping' ? 'Envío gratis' : 
                         `$${c.discountValue} dto.`
                        }
                     </p>
                     <p className="text-xs text-text-gray/50">Min: ${c.minPurchaseAmount}</p>
                   </td>
                   <td className="px-4 py-3">
                      <p className="text-xs text-text-gray">{c.applicableChannels.join(', ')}</p>
                   </td>
                   <td className="px-4 py-3 text-center">
                     <span className="font-bold text-text-gray">{c.currentUses}</span>
                     {c.usageLimit > 0 && <span className="text-xs text-text-gray/50"> / {c.usageLimit}</span>}
                   </td>
                   <td className="px-4 py-3">
                     {getStatusBadge(status)}
                   </td>
                   <td className="px-4 py-3 text-right space-x-2">
                     <Button variant="outline" className="px-2 py-1 h-8" onClick={() => toggleStatus(c)} disabled={!canEdit || status === 'ended'}>
                       {status === 'active' ? 'Pausar' : 'Activar'}
                     </Button>
                     <Button variant="outline" className="px-2 py-1 h-8" onClick={() => { setEditingCoupon(c); setIsModalOpen(true); }} disabled={!canEdit}>
                       <Edit2 className="w-4 h-4" />
                     </Button>
                     <Button variant="outline" className="px-2 py-1 h-8 text-red-600 hover:bg-red-50" onClick={() => handleDelete(c.id)} disabled={!canEdit}>
                       <Trash2 className="w-4 h-4" />
                     </Button>
                   </td>
                 </tr>
               )})}
               {filteredCoupons.length === 0 && (
                 <tr>
                   <td colSpan={6} className="px-4 py-8 text-center text-text-gray/50">No se encontraron cupones.</td>
                 </tr>
               )}
             </tbody>
          </table>
        </div>
      </Card>

      {isModalOpen && (
         <CouponModal coupon={editingCoupon} onClose={() => setIsModalOpen(false)} onSave={saveCoupon} />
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

function CouponModal({ coupon, onClose, onSave }: { coupon: Coupon | null, onClose: () => void, onSave: (c: Coupon) => void }) {
  const [formData, setFormData] = useState<Coupon>(
    coupon || {
      id: `coupon-${Date.now()}`,
      code: '',
      name: '',
      description: '',
      discountType: 'percentage',
      discountValue: 0,
      minPurchaseAmount: 0,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      usageLimit: 0,
      usagePerCustomer: 1,
      currentUses: 0,
      applicableChannels: ['Todos'],
      applicableProducts: [],
      applicableCategories: [],
      promotionId: '',
      stackableWithPromotions: false,
      status: 'active',
      notes: ''
    }
  );

  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code.trim()) {
       setError('El código es obligatorio.');
       return;
    }
    if (formData.code.includes(' ')) {
       setError('El código no puede contener espacios.');
       return;
    }
    if (formData.endDate < formData.startDate) {
       setError('La fecha fin no puede ser menor a la fecha inicio.');
       return;
    }
    if (formData.discountValue < 0) {
       setError('El descuento no puede ser negativo.');
       return;
    }
    if (formData.discountType === 'percentage' && formData.discountValue > 100) {
       setError('El descuento porcentual no puede ser mayor a 100.');
       return;
    }
    onSave({...formData, code: formData.code.toUpperCase()});
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-soft-gray bg-bg-warm">
          <h2 className="text-xl font-bold text-text-gray flex items-center gap-2">
             <Ticket className="w-5 h-5 text-primary" />
             {coupon ? 'Editar Cupón' : 'Nuevo Cupón'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-soft-gray/20 rounded-full transition-colors">
            <X className="w-5 h-5 text-text-gray/60" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto">
          {error && <div className="mb-4 text-red-600 bg-red-50 p-3 rounded-lg text-sm">{error}</div>}
          <form id="couponForm" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Código del cupón</label>
                <Input required value={formData.code} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} placeholder="EJ: ESTRELLA10" className="font-mono uppercase transition-colors" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Nombre de control interno</label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ej. Descuento bienvenida" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-gray">Descripción</label>
              <Input value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Tipo de descuento</label>
                <select className="w-full px-3 py-2 border border-soft-gray rounded-lg text-sm bg-white" value={formData.discountType} onChange={e => setFormData({...formData, discountType: e.target.value})}>
                   <option value="percentage">Porcentaje</option>
                   <option value="fixed_amount">Monto fijo</option>
                   <option value="shipping">Envío gratis</option>
                   <option value="special_price">Precio especial</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Valor</label>
                <Input type="number" required={formData.discountType !== 'shipping'} value={formData.discountValue} onChange={e => setFormData({...formData, discountValue: parseFloat(e.target.value)||0})} disabled={formData.discountType === 'shipping'} />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Monto mínimo</label>
                <Input type="number" value={formData.minPurchaseAmount} onChange={e => setFormData({...formData, minPurchaseAmount: parseFloat(e.target.value)||0})} />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Fecha Inicio</label>
                <Input type="date" required value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Fecha Fin</label>
                <Input type="date" required value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Límite usos totales (0 = infinito)</label>
                <Input type="number" value={formData.usageLimit} onChange={e => setFormData({...formData, usageLimit: parseInt(e.target.value)||0})} />
              </div>
              <div className="space-y-2 flex flex-col justify-end">
                 <label className="flex items-center space-x-2 text-sm text-text-gray cursor-pointer">
                   <input type="checkbox" checked={formData.stackableWithPromotions} onChange={e => setFormData({...formData, stackableWithPromotions: e.target.checked})} className="rounded text-primary focus:ring-primary h-4 w-4" />
                   <span>Es acumulable con promociones</span>
                 </label>
              </div>
            </div>

          </form>
        </div>

        <div className="p-4 sm:p-6 border-t border-soft-gray bg-bg-warm flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form="couponForm" className="bg-primary text-white">
             {coupon ? 'Guardar Cambios' : 'Crear Cupón'}
          </Button>
        </div>
      </div>
    </div>
  );
}
