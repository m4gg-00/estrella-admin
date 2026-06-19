import React, { useState, useMemo } from 'react';
import { useStore } from '@/StoreContext';
import { Button, Input, Badge } from '@/components/ui';
import { User, RoleDef } from '@/types';
import { Users, UserCheck, UserX, Shield, Clock, Key, Settings, Search, FileDown, Plus, Eye, KeyRound, UserMinus, UserCog } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';

import { UserFormModal, UserDetailModal, PasswordModal, RolesModal } from './UserModals';

export function AdminUsersRoles() {
  const { systemUsers, systemRoles, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isRolesModalOpen, setIsRolesModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const { logAction, deleteSystemUser, updateSystemUser } = useStore();

  const handleEdit = (u: User) => { setSelectedUser(u); setIsUserModalOpen(true); };
  const handleDetail = (u: User) => { setSelectedUser(u); setIsDetailModalOpen(true); };
  const handlePassword = (u: User) => { setSelectedUser(u); setIsPasswordModalOpen(true); };
  
  const handleActivateDeactivate = (u: User) => {
    if (u.protected || u.employeeNumber === '1001') {
      alert('No es posible desactivar el Super Administrador demo.');
      return;
    }
    const newStatus = u.status === 'active' ? 'inactive' : 'active';
    updateSystemUser(u.id!, { status: newStatus, updatedAt: new Date().toISOString() });
    logAction(`Usuario ${newStatus === 'active' ? 'activado' : 'desactivado'}`, 'Usuarios y roles', `${currentUser?.name} ${newStatus === 'active' ? 'activó' : 'desactivó'} el usuario ${u.employeeNumber} - ${u.name}.`);
  };

  const handleDelete = (u: User) => {
    if (u.protected || u.employeeNumber === '1001') {
      alert('No es posible eliminar el Super Administrador demo.');
      return;
    }
    if (confirm('¿Seguro que deseas dar de baja este usuario?')) {
      updateSystemUser(u.id!, { status: 'deleted', updatedAt: new Date().toISOString() });
      logAction('Usuario eliminado por baja lógica', 'Usuarios y roles', `${currentUser?.name} dio de baja el usuario ${u.employeeNumber} - ${u.name}.`);
    }
  };

  const handleExport = () => {
    const headers = ['Número de empleado', 'Nombre', 'Puesto', 'Rol', 'Correo', 'Teléfono', 'Estatus', 'Último acceso', 'Fecha de creación'];
    const csvContent = "data:text/csv;charset=utf-8," + 
      headers.join(",") + "\n" +
      filteredUsers.map(u => {
        const rName = systemRoles.find(r => r.id === u.role)?.name || u.role;
        return [
          u.employeeNumber,
          `"${u.name}"`,
          `"${u.position || ''}"`,
          `"${rName}"`,
          `"${u.email || ''}"`,
          `"${u.phone || ''}"`,
          u.status || 'inactive',
          u.lastLogin || '',
          u.createdAt || ''
        ].join(",");
      }).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "usuarios_zapateria_estrella.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return {
      total: systemUsers.length,
      active: systemUsers.filter(u => u.status === 'active').length,
      inactive: systemUsers.filter(u => u.status !== 'active').length,
      superAdmins: systemUsers.filter(u => u.role === 'super_admin').length,
      loginsToday: systemUsers.filter(u => u.lastLogin && u.lastLogin.startsWith(today)).length,
      roles: systemRoles.length
    };
  }, [systemUsers, systemRoles]);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return systemUsers.filter(user => {
      // Not physical deletion, but "deleted" might be hidden if requested? Wait, requirements say "Ocultar del listado principal."
      if (user.status === 'deleted' || user.status === 'archived') return false;

      if (statusFilter !== 'all') {
        if (statusFilter === 'active' && user.status !== 'active') return false;
        if (statusFilter === 'inactive' && user.status === 'active') return false; // Inactive or blocked
        if (statusFilter === 'blocked' && user.status !== 'blocked') return false;
      }
      if (roleFilter !== 'all' && user.role !== roleFilter) return false;
      
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        return (
          user.name.toLowerCase().includes(q) ||
          user.employeeNumber.toLowerCase().includes(q) ||
          (user.email && user.email.toLowerCase().includes(q)) ||
          (user.phone && user.phone.includes(q)) ||
          (user.position && user.position.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [systemUsers, searchTerm, statusFilter, roleFilter]);

  return (
    <div className="p-4 md:p-8 pt-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-gray tracking-tight">Usuarios y roles</h2>
          <p className="text-sm text-text-gray/60 mt-1 max-w-xl">
            Administra los accesos internos, roles y permisos del sistema administrativo de Zapatería Estrella.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="h-10 bg-white" onClick={() => setIsRolesModalOpen(true)}>
            <Settings className="w-4 h-4 mr-2" />
            Administrar roles
          </Button>
          <Button variant="outline" className="h-10 bg-white" onClick={handleExport}>
            <FileDown className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          <Button className="h-10" onClick={() => { setSelectedUser(null); setIsUserModalOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" />
            Nuevo usuario
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        <StatCard title="Usuarios totales" value={stats.total} icon={Users} color="blue" />
        <StatCard title="Activos" value={stats.active} icon={UserCheck} color="green" />
        <StatCard title="Inactivos" value={stats.inactive} icon={UserX} color="gray" />
        <StatCard title="Super administradores" value={stats.superAdmins} icon={Shield} color="primary" />
        <StatCard title="Accesos hoy" value={stats.loginsToday} icon={Clock} color="orange" />
        <StatCard title="Roles configurados" value={stats.roles} icon={Key} color="purple" />
      </div>

      <div className="bg-white rounded-2xl border border-soft-gray/50 shadow-sm overflow-hidden mb-8 flex flex-col">
          <div className="p-4 border-b border-soft-gray/50 bg-soft-gray/5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Buscar usuario</label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-gray/40" />
                  <input 
                    type="text" 
                    placeholder="Empleado, nombre, correo..." 
                    className="w-full pl-9 pr-4 h-10 border border-soft-gray rounded-xl text-sm focus:outline-none focus:border-primary transition"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="flex flex-col gap-1.5">
                 <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Rol</label>
                 <select 
                    className="h-10 border border-soft-gray rounded-xl text-sm px-3 bg-white focus:outline-none focus:border-primary w-full text-text-gray"
                    value={roleFilter}
                    onChange={e => setRoleFilter(e.target.value)}
                  >
                    <option value="all">Todos los roles</option>
                    {systemRoles.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                 </select>
              </div>

              <div className="flex flex-col gap-1.5">
                 <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Estatus</label>
                 <select 
                    className="h-10 border border-soft-gray rounded-xl text-sm px-3 bg-white focus:outline-none focus:border-primary w-full text-text-gray"
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                  >
                    <option value="all">Todos</option>
                    <option value="active">Activos</option>
                    <option value="inactive">Inactivos</option>
                    <option value="blocked">Bloqueados</option>
                 </select>
              </div>
            </div>
            {(roleFilter !== 'all' || statusFilter !== 'all') && (
               <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-soft-gray/30">
                  <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
                  {roleFilter !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Rol: {systemRoles.find(r => r.id === roleFilter)?.name || roleFilter}</Badge>}
                  {statusFilter !== 'all' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Estatus: {statusFilter === 'active' ? 'Activos' : statusFilter === 'inactive' ? 'Inactivos' : 'Bloqueados'}</Badge>}
                  <button onClick={() => { setRoleFilter('all'); setStatusFilter('all'); }} className="ml-auto text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
                     Limpiar filtros
                  </button>
               </div>
            )}
          </div>
          
          <div className="overflow-x-auto min-h-[300px]">
             <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-soft-gray/10 text-text-gray/60 text-xs uppercase sticky top-0 backdrop-blur-md">
                   <tr>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40">Empleado</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40">Usuario</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40">Rol</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40">Contacto</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40">Estatus</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40">Último acceso</th>
                      <th className="px-6 py-4 font-bold border-b border-soft-gray/40">Acciones</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-soft-gray/20 text-text-gray drop-shadow-sm">
                  {filteredUsers.length > 0 ? filteredUsers.map(user => {
                    const r = systemRoles.find(r => r.id === user.role);
                    return (
                    <tr key={user.id} className="hover:bg-soft-gray/5 transition">
                       <td className="px-6 py-4">
                          <div className="font-bold text-text-gray">#{user.employeeNumber}</div>
                          <div className="text-xs text-text-gray/60">{user.position || '-'}</div>
                       </td>
                       <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                              {user.name.substring(0,2).toUpperCase()}
                            </div>
                            <div className="font-medium text-text-gray">{user.name}</div>
                          </div>
                       </td>
                       <td className="px-6 py-4">
                          <Badge 
                            variant={user.role === 'super_admin' ? 'success' : 'outline'}
                          >
                            {r?.name || user.role}
                          </Badge>
                       </td>
                       <td className="px-6 py-4">
                          <div className="text-sm">{user.email || 'Sin correo'}</div>
                          <div className="text-xs text-text-gray/60">{user.phone || 'Sin teléfono'}</div>
                       </td>
                       <td className="px-6 py-4">
                          <StatusBadge status={user.status || 'inactive'} protected={user.protected} />
                       </td>
                       <td className="px-6 py-4 text-xs">
                          {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : <span className="text-text-gray/50 italic">Sin acceso registrado</span>}
                       </td>
                       <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button onClick={() => handleDetail(user)} className="p-1.5 text-text-gray/60 hover:text-primary hover:bg-primary/10 rounded-lg transition" title="Ver detalle">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleEdit(user)} className="p-1.5 text-text-gray/60 hover:text-primary hover:bg-primary/10 rounded-lg transition" title="Editar">
                              <UserCog className="w-4 h-4" />
                            </button>
                            {!user.protected && user.employeeNumber !== '1001' && (
                              <button onClick={() => handlePassword(user)} className="p-1.5 text-text-gray/60 hover:text-primary hover:bg-primary/10 rounded-lg transition" title="Cambiar clave">
                                <KeyRound className="w-4 h-4" />
                              </button>
                            )}
                            {!user.protected && user.employeeNumber !== '1001' && (
                              <button onClick={() => handleActivateDeactivate(user)} className={`p-1.5 text-text-gray/60 rounded-lg transition ${user.status === 'active' ? 'hover:text-red-500 hover:bg-red-50' : 'hover:text-green-500 hover:bg-green-50'}`} title={user.status === 'active' ? 'Desactivar' : 'Activar'}>
                                {user.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                              </button>
                            )}
                            {!user.protected && user.employeeNumber !== '1001' && (
                              <button onClick={() => handleDelete(user)} className="p-1.5 text-text-gray/60 hover:text-red-500 hover:bg-red-50 rounded-lg transition" title="Eliminar">
                                <UserMinus className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                       </td>
                    </tr>
                  )}) : (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-text-gray/50">
                        No se encontraron usuarios con esos filtros.
                      </td>
                    </tr>
                  )}
                </tbody>
             </table>
          </div>
      </div>
      
      <UserFormModal isOpen={isUserModalOpen} onClose={() => setIsUserModalOpen(false)} user={selectedUser} />
      <UserDetailModal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} user={selectedUser} />
      <PasswordModal isOpen={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)} user={selectedUser} />
      <RolesModal isOpen={isRolesModalOpen} onClose={() => setIsRolesModalOpen(false)} />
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

function StatCard({ title, value, icon, color }: { title: string; value: number; icon: React.ReactNode; color: string }) {
  const colorMap: any = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    gray: 'bg-gray-100 text-gray-600',
    primary: 'bg-[#E6F4FA] text-[#018EC8]',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="bg-white rounded-2xl p-4 border border-soft-gray/50 shadow-sm flex flex-col justify-between">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${colorMap[color]}`}>
        {React.cloneElement(icon as React.ReactElement, { className: 'w-4 h-4' })}
      </div>
      <div>
        <div className="text-xl font-black text-text-gray mb-0.5">{value}</div>
        <div className="text-xs font-bold text-text-gray/50 uppercase tracking-wider">{title}</div>
      </div>
    </div>
  );
}

function StatusBadge({ status, protected: isProtected }: { status: string; protected?: boolean }) {
  if (isProtected) {
     return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-blue-50/50 text-blue-600 border border-blue-200">Protegido</span>;
  }
  
  switch(status) {
    case 'active':
      return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-green-50 text-green-600 border border-green-200">Activo</span>;
    case 'inactive':
      return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-gray-100 text-gray-500 border border-gray-200">Inactivo</span>;
    case 'blocked':
      return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-red-50 text-red-600 border border-red-200">Bloqueado</span>;
    default:
      return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-gray-100 text-gray-500 border border-gray-200">{status}</span>;
  }
}
