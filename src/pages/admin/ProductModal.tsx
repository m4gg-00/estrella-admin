import React, { useState, useEffect, useRef } from 'react';
import { Product, ProductSettingsData, ProductSettingItem } from '@/types';
import { Button, Input, Badge } from '@/components/ui';
import { X, AlertCircle, Upload, Image as ImageIcon, ImagePlus, Star, Trash2, Camera, ExternalLink, Plus } from 'lucide-react';
import { useStore } from '@/StoreContext';
import { ProductSettingsModal } from './ProductSettingsModal';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onSave: (product: Partial<Product>) => void;
  canEdit?: boolean;
}

export function ProductModal({ isOpen, onClose, product, onSave, canEdit = true }: ProductModalProps) {
  const { productSettings } = useStore();
  const [formData, setFormData] = useState<Partial<Product>>({});
  const [initialData, setInitialData] = useState<Partial<Product>>({});
  const [error, setError] = useState('');
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  
  // Camera state
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Settings Modal State
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [settingsModalType, setSettingsModalType] = useState<keyof ProductSettingsData>('categories');

  const openSettingsModal = (type: keyof ProductSettingsData) => {
     setSettingsModalType(type);
     setSettingsModalOpen(true);
  };

  // Stop camera stream safely
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  // Close camera modal
  const handleCloseCamera = () => {
    stopCamera();
    setIsCameraOpen(false);
    setCameraError('');
  };

  // Start camera stream
  const handleOpenCamera = async () => {
    setIsCameraOpen(true);
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Prefer rear camera on mobile
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setCameraError('No se pudo acceder a la cámara. Revisa los permisos.');
    }
  };

  // Capture photo from video stream
  const handleCapturePhoto = () => {
    if (!videoRef.current) return;
    
    // Create canvas to capture current video frame
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const base64Image = canvas.toDataURL('image/jpeg', 0.8);
      
      const currentImages = formData.images || [];
      if (currentImages.length >= 8) {
        setCameraError('Límite de imágenes alcanzado (máx 8).');
        return;
      }
      
      handleChange('images', [...currentImages, base64Image]);
      handleCloseCamera();
    }
  };

  useEffect(() => {
    if (product) {
      setFormData(product);
      setInitialData(product);
    } else {
      const emptyProd = {
        name: '', brand: '', sku: '', regularPrice: 0, promotionalPrice: null,
        category: '', subcategory: '', gender: '', season: '',
        shortDescription: '', longDescription: '', material: '', soleType: '',
        recommendedUse: '', sizeRecommendation: '',
        status: 'Draft' as const, isNew: false, isFeatured: false, isBestSeller: false, isClearance: false,
        images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80'],
        variants: []
      };
      setFormData(emptyProd);
      setInitialData(emptyProd);
    }
    setError('');
    setShowCancelConfirm(false);
  }, [product, isOpen]);

  // Setup keyboard shortcut for Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isCameraOpen) {
          handleCloseCamera();
        } else if (isOpen) {
          handleClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isCameraOpen, formData, initialData]);

  // Clean up camera on unmount or modal close
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setIsCameraOpen(false);
    }
    return () => { stopCamera(); };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (field: keyof Product, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleClose = () => {
    // Check if form changed
    const hasChanges = JSON.stringify(formData) !== JSON.stringify(initialData);
    if (hasChanges) {
      setShowCancelConfirm(true);
    } else {
      onClose();
    }
  };

  const isValidImage = (file: File) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Formato no permitido. Usa JPG, PNG o WEBP.');
      return false;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('La imagen supera el tamaño máximo permitido de 3 MB.');
      return false;
    }
    return true;
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleMainImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (!isValidImage(file)) return;
    
    const currentImages = formData.images || [];
    if (currentImages.length >= 8) {
      setError('Solo puedes subir hasta 8 imágenes por producto.');
      return;
    }
    
    try {
      const base64 = await convertFileToBase64(file);
      handleChange('images', [base64, ...currentImages]);
    } catch (err) {
      setError('Error al procesar la imagen.');
    }
  };

  const handleAddProductImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setError('');
    
    const currentImages = formData.images || [];
    if (currentImages.length + files.length > 8) {
      setError('Solo puedes subir hasta 8 imágenes por producto.');
      return;
    }

    const validFiles = files.filter(isValidImage);
    if (validFiles.length === 0) return;

    try {
      const base64Images = await Promise.all(validFiles.map(convertFileToBase64));
      handleChange('images', [...currentImages, ...base64Images]);
    } catch (err) {
      setError('Error al procesar las imágenes.');
    }
  };

  const handleSetPrimaryImage = (index: number) => {
    const newImages = [...(formData.images || [])];
    const [removed] = newImages.splice(index, 1);
    newImages.unshift(removed);
    handleChange('images', newImages);
  };

  const handleRemoveProductImage = (index: number) => {
    const newImages = [...(formData.images || [])];
    newImages.splice(index, 1);
    handleChange('images', newImages);
  };

  const handleSave = () => {
    setError('');
    if (!formData.name || !formData.sku || !formData.brand || !formData.category || !formData.status) {
      setError('Por favor completa todos los campos obligatorios (*).');
      return;
    }
    if ((formData.regularPrice || 0) <= 0) {
      setError('El precio normal debe ser mayor a 0.');
      return;
    }
    if (formData.promotionalPrice && formData.promotionalPrice > (formData.regularPrice || 0)) {
      setError('El precio promocional no debe ser mayor al precio normal.');
      return;
    }
    
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-text-gray/40 backdrop-blur-sm transition-opacity">
      {/* Background overlay click handler */}
      <div className="absolute inset-0" onClick={handleClose} />
      
      {/* Modal */}
      <div className="relative w-[95vw] md:w-[90vw] lg:max-w-[1150px] bg-white h-auto max-h-[90vh] md:max-h-[85vh] rounded-2xl md:rounded-[20px] shadow-[0_12px_40px_rgba(47,58,64,0.15)] flex flex-col animate-in fade-in zoom-in-[0.96] slide-in-from-bottom-2 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-soft-gray bg-bg-warm rounded-t-2xl md:rounded-t-[20px] shrink-0">
          <div>
            <h2 className="text-xl font-bold text-text-gray">{product ? 'Editar producto' : 'Nuevo producto'}</h2>
            <p className="text-sm text-text-gray/60 mt-1">
              {product ? 'Modifica la información comercial, precios y publicación.' : 'Captura la información del producto.'}
            </p>
          </div>
          <button onClick={handleClose} className="p-2 hover:bg-soft-gray rounded-full transition text-text-gray/60 hover:text-text-gray">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-soft-gray/5 modal-body">
          {error && (
            <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100 font-medium flex items-center">
              <AlertCircle className="w-5 h-5 mr-2 shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_0.9fr] gap-6 lg:gap-8">
            <div className="space-y-8">
              <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-4 border-b border-soft-gray pb-2">Información general</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Nombre del producto *</label>
                <Input value={formData.name || ''} onChange={e => handleChange('name', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">SKU base *</label>
                <Input value={formData.sku || ''} onChange={e => handleChange('sku', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-text-gray/70">Marca *</label>
                  {canEdit && (
                    <button type="button" onClick={() => openSettingsModal('brands')} className="text-primary hover:text-primary-dark text-xs flex items-center font-bold">
                      <Plus className="w-3 h-3 mr-0.5" /> Nuevo
                    </button>
                  )}
                </div>
                <select 
                  className="w-full rounded-xl border-[1.5px] border-soft-gray px-4 py-2 text-sm text-text-gray outline-none focus:border-primary bg-white h-10 disabled:opacity-50 disabled:bg-soft-gray/20 transition-all font-medium"
                  value={formData.brand || ''} 
                  onChange={e => handleChange('brand', e.target.value)} 
                  disabled={!canEdit}
                >
                  <option value="">Seleccionar marca</option>
                  {(productSettings.brands || []).filter(b => b.status === 'active').map(b => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-text-gray/70">Categoría *</label>
                  {canEdit && (
                    <button type="button" onClick={() => openSettingsModal('categories')} className="text-primary hover:text-primary-dark text-xs flex items-center font-bold">
                      <Plus className="w-3 h-3 mr-0.5" /> Nueva
                    </button>
                  )}
                </div>
                <select 
                  className="w-full rounded-xl border-[1.5px] border-soft-gray px-4 py-2 text-sm text-text-gray outline-none focus:border-primary bg-white h-10 disabled:opacity-50 disabled:bg-soft-gray/20 transition-all font-medium"
                  value={formData.category || ''} 
                  onChange={e => handleChange('category', e.target.value)} 
                  disabled={!canEdit}
                >
                   <option value="">Seleccionar categoría</option>
                   {(productSettings.categories || []).filter(c => c.status === 'active').map(c => (
                     <option key={c.id} value={c.name}>{c.name}</option>
                   ))}
                </select>
              </div>
               <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-text-gray/70">Género</label>
                  {canEdit && (
                    <button type="button" onClick={() => openSettingsModal('genders')} className="text-primary hover:text-primary-dark text-xs flex items-center font-bold">
                      <Plus className="w-3 h-3 mr-0.5" /> Nuevo
                    </button>
                  )}
                </div>
                <select 
                  className="w-full rounded-xl border-[1.5px] border-soft-gray px-4 py-2 text-sm text-text-gray outline-none focus:border-primary bg-white h-10 disabled:opacity-50 disabled:bg-soft-gray/20 transition-all font-medium"
                  value={formData.gender || ''} 
                  onChange={e => handleChange('gender', e.target.value)} 
                  disabled={!canEdit}
                >
                   <option value="">Seleccionar género</option>
                   {(productSettings.genders || []).filter(g => g.status === 'active').map(g => (
                     <option key={g.id} value={g.name}>{g.name}</option>
                   ))}
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-text-gray/70">Material</label>
                  {canEdit && (
                    <button type="button" onClick={() => openSettingsModal('materials')} className="text-primary hover:text-primary-dark text-xs flex items-center font-bold">
                      <Plus className="w-3 h-3 mr-0.5" /> Nuevo
                    </button>
                  )}
                </div>
                <select 
                  className="w-full rounded-xl border-[1.5px] border-soft-gray px-4 py-2 text-sm text-text-gray outline-none focus:border-primary bg-white h-10 disabled:opacity-50 disabled:bg-soft-gray/20 transition-all font-medium"
                  value={formData.material || ''} 
                  onChange={e => handleChange('material', e.target.value)} 
                  disabled={!canEdit}
                >
                   <option value="">Seleccionar material</option>
                   {(productSettings.materials || []).filter(m => m.status === 'active').map(m => (
                     <option key={m.id} value={m.name}>{m.name}</option>
                   ))}
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-text-gray/70">Tipo y Temporada</label>
                </div>
                <div className="flex space-x-2">
                   <select 
                     className="w-1/2 rounded-xl border-[1.5px] border-soft-gray px-4 py-2 text-sm text-text-gray outline-none focus:border-primary bg-white h-10 disabled:opacity-50 disabled:bg-soft-gray/20 transition-all font-medium"
                     value={formData.shoeType || ''} 
                     onChange={e => setFormData({ ...formData, shoeType: e.target.value })}  
                     disabled={!canEdit}
                   >
                     <option value="">Tipo calzado</option>
                     {(productSettings.shoeTypes || []).filter(t => t.status === 'active').map(t => (
                       <option key={t.id} value={t.name}>{t.name}</option>
                     ))}
                   </select>
                   <select 
                     className="w-1/2 rounded-xl border-[1.5px] border-soft-gray px-4 py-2 text-sm text-text-gray outline-none focus:border-primary bg-white h-10 disabled:opacity-50 disabled:bg-soft-gray/20 transition-all font-medium"
                     value={formData.season || ''} 
                     onChange={e => handleChange('season', e.target.value)} 
                     disabled={!canEdit}
                   >
                     <option value="">Temporada</option>
                     {(productSettings.seasons || []).filter(s => s.status === 'active').map(s => (
                       <option key={s.id} value={s.name}>{s.name}</option>
                     ))}
                   </select>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-4 border-b border-soft-gray pb-2">Precios</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Precio normal *</label>
                <Input type="number" min="0" value={formData.regularPrice || 0} onChange={e => handleChange('regularPrice', parseFloat(e.target.value))} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Precio promocional</label>
                <Input type="number" min="0" value={formData.promotionalPrice || ''} onChange={e => handleChange('promotionalPrice', e.target.value ? parseFloat(e.target.value) : null)} disabled={!canEdit} />
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-4 border-b border-soft-gray pb-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-primary">Tallas y Stock (Variantes)</h3>
            </div>
            
            <div className="bg-bg-warm p-4 rounded-xl border border-soft-gray space-y-4">
              {(!formData.variants || formData.variants.length === 0) ? (
                 <div className="text-center py-6">
                    <p className="text-sm text-text-gray/60 mb-3">No hay variantes configuradas para este producto.</p>
                 </div>
              ) : (
                <div className="space-y-3">
                  {formData.variants.map((v, idx) => (
                    <div key={v.id || idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-white p-3 rounded-lg border border-soft-gray/50 shadow-sm relative">
                       <div className="sm:col-span-3">
                         <div className="flex items-center justify-between mb-1">
                           <label className="block text-[10px] font-bold text-text-gray/60 uppercase">Color *</label>
                           {canEdit && (
                             <button type="button" onClick={() => openSettingsModal('colors')} className="text-primary hover:text-primary-dark text-[10px] font-bold text-right ml-2 leading-none">
                               + Nuevo
                             </button>
                           )}
                         </div>
                         <select 
                           className="w-full rounded-md border border-soft-gray px-2 py-1.5 text-xs text-text-gray outline-none focus:border-primary disabled:opacity-50"
                           value={v.color || ''}
                           onChange={(e) => {
                             const newVars = [...formData.variants!];
                             newVars[idx].color = e.target.value;
                             handleChange('variants', newVars);
                           }}
                           disabled={!canEdit}
                         >
                           <option value="">Seleccionar</option>
                           {(productSettings.colors || []).filter(c => c.status === 'active').map(c => (
                             <option key={c.id} value={c.name}>{c.name}</option>
                           ))}
                         </select>
                       </div>
                       <div className="sm:col-span-3">
                         <div className="flex items-center justify-between mb-1">
                           <label className="block text-[10px] font-bold text-text-gray/60 uppercase">Talla *</label>
                           {canEdit && (
                             <button type="button" onClick={() => openSettingsModal('sizes')} className="text-primary hover:text-primary-dark text-[10px] font-bold text-right ml-2 leading-none">
                               + Nueva
                             </button>
                           )}
                         </div>
                         <select 
                           className="w-full rounded-md border border-soft-gray px-2 py-1.5 text-xs text-text-gray outline-none focus:border-primary disabled:opacity-50"
                           value={v.size || ''}
                           onChange={(e) => {
                             const newVars = [...formData.variants!];
                             newVars[idx].size = e.target.value;
                             handleChange('variants', newVars);
                           }}
                           disabled={!canEdit}
                         >
                           <option value="">Seleccionar</option>
                           {(productSettings.sizes || []).filter(s => s.status === 'active').map(s => (
                             <option key={s.id} value={s.value}>{s.value} {s.type ? `(${s.type})` : ''}</option>
                           ))}
                         </select>
                       </div>
                       <div className="sm:col-span-3">
                         <label className="block text-[10px] font-bold text-text-gray/60 uppercase mb-1">SKU Variante *</label>
                         <Input 
                           className="h-7 text-xs px-2"
                           value={v.sku || ''}
                           onChange={(e) => {
                             const newVars = [...formData.variants!];
                             newVars[idx].sku = e.target.value;
                             handleChange('variants', newVars);
                           }}
                           disabled={!canEdit}
                         />
                       </div>
                       <div className="sm:col-span-2">
                         <label className="block text-[10px] font-bold text-text-gray/60 uppercase mb-1">Stock Web *</label>
                         <Input 
                           type="number"
                           className="h-7 text-xs px-2"
                           value={v.stockWeb !== undefined ? v.stockWeb : ''}
                           onChange={(e) => {
                             const newVars = [...formData.variants!];
                             newVars[idx].stockWeb = parseInt(e.target.value) || 0;
                             if (newVars[idx].stockWeb > 0) newVars[idx].status = 'Disponible';
                             else if (newVars[idx].status === 'Disponible') newVars[idx].status = 'Agotado';
                             handleChange('variants', newVars);
                           }}
                           disabled={!canEdit}
                         />
                       </div>
                       <div className="sm:col-span-1 flex justify-end">
                          <button 
                             type="button"
                             onClick={() => {
                               const newVars = formData.variants!.filter((_, i) => i !== idx);
                               handleChange('variants', newVars);
                             }}
                             className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                             disabled={!canEdit}
                          >
                             <Trash2 className="w-4 h-4" />
                          </button>
                       </div>
                    </div>
                  ))}
                </div>
              )}
              {canEdit && (
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full text-xs font-bold border-dashed border-2 hover:bg-white"
                  onClick={() => {
                     const newVariant = {
                        id: `var-${Date.now()}`,
                        productId: formData.id || '',
                        size: '', color: '', sku: `${formData.sku || 'SKU'}-VAR`,
                        stockWeb: 0, status: 'Agotado' as any
                     };
                     handleChange('variants', [...(formData.variants || []), newVariant]);
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" /> Agregar Variante
                </Button>
              )}
            </div>
          </section>
          
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-4 border-b border-soft-gray pb-2">Descripción y Detalles</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Descripción corta</label>
                <Input value={formData.shortDescription || ''} onChange={e => handleChange('shortDescription', e.target.value)} disabled={!canEdit} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-gray/70 mb-1">Descripción larga</label>
                <textarea 
                  className="w-full rounded-xl border-1.5 border-soft-gray px-4 py-2 text-sm text-text-gray outline-none focus:border-primary resize-y min-h-[80px] disabled:opacity-50 disabled:bg-soft-gray/20"
                  value={formData.longDescription || ''} 
                  onChange={e => handleChange('longDescription', e.target.value)}
                  disabled={!canEdit}
                />
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-4 border-b border-soft-gray pb-2">Publicación</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                 <label className="block text-xs font-bold text-text-gray/70 mb-2">Estatus *</label>
                 <select 
                   className="w-full rounded-full border-[1.5px] border-soft-gray px-4 py-2 text-sm text-text-gray outline-none focus:border-primary bg-white h-[38px] disabled:opacity-50 disabled:bg-soft-gray/20"
                   value={formData.status || 'Draft'}
                   onChange={e => handleChange('status', e.target.value)}
                   disabled={!canEdit}
                 >
                   <option value="Published">Publicado</option>
                   <option value="Hidden">Oculto</option>
                   <option value="Draft">Borrador</option>
                 </select>
              </div>
              <div>
                 <label className="block text-xs font-bold text-text-gray/70 mb-2">Etiquetas Comerciales</label>
                 <div className="space-y-2">
                   <label className="flex items-center space-x-2 text-sm text-text-gray">
                     <input type="checkbox" checked={formData.isNew || false} onChange={e => handleChange('isNew', e.target.checked)} className="rounded text-primary focus:ring-primary h-4 w-4" disabled={!canEdit} />
                     <span>Nuevo Lanzamiento</span>
                   </label>
                   <label className="flex items-center space-x-2 text-sm text-text-gray">
                     <input type="checkbox" checked={formData.isFeatured || false} onChange={e => handleChange('isFeatured', e.target.checked)} className="rounded text-primary focus:ring-primary h-4 w-4" disabled={!canEdit} />
                     <span>Destacado</span>
                   </label>
                   <label className="flex items-center space-x-2 text-sm text-text-gray">
                     <input type="checkbox" checked={formData.isBestSeller || false} onChange={e => handleChange('isBestSeller', e.target.checked)} className="rounded text-primary focus:ring-primary h-4 w-4" disabled={!canEdit} />
                     <span>Más vendido</span>
                   </label>
                 </div>
              </div>
            </div>
          </section>
        </div> {/* End of left column */}

        {/* Images Right Column */}
        <div className="space-y-6">
           <div className="bg-white p-5 lg:p-6 rounded-2xl shadow-sm border border-soft-gray space-y-6 lg:sticky lg:top-0">
             <div>
               <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-1 border-b border-soft-gray pb-2">Imágenes del producto</h3>
               <p className="text-xs text-text-gray/60 leading-relaxed mb-4 mt-2">Sube fotografías del calzado y selecciona la imagen principal del catálogo.</p>
             </div>

             {/* Main Image View */}
             <div className="flex flex-col items-center">
               {formData.images && formData.images.length > 0 ? (
                 <div className="w-full relative aspect-square bg-bg-warm rounded-xl border border-soft-gray flex items-center justify-center overflow-hidden mb-3">
                   <img src={formData.images[0]} alt="Principal" className="w-full h-full object-contain" />
                   <div className="absolute top-2 right-2">
                      <Badge className="bg-accent text-white border-none shadow-sm">Principal</Badge>
                   </div>
                 </div>
               ) : (
                 <div className="w-full aspect-square bg-soft-gray/10 rounded-xl border-2 border-dashed border-soft-gray flex flex-col items-center justify-center mb-3">
                   <ImageIcon className="w-12 h-12 text-text-gray/30 mb-2" />
                   <span className="text-sm font-semibold text-text-gray/40">Sin imagen principal</span>
                 </div>
               )}
               
               {canEdit && (
                 <label className="w-full block relative cursor-pointer">
                   <div className="flex h-10 px-4 py-2 items-center justify-center rounded-full border-2 border-primary text-primary hover:bg-primary/10 font-semibold transition-colors">
                     <Upload className="w-4 h-4 mr-2" />
                     Cambiar imagen principal
                   </div>
                   <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp" className="hidden" onChange={handleMainImageChange} />
                 </label>
               )}
             </div>

             {/* Multiple Images Upload & Camera */}
             {canEdit && (
               <div className="space-y-3">
                 <div className="border-2 border-dashed border-soft-gray rounded-xl p-4 text-center hover:bg-soft-gray/5 transition relative cursor-pointer group">
                   <input type="file" multiple accept="image/png,image/jpeg,image/jpg,image/webp" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleAddProductImages} />
                   <ImagePlus className="w-8 h-8 text-text-gray/40 mx-auto mb-2 group-hover:text-primary transition" />
                   <p className="text-sm font-bold text-text-gray">Arrastra imágenes aquí<br/><span className="font-normal text-text-gray/60">o haz clic para seleccionarlas</span></p>
                   <p className="text-[10px] text-text-gray/40 mt-2 text-balance leading-relaxed">Puedes subir varias imágenes del producto. Formatos permitidos: JPG, PNG o WEBP. Máximo 3 MB. Hasta 8 imágenes.</p>
                 </div>
                 
                 <button 
                   type="button" 
                   onClick={handleOpenCamera}
                   className="w-full flex items-center justify-center p-3 rounded-xl border border-soft-gray bg-white text-text-gray font-semibold hover:bg-soft-gray/20 transition shadow-sm"
                 >
                   <Camera className="w-5 h-5 mr-2 text-primary" />
                   Tomar foto con cámara
                 </button>
               </div>
             )}

             {/* Gallery */}
             {formData.images && formData.images.length > 0 && (
               <div className="space-y-3">
                 <h4 className="text-xs font-bold uppercase tracking-wider text-text-gray/60 border-b border-soft-gray pb-2">Galería</h4>
                 <div className="grid grid-cols-2 gap-3">
                   {formData.images.map((img, idx) => (
                     <div key={idx} className="relative group rounded-lg overflow-hidden border border-soft-gray aspect-square bg-bg-warm">
                       <img src={img} alt="" className="w-full h-full object-cover" />
                       
                       {/* Overlay actions */}
                       {canEdit && (
                         <div className="absolute inset-0 bg-text-gray/80 opacity-0 group-hover:opacity-100 transition flex flex-col justify-center items-center gap-2 backdrop-blur-[2px]">
                            {idx !== 0 && (
                              <button type="button" onClick={() => handleSetPrimaryImage(idx)} className="px-3 py-1.5 bg-white/95 rounded-md text-xs font-bold text-text-gray hover:bg-white transition flex items-center shadow-sm">
                                <Star className="w-3 h-3 mr-1 text-accent fill-accent" /> Principal
                              </button>
                            )}
                            <button type="button" onClick={() => handleRemoveProductImage(idx)} className="px-3 py-1.5 bg-red-500/95 rounded-md text-xs font-bold text-white hover:bg-red-500 transition shadow-sm flex items-center">
                              <Trash2 className="w-3 h-3 mr-1" /> Eliminar
                            </button>
                         </div>
                       )}

                       {idx === 0 && (
                         <div className="absolute top-1.5 left-1.5">
                           <Badge className="bg-accent text-white border-none text-[9px] px-1.5 py-0 shadow-sm leading-tight h-4">Principal</Badge>
                         </div>
                       )}
                     </div>
                   ))}
                 </div>
               </div>
             )}
           </div>
        </div>
      </div>
    </div>

    <div className="p-4 px-6 border-t border-soft-gray bg-bg-warm flex justify-end space-x-3 shrink-0 rounded-b-2xl md:rounded-b-[20px]">
          <Button variant="ghost" onClick={handleClose} className="rounded-xl border border-soft-gray bg-white text-text-gray hover:bg-soft-gray/30 transition shadow-sm h-10 px-5">
            {canEdit ? 'Cancelar' : 'Cerrar'}
          </Button>
          {canEdit && (
            <Button onClick={handleSave} className="px-8 h-10 rounded-xl shadow-[0_4px_12px_rgba(1,142,200,0.3)] bg-primary text-white font-semibold hover:bg-primary/90 transition text-sm">Guardar cambios</Button>
          )}
        </div>
      </div>

      {showCancelConfirm && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center px-4">
           <div className="absolute inset-0 bg-text-gray/40 backdrop-blur-sm" />
           <div className="relative bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200 text-center">
             <h3 className="text-lg font-bold text-text-gray mb-2">Hay cambios sin guardar</h3>
             <p className="text-sm text-text-gray/70 mb-6">
               ¿Deseas salir sin guardar? Los cambios que hayas realizado se perderán.
             </p>
             <div className="flex space-x-3 justify-center">
               <Button variant="ghost" onClick={() => setShowCancelConfirm(false)}>Continuar editando</Button>
               <Button variant="danger" onClick={onClose} className="bg-red-500 hover:bg-red-600 shadow-[0_4px_12px_rgba(239,68,68,0.3)]">Salir sin guardar</Button>
             </div>
           </div>
        </div>
      )}

      {/* Camera Fullscreen Overlay */}
      {isCameraOpen && (
        <div className="fixed inset-0 z-[70] bg-black flex flex-col animate-in fade-in duration-200">
          <div className="p-4 flex items-center justify-between text-white bg-gradient-to-b from-black/80 to-transparent absolute top-0 w-full z-10">
            <h3 className="font-bold">Cámara del dispositivo</h3>
            <button onClick={handleCloseCamera} className="p-2 hover:bg-white/20 rounded-full transition">
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
            {cameraError ? (
              <div className="text-center p-6 text-white">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <p>{cameraError}</p>
                <Button onClick={handleOpenCamera} className="mt-4" variant="outline">Reintentar</Button>
              </div>
            ) : (
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover"
              />
            )}
          </div>
          
          {!cameraError && (
            <div className="p-6 pb-8 bg-black flex items-center justify-center shrink-0">
              <button 
                onClick={handleCapturePhoto}
                className="w-20 h-20 rounded-full bg-white border-4 border-soft-gray/20 flex flex-col items-center justify-center hover:scale-105 active:scale-95 transition-transform"
              >
                <div className="w-16 h-16 rounded-full border border-black/10 shadow-sm" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Settings Modal (for quickly adding brands, categories, etc.) */}
      <ProductSettingsModal
         isOpen={settingsModalOpen}
         onClose={() => setSettingsModalOpen(false)}
         item={null}
         type={settingsModalType}
      />
    </div>
  );
}
