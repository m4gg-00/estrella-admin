import React, { useState } from 'react';
import { InventoryItem } from '@/types';
import { useStore } from '@/StoreContext';
import { AlertCircle, Save, X, ClipboardList } from 'lucide-react';
import { Input, Button } from '@/components/ui';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem;
}

export function PhysicalCountModal({ isOpen, onClose, item }: Props) {
  const { updateInventoryItem, addInventoryMovement, currentUser, logAction } = useStore();

  const [physicalStock, setPhysicalStock] = useState(item.physicalStock || 0);
  const [responsible, setResponsible] = useState(currentUser?.name || '');
  const [notes, setNotes] = useState('');

  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    setError('');

    if (physicalStock < 0) {
      setError('El conteo físico no puede ser negativo.');
      return;
    }
    if (!responsible.trim()) {
      setError('El responsable es requerido.');
      return;
    }

    const countDate = new Date().toISOString();

    updateInventoryItem(item.id, {
      physicalStock,
      lastPhysicalCountAt: countDate,
      lastUpdated: countDate,
      updatedBy: currentUser?.name || 'Sistema'
    });

    addInventoryMovement({
      id: `mov-${Date.now()}`,
      date: countDate,
      type: 'physical_count',
      productId: item.productId,
      productName: item.productName,
      variantId: item.id,
      sku: item.sku,
      quantity: physicalStock - (item.physicalStock || 0),
      reference: `CONTEO-${Date.now().toString().slice(-6)}`,
      notes: `Conteo físico realizado por ${responsible}. ${notes}`,
      user: currentUser?.name || 'Sistema'
    });
    
    logAction('Conteo físico', 'Inventario', `Conteo físico registrado para ${item.sku}`);

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-soft-gray bg-bg-warm">
          <div>
            <h2 className="text-xl font-bold text-text-gray flex items-center gap-2">
               <ClipboardList className="w-5 h-5 text-primary" /> Registrar conteo físico
            </h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-soft-gray/20 rounded-full transition-colors">
            <X className="w-5 h-5 text-text-gray/60" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          
          <div className="bg-soft-gray/10 p-4 rounded-xl mb-4">
             <p className="font-bold text-text-gray">{item.productName}</p>
             <div className="text-sm text-text-gray/70 mt-1 flex gap-3">
                <span>SKU: {item.sku}</span>
                <span>Talla: {item.size}</span>
                <span>Color: {item.color}</span>
             </div>
             {item.lastPhysicalCountAt && (
                <p className="text-xs text-text-gray/50 mt-2 pt-2 border-t border-soft-gray/30">
                   Último conteo: {new Date(item.lastPhysicalCountAt).toLocaleString()}
                </p>
             )}
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg flex items-start gap-2 mb-4 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div className="space-y-4">
             <div className="space-y-2">
               <label className="block text-sm font-medium text-text-gray">Inventario físico contado</label>
               <Input 
                 type="number" 
                 min="0"
                 className="text-lg font-bold"
                 value={physicalStock} 
                 onChange={e => setPhysicalStock(parseInt(e.target.value) || 0)}
               />
             </div>
             <div className="space-y-2">
               <label className="block text-sm font-medium text-text-gray">Responsable</label>
               <Input 
                 value={responsible} 
                 onChange={e => setResponsible(e.target.value)}
               />
             </div>
             <div className="space-y-2">
               <label className="block text-sm font-medium text-text-gray">Observaciones (opcional)</label>
               <Input 
                 value={notes} 
                 onChange={e => setNotes(e.target.value)}
                 placeholder="Ej. Diferencia por merma no registrada"
               />
             </div>
          </div>
          
          {item.ecommerceStock !== undefined && physicalStock < item.ecommerceStock && (
             <div className="bg-orange-50 p-3 rounded-lg flex items-start gap-2 mt-2">
               <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
               <p className="text-sm text-orange-800">El inventario físico es menor al stock e-commerce configurado ({item.ecommerceStock}).</p>
             </div>
          )}

        </div>

        <div className="p-4 sm:p-6 border-t border-soft-gray bg-bg-warm flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} className="bg-primary text-white flex items-center">
             <Save className="w-4 h-4 mr-2" /> Guardar Conteo
          </Button>
        </div>
      </div>
    </div>
  );
}
