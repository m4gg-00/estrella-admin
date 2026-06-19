import React, { useState, useEffect } from 'react';
import { ProductSettingItem, ProductSettingsData } from '@/types';
import { Button, Input, Badge } from '@/components/ui';
import { X, Save } from 'lucide-react';
import { useStore } from '@/StoreContext';

interface ProductSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: ProductSettingItem | null;
  type: keyof ProductSettingsData;
}

export function ProductSettingsModal({ isOpen, onClose, item, type }: ProductSettingsModalProps) {
  const { productSettings, updateProductSettings, logAction } = useStore();
  const [formData, setFormData] = useState<Partial<ProductSettingItem>>({ status: 'active' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (item) {
        setFormData(item);
      } else {
        setFormData({ status: 'active' });
      }
      setError('');
    }
  }, [isOpen, item]);

  if (!isOpen) return null;

  const isSize = type === 'sizes';
  const isColor = type === 'colors';
  const hasOrder = ['categories', 'sizes', 'colors'].includes(type as string);

  const getTypeLabel = () => {
     switch(type) {
        case 'categories': return 'Categoría';
        case 'brands': return 'Marca';
        case 'sizes': return 'Talla';
        case 'colors': return 'Color';
        case 'materials': return 'Material';
        case 'shoeTypes': return 'Tipo de calzado';
        case 'seasons': return 'Temporada';
        case 'genders': return 'Género';
        case 'recommendedUses': return 'Uso recomendado';
        case 'commercialTags': return 'Etiqueta';
        default: return 'Registro';
     }
  }

  const handleSave = () => {
    // Validate
    const nameVal = isSize ? formData.value : formData.name;
    if (!nameVal || !nameVal.trim()) {
      setError(`El nombre${isSize ? ' / valor' : ''} es obligatorio.`);
      return;
    }

    // Check duplicates (only for active ones, simplified)
    const existing = productSettings[type] || [];
    const isDuplicate = existing.some(i => 
       i.id !== formData.id && 
       i.status === 'active' && 
       ((isSize && i.value?.toLowerCase() === formData.value?.toLowerCase()) || 
        (!isSize && i.name?.toLowerCase() === formData.name?.toLowerCase()))
    );

    if (isDuplicate) {
       setError(`Ya existe un registro activo con este valor.`);
       return;
    }

    if (isColor && (!formData.hex || !/^#[0-9A-Fa-f]{6}$/.test(formData.hex))) {
       setError('El código de color hexadecimal es inválido o está vacío (ej. #FFFFFF).');
       return;
    }

    let updatedList = [...existing];
    
    if (item?.id) {
       // Update
       updatedList = updatedList.map(i => i.id === item.id ? { ...i, ...formData } as ProductSettingItem : i);
       logAction('Registro editado', 'Configuración de productos', `Editó ${getTypeLabel()}: ${nameVal}`);
    } else {
       // Create
       const newId = `${type.toString().substring(0, 3)}-${Date.now()}`;
       updatedList.push({ ...formData, id: newId } as ProductSettingItem);
       logAction('Registro creado', 'Configuración de productos', `Creó ${getTypeLabel()}: ${nameVal}`);
    }

    updateProductSettings({ [type]: updatedList });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-soft-gray bg-bg-warm">
          <h2 className="text-lg font-bold text-text-gray">
            {item ? `Editar ${getTypeLabel().toLowerCase()}` : `Nueva ${getTypeLabel().toLowerCase()}`}
          </h2>
          <button onClick={onClose} className="p-2 text-text-gray/50 hover:bg-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg font-medium border border-red-100">
              {error}
            </div>
          )}

          <div>
             <label className="block text-xs font-bold text-text-gray/60 uppercase tracking-wider mb-2">
                {isSize ? 'Talla / Valor' : 'Nombre'}
             </label>
             <Input
                value={(isSize ? formData.value : formData.name) || ''}
                onChange={e => setFormData({ ...formData, [isSize ? 'value' : 'name']: e.target.value })}
                placeholder={isSize ? "Ej. 25" : "Ej. Dama"}
             />
          </div>

          {(type === 'categories' || type === 'brands') && (
            <div>
               <label className="block text-xs font-bold text-text-gray/60 uppercase tracking-wider mb-2">Descripción (Opcional)</label>
               <Input
                 value={formData.description || ''}
                 onChange={e => setFormData({ ...formData, description: e.target.value })}
               />
            </div>
          )}

          {isColor && (
             <div>
               <label className="block text-xs font-bold text-text-gray/60 uppercase tracking-wider mb-2">Código Hexadecimal</label>
               <div className="flex gap-3">
                 <Input
                   value={formData.hex || ''}
                   onChange={e => setFormData({ ...formData, hex: e.target.value })}
                   placeholder="#000000"
                   className="flex-1 font-mono"
                 />
                 <div className="w-10 h-10 rounded-lg border border-soft-gray shadow-sm shrink-0" style={{ backgroundColor: formData.hex || '#fff' }} />
               </div>
             </div>
          )}

          {isSize && (
             <div>
               <label className="block text-xs font-bold text-text-gray/60 uppercase tracking-wider mb-2">Tipo / Género</label>
               <select
                 className="w-full h-10 px-3 rounded-lg border border-soft-gray bg-white text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                 value={formData.type || ''}
                 onChange={e => setFormData({ ...formData, type: e.target.value })}
               >
                 <option value="">Selecciona tipo</option>
                 <option value="Dama">Dama</option>
                 <option value="Caballero">Caballero</option>
                 <option value="Infantil">Infantil</option>
                 <option value="Unisex">Unisex</option>
               </select>
             </div>
          )}

          {hasOrder && (
             <div>
               <label className="block text-xs font-bold text-text-gray/60 uppercase tracking-wider mb-2">Orden</label>
               <Input
                 type="number"
                 value={formData.order || ''}
                 onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                 className="w-32"
               />
             </div>
          )}

          <div>
             <label className="block text-xs font-bold text-text-gray/60 uppercase tracking-wider mb-2">Estatus</label>
             <div className="flex gap-2">
                <button
                   className={`flex-1 py-2 text-sm font-bold rounded-lg border transition ${formData.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-white text-text-gray/60 border-soft-gray hover:bg-soft-gray/20'}`}
                   onClick={() => setFormData({ ...formData, status: 'active' })}
                >
                   Activo
                </button>
                <button
                   className={`flex-1 py-2 text-sm font-bold rounded-lg border transition ${formData.status === 'inactive' ? 'bg-soft-gray text-text-gray border-transparent' : 'bg-white text-text-gray/60 border-soft-gray hover:bg-soft-gray/20'}`}
                   onClick={() => setFormData({ ...formData, status: 'inactive' })}
                >
                   Inactivo
                </button>
             </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 p-4 border-t border-soft-gray bg-bg-warm">
          <Button variant="outline" className="bg-white" onClick={onClose}>Cancelar</Button>
          <Button className="bg-primary hover:bg-primary-dark shadow-sm" onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" /> Guardar
          </Button>
        </div>
      </div>
    </div>
  );
}
