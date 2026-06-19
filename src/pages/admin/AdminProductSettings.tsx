import React, { useState } from 'react';
import { useStore } from '@/StoreContext';
import { Settings, Tag, Layers, Droplets, BookOpen, Star, AlertCircle, Search, Edit, Trash2 } from 'lucide-react';
import { Button, Input, Badge } from '@/components/ui';
import { ProductSettingItem, ProductSettingsData } from '@/types';
import { ProductSettingsModal } from './ProductSettingsModal';

export function AdminProductSettings() {
  const { productSettings, updateProductSettings, currentUser, products, logAction } = useStore();
  const [activeTab, setActiveTab] = useState<'categories' | 'brands' | 'sizes' | 'colors' | 'attributes'>('categories');
  const [activeSubTab, setActiveSubTab] = useState<keyof ProductSettingsData>('materials');
  const [search, setSearch] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ProductSettingItem | null>(null);
  const [currentType, setCurrentType] = useState<keyof ProductSettingsData>('categories');

  const canEdit = currentUser && ['super_admin', 'commercial_admin', 'inventory_manager'].includes(currentUser.role);

  const getItems = (type: keyof ProductSettingsData) => {
    return productSettings[type] || [];
  };

  const handleOpenModal = (type: keyof ProductSettingsData, item: ProductSettingItem | null = null) => {
    if (!canEdit) return;
    setCurrentType(type);
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleToggleStatus = (type: keyof ProductSettingsData, item: ProductSettingItem) => {
    if (!canEdit) return;
    
    // Warning logic handled inside modal or here.
    // If it's used, we should warn but allow deactivate
    const isUsed = isItemUsed(type, item);
    
    const newStatus = item.status === 'active' ? 'inactive' : 'active';
    
    if (newStatus === 'inactive' && isUsed && !window.confirm(`Este valor está siendo usado por productos existentes. Se recomienda desactivarlo en lugar de eliminarlo. ¿Deseas desactivarlo de todos modos?`)) {
      return;
    }

    const updatedItems = getItems(type).map(i => i.id === item.id ? { ...i, status: newStatus as any } : i);
    updateProductSettings({ [type]: updatedItems });
    logAction('Estado modificado', 'Configuración de productos', `Modificó estado de ${item.name || item.value} a ${newStatus}`);
  };
  
  const isItemUsed = (type: keyof ProductSettingsData, item: ProductSettingItem) => {
      // Basic check
      switch(type) {
         case 'categories': return products.some(p => p.category === item.name);
         case 'brands': return products.some(p => p.brand === item.name);
         case 'materials': return products.some(p => p.material === item.name);
         case 'sizes': return products.some(p => p.variants && p.variants.some(v => v.size === item.value));
         case 'colors': return products.some(p => p.variants && p.variants.some(v => v.color === item.name));
         default: return false; // approximate
      }
  };

  const handleDelete = (type: keyof ProductSettingsData, item: ProductSettingItem) => {
     if (!canEdit) return;
     if (isItemUsed(type, item)) {
        alert("Este valor está siendo usado por productos existentes y no puede ser eliminado. Puedes desactivarlo.");
        return;
     }
     if (window.confirm('¿Seguro que deseas eliminar este registro?')) {
        const updatedItems = getItems(type).filter(i => i.id !== item.id);
        updateProductSettings({ [type]: updatedItems });
        logAction('Registro eliminado', 'Configuración de productos', `Eliminó ${item.name || item.value}`);
     }
  };

  const currentItems = getItems(activeTab === 'attributes' ? activeSubTab : activeTab)
     .filter(i => (i.name || i.value || '').toLowerCase().includes(search.toLowerCase()))
     .sort((a, b) => (a.order || 0) - (b.order || 0));

  const tabs = [
    { id: 'categories', label: 'Categorías', icon: Layers },
    { id: 'brands', label: 'Marcas', icon: Star },
    { id: 'sizes', label: 'Tallas', icon: BookOpen },
    { id: 'colors', label: 'Colores', icon: Droplets },
    { id: 'attributes', label: 'Atributos', icon: Tag }
  ] as const;

  const subTabs: { id: keyof ProductSettingsData, label: string }[] = [
    { id: 'materials', label: 'Materiales' },
    { id: 'shoeTypes', label: 'Tipos de calzado' },
    { id: 'seasons', label: 'Temporadas' },
    { id: 'genders', label: 'Géneros' },
    { id: 'recommendedUses', label: 'Usos recomendados' },
    { id: 'commercialTags', label: 'Etiquetas comerciales' }
  ];

  return (
    <div className="p-4 md:p-8 pt-6 max-w-6xl mx-auto animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
        <div>
          <h1 className="text-2xl font-bold text-text-gray">Configuración de productos</h1>
          <p className="text-text-gray/60 mt-1 max-w-2xl">Administra los catálogos y atributos que se utilizan para describir, clasificar y personalizar los productos de la tienda virtual.</p>
        </div>
        {canEdit && (
          <Button 
            className="flex-shrink-0 shadow-sm whitespace-nowrap bg-primary hover:bg-primary-dark text-white rounded-xl"
            onClick={() => handleOpenModal(activeTab === 'attributes' ? activeSubTab : activeTab as any)}
          >
            + {activeTab === 'attributes' ? `Nuevo Atributo` : `Nuevo`}
          </Button>
        )}
      </div>

      {!canEdit && (
        <div className="mb-6 p-4 bg-yellow-50 text-yellow-800 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0" />
          <p className="text-sm font-medium">Modo solo lectura. No tienes permisos para modificar la configuración de productos.</p>
        </div>
      )}

      {/* Main Tabs */}
      <div className="flex items-center gap-2 mt-6 border-b border-soft-gray overflow-x-auto pb-px">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-3 text-sm font-bold transition-colors whitespace-nowrap flex items-center gap-2 border-b-2
              ${activeTab === t.id ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-text-gray/50 hover:text-text-gray/80 hover:bg-soft-gray/30'}
            `}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {activeTab === 'attributes' && (
           <div className="flex flex-wrap gap-2 mb-6">
              {subTabs.map(st => (
                 <button
                    key={st.id}
                    onClick={() => setActiveSubTab(st.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition ${activeSubTab === st.id ? 'bg-primary text-white' : 'bg-white border border-soft-gray text-text-gray hover:bg-bg-warm'}`}
                 >
                    {st.label}
                 </button>
              ))}
           </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-soft-gray overflow-hidden">
          <div className="p-4 border-b border-soft-gray bg-bg-warm space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-end">
              <div className="flex flex-col gap-1.5 w-full max-w-sm">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Buscar registro</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-gray/40 w-4 h-4" />
                  <Input
                    placeholder="Buscar..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 h-10 w-full rounded-xl border-soft-gray text-sm"
                  />
                </div>
              </div>
              <p className="text-sm font-medium text-text-gray/60 mb-2">{currentItems.length} registros</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-bg-warm text-text-gray uppercase text-[10px] font-bold tracking-widest">
                <tr>
                  <th className="px-6 py-4">Nombre / Valor</th>
                  {(activeTab === 'sizes' || activeTab === 'categories') && <th className="px-6 py-4 text-center">Tipo / Orden</th>}
                  {activeTab === 'colors' && <th className="px-6 py-4 text-center">Color</th>}
                  <th className="px-6 py-4 text-center">Estatus</th>
                  <th className="px-6 py-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-soft-gray/30">
                {currentItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-text-gray/50 font-medium">
                      No se encontraron resultados
                    </td>
                  </tr>
                ) : (
                  currentItems.map((item) => (
                    <tr key={item.id} className="hover:bg-bg-warm/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-text-gray">
                        {item.name || item.value}
                        {item.description && <p className="text-xs font-medium text-text-gray/50 mt-0.5">{item.description}</p>}
                      </td>
                      {(activeTab === 'sizes' || activeTab === 'categories') && (
                        <td className="px-6 py-4 text-center text-text-gray/60 font-medium">
                          {item.type && <Badge variant="outline" className="mr-2">{item.type}</Badge>}
                          Order: {item.order || '-'}
                        </td>
                      )}
                      {activeTab === 'colors' && (
                        <td className="px-6 py-4 text-center">
                          <div className="w-6 h-6 rounded-full border border-black/10 mx-auto shadow-sm" style={{ backgroundColor: item.hex || '#fff' }} title={item.hex} />
                        </td>
                      )}
                      <td className="px-6 py-4 text-center">
                        <Badge variant={item.status === 'active' ? 'success' : 'outline'}>
                          {item.status === 'active' ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {canEdit && (
                          <>
                            <button
                               onClick={() => handleToggleStatus(activeTab === 'attributes' ? activeSubTab : activeTab as any, item)}
                               className="px-2 py-1 bg-soft-gray/20 rounded hover:bg-soft-gray transition text-xs font-bold"
                            >
                               {item.status === 'active' ? 'Desactivar' : 'Activar'}
                            </button>
                            <button
                              onClick={() => handleOpenModal(activeTab === 'attributes' ? activeSubTab : activeTab as any, item)}
                              className="p-1.5 text-text-gray/60 hover:text-primary hover:bg-primary/10 rounded-lg transition"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(activeTab === 'attributes' ? activeSubTab : activeTab as any, item)}
                              className="p-1.5 text-text-gray/60 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ProductSettingsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        item={selectedItem}
        type={currentType}
      />
    </div>
  );
}
