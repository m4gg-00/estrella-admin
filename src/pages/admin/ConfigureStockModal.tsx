import React, { useState } from 'react';
import { InventoryItem } from '@/types';
import { useStore } from '@/StoreContext';
import { AlertCircle, Save, X } from 'lucide-react';
import { Input, Button } from '@/components/ui';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem;
}

export function ConfigureStockModal({ isOpen, onClose, item }: Props) {
  const { updateInventoryItem, addInventoryMovement, currentUser, logAction } = useStore();

  const [physicalStock, setPhysicalStock] = useState(item.physicalStock || 0);
  const [ecommerceStock, setEcommerceStock] = useState(item.ecommerceStock || 0);
  const [minStock, setMinStock] = useState(item.minStock || 0);
  const [reorderPoint, setReorderPoint] = useState(item.reorderPoint || 0);
  const [maxStock, setMaxStock] = useState(item.maxStock || 0);
  const [safetyStock, setSafetyStock] = useState(item.safetyStock || 0);
  const [notes, setNotes] = useState('');

  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');

  if (!isOpen) return null;

  const validate = () => {
    setError('');
    setWarning('');

    if (physicalStock < 0 || ecommerceStock < 0 || minStock < 0 || reorderPoint < 0 || maxStock < 0 || safetyStock < 0) {
      setError('Las cantidades no pueden ser negativas.');
      return false;
    }
    if (reorderPoint < minStock) {
      setError('El punto de reorden debe ser mayor o igual al stock mínimo.');
      return false;
    }
    if (maxStock < reorderPoint && maxStock > 0) {
      setError('El stock máximo debe ser mayor o igual al punto de reorden.');
      return false;
    }
    if (safetyStock > maxStock && maxStock > 0) {
      setError('El stock de seguridad no puede ser mayor al stock máximo.');
      return false;
    }
    if (ecommerceStock > physicalStock) {
      setWarning('Precaución: El stock para e-commerce es mayor al inventario físico.');
    }

    return true;
  };

  const handleSave = () => {
    if (!validate()) return;
    if (warning && !window.confirm(warning + ' ¿Deseas continuar?')) return;

    const availableStock = ecommerceStock - item.reservedStock;
    let status = item.status;
    
    if (availableStock <= 0) {
      status = 'out_of_stock';
    } else if (availableStock <= minStock) {
      status = 'low_stock';
    } else if (reorderPoint > 0 && availableStock <= reorderPoint) {
      status = 'reorder_suggested';
    } else if (maxStock > 0 && availableStock > maxStock) {
      status = 'excess';
    } else {
      status = 'available';
    }

    let suggestedReorderQty = 0;
    if (maxStock > 0) {
       suggestedReorderQty = Math.max(0, maxStock - availableStock);
    }

    updateInventoryItem(item.id, {
      physicalStock,
      ecommerceStock,
      availableStock,
      minStock,
      reorderPoint,
      maxStock,
      safetyStock,
      suggestedReorderQty,
      status,
      lastUpdated: new Date().toISOString(),
      updatedBy: currentUser?.name || 'Sistema'
    });

    if (item.ecommerceStock !== ecommerceStock || item.physicalStock !== physicalStock || item.minStock !== minStock || item.maxStock !== maxStock || item.reorderPoint !== reorderPoint) {
      addInventoryMovement({
        id: `mov-${Date.now()}`,
        date: new Date().toISOString(),
        type: 'stock_policy_update',
        productId: item.productId,
        productName: item.productName,
        variantId: item.id,
        sku: item.sku,
        quantity: ecommerceStock - (item.ecommerceStock || 0), // represents change in configured ecommerce stock
        reference: `CONF-STOCK-${Date.now().toString().slice(-6)}`,
        notes: `Ajuste de configuración operativa. ${notes}`,
        user: currentUser?.name || 'Sistema'
      });
      
      logAction('Configuración de stock', 'Inventario', `Configuración actualizada para ${item.sku}`);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-soft-gray bg-bg-warm">
          <div>
            <h2 className="text-xl font-bold text-text-gray">Configurar stock</h2>
            <p className="text-sm text-text-gray/60 mt-1">Define mínimos, máximos, punto de reorden e inventario.</p>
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
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg flex items-start gap-2 mb-4 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-gray">Inventario físico</label>
              <Input 
                type="number" 
                min="0"
                value={physicalStock} 
                onChange={e => setPhysicalStock(parseInt(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-gray">Stock e-commerce</label>
              <Input 
                type="number" 
                min="0"
                value={ecommerceStock} 
                onChange={e => setEcommerceStock(parseInt(e.target.value) || 0)}
                onBlur={validate}
              />
              {warning && <p className="text-xs text-orange-600 mt-1">{warning}</p>}
            </div>

            <div className="space-y-2">
               <label className="block text-sm font-medium text-text-gray">Stock mínimo</label>
               <Input 
                type="number" 
                min="0"
                value={minStock} 
                onChange={e => setMinStock(parseInt(e.target.value) || 0)}
              />
            </div>
            
            <div className="space-y-2">
               <label className="block text-sm font-medium text-text-gray">Punto de reorden</label>
               <Input 
                type="number" 
                min="0"
                value={reorderPoint} 
                onChange={e => setReorderPoint(parseInt(e.target.value) || 0)}
              />
            </div>

            <div className="space-y-2">
               <label className="block text-sm font-medium text-text-gray">Stock máximo</label>
               <Input 
                type="number" 
                min="0"
                value={maxStock} 
                onChange={e => setMaxStock(parseInt(e.target.value) || 0)}
              />
            </div>

            <div className="space-y-2">
               <label className="block text-sm font-medium text-text-gray">Stock de seguridad</label>
               <Input 
                type="number" 
                min="0"
                value={safetyStock} 
                onChange={e => setSafetyStock(parseInt(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-text-gray">Observaciones</label>
            <Input 
              value={notes} 
              onChange={e => setNotes(e.target.value)}
              placeholder="Ej. Configuración inicial para temporada"
            />
          </div>

          <div className="bg-blue-50 p-4 rounded-xl flex items-start gap-3 mt-4">
             <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
             <div className="text-sm text-blue-800">
                <p><strong>Stock disponible calculado:</strong> {ecommerceStock - item.reservedStock}</p>
                <p className="text-xs mt-1 opacity-80">(Stock e-commerce {ecommerceStock} - Reservado {item.reservedStock})</p>
             </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 border-t border-soft-gray bg-bg-warm flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} className="bg-primary text-white flex items-center">
             <Save className="w-4 h-4 mr-2" /> Guardar
          </Button>
        </div>
      </div>
    </div>
  );
}
