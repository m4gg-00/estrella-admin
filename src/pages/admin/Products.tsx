import React, { useState } from 'react';
import { useStore } from '@/StoreContext';
import { Product } from '@/types';
import { Card, CardContent, Input, Button, Badge } from '@/components/ui';
import { Search, Plus, Edit2, Archive, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ProductModal } from './ProductModal';

export function AdminProducts() {
  const { products, addProduct, updateProduct, deleteProduct, logAction, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const canEdit = currentUser && ['super_admin', 'commercial_admin', 'inventory_manager'].includes(currentUser.role);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = categoryFilter ? p.category === categoryFilter : true;
    return matchesSearch && matchesCat && p.status !== 'Deleted'; // we hide hard-deleted if we decided to map it to 'Deleted'
  });

  const handleOpenCreate = () => {
    if (!canEdit) {
       showToast('No tienes permisos para realizar esta acción.', 'error');
       return;
    }
    setEditingProduct(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    if (!canEdit) {
       showToast('No tienes permisos para realizar esta acción.', 'error');
       return;
    }
    setEditingProduct(p);
    setDrawerOpen(true);
  };

  const handleSaveProduct = (productData: Partial<Product>) => {
    if (editingProduct) {
      updateProduct(editingProduct.id, productData);
      logAction('Editar Producto', 'Catálogo', `Actualizó el producto: ${productData.name} (${productData.sku})`);
      showToast('Producto actualizado correctamente.');
    } else {
      const newProduct = {
        ...productData,
        id: `PROD-${Date.now()}`
      } as Product;
      addProduct(newProduct);
      logAction('Crear Producto', 'Catálogo', `Creó el producto: ${newProduct.name} (${newProduct.sku})`);
      showToast('Producto creado correctamente.');
    }
    setDrawerOpen(false);
  };

  const handleOpenDelete = (p: Product) => {
    if (!canEdit) {
       showToast('No tienes permisos para realizar esta acción.', 'error');
       return;
    }
    setProductToDelete(p);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (productToDelete) {
      deleteProduct(productToDelete.id);
      logAction('Eliminar Producto', 'Catálogo', `Archivó el producto: ${productToDelete.name} (${productToDelete.sku})`);
      showToast('Producto eliminado correctamente.');
    }
    setDeleteConfirmOpen(false);
    setProductToDelete(null);
  };

  return (
    <div className="space-y-6 relative">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-20 right-8 z-50 flex items-center p-4 rounded-lg shadow-xl animate-in fade-in slide-in-from-top-4 ${toast.type === 'success' ? 'bg-white border-l-4 border-green-500 text-text-gray' : 'bg-red-50 border-l-4 border-red-500 text-red-700'}`}>
           {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5 mr-3 text-green-500" /> : <AlertCircle className="w-5 h-5 mr-3 text-red-500" />}
           <strong className="text-sm font-semibold">{toast.message}</strong>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray display-title">Catálogo de Productos</h1>
          <p className="text-sm text-text-gray/60">Gestiona los productos visibles en la tienda e-commerce.</p>
        </div>
        {canEdit && (
          <Button onClick={handleOpenCreate} className="shrink-0 shadow-[0_4px_12px_rgba(1,142,200,0.3)]">
            <Plus className="w-5 h-5 mr-2" /> Nuevo Producto
          </Button>
        )}
      </div>

      <Card className="rounded-[18px] border border-[rgba(232,226,216,0.9)] shadow-sm bg-white overflow-hidden">
        <div className="p-4 border-b border-[rgba(232,226,216,0.9)] bg-bg-warm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end">
            <div className="flex flex-col gap-1.5 md:col-span-2 lg:col-span-1">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Buscar producto</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
                <Input 
                  placeholder="SKU, nombre, marca..." 
                  className="pl-9 h-10 border-[rgba(232,226,216,0.9)] rounded-xl text-sm w-full"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Categoría</label>
              <select 
                 className="border border-[rgba(232,226,216,0.9)] rounded-xl px-3 h-10 text-sm text-text-gray outline-none focus:border-primary bg-white w-full"
                 value={categoryFilter}
                 onChange={e => setCategoryFilter(e.target.value)}
              >
                <option value="">Todas las categorías</option>
                {Array.from(new Set(products.map(p => p.category))).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
          {(categoryFilter !== '') && (
             <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[rgba(232,226,216,0.5)]">
                <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
                {categoryFilter !== '' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Categoría: {categoryFilter}</Badge>}
                <button onClick={() => { setCategoryFilter(''); }} className="text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
                   Limpiar filtros
                </button>
             </div>
          )}
        </div>
        
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-collapse">
             <thead className="bg-bg-warm text-text-gray/60 uppercase text-[10px] font-bold tracking-widest border-b border-[rgba(232,226,216,0.9)]">
              <tr>
                <th className="p-4 font-bold border-b border-[rgba(232,226,216,0.9)]">Producto</th>
                <th className="p-4 font-bold border-b border-[rgba(232,226,216,0.9)]">SKU Base</th>
                <th className="p-4 font-bold border-b border-[rgba(232,226,216,0.9)]">Precio</th>
                <th className="p-4 font-bold border-b border-[rgba(232,226,216,0.9)]">Categoría</th>
                <th className="p-4 font-bold border-b border-[rgba(232,226,216,0.9)]">Estatus</th>
                <th className="p-4 font-bold border-b border-[rgba(232,226,216,0.9)] text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(232,226,216,0.9)] text-sm">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-soft-gray/10 transition group">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-bg-warm border border-soft-gray overflow-hidden flex-shrink-0">
                        {p.images && p.images[0] ? (
                          <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-text-gray/20">👟</div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-text-gray line-clamp-1">{p.name}</p>
                        <p className="text-xs text-text-gray/50 font-medium">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-text-gray/80 font-mono text-xs">{p.sku}</td>
                  <td className="p-4">
                    {p.promotionalPrice && p.promotionalPrice > 0 ? (
                      <div>
                        <span className="font-bold text-primary">${p.promotionalPrice.toFixed(2)}</span>
                        <span className="text-[10px] text-text-gray/40 line-through block">${p.regularPrice.toFixed(2)}</span>
                      </div>
                    ) : (
                      <span className="font-semibold text-text-gray">${p.regularPrice?.toFixed(2) || '0.00'}</span>
                    )}
                  </td>
                  <td className="p-4">
                     <span className="inline-flex px-2 py-1 bg-soft-gray/20 text-text-gray/80 rounded-md text-xs font-semibold">
                       {p.category}
                     </span>
                  </td>
                  <td className="p-4">
                    <Badge variant={p.status === 'Published' ? 'success' : 'outline'} className={p.status === 'Published' ? 'bg-green-100 text-green-800' : p.status === 'Draft' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}>
                      {p.status === 'Published' ? 'Publicado' : p.status === 'Hidden' ? 'Oculto' : 'Borrador'}
                    </Badge>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end space-x-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                       <button onClick={() => handleOpenEdit(p)} className="p-2 text-text-gray/50 hover:text-primary transition rounded-lg hover:bg-primary/10">
                         <Edit2 className="w-4 h-4" />
                       </button>
                       <button onClick={() => handleOpenDelete(p)} disabled={!canEdit} className="p-2 text-text-gray/50 hover:text-red-500 transition rounded-lg hover:bg-red-50 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-text-gray/50">
                         <Archive className="w-4 h-4" />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-12 text-center flex flex-col items-center justify-center text-text-gray/50">
               <div className="w-16 h-16 bg-soft-gray/30 rounded-full flex items-center justify-center mb-4">
                 <Search className="w-6 h-6 text-text-gray/30" />
               </div>
               <p className="font-semibold">No se encontraron productos</p>
               <p className="text-xs mt-1 max-w-sm text-center">Intenta buscar con otros términos o asegúrate de que el catálogo no esté vacío.</p>
            </div>
          )}
        </div>
      </Card>

      {/* Delete Confirm Modal */}
      {deleteConfirmOpen && productToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
           <div className="absolute inset-0 bg-text-gray/60 backdrop-blur-sm" onClick={() => setDeleteConfirmOpen(false)} />
           <div className="relative bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
             <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
               <AlertCircle className="w-6 h-6 text-red-600" />
             </div>
             <h3 className="text-xl font-bold text-text-gray mb-2">¿Eliminar producto?</h3>
             <p className="text-sm text-text-gray/70 mb-6">
               Esta acción quitará a <strong className="text-text-gray">{productToDelete.name}</strong> del catálogo administrativo. Si el producto tiene pedidos asociados, se recomienda cambiarlo a "Oculto" en lugar de eliminarlo para mantener el historial.
             </p>
             <div className="flex space-x-3 justify-end">
               <Button variant="ghost" onClick={() => setDeleteConfirmOpen(false)}>Cancelar</Button>
               <Button variant="danger" onClick={confirmDelete} className="bg-red-500 hover:bg-red-600 shadow-[0_4px_12px_rgba(239,68,68,0.3)]">Ocultar / Eliminar</Button>
             </div>
           </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <ProductModal
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        product={editingProduct}
        onSave={handleSaveProduct}
        canEdit={canEdit}
      />
    </div>
  );
}
