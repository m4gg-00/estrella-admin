import React, { useState, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { Banner, loadBannersFromLocalStorage, saveBannersToLocalStorage, exportToCsv } from '@/lib/marketing';
import { Card, Button, Badge, Input, MetricCard } from '@/components/ui';
import { Plus, Search, Megaphone, Trash2, Edit2, Download, Image as ImageIcon, CheckCircle, Clock, XCircle, X } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

export function AdminBanners() {
  const { currentUser, logAction } = useStore();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPlacement, setFilterPlacement] = useState('');
  const [filterChannel, setFilterChannel] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  const canEdit = currentUser && ['super_admin', 'commercial_admin', 'marketing'].includes(currentUser.role);
  const canView = currentUser && ['super_admin', 'commercial_admin', 'marketing', 'viewer'].includes(currentUser.role);

  useEffect(() => {
    setBanners(loadBannersFromLocalStorage());
  }, []);

  const handleSaveToLocal = (newBanners: Banner[]) => {
    setBanners(newBanners);
    saveBannersToLocalStorage(newBanners);
  };

  const filteredBanners = banners.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(searchTerm.toLowerCase()) || b.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus ? b.status === filterStatus : true;
    const matchesPlacement = filterPlacement ? b.placement === filterPlacement : true;
    const matchesChannel = filterChannel ? b.channel === filterChannel : true;
    return matchesSearch && matchesStatus && matchesPlacement && matchesChannel && b.status !== 'deleted';
  });

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'active': return <Badge className="bg-green-100 text-green-700">Activo</Badge>;
      case 'scheduled': return <Badge className="bg-blue-100 text-blue-700">Programado</Badge>;
      case 'paused': return <Badge className="bg-orange-100 text-orange-700">Pausado</Badge>;
      case 'ended': return <Badge className="bg-gray-100 text-gray-700">Vencido</Badge>;
      case 'draft': return <Badge className="bg-gray-100 text-gray-500">Borrador</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const currentSummary = {
    total: banners.filter(b => b.status !== 'deleted').length,
    active: banners.filter(b => b.status === 'active').length,
    scheduled: banners.filter(b => b.status === 'scheduled').length,
    ended: banners.filter(b => b.status === 'ended').length,
  };

  const handleExport = () => {
    const headers = ["ID", "Nombre", "Título", "Ubicación", "Canal", "Inicio", "Fin", "Estatus"];
    const rows = filteredBanners.map(b => [b.id, b.name, b.title, b.placement, b.channel, b.startDate, b.endDate, b.status]);
    
      setPreviewConfig({
        title: 'Reporte de Banners',
        filenamePrefix: 'banners_zapateria_estrella',
        columns: Array.isArray(headers) ? headers.map(h => ({ header: h, key: h })) : [],
        data: rows.map(r => {
           const obj = {};
           if (Array.isArray(headers)) {
               headers.forEach((h, i) => obj[h] = r[i]);
           }
           return obj;
        }),
        onExportCsv: () => exportToCsv("banners_zapateria_estrella.csv", headers, rows)
      });
      // Logging skipped in inject, handled visually
  
  };

  const handleDelete = (id: string) => {
    if(window.confirm('¿Eliminar banner?')) {
      const b = banners.find(x => x.id === id);
      const newBanners = banners.map(b => b.id === id ? { ...b, status: 'deleted' } : b);
      handleSaveToLocal(newBanners);
      logAction('Eliminación', 'Marketing', `Eliminó lógicamente banner ${b?.name}`);
    }
  };

  const saveBanner = (b: Banner) => {
    if (editingBanner?.id) {
       handleSaveToLocal(banners.map(bx => bx.id === b.id ? b : bx));
       logAction('Edición', 'Marketing', `Editó banner ${b.name}`);
    } else {
       handleSaveToLocal([...banners, b]);
       logAction('Creación', 'Marketing', `${currentUser?.name} creó el banner ${b.name}`);
    }
    setIsModalOpen(false);
  };

  const toggleStatus = (b: Banner) => {
     const newStatus = b.status === 'active' ? 'paused' : 'active';
     handleSaveToLocal(banners.map(bx => bx.id === b.id ? { ...bx, status: newStatus } : bx));
     logAction('Edición', 'Marketing', `${currentUser?.name} ${newStatus === 'active' ? 'activó' : 'desactivó'} el banner ${b.name}`);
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
          <h1 className="text-2xl font-bold text-text-gray display-title">Banners</h1>
          <p className="text-sm text-text-gray/60">Administra banners, mensajes comerciales e imágenes promocionales para campañas y comunicación visual.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport} className="bg-white shadow-sm flex items-center h-10 border-[rgba(232,226,216,0.9)] rounded-[18px]">
            <Download className="w-4 h-4 sm:mr-2" /> <span className="hidden sm:inline">Exportar</span>
          </Button>
          {canEdit && (
            <Button onClick={() => { setEditingBanner(null); setIsModalOpen(true); }} className="bg-primary text-white shadow-sm h-10 rounded-[18px]">
              <Plus className="w-4 h-4 mr-2" /> Nuevo banner
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
         <MetricCard title="Banners totales" value={currentSummary.total} icon={Megaphone} className="min-h-[110px]" />
         <MetricCard title="Activos" value={currentSummary.active} variant="positive" icon={CheckCircle} className="min-h-[110px]" />
         <MetricCard title="Programados" value={currentSummary.scheduled} variant="info" icon={Clock} className="min-h-[110px]" />
         <MetricCard title="Vencidos/Inactivos" value={currentSummary.ended} icon={XCircle} className="min-h-[110px]" />
      </div>

      <Card className="bg-white rounded-[18px] shadow-sm border border-[rgba(232,226,216,0.9)] overflow-hidden">
        <div className="p-4 border-b border-[rgba(232,226,216,0.9)] bg-bg-warm flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
            <Input 
              placeholder="Buscar por nombre o título..." 
              className="pl-9 h-10 border-[rgba(232,226,216,0.9)] rounded-[18px]"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select className="px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm bg-white outline-none focus:border-primary text-text-gray" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">Status: Todos</option>
              <option value="active">Activos</option>
              <option value="scheduled">Programados</option>
              <option value="paused">Pausados</option>
              <option value="ended">Vencidos</option>
            </select>
            <select className="px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm bg-white outline-none focus:border-primary text-text-gray" value={filterPlacement} onChange={e => setFilterPlacement(e.target.value)}>
              <option value="">Ubicación: Todas</option>
              <option value="Home principal">Home principal</option>
              <option value="Promociones">Promociones</option>
              <option value="Categoría">Categoría</option>
              <option value="Producto destacado">Producto destacado</option>
              <option value="Checkout">Checkout</option>
              <option value="Mensaje superior">Mensaje superior</option>
            </select>
            <select className="px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm bg-white outline-none focus:border-primary text-text-gray" value={filterChannel} onChange={e => setFilterChannel(e.target.value)}>
              <option value="">Canal: Todos</option>
              <option value="Tienda en línea">Tienda en línea</option>
              <option value="Instagram">Instagram</option>
              <option value="Facebook">Facebook</option>
              <option value="Campaña digital">Campaña digital</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap text-sm">
             <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-[rgba(232,226,216,0.9)]">
               <tr>
                 <th className="px-4 py-3">Banner</th>
                 <th className="px-4 py-3">Ubicación / Canal</th>
                 <th className="px-4 py-3">Vigencia</th>
                 <th className="px-4 py-3">Estatus</th>
                 <th className="px-4 py-3 text-right">Acciones</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-[rgba(232,226,216,0.9)]">
               {filteredBanners.map((b) => (
                 <tr key={b.id} className="hover:bg-soft-gray/5 transition-colors">
                   <td className="px-4 py-3">
                     <div className="flex items-center gap-3">
                       {b.image ? (
                         <img src={b.image} className="w-12 h-12 rounded object-cover" alt={b.name} />
                       ) : (
                         <div className="w-12 h-12 rounded bg-soft-gray/20 flex flex-col items-center justify-center text-text-gray/40">
                           <ImageIcon className="w-4 h-4" />
                         </div>
                       )}
                       <div>
                         <p className="font-bold text-text-gray">{b.name}</p>
                         <p className="text-xs text-text-gray/60">{b.title}</p>
                       </div>
                     </div>
                   </td>
                   <td className="px-4 py-3">
                     <p className="font-medium text-text-gray">{b.placement}</p>
                     <p className="text-xs text-text-gray/50">{b.channel}</p>
                   </td>
                   <td className="px-4 py-3">
                     <p className="text-text-gray">{b.startDate}</p>
                     <p className="text-xs text-text-gray/50">al {b.endDate}</p>
                   </td>
                   <td className="px-4 py-3">
                     {getStatusBadge(b.status)}
                   </td>
                   <td className="px-4 py-3 text-right space-x-2">
                     <Button variant="outline" className="px-2 py-1 h-8 rounded-[8px] border-[rgba(232,226,216,0.9)]" onClick={() => toggleStatus(b)} disabled={!canEdit}>
                       {b.status === 'active' ? 'Pausar' : 'Activar'}
                     </Button>
                     <Button variant="outline" className="px-2 py-1 h-8 rounded-[8px] border-[rgba(232,226,216,0.9)]" onClick={() => { setEditingBanner(b); setIsModalOpen(true); }} disabled={!canEdit}>
                       <Edit2 className="w-4 h-4" />
                     </Button>
                     <Button variant="outline" className="px-2 py-1 h-8 text-red-600 hover:bg-red-50 rounded-[8px] border-[rgba(232,226,216,0.9)]" onClick={() => handleDelete(b.id)} disabled={!canEdit}>
                       <Trash2 className="w-4 h-4" />
                     </Button>
                   </td>
                 </tr>
               ))}
               {filteredBanners.length === 0 && (
                 <tr>
                   <td colSpan={5} className="px-4 py-8 text-center text-text-gray/50">No se encontraron banners.</td>
                 </tr>
               )}
             </tbody>
          </table>
        </div>
      </Card>

      {isModalOpen && (
         <BannerModal 
            banner={editingBanner}
            onClose={() => setIsModalOpen(false)}
            onSave={saveBanner}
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

function BannerModal({ banner, onClose, onSave }: { banner: Banner | null, onClose: () => void, onSave: (b: Banner) => void }) {
  const [formData, setFormData] = useState<Banner>(
    banner || {
      id: `banner-${Date.now()}`,
      name: '',
      title: '',
      subtitle: '',
      image: '',
      placement: 'Home principal',
      channel: 'Todos',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      priority: 1,
      buttonText: '',
      actionUrl: '',
      status: 'active',
      notes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, updatedAt: new Date().toISOString() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-200">
      <div className="bg-white rounded-[18px] shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-[rgba(232,226,216,0.9)] bg-bg-warm">
          <h2 className="text-xl font-bold text-text-gray">
             {banner ? 'Editar Banner' : 'Nuevo Banner'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-soft-gray/20 rounded-full transition-colors">
            <X className="w-5 h-5 text-text-gray/60" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto">
          <form id="bannerForm" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Nombre de campaña (interno)</label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ej. Regreso a clases" className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Estatus</label>
                <select className="w-full px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white text-text-gray" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                  <option value="active">Activo</option>
                  <option value="scheduled">Programado</option>
                  <option value="paused">Pausado</option>
                  <option value="ended">Vencido</option>
                  <option value="draft">Borrador</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Ubicación</label>
                <select className="w-full px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white text-text-gray" value={formData.placement} onChange={e => setFormData({...formData, placement: e.target.value})}>
                  <option value="Home principal">Home principal</option>
                  <option value="Promociones">Promociones</option>
                  <option value="Categoría">Categoría</option>
                  <option value="Producto destacado">Producto destacado</option>
                  <option value="Checkout">Checkout</option>
                  <option value="Mensaje superior">Mensaje superior</option>
                  <option value="Campaña externa">Campaña externa</option>
                  <option value="Historia / Post redes">Historia / Post redes sociales</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Canal</label>
                <select className="w-full px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white text-text-gray" value={formData.channel} onChange={e => setFormData({...formData, channel: e.target.value})}>
                  <option value="Todos">Todos</option>
                  <option value="Tienda en línea">Tienda en línea</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Facebook">Facebook</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Campaña digital">Campaña digital</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
               <label className="block text-sm font-medium text-text-gray">Imagen (URL)</label>
               <Input value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} placeholder="https://..." className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Título comercial</label>
                <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Subtítulo</label>
                <Input value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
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

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Prioridad (1 mayor)</label>
                <Input type="number" value={formData.priority} onChange={e => setFormData({...formData, priority: parseInt(e.target.value)||1})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Texto del Botón</label>
                <Input value={formData.buttonText} onChange={e => setFormData({...formData, buttonText: e.target.value})} placeholder="Ej. Comprar ahora" className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">URL / Acción</label>
                <Input value={formData.actionUrl} onChange={e => setFormData({...formData, actionUrl: e.target.value})} placeholder="/ruta" className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
            </div>

          </form>
        </div>

        <div className="p-4 sm:p-6 border-t border-[rgba(232,226,216,0.9)] bg-bg-warm flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} className="border-[rgba(232,226,216,0.9)] rounded-[18px]">Cancelar</Button>
          <Button type="submit" form="bannerForm" className="bg-primary text-white rounded-[18px]">
             {banner ? 'Guardar Cambios' : 'Crear Banner'}
          </Button>
        </div>
      </div>
    </div>
  );
}
