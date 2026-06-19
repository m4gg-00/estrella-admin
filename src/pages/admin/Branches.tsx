import React, { useState } from 'react';
import { useStore } from '@/StoreContext';
import { Branch } from '@/types';
import { Card, Input, Button, Badge } from '@/components/ui';
import { Search, Plus, Edit2, Store, ToggleRight, ToggleLeft, AlertCircle, CheckCircle2, ChevronRight, X, Trash2, MapPin } from 'lucide-react';
import { BranchModal } from './BranchModal';

export function AdminBranches() {
  const { branches, addBranch, updateBranch, deleteBranch, toggleBranchStatus, logAction, currentUser, orders } = useStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pickupFilter, setPickupFilter] = useState('');
  
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [branchToDelete, setBranchToDelete] = useState<Branch | null>(null);

  const [toggleConfirmOpen, setToggleConfirmOpen] = useState(false);
  const [branchToToggle, setBranchToToggle] = useState<Branch | null>(null);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [branchDetail, setBranchDetail] = useState<Branch | null>(null);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const canEdit = currentUser && ['super_admin', 'commercial_admin'].includes(currentUser.role);
  const canView = true; // Any authenticated admin can view this page, restricted routing is in AdminLayout

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const activeBranchesCount = branches.filter(b => b.status === 'active').length;
  const pickupBranchesCount = branches.filter(b => b.status === 'active' && b.ecommercePickup).length;
  const inactiveBranchesCount = branches.filter(b => b.status === 'inactive').length;
  
  // Pending pickup orders (mocked connection)
  const pendingPickupOrders = orders.filter(o => o.deliveryMethod === 'Recoger en sucursal' && !['Entregado', 'Cancelado'].includes(o.orderStatus)).length;

  const filtered = branches.filter(b => {
    if (b.status === 'deleted') return false;
    
    let matchesSearch = true;
    if (searchTerm) {
      const s = searchTerm.toLowerCase();
      matchesSearch = b.name.toLowerCase().includes(s) || 
                      b.code.toLowerCase().includes(s) || 
                      b.address.city.toLowerCase().includes(s) || 
                      b.manager.toLowerCase().includes(s) ||
                      b.phone.includes(s);
    }
    
    let matchesStatus = true;
    if (statusFilter === 'activas') matchesStatus = b.status === 'active';
    if (statusFilter === 'inactivas') matchesStatus = b.status === 'inactive';
    if (statusFilter === 'mantenimiento') matchesStatus = b.status === 'maintenance';

    let matchesPickup = true;
    if (pickupFilter === 'habilitadas') matchesPickup = b.ecommercePickup === true;
    if (pickupFilter === 'deshabilitadas') matchesPickup = b.ecommercePickup === false;

    return matchesSearch && matchesStatus && matchesPickup;
  });

  const handleOpenCreate = () => {
    if (!canEdit) {
      showToast('No tienes permisos para modificar sucursales.', 'error');
      return;
    }
    setEditingBranch(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (b: Branch) => {
    if (!canEdit) {
      showToast('No tienes permisos para modificar sucursales.', 'error');
      return;
    }
    setEditingBranch(b);
    setModalOpen(true);
  };

  const handleSaveBranch = (branchData: Partial<Branch>) => {
    // Check code uniqueness
    const codeExists = branches.find(b => b.code.toLowerCase() === branchData.code?.toLowerCase() && b.id !== editingBranch?.id && b.status !== 'deleted');
    if (codeExists) {
      showToast('Ya existe una sucursal con ese código interno.', 'error');
      return;
    }

    if (editingBranch) {
      updateBranch(editingBranch.id, branchData);
      logAction('Editar Sucursal', 'Configuración', `Actualizó la sucursal: ${branchData.name} (${branchData.code})`);
      showToast('Sucursal actualizada correctamente.');
    } else {
      const newBranch = {
        ...branchData,
        id: `BRANCH-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as Branch;
      addBranch(newBranch);
      logAction('Crear Sucursal', 'Configuración', `Creó la sucursal: ${newBranch.name} (${newBranch.code})`);
      showToast('Sucursal creada correctamente.');
    }
    setModalOpen(false);
  };

  const handleOpenDelete = (b: Branch) => {
    if (!canEdit) return;
    setBranchToDelete(b);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (branchToDelete) {
      deleteBranch(branchToDelete.id);
      logAction('Eliminar Sucursal', 'Configuración', `Dio de baja la sucursal: ${branchToDelete.name} (${branchToDelete.code})`);
      showToast('Sucursal eliminada correctamente.');
    }
    setDeleteConfirmOpen(false);
    setBranchToDelete(null);
  };

  const handleOpenToggle = (b: Branch) => {
    if (!canEdit) return;
    if (b.status === 'active' && b.ecommercePickup) {
      setBranchToToggle(b);
      setToggleConfirmOpen(true);
    } else {
      // Just toggle immediately if no warning needed
      toggleBranchStatus(b.id);
      logAction('Cambiar Estatus Sucursal', 'Configuración', `Cambió estatus de sucursal: ${b.name}`);
      showToast(`Sucursal ${b.status === 'active' ? 'desactivada' : 'activada'}.`);
    }
  };

  const confirmToggle = () => {
    if (branchToToggle) {
      toggleBranchStatus(branchToToggle.id);
      logAction('Cambiar Estatus Sucursal', 'Configuración', `Desactivó la sucursal: ${branchToToggle.name}`);
      showToast('Sucursal desactivada correctamente.');
    }
    setToggleConfirmOpen(false);
    setBranchToToggle(null);
  };

  const handleViewDetail = (b: Branch) => {
    setBranchDetail(b);
    setDetailModalOpen(true);
  };

  return (
    <div className="space-y-6 relative pb-[50px]">
      {toast && (
        <div className={`fixed top-20 right-8 z-50 flex items-center p-4 rounded-lg shadow-xl animate-in fade-in slide-in-from-top-4 ${toast.type === 'success' ? 'bg-white border-l-4 border-green-500 text-text-gray' : 'bg-red-50 border-l-4 border-red-500 text-red-700'}`}>
           {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5 mr-3 text-green-500" /> : <AlertCircle className="w-5 h-5 mr-3 text-red-500" />}
           <strong className="text-sm font-semibold">{toast.message}</strong>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray">Sucursales</h1>
          <p className="text-sm text-text-gray/60 mt-1">Administra las sucursales físicas disponibles para operación, recolección de pedidos y atención al cliente.</p>
          {!canEdit && (
            <p className="mt-2 text-xs font-semibold text-red-500 bg-red-50/50 p-2 px-3 flex inline-flex items-center rounded-lg border border-red-100">
               <AlertCircle className="w-3 h-3 mr-1" /> No tienes permisos para modificar sucursales.
            </p>
          )}
        </div>
        {canEdit && (
          <Button onClick={handleOpenCreate} className="shrink-0 shadow-[0_4px_12px_rgba(1,142,200,0.3)]">
            <Plus className="w-5 h-5 mr-2" /> Nueva sucursal
          </Button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="p-4 flex flex-col justify-center items-center text-center">
          <span className="text-3xl font-extrabold text-text-gray">{branches.filter(b => b.status !== 'deleted').length}</span>
          <span className="text-xs font-semibold text-text-gray/60 uppercase tracking-wider mt-1">Total sucursales</span>
        </Card>
        <Card className="p-4 flex flex-col justify-center items-center text-center border-b-4 border-b-green-500 rounded-b-xl">
          <span className="text-3xl font-extrabold text-green-600">{activeBranchesCount}</span>
          <span className="text-xs font-semibold text-text-gray/60 uppercase tracking-wider mt-1">Activas</span>
        </Card>
        <Card className="p-4 flex flex-col justify-center items-center text-center border-b-4 border-b-primary rounded-b-xl">
          <span className="text-3xl font-extrabold text-primary">{pickupBranchesCount}</span>
          <span className="text-xs font-semibold text-text-gray/60 uppercase tracking-wider mt-1">Recolección e-commerce</span>
        </Card>
        <Card className="p-4 flex flex-col justify-center items-center text-center">
          <span className="text-3xl font-extrabold text-text-gray/40">{inactiveBranchesCount}</span>
          <span className="text-xs font-semibold text-text-gray/60 uppercase tracking-wider mt-1">Inactivas</span>
        </Card>
        <Card className="p-4 flex flex-col justify-center items-center text-center bg-accent/5">
          <span className="text-3xl font-extrabold text-accent">{pendingPickupOrders}</span>
          <span className="text-xs font-semibold text-accent/80 uppercase tracking-wider mt-1 text-balance">Pedidos por recoger</span>
        </Card>
      </div>

      <Card>
        <div className="p-4 border-b border-soft-gray flex flex-col sm:flex-row gap-4 bg-bg-warm/30">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
            <Input 
              placeholder="Buscar por nombre, código, ciudad, responsable..." 
              className="pl-9 h-[40px] text-sm bg-white"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
             className="border-[1.5px] border-soft-gray rounded-full px-4 py-2 text-sm text-text-gray outline-none focus:border-primary bg-white h-[40px] sm:w-[180px]"
             value={statusFilter}
             onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="">Todos los estatus</option>
            <option value="activas">Activas</option>
            <option value="inactivas">Inactivas</option>
            <option value="mantenimiento">En mantenimiento</option>
          </select>
          <select 
             className="border-[1.5px] border-soft-gray rounded-full px-4 py-2 text-sm text-text-gray outline-none focus:border-primary bg-white h-[40px] sm:w-[220px]"
             value={pickupFilter}
             onChange={e => setPickupFilter(e.target.value)}
          >
            <option value="">Recolección: Todas</option>
            <option value="habilitadas">Habilitadas para e-commerce</option>
            <option value="deshabilitadas">Solo tienda física</option>
          </select>
        </div>
        
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-soft-gray/20 text-text-gray/60 text-xs uppercase tracking-wider">
                <th className="p-4 font-bold border-b border-soft-gray/50 w-64">Sucursal</th>
                <th className="p-4 font-bold border-b border-soft-gray/50">Ubicación</th>
                <th className="p-4 font-bold border-b border-soft-gray/50">Contacto</th>
                <th className="p-4 font-bold border-b border-soft-gray/50">Recolección</th>
                <th className="p-4 font-bold border-b border-soft-gray/50">Estatus</th>
                <th className="p-4 font-bold border-b border-soft-gray/50 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soft-gray text-sm">
              {filtered.map(b => (
                <tr key={b.id} className="hover:bg-soft-gray/10 transition group">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-bg-warm border border-soft-gray flex items-center justify-center flex-shrink-0">
                        <Store className={`w-5 h-5 ${b.status === 'active' ? 'text-primary' : 'text-text-gray/40'}`} />
                      </div>
                      <div>
                        <p className="font-semibold text-text-gray leading-tight">{b.name}</p>
                        <div className="flex items-center mt-1">
                          <code className="text-[10px] font-bold tracking-wider px-1.5 py-0.5 bg-soft-gray/30 rounded text-text-gray/70">{b.code}</code>
                          <span className="text-[11px] text-text-gray/50 ml-2">{b.type}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <p className="text-text-gray font-medium">{b.address.city}</p>
                    <p className="text-xs text-text-gray/50">{b.address.state}</p>
                  </td>
                  <td className="p-4">
                    <p className="text-text-gray text-xs truncate max-w-[150px]" title={b.manager}>{b.manager}</p>
                    <p className="text-xs text-text-gray/50 mt-0.5">{b.phone}</p>
                  </td>
                  <td className="p-4">
                    {b.ecommercePickup ? (
                      <Badge variant="default" className="bg-primary/10 text-primary hover:bg-primary/20 text-[10px]">Habilitada</Badge>
                    ) : (
                      <span className="text-[11px] font-medium text-text-gray/40 bg-soft-gray/20 px-2 py-1 rounded-full">Deshabilitada</span>
                    )}
                  </td>
                  <td className="p-4">
                    <Badge 
                      variant="outline" 
                      className={b.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : 
                                 b.status === 'maintenance' ? 'bg-orange-50 text-orange-700 border-orange-200' : 
                                 'bg-gray-100 text-gray-500 border-gray-200'}
                    >
                      {b.status === 'active' ? 'Activa' : b.status === 'maintenance' ? 'En Mantenimiento' : 'Inactiva'}
                    </Badge>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end space-x-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                       <button onClick={() => handleViewDetail(b)} className="px-3 py-1.5 text-xs font-semibold text-primary/80 hover:text-primary transition rounded-lg hover:bg-primary/10">
                         Detalles
                       </button>
                       {canEdit && (
                         <>
                           <button onClick={() => handleOpenEdit(b)} className="p-1.5 text-text-gray/50 hover:text-primary transition rounded-lg hover:bg-primary/10" title="Editar">
                             <Edit2 className="w-4 h-4" />
                           </button>
                           <button onClick={() => handleOpenToggle(b)} className={`p-1.5 transition rounded-lg ${b.status === 'active' ? 'text-text-gray/50 hover:text-orange-500 hover:bg-orange-50' : 'text-text-gray/30 hover:text-green-600 hover:bg-green-50'}`} title={b.status === 'active' ? 'Desactivar' : 'Activar'}>
                             {b.status === 'active' ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                           </button>
                           <button onClick={() => handleOpenDelete(b)} className="p-1.5 text-text-gray/50 hover:text-red-500 transition rounded-lg hover:bg-red-50" title="Eliminar">
                             <Trash2 className="w-4 h-4" />
                           </button>
                         </>
                       )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-12 text-center flex flex-col items-center justify-center text-text-gray/50">
               <div className="w-16 h-16 bg-soft-gray/30 rounded-full flex items-center justify-center mb-4">
                 <Store className="w-6 h-6 text-text-gray/30" />
               </div>
               <p className="font-semibold">No se encontraron sucursales</p>
               <p className="text-xs mt-1 max-w-sm text-center">Ajusta los filtros o crea una nueva.</p>
               {canEdit && (
                 <Button variant="outline" className="mt-4" onClick={handleOpenCreate}>
                   Crear primera sucursal
                 </Button>
               )}
            </div>
          )}
        </div>
      </Card>

      {/* Detail Modal */}
      {detailModalOpen && branchDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text-gray/40 backdrop-blur-sm transition-opacity">
          <div className="absolute inset-0" onClick={() => setDetailModalOpen(false)} />
          <div className="relative w-full max-w-[800px] bg-bg-warm max-h-[90vh] rounded-2xl shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200">
             <div className="flex items-center justify-between px-6 py-5 border-b border-soft-gray bg-white rounded-t-2xl">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-bold text-text-gray">{branchDetail.name}</h2>
                    <Badge variant={branchDetail.status === 'active' ? 'success' : 'outline'}>{branchDetail.status === 'active' ? 'Activa' : branchDetail.status === 'maintenance' ? 'En Mantenimiento' : 'Inactiva'}</Badge>
                  </div>
                  <p className="text-sm text-text-gray/60 font-mono mt-1">CÓDIGO: {branchDetail.code}</p>
                </div>
                <button onClick={() => setDetailModalOpen(false)} className="p-2 hover:bg-soft-gray rounded-full transition">
                  <X className="w-6 h-6 text-text-gray/50" />
                </button>
             </div>
             
             <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <Card className="p-5">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-primary border-b border-soft-gray pb-2 mb-4">Contacto y Ubicación</h3>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-start">
                          <span className="text-text-gray/60 w-1/3">Dirección:</span>
                          <span className="text-text-gray font-medium w-2/3 text-right">
                            {branchDetail.address.street} {branchDetail.address.exteriorNumber}, {branchDetail.address.neighborhood}, {branchDetail.address.zipCode}, {branchDetail.address.city}, {branchDetail.address.state}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-gray/60">Teléfono:</span>
                          <span className="text-text-gray font-medium">{branchDetail.phone}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-gray/60">Responsable:</span>
                          <span className="text-text-gray font-medium">{branchDetail.manager}</span>
                        </div>
                        {branchDetail.address.mapsUrl && (
                          <div className="pt-2">
                             <a href={branchDetail.address.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline flex items-center text-xs font-bold">
                               <MapPin className="w-3 h-3 mr-1" /> Ver en Google Maps
                             </a>
                          </div>
                        )}
                      </div>
                   </Card>

                   <Card className="p-5">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-primary border-b border-soft-gray pb-2 mb-4">Configuración Web</h3>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-text-gray/60">Pickup E-commerce:</span>
                          <span className="font-medium">{branchDetail.ecommercePickup ? 'Sí, habilitada' : 'No'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-gray/60">Despacho de pedidos:</span>
                          <span className="font-medium">{branchDetail.orderPreparation ? 'Sí' : 'No'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-gray/60">Tiempo preparación:</span>
                          <span className="font-medium">{branchDetail.preparationTime || '-'}</span>
                        </div>
                      </div>
                   </Card>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-soft-gray">
                   <h3 className="text-sm font-bold uppercase tracking-wider text-primary border-b border-soft-gray pb-2 mb-4">Pedidos recientes para recoger</h3>
                   {orders.filter(o => o.deliveryMethod === 'Recoger en sucursal' && o.pickupBranch === branchDetail.id).length > 0 ? (
                      <div className="space-y-2">
                         {orders.filter(o => o.deliveryMethod === 'Recoger en sucursal' && o.pickupBranch === branchDetail.id).slice(0,3).map(o => (
                            <div key={o.id} className="flex items-center justify-between p-3 bg-soft-gray/20 rounded-lg">
                              <div>
                                <p className="font-bold text-text-gray text-sm">{o.id}</p>
                                <p className="text-xs text-text-gray/60">{new Date(o.date).toLocaleDateString()} - {o.customer.name}</p>
                              </div>
                              <Badge variant="outline">{o.orderStatus}</Badge>
                            </div>
                         ))}
                      </div>
                   ) : (
                      <p className="text-sm text-text-gray/50 text-center py-4">No hay pedidos pendientes asociados a esta sucursal.</p>
                   )}
                </div>
             </div>
             {canEdit && (
               <div className="p-4 bg-white border-t border-soft-gray rounded-b-2xl flex justify-end">
                 <Button onClick={() => { setDetailModalOpen(false); handleOpenEdit(branchDetail); }} className="bg-primary hover:bg-primary/90 text-white shadow-sm">
                   <Edit2 className="w-4 h-4 mr-2" /> Editar Sucursal
                 </Button>
               </div>
             )}
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmOpen && branchToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
           <div className="absolute inset-0 bg-text-gray/60 backdrop-blur-sm" onClick={() => setDeleteConfirmOpen(false)} />
           <div className="relative bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200 text-center">
             <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
               <Trash2 className="w-8 h-8 text-red-600" />
             </div>
             <h3 className="text-xl font-bold text-text-gray mb-2">¿Eliminar sucursal?</h3>
             <p className="text-sm text-text-gray/70 mb-6">
               Esta acción quitará a <strong className="text-text-gray">{branchToDelete.name}</strong> del listado principal. Si la sucursal tiene pedidos asociados, se recomienda cambiar su estatus a inactiva.
             </p>
             <div className="flex space-x-3 justify-center">
               <Button variant="ghost" className="px-6" onClick={() => setDeleteConfirmOpen(false)}>Cancelar</Button>
               <Button variant="danger" onClick={confirmDelete} className="bg-red-500 hover:bg-red-600 shadow-[0_4px_12px_rgba(239,68,68,0.3)] px-6">Eliminar sucursal</Button>
             </div>
           </div>
        </div>
      )}

      {/* Toggle Confirm Modal */}
      {toggleConfirmOpen && branchToToggle && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
           <div className="absolute inset-0 bg-text-gray/60 backdrop-blur-sm" onClick={() => setToggleConfirmOpen(false)} />
           <div className="relative bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200 text-center">
             <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-4">
               <AlertCircle className="w-6 h-6 text-orange-600" />
             </div>
             <h3 className="text-lg font-bold text-text-gray mb-2">¿Desactivar sucursal?</h3>
             <p className="text-sm text-text-gray/70 mb-6">
               Al desactivar esta sucursal dejará de estar disponible para recolección de pedidos en el sitio web. ¿Deseas continuar?
             </p>
             <div className="flex space-x-3 justify-center">
               <Button variant="ghost" onClick={() => setToggleConfirmOpen(false)}>Cancelar</Button>
               <Button onClick={confirmToggle} className="bg-orange-500 hover:bg-orange-600 text-white shadow-sm">Sí, desactivar</Button>
             </div>
           </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <BranchModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        branch={editingBranch}
        onSave={handleSaveBranch}
      />
    </div>
  );
}
