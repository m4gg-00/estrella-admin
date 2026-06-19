import React, { useState, useEffect, useMemo } from 'react';
import { User, RoleDef } from '@/types';
import { Button, Input, Badge } from '@/components/ui';
import { X, Shield, Lock, Trash2, Key, Users, Settings } from 'lucide-react';
import { useStore } from '@/StoreContext';

interface UserFormModalProps { isOpen: boolean; onClose: () => void; user: User | null; }

export function UserFormModal({ isOpen, onClose, user }: UserFormModalProps) {
  const { systemRoles, addSystemUser, updateSystemUser, logAction, currentUser, systemUsers } = useStore();
  const [formData, setFormData] = useState<Partial<User>>({});
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData(user);
    } else {
      setFormData({ status: 'active', role: 'viewer', employeeNumber: '' });
    }
    setError('');
  }, [user, isOpen]);

  if (!isOpen) return null;

  const isProtectedOrDemo = formData.protected || formData.employeeNumber === '1001';

  const handleSave = () => {
    if (!formData.employeeNumber) return setError('El número de empleado es obligatorio');
    if (!formData.name) return setError('El nombre es obligatorio');
    if (!formData.role) return setError('Debe seleccionar un rol');
    
    // Required password on create
    if (!user && !formData.password) return setError('Debe asignar una contraseña al nuevo usuario');
    // Confirm password when creating
    if (!user && formData.password !== (formData as any).confirmPassword) return setError('Las contraseñas no coinciden');

    // Unique employee number
    const existing = systemUsers.find(u => u.employeeNumber === formData.employeeNumber);
    if (!user && existing && existing.status !== 'deleted') return setError('Este número de empleado ya está en uso');
    if (user && existing && existing.id !== user.id && existing.status !== 'deleted') return setError('Este número de empleado ya está en uso');

    const payload = { ...formData } as User;
    delete (payload as any).confirmPassword;

    if (user) {
      updateSystemUser(user.id!, { ...payload, updatedAt: new Date().toISOString() });
      logAction('Usuario editado', 'Usuarios y roles', `Editó a ${payload.employeeNumber} - ${payload.name}`);
    } else {
      addSystemUser({
        ...payload,
        id: `user-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        protected: false,
        lastLogin: ''
      });
      logAction('Usuario creado', 'Usuarios y roles', `Creó a ${payload.employeeNumber} - ${payload.name} con rol ${payload.role}`);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-soft-gray shrink-0">
          <div>
            <h2 className="text-xl font-bold text-text-gray">{user ? 'Editar usuario' : 'Nuevo usuario'}</h2>
            <p className="text-sm text-text-gray/60 mt-1">Administra los datos de acceso y permisos del usuario interno.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-soft-gray/10 rounded-full transition"><X className="w-5 h-5 text-text-gray/50" /></button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {error && <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">{error}</div>}
          
          {isProtectedOrDemo && (
            <div className="p-3 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium flex items-start gap-2 border border-blue-100">
               <Shield className="w-5 h-5 shrink-0" />
               <p>El usuario Super Administrador demo está protegido y no puede modificarse en campos críticos.</p>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="font-bold text-text-gray border-b border-soft-gray pb-2">Información general</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Número de Empleado *</label>
                <Input value={formData.employeeNumber || ''} onChange={e => setFormData({...formData, employeeNumber: e.target.value})} disabled={isProtectedOrDemo} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Nombre completo *</label>
                <Input value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Puesto</label>
                <Input value={formData.position || ''} onChange={e => setFormData({...formData, position: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Correo</label>
                <Input type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Teléfono</label>
                <Input value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Estatus</label>
                <select 
                  className="w-full h-10 border border-soft-gray rounded-xl px-3 text-sm focus:border-primary focus:outline-none bg-white disabled:opacity-50"
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as any})}
                  disabled={isProtectedOrDemo}
                >
                  <option value="active">Activo</option>
                  <option value="inactive">Inactivo</option>
                  <option value="blocked">Bloqueado</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-text-gray border-b border-soft-gray pb-2">Rol y Permisos</h3>
            <div>
              <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Rol Asignado *</label>
              <select 
                  className="w-full h-10 border border-soft-gray rounded-xl px-3 text-sm focus:border-primary focus:outline-none bg-white disabled:opacity-50"
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value})}
                  disabled={isProtectedOrDemo}
                >
                  <option value="">Selecciona un rol...</option>
                  {systemRoles.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
              </select>
            </div>
            {formData.role && (
               <div className="text-xs text-text-gray/60 p-3 bg-soft-gray/5 rounded-xl border border-soft-gray/30">
                 <strong>Permisos de {systemRoles.find(r => r.id === formData.role)?.name}:</strong> {systemRoles.find(r => r.id === formData.role)?.description}
               </div>
            )}
          </div>

          {!user && (
            <div className="space-y-4">
              <h3 className="font-bold text-text-gray border-b border-soft-gray pb-2">Acceso</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Clave de acceso *</label>
                  <Input type="password" value={formData.password || ''} onChange={e => setFormData({...formData, password: e.target.value})} placeholder="Mínimo 6 caracteres" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Confirmar clave *</label>
                  <Input type="password" value={(formData as any).confirmPassword || ''} onChange={e => setFormData({...formData, confirmPassword: e.target.value})} />
                </div>
              </div>
            </div>
          )}

        </div>
        <div className="p-6 border-t border-soft-gray bg-soft-gray/5 flex justify-end gap-3 shrink-0 rounded-b-2xl">
          <Button variant="outline" onClick={onClose} className="bg-white">Cancelar</Button>
          <Button onClick={handleSave}>Guardar usuario</Button>
        </div>
      </div>
    </div>
  );
}

export function PasswordModal({ isOpen, onClose, user }: UserFormModalProps) {
  const { updateSystemUser, logAction } = useStore();
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { setPass(''); setConfirm(''); setError(''); }, [isOpen]);

  if (!isOpen || !user) return null;

  if (user.protected || user.employeeNumber === '1001') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col p-6 text-center animate-in zoom-in-95 duration-200">
          <Shield className="w-12 h-12 text-blue-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-text-gray mb-2">Usuario protegido</h2>
          <p className="text-sm text-text-gray/70 mb-6">La clave del Super Administrador demo está protegida para mantener el acceso de demostración.</p>
          <Button onClick={onClose} className="w-full">Entendido</Button>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    if (pass.length < 6) return setError('La clave debe tener al menos 6 caracteres');
    if (pass !== confirm) return setError('Las claves no coinciden');

    updateSystemUser(user.id!, { password: pass, updatedAt: new Date().toISOString() });
    logAction('Clave cambiada', 'Usuarios y roles', `Se cambió la clave de ${user.employeeNumber} - ${user.name}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-soft-gray bg-soft-gray/5">
          <h2 className="text-lg font-bold text-text-gray">Cambiar clave</h2>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition"><X className="w-4 h-4 text-text-gray/50" /></button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-text-gray/70">Establece la nueva clave de acceso para <strong>{user.name}</strong>.</p>
          {error && <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">{error}</div>}
          <div>
            <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Nueva clave</label>
            <Input type="password" value={pass} onChange={e => setPass(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-bold text-text-gray/70 uppercase tracking-wider mb-1">Confirmar clave</label>
            <Input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} />
          </div>
        </div>
        <div className="p-6 pt-0 flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancelar</Button>
          <Button onClick={handleSave} className="flex-1">Cambiar clave</Button>
        </div>
      </div>
    </div>
  );
}

export function UserDetailModal({ isOpen, onClose, user }: UserFormModalProps) {
  const { systemRoles } = useStore();
  if (!isOpen || !user) return null;
  const roleDef = systemRoles.find(r => r.id === user.role);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-soft-gray shrink-0">
          <h2 className="text-xl font-bold text-text-gray">Detalles del usuario</h2>
          <button onClick={onClose} className="p-2 hover:bg-soft-gray/10 rounded-full transition"><X className="w-5 h-5 text-text-gray/50" /></button>
        </div>
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-2xl">
              {user.name.substring(0,2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-xl font-bold text-text-gray">{user.name}</h3>
              <p className="text-text-gray/60">{user.position || 'Sin puesto'}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-text-gray/50">Empleado</p>
              <p className="font-medium text-text-gray">#{user.employeeNumber}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-text-gray/50">Estatus</p>
              <Badge variant={user.status === 'active' ? 'success' : 'outline'}>{user.status === 'active' ? 'Activo' : (user.status || 'Inactivo')}</Badge>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-text-gray/50">Rol</p>
              <p className="font-medium text-text-gray flex items-center gap-1">
                {roleDef?.name || user.role} {user.protected && <Shield className="w-3 h-3 text-blue-500" />}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-text-gray/50">Creación</p>
              <p className="font-medium text-text-gray">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</p>
            </div>
            <div className="col-span-2">
              <p className="text-xs font-bold uppercase tracking-wider text-text-gray/50">Contacto</p>
              <p className="font-medium text-text-gray">{user.email || 'Sin correo'}</p>
              <p className="font-medium text-text-gray">{user.phone || 'Sin teléfono'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RolesModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { systemRoles, updateSystemRole, logAction } = useStore();
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  
  // Modules to show in matrix
  const modules = ['Productos', 'Inventario', 'Pedidos', 'Pagos', 'Envios', 'Reportes', 'Usuarios'];
  const actions = ['view', 'create', 'edit', 'delete', 'export'] as const;

  useEffect(() => {
    if (isOpen && systemRoles.length > 0 && !selectedRoleId) {
      setSelectedRoleId(systemRoles[0].id);
    }
  }, [isOpen, systemRoles]);

  if (!isOpen) return null;

  const role = systemRoles.find(r => r.id === selectedRoleId);

  const togglePermission = (mod: string, action: string) => {
    if (!role || role.protected) return;
    
    const newPerms = { ...role.permissions };
    if (!newPerms[mod]) newPerms[mod] = [];
    
    if (newPerms[mod].includes(action as any)) {
      newPerms[mod] = newPerms[mod].filter(a => a !== action);
    } else {
      newPerms[mod] = [...newPerms[mod], action as any];
    }
    
    updateSystemRole(role.id, { permissions: newPerms });
    logAction('Permisos actualizados', 'Roles', `Se actualizaron permisos del rol ${role.name}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl flex flex-col h-[85vh] animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-soft-gray shrink-0">
          <div>
            <h2 className="text-xl font-bold text-text-gray">Administración de Roles y Permisos</h2>
            <p className="text-sm text-text-gray/60 mt-1">Configura qué módulos y acciones puede realizar cada rol del sistema.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-soft-gray/10 rounded-full transition"><X className="w-5 h-5 text-text-gray/50" /></button>
        </div>
        
        <div className="flex-1 flex overflow-hidden">
           {/* Sidebar Roles */}
           <div className="w-1/3 border-r border-soft-gray bg-soft-gray/5 overflow-y-auto p-4 space-y-2">
              {systemRoles.map(r => (
                 <button 
                   key={r.id}
                   onClick={() => setSelectedRoleId(r.id)}
                   className={`w-full text-left p-3 rounded-xl transition border text-sm ${selectedRoleId === r.id ? 'bg-white border-primary shadow-sm ring-1 ring-primary/20' : 'bg-transparent border-transparent hover:bg-soft-gray/10 text-text-gray/80 hover:text-text-gray'}`}
                 >
                   <div className="font-bold flex items-center gap-2">
                     {r.name}
                     {r.protected && <Shield className="w-3 h-3 text-blue-500" />}
                   </div>
                   <div className="text-xs mt-1 truncate opacity-70">{r.description}</div>
                 </button>
              ))}
           </div>
           
           {/* Matrix Editor */}
           <div className="flex-1 overflow-y-auto p-6 bg-white">
              {role ? (
                 <div>
                    <div className="mb-6">
                      <h3 className="text-lg font-bold text-text-gray flex items-center gap-2">
                        {role.name}
                        {role.protected && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Protegido</span>}
                      </h3>
                      <p className="text-sm text-text-gray/60 mt-1">{role.description}</p>
                      {role.protected && (
                         <div className="mt-3 p-3 bg-blue-50 text-blue-700 text-sm rounded-xl border border-blue-100">
                            Este rol tiene acceso global implícito y no puede ser modificado.
                         </div>
                      )}
                    </div>

                    <div className="border border-soft-gray rounded-xl overflow-x-auto">
                       <table className="w-full text-left text-sm border-collapse">
                          <thead className="bg-soft-gray/10">
                            <tr>
                              <th className="px-4 py-3 border-b border-soft-gray/40 text-text-gray/60 font-bold uppercase text-xs">Módulo</th>
                              <th className="px-4 py-3 border-b border-soft-gray/40 text-text-gray/60 font-bold uppercase text-xs text-center">Ver</th>
                              <th className="px-4 py-3 border-b border-soft-gray/40 text-text-gray/60 font-bold uppercase text-xs text-center">Crear</th>
                              <th className="px-4 py-3 border-b border-soft-gray/40 text-text-gray/60 font-bold uppercase text-xs text-center">Editar</th>
                              <th className="px-4 py-3 border-b border-soft-gray/40 text-text-gray/60 font-bold uppercase text-xs text-center">Eliminar</th>
                              <th className="px-4 py-3 border-b border-soft-gray/40 text-text-gray/60 font-bold uppercase text-xs text-center">Exportar</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-soft-gray/20">
                             {modules.map(mod => {
                               const perms = role.permissions[mod] || [];
                               return (
                                 <tr key={mod} className="hover:bg-soft-gray/5">
                                   <td className="px-4 py-3 font-medium text-text-gray">{mod}</td>
                                   {actions.map(act => (
                                     <td key={act} className="px-4 py-3 text-center">
                                       <button 
                                         disabled={role.protected}
                                         onClick={() => togglePermission(mod, act)}
                                         className={`w-5 h-5 rounded flex items-center justify-center mx-auto transition ${role.protected ? 'opacity-50 cursor-not-allowed bg-primary text-white' : perms.includes(act) ? 'bg-primary text-white hover:bg-primary/90' : 'bg-soft-gray/20 text-transparent hover:bg-soft-gray/40 hover:text-text-gray/30'} border ${perms.includes(act) || role.protected ? 'border-primary' : 'border-soft-gray/40'}`}
                                       >
                                         <span className="text-[10px] font-bold">✓</span>
                                       </button>
                                     </td>
                                   ))}
                                 </tr>
                               );
                             })}
                          </tbody>
                       </table>
                    </div>
                 </div>
              ) : (
                <div className="flex items-center justify-center h-full text-text-gray/40">
                   Selecciona un rol para ver y editar sus permisos.
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
