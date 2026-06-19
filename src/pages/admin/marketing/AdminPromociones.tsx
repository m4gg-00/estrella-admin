import React, { useState, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { Promotion, loadPromotionsFromLocalStorage, savePromotionsToLocalStorage, exportToCsv } from '@/lib/marketing';
import { Card, Button, Badge, Input, MetricCard } from '@/components/ui';
import { Plus, Search, Tag, Trash2, Edit2, Download, CheckCircle, Clock, XCircle, X } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

export function AdminPromociones() {
  const { currentUser, logAction } = useStore();
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [filterType, setFilterType] = useState('');
  const [filterChannel, setFilterChannel] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<Promotion | null>(null);

  const canEdit = currentUser && ['super_admin', 'commercial_admin', 'marketing'].includes(currentUser.role);
  const canView = currentUser && ['super_admin', 'commercial_admin', 'marketing', 'viewer'].includes(currentUser.role);

  useEffect(() => {
    setPromotions(loadPromotionsFromLocalStorage());
  }, []);

  const handleSaveToLocal = (newPromos: Promotion[]) => {
    setPromotions(newPromos);
    savePromotionsToLocalStorage(newPromos);
  };

  const filteredPromos = promotions.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType ? p.type === filterType : true;
    const matchesChannel = filterChannel ? p.applicableChannels.includes(filterChannel) || p.applicableChannels.includes('Todos') : true;
    return matchesSearch && matchesType && matchesChannel && p.status !== 'deleted';
  });

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'active': return <Badge className="bg-green-100 text-green-700">Activa</Badge>;
      case 'scheduled': return <Badge className="bg-blue-100 text-blue-700">Programada</Badge>;
      case 'ended': return <Badge className="bg-gray-100 text-gray-700">Vencida</Badge>;
      case 'inactive': return <Badge className="bg-orange-100 text-orange-700">Inactiva</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const currentSummary = {
    total: promotions.filter(p => p.status !== 'deleted').length,
    active: promotions.filter(p => p.status === 'active').length,
    scheduled: promotions.filter(p => p.status === 'scheduled').length,
    ended: promotions.filter(p => p.status === 'ended').length,
  };

  const currentDay = new Date().toISOString().split('T')[0];

  const handleExport = () => {
    const headers = ["ID", "Nombre", "Tipo", "Canales", "Inicio", "Fin", "Descuento", "Usos", "Estatus"];
    const rows = filteredPromos.map(p => [
       p.id, p.name, p.type, p.applicableChannels.join(' - '), p.startDate, p.endDate, 
       p.discountType === 'percentage' ? `${p.discountValue}%` : `$${p.discountValue}`,
       p.currentUses, p.status
    ]);
    
      setPreviewConfig({
        title: 'Reporte de Promociones',
        filenamePrefix: 'promociones_zapateria_estrella',
        columns: Array.isArray(headers) ? headers.map(h => ({ header: h, key: h })) : [],
        data: rows.map(r => {
           const obj = {};
           if (Array.isArray(headers)) {
               headers.forEach((h, i) => obj[h] = r[i]);
           }
           return obj;
        }),
        onExportCsv: () => exportToCsv("promociones_zapateria_estrella.csv", headers, rows)
      });
      // Logging skipped in inject, handled visually
  
  };

  const handleDelete = (id: string) => {
    if(window.confirm('¿Eliminar promoción?')) {
      const p = promotions.find(x => x.id === id);
      const newPromos = promotions.map(p => p.id === id ? { ...p, status: 'deleted' } : p);
      handleSaveToLocal(newPromos);
      logAction('Eliminación', 'Marketing', `Eliminó lógicamente promoción ${p?.name}`);
    }
  };

  const toggleStatus = (p: Promotion) => {
     const newStatus = p.status === 'active' ? 'inactive' : 'active';
     handleSaveToLocal(promotions.map(px => px.id === p.id ? { ...px, status: newStatus } : px));
     logAction('Edición', 'Marketing', `Cambió estatus de promoción ${p.name} a ${newStatus}`);
  };

  const savePromo = (p: Promotion) => {
    if (editingPromo?.id) {
       handleSaveToLocal(promotions.map(px => px.id === p.id ? p : px));
       logAction('Edición', 'Marketing', `Editó promoción ${p.name}`);
    } else {
       handleSaveToLocal([...promotions, p]);
       logAction('Creación', 'Marketing', `Creó promoción ${p.name}`);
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
          <h1 className="text-2xl font-bold text-text-gray display-title">Promociones</h1>
          <p className="text-sm text-text-gray/60">Configura ofertas y reglas promocionales.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport} className="bg-white shadow-sm flex items-center h-10 border-[rgba(232,226,216,0.9)] rounded-[18px]">
            <Download className="w-4 h-4 sm:mr-2" /> <span className="hidden sm:inline">Exportar</span>
          </Button>
          {canEdit && (
            <Button onClick={() => { setEditingPromo(null); setIsModalOpen(true); }} className="bg-primary text-white shadow-sm h-10 rounded-[18px]">
              <Plus className="w-4 h-4 mr-2" /> Nueva promoción
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
         <MetricCard title="Promociones totales" value={currentSummary.total} icon={Tag} className="min-h-[110px]" />
         <MetricCard title="Activas" value={currentSummary.active} variant="positive" icon={CheckCircle} className="min-h-[110px]" />
         <MetricCard title="Programadas" value={currentSummary.scheduled} variant="info" icon={Clock} className="min-h-[110px]" />
         <MetricCard title="Vencidas" value={currentSummary.ended} icon={XCircle} className="min-h-[110px]" />
      </div>

      <Card className="bg-white rounded-[18px] shadow-sm border border-[rgba(232,226,216,0.9)] overflow-hidden">
        <div className="p-4 border-b border-[rgba(232,226,216,0.9)] bg-bg-warm flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
            <Input 
              placeholder="Buscar promoción..." 
              className="pl-9 h-10 border-[rgba(232,226,216,0.9)] rounded-[18px]"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select className="px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm bg-white outline-none focus:border-primary text-text-gray" value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="">Tipo: Todos</option>
              <option value="Descuento por producto">Descuento por producto</option>
              <option value="Descuento por categoría">Descuento por categoría</option>
              <option value="Envío gratis">Envío gratis</option>
              <option value="Liquidación">Liquidación</option>
            </select>
            <select className="px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm bg-white outline-none focus:border-primary text-text-gray" value={filterChannel} onChange={e => setFilterChannel(e.target.value)}>
              <option value="">Canal: Todos</option>
              <option value="Tienda en línea">Tienda en línea</option>
              <option value="Instagram">Instagram</option>
              <option value="Facebook">Facebook</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap text-sm">
             <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-[rgba(232,226,216,0.9)]">
               <tr>
                 <th className="px-4 py-3">Promoción</th>
                 <th className="px-4 py-3">Vigencia</th>
                 <th className="px-4 py-3 text-center">Usos</th>
                 <th className="px-4 py-3">Estatus</th>
                 <th className="px-4 py-3 text-right">Acciones</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-[rgba(232,226,216,0.9)]">
               {filteredPromos.map((p) => {
                 let status = p.status;
                 if (status !== 'inactive' && status !== 'deleted') {
                    if (p.endDate < currentDay) status = 'ended';
                    else if (p.startDate > currentDay) status = 'scheduled';
                    else status = 'active';
                 }

                 return (
                 <tr key={p.id} className="hover:bg-soft-gray/5 transition-colors">
                   <td className="px-4 py-3">
                      <p className="font-bold text-text-gray">{p.name}</p>
                      <p className="text-xs text-text-gray/50">{p.type} • {p.discountType === 'percentage' ? `${p.discountValue}%` : (p.discountType === 'shipping' ? 'Envío gratis' : `$${p.discountValue}`)}</p>
                   </td>
                   <td className="px-4 py-3">
                     <p className="text-text-gray">{p.startDate}</p>
                     <p className="text-xs text-text-gray/50">al {p.endDate}</p>
                   </td>
                   <td className="px-4 py-3 text-center">
                     <span className="font-bold text-text-gray">{p.currentUses}</span>
                     {p.usageLimit > 0 && <span className="text-xs text-text-gray/50"> / {p.usageLimit}</span>}
                   </td>
                   <td className="px-4 py-3">
                     {getStatusBadge(status)}
                   </td>
                   <td className="px-4 py-3 text-right space-x-2">
                     <Button variant="outline" className="px-2 py-1 h-8 rounded-[8px] border-[rgba(232,226,216,0.9)]" onClick={() => toggleStatus(p)} disabled={!canEdit || status === 'ended'}>
                       {status === 'active' ? 'Pausar' : 'Activar'}
                     </Button>
                     <Button variant="outline" className="px-2 py-1 h-8 rounded-[8px] border-[rgba(232,226,216,0.9)]" onClick={() => { setEditingPromo(p); setIsModalOpen(true); }} disabled={!canEdit}>
                       <Edit2 className="w-4 h-4" />
                     </Button>
                     <Button variant="outline" className="px-2 py-1 h-8 text-red-600 hover:bg-red-50 rounded-[8px] border-[rgba(232,226,216,0.9)]" onClick={() => handleDelete(p.id)} disabled={!canEdit}>
                       <Trash2 className="w-4 h-4" />
                     </Button>
                   </td>
                 </tr>
               )})}
               {filteredPromos.length === 0 && (
                 <tr>
                   <td colSpan={5} className="px-4 py-8 text-center text-text-gray/50">No se encontraron promociones.</td>
                 </tr>
               )}
             </tbody>
          </table>
        </div>
      </Card>

      {isModalOpen && (
         <PromoModal promo={editingPromo} onClose={() => setIsModalOpen(false)} onSave={savePromo} />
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

function PromoModal({ promo, onClose, onSave }: { promo: Promotion | null, onClose: () => void, onSave: (p: Promotion) => void }) {
  const [formData, setFormData] = useState<Promotion>(
    promo || {
      id: `promo-${Date.now()}`,
      name: '',
      type: 'Descuento por categoría',
      description: '',
      discountType: 'percentage',
      discountValue: 0,
      minPurchaseAmount: 0,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      applicableCategories: [],
      applicableBrands: [],
      applicableProducts: [],
      applicableChannels: ['Todos'],
      requiresCoupon: false,
      stackableWithCoupons: false,
      usageLimit: 0,
      currentUses: 0,
      status: 'active',
      notes: ''
    }
  );

  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-200">
      <div className="bg-white rounded-[18px] shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-[rgba(232,226,216,0.9)] bg-bg-warm">
          <h2 className="text-xl font-bold text-text-gray flex items-center gap-2">
             <Tag className="w-5 h-5 text-primary" />
             {promo ? 'Editar Promoción' : 'Nueva Promoción'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-soft-gray/20 rounded-full transition-colors">
            <X className="w-5 h-5 text-text-gray/60" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto">
          {error && <div className="mb-4 text-red-600 bg-red-50 p-3 rounded-lg text-sm">{error}</div>}
          <form id="promoForm" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Nombre de promoción</label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Tipo de promoción</label>
                <select className="w-full px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white text-text-gray" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                  <option value="Descuento por producto">Descuento por producto</option>
                  <option value="Descuento por categoría">Descuento por categoría</option>
                  <option value="Descuento por marca">Descuento por marca</option>
                  <option value="Descuento por temporada">Descuento por temporada</option>
                  <option value="Envío gratis">Envío gratis</option>
                  <option value="Precio especial">Precio especial</option>
                  <option value="Liquidación">Liquidación</option>
                  <option value="Promoción por monto mínimo">Promoción por monto mínimo</option>
                  <option value="Promoción por canal">Promoción por canal</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-gray">Descripción</label>
              <Input value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Tipo de descuento</label>
                <select className="w-full px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white text-text-gray" value={formData.discountType} onChange={e => setFormData({...formData, discountType: e.target.value})}>
                   <option value="percentage">Porcentaje</option>
                   <option value="fixed_amount">Monto fijo</option>
                   <option value="shipping">Envío gratis</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Valor del descuento</label>
                <Input type="number" required={formData.discountType !== 'shipping'} value={formData.discountValue} onChange={e => setFormData({...formData, discountValue: parseFloat(e.target.value)||0})} disabled={formData.discountType === 'shipping'} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Monto mínimo compra</label>
                <Input type="number" value={formData.minPurchaseAmount} onChange={e => setFormData({...formData, minPurchaseAmount: parseFloat(e.target.value)||0})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Fecha Inicio</label>
                <Input type="date" required value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Fecha Fin</label>
                <Input type="date" required value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Límite de usos (0 = sin límite)</label>
                <Input type="number" value={formData.usageLimit} onChange={e => setFormData({...formData, usageLimit: parseInt(e.target.value)||0})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
              <div className="space-y-2 flex flex-col justify-end">
                 <label className="flex items-center space-x-2 text-sm text-text-gray cursor-pointer h-10">
                   <input type="checkbox" checked={formData.stackableWithCoupons} onChange={e => setFormData({...formData, stackableWithCoupons: e.target.checked})} className="rounded text-primary focus:ring-primary h-4 w-4" />
                   <span>Es acumulable con cupones</span>
                 </label>
              </div>
            </div>

          </form>
        </div>

        <div className="p-4 sm:p-6 border-t border-[rgba(232,226,216,0.9)] bg-bg-warm flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} className="border-[rgba(232,226,216,0.9)] rounded-[18px]">Cancelar</Button>
          <Button type="submit" form="promoForm" className="bg-primary text-white rounded-[18px]">
             {promo ? 'Guardar Cambios' : 'Crear Promoción'}
          </Button>
        </div>
      </div>
    </div>
  );
}
