import React, { useState, useEffect } from 'react';
import { useStore } from '@/StoreContext';
import { Campaign, loadCampaignsFromLocalStorage, saveCampaignsToLocalStorage, exportToCsv } from '@/lib/marketing';
import { Card, Button, Badge, Input, MetricCard } from '@/components/ui';
import { Plus, Search, Megaphone, Trash2, Edit2, Download, TrendingUp, CheckCircle, Clock } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

export function AdminCampanas() {
  const { currentUser, logAction } = useStore();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);

  const canEdit = currentUser && ['super_admin', 'commercial_admin', 'marketing'].includes(currentUser.role);
  const canView = currentUser && ['super_admin', 'commercial_admin', 'marketing', 'viewer'].includes(currentUser.role);

  useEffect(() => {
    setCampaigns(loadCampaignsFromLocalStorage());
  }, []);

  const handleSaveToLocal = (newCampaigns: Campaign[]) => {
    setCampaigns(newCampaigns);
    saveCampaignsToLocalStorage(newCampaigns);
  };

  const filteredCampaigns = campaigns.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType ? c.type === filterType : true;
    const matchesStatus = filterStatus ? c.status === filterStatus : true;
    return matchesSearch && matchesType && matchesStatus && c.status !== 'deleted';
  });

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'active': return <Badge className="bg-green-100 text-green-700">Activa</Badge>;
      case 'scheduled': return <Badge className="bg-blue-100 text-blue-700">Programada</Badge>;
      case 'ended': return <Badge className="bg-gray-100 text-gray-700">Finalizada</Badge>;
      case 'paused': return <Badge className="bg-orange-100 text-orange-700">Pausada</Badge>;
      case 'draft': return <Badge className="bg-gray-100 text-gray-500">Borrador</Badge>;
      case 'cancelled': return <Badge className="bg-red-100 text-red-700">Cancelada</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const getROIBadge = (roi: number | null | undefined) => {
    if (roi === null || roi === undefined) return <Badge className="bg-gray-100 text-gray-500">N/A</Badge>;
    if (roi > 0) return <Badge className="bg-green-100 text-green-700">+{roi.toFixed(2)} ROI</Badge>;
    if (roi < 0) return <Badge className="bg-red-100 text-red-700">{roi.toFixed(2)} ROI</Badge>;
    return <Badge className="bg-gray-100 text-gray-700">0.00 ROI</Badge>;
  };

  const currentSummary = {
    total: campaigns.filter(c => c.status !== 'deleted').length,
    active: campaigns.filter(c => c.status === 'active').length,
    sales: campaigns.reduce((sum, c) => sum + (c.metrics?.generatedSales || 0), 0),
    spend: campaigns.reduce((sum, c) => sum + (c.actualSpend || 0), 0),
  };

  const currentDay = new Date().toISOString().split('T')[0];

  const handleExport = () => {
    const headers = ["ID", "Nombre", "Tipo", "Canal", "Inicio", "Fin", "Presupuesto", "Gasto Real", "Ventas", "ROI", "Estatus"];
    const rows = filteredCampaigns.map(c => [
       c.id, c.name, c.type, c.mainChannel, c.startDate, c.endDate, 
       c.budget, c.actualSpend, c.metrics?.generatedSales || 0, c.metrics?.estimatedROI || 0, c.status
    ]);
    
      setPreviewConfig({
        title: 'Reporte de Campañas',
        filenamePrefix: 'campanas_zapateria_estrella',
        columns: Array.isArray(headers) ? headers.map(h => ({ header: h, key: h })) : [],
        data: rows.map(r => {
           const obj = {};
           if (Array.isArray(headers)) {
               headers.forEach((h, i) => obj[h] = r[i]);
           }
           return obj;
        }),
        onExportCsv: () => exportToCsv("campanas_zapateria_estrella.csv", headers, rows)
      });
      // Logging skipped in inject, handled visually
  
  };

  const handleDelete = (id: string) => {
    if(window.confirm('¿Eliminar campaña?')) {
      const c = campaigns.find(x => x.id === id);
      const newCamps = campaigns.map(c => c.id === id ? { ...c, status: 'deleted' } : c);
      handleSaveToLocal(newCamps);
      logAction('Eliminación', 'Marketing', `Eliminó lógicamente campaña ${c?.name}`);
    }
  };

  const toggleStatus = (c: Campaign) => {
     let newStatus = 'active';
     if (c.status === 'active') newStatus = 'paused';
     else if (['ended','cancelled'].includes(c.status)) return;
     
     handleSaveToLocal(campaigns.map(cx => cx.id === c.id ? { ...cx, status: newStatus } : cx));
     logAction('Edición', 'Marketing', `Cambió estatus de campaña ${c.name} a ${newStatus}`);
  };

  const saveCampaign = (c: Campaign) => {
    // Calculamos ROI si es posible
    let roi = c.metrics?.estimatedROI || null;
    if (c.actualSpend > 0 && c.metrics?.generatedSales !== undefined) {
       roi = (c.metrics.generatedSales - c.actualSpend) / c.actualSpend;
    } else if (c.actualSpend === 0 && (c.metrics?.generatedSales || 0) > 0) {
       roi = null; 
    }

    const m = {
       associatedOrders: c.metrics?.associatedOrders || 0,
       generatedSales: c.metrics?.generatedSales || 0,
       newCustomers: c.metrics?.newCustomers || 0,
       averageTicket: c.metrics?.averageTicket || 0,
       couponsUsed: c.metrics?.couponsUsed || 0,
       estimatedROI: roi
    };

    const finalC = { ...c, metrics: m };

    if (editingCampaign?.id) {
       handleSaveToLocal(campaigns.map(cx => cx.id === c.id ? finalC : cx));
       logAction('Edición', 'Marketing', `Editó campaña ${c.name}`);
    } else {
       handleSaveToLocal([...campaigns, finalC]);
       logAction('Creación', 'Marketing', `Creó campaña ${c.name}`);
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
          <h1 className="text-2xl font-bold text-text-gray display-title">Campañas</h1>
          <p className="text-sm text-text-gray/60">Administra campañas digitales, canales y resultados comerciales.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport} className="bg-white shadow-sm flex items-center h-10 border-[rgba(232,226,216,0.9)] rounded-[18px]">
            <Download className="w-4 h-4 sm:mr-2" /> <span className="hidden sm:inline">Exportar</span>
          </Button>
          {canEdit && (
            <Button onClick={() => { setEditingCampaign(null); setIsModalOpen(true); }} className="bg-primary text-white shadow-sm h-10 rounded-[18px]">
              <Plus className="w-4 h-4 mr-2" /> Nueva campaña
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
         <MetricCard title="Campañas totales" value={currentSummary.total} icon={Megaphone} className="min-h-[110px]" />
         <MetricCard title="Activas" value={currentSummary.active} variant="positive" icon={CheckCircle} className="min-h-[110px]" />
         <MetricCard title="Ventas generadas" value={`$${currentSummary.sales.toLocaleString('es-MX')}`} variant="info" icon={TrendingUp} className="min-h-[110px]" />
         <MetricCard title="Gasto real" value={`$${currentSummary.spend.toLocaleString('es-MX')}`} icon={Clock} className="min-h-[110px]" />
      </div>

      <Card className="bg-white rounded-[18px] shadow-sm border border-[rgba(232,226,216,0.9)] overflow-hidden">
        <div className="p-4 border-b border-[rgba(232,226,216,0.9)] bg-bg-warm flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
            <Input 
              placeholder="Buscar campaña..." 
              className="pl-9 h-10 border-[rgba(232,226,216,0.9)] rounded-[18px]"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select className="px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm bg-white outline-none focus:border-primary text-text-gray" value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="">Tipo: Todos</option>
              <option value="Redes sociales">Redes sociales</option>
              <option value="Instagram Ads">Instagram Ads</option>
              <option value="Facebook Ads">Facebook Ads</option>
              <option value="Campaña de temporada">Campaña de temporada</option>
              <option value="Campaña orgánica">Campaña orgánica</option>
            </select>
            <select className="px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[18px] text-sm bg-white outline-none focus:border-primary text-text-gray" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">Status: Todos</option>
              <option value="active">Activa</option>
              <option value="scheduled">Programada</option>
              <option value="paused">Pausada</option>
              <option value="ended">Finalizada</option>
              <option value="draft">Borrador</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap text-sm">
             <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-[rgba(232,226,216,0.9)]">
               <tr>
                 <th className="px-4 py-3">Campaña</th>
                 <th className="px-4 py-3">Rendimiento Estimado</th>
                 <th className="px-4 py-3 text-center">Gasto Real</th>
                 <th className="px-4 py-3">Estatus</th>
                 <th className="px-4 py-3 text-right">Acciones</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-[rgba(232,226,216,0.9)]">
               {filteredCampaigns.map((c) => {
                 let status = c.status;
                 if (!['ended','cancelled','draft','paused'].includes(status)) {
                    if (c.endDate < currentDay) status = 'ended';
                    else if (c.startDate > currentDay) status = 'scheduled';
                    else status = 'active';
                 }

                 return (
                 <tr key={c.id} className="hover:bg-soft-gray/5 transition-colors">
                   <td className="px-4 py-3">
                      <p className="font-bold text-text-gray">{c.name}</p>
                      <p className="text-xs text-text-gray/50">{c.type} • {c.mainChannel}</p>
                   </td>
                   <td className="px-4 py-3">
                     <p className="text-text-gray font-bold">${c.metrics?.generatedSales?.toLocaleString('es-MX')} <span className="text-xs font-normal text-text-gray/50">ventas</span></p>
                     <div className="flex gap-2 items-center mt-1">
                        <span className="text-xs text-text-gray/60">{c.metrics?.associatedOrders} pedidos</span>
                        {getROIBadge(c.metrics?.estimatedROI)}
                     </div>
                   </td>
                   <td className="px-4 py-3 text-center">
                     <p className="font-bold text-text-gray">${c.actualSpend.toLocaleString('es-MX')}</p>
                     <p className="text-[10px] text-text-gray/50">ppto: ${c.budget.toLocaleString('es-MX')}</p>
                   </td>
                   <td className="px-4 py-3">
                     {getStatusBadge(status)}
                   </td>
                   <td className="px-4 py-3 text-right space-x-2">
                     <Button variant="outline" className="px-2 py-1 h-8 rounded-[8px] border-[rgba(232,226,216,0.9)]" onClick={() => toggleStatus(c)} disabled={!canEdit || ['ended','cancelled','draft'].includes(status)}>
                       {status === 'active' ? 'Pausar' : 'Activar'}
                     </Button>
                     <Button variant="outline" className="px-2 py-1 h-8 rounded-[8px] border-[rgba(232,226,216,0.9)]" onClick={() => { setEditingCampaign(c); setIsModalOpen(true); }} disabled={!canEdit}>
                       <Edit2 className="w-4 h-4" />
                     </Button>
                     <Button variant="outline" className="px-2 py-1 h-8 text-red-600 hover:bg-red-50 rounded-[8px] border-[rgba(232,226,216,0.9)]" onClick={() => handleDelete(c.id)} disabled={!canEdit}>
                       <Trash2 className="w-4 h-4" />
                     </Button>
                   </td>
                 </tr>
               )})}
               {filteredCampaigns.length === 0 && (
                 <tr>
                   <td colSpan={5} className="px-4 py-8 text-center text-text-gray/50">No se encontraron campañas.</td>
                 </tr>
               )}
             </tbody>
          </table>
        </div>
      </Card>

      {isModalOpen && (
         <CampaignModal campaign={editingCampaign} onClose={() => setIsModalOpen(false)} onSave={saveCampaign} />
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

function CampaignModal({ campaign, onClose, onSave }: { campaign: Campaign | null, onClose: () => void, onSave: (c: Campaign) => void }) {
  const [formData, setFormData] = useState<Campaign>(
    campaign || {
      id: `campaign-${Date.now()}`,
      name: '',
      type: 'Campaña de temporada',
      mainChannel: 'Facebook + Instagram',
      description: '',
      responsible: 'Marketing',
      externalAgency: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      budget: 0,
      actualSpend: 0,
      objective: 'Incrementar ventas',
      couponId: '',
      promotionId: '',
      featuredProducts: [],
      featuredCategories: [],
      utmUrl: '',
      status: 'active',
      notes: '',
      metrics: {
        associatedOrders: 0,
        generatedSales: 0,
        newCustomers: 0,
        averageTicket: 0,
        couponsUsed: 0,
        estimatedROI: null
      }
    }
  );

  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
       setError('El nombre es obligatorio.');
       return;
    }
    if (formData.endDate < formData.startDate) {
       setError('La fecha fin no puede ser menor a la fecha inicio.');
       return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-200">
      <div className="bg-white rounded-[18px] shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-[rgba(232,226,216,0.9)] bg-bg-warm">
          <h2 className="text-xl font-bold text-text-gray flex items-center gap-2">
             <Megaphone className="w-5 h-5 text-primary" />
             {campaign ? 'Editar Campaña' : 'Nueva Campaña'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-soft-gray/20 rounded-full transition-colors">
             <Plus className="w-5 h-5 text-text-gray/60 rotate-45" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto">
          {error && <div className="mb-4 text-red-600 bg-red-50 p-3 rounded-lg text-sm">{error}</div>}
          <form id="campaignForm" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Nombre de la campaña</label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ej. Hot Sale 2026" className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Tipo</label>
                <select className="w-full px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white text-text-gray" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                  <option value="Redes sociales">Redes sociales</option>
                  <option value="Instagram Ads">Instagram Ads</option>
                  <option value="Facebook Ads">Facebook Ads</option>
                  <option value="TikTok">TikTok</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Google Ads">Google Ads</option>
                  <option value="Campaña de temporada">Campaña de temporada</option>
                  <option value="Campaña orgánica">Campaña orgánica</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Canal principal</label>
                <Input value={formData.mainChannel} onChange={e => setFormData({...formData, mainChannel: e.target.value})} placeholder="Ej. Facebook + Instagram" className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Objetivo</label>
                <select className="w-full px-3 h-10 border border-[rgba(232,226,216,0.9)] rounded-[8px] text-sm bg-white text-text-gray" value={formData.objective} onChange={e => setFormData({...formData, objective: e.target.value})}>
                   <option value="Incrementar ventas">Incrementar ventas</option>
                   <option value="Generar clientes nuevos">Generar clientes nuevos</option>
                   <option value="Promocionar regreso a clases">Promocionar regreso a clases</option>
                   <option value="Liquidar inventario">Liquidar inventario</option>
                   <option value="Impulsar categoría">Impulsar categoría</option>
                   <option value="Aumentar WhatsApp leads">Aumentar WhatsApp leads</option>
                </select>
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
                <label className="block text-sm font-medium text-text-gray">Presupuesto ($)</label>
                <Input type="number" required value={formData.budget} onChange={e => setFormData({...formData, budget: parseFloat(e.target.value)||0})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Gasto real ($)</label>
                <Input type="number" value={formData.actualSpend} onChange={e => setFormData({...formData, actualSpend: parseFloat(e.target.value)||0})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-gray">Responsable</label>
                <Input value={formData.responsible} onChange={e => setFormData({...formData, responsible: e.target.value})} className="border-[rgba(232,226,216,0.9)] rounded-[8px]" />
              </div>
            </div>

          </form>
        </div>

        <div className="p-4 sm:p-6 border-t border-[rgba(232,226,216,0.9)] bg-bg-warm flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} className="border-[rgba(232,226,216,0.9)] rounded-[18px]">Cancelar</Button>
          <Button type="submit" form="campaignForm" className="bg-primary text-white rounded-[18px]">
             {campaign ? 'Guardar Cambios' : 'Crear Campaña'}
          </Button>
        </div>
      </div>
    </div>
  );
}
