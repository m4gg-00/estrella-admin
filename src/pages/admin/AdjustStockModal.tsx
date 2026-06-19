import React, { useState } from 'react';
import { useStore } from '@/StoreContext';
import { InventoryItem } from '@/types';
import { Button, Input } from '@/components/ui';
import { X, Save, AlertCircle } from 'lucide-react';

interface AdjustStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem;
}

export function AdjustStockModal({ isOpen, onClose, item }: AdjustStockModalProps) {
  const { setInventoryItem, addInventoryMovement, currentUser, logAction } = useStore();
  const [newStock, setNewStock] = useState(item.availableStock.toString());
  const [reason, setReason] = useState('Ajuste manual');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const reasons = [
    'Actualización manual',
    'Conteo físico',
    'Producto vendido fuera de línea',
    'Producto devuelto',
    'Producto dañado',
    'Error de captura',
    'Traspaso desde inventario físico',
    'Merma',
    'Otro'
  ];

  const handleSave = () => {
    const stockVal = parseInt(newStock);
    if (isNaN(stockVal) || stockVal < 0) {
      alert("Por favor ingresa un stock válido.");
      return;
    }

    if (stockVal === item.availableStock) {
      alert("El stock no ha cambiado.");
      return;
    }

    const diff = stockVal - item.availableStock;
    const movementType = diff > 0 ? 'stock_entry' : (reason === 'Producto dañado' ? 'damage' : 'stock_adjustment');

    const updatedItem: InventoryItem = {
      ...item,
      availableStock: stockVal,
      adjustedStock: item.adjustedStock + diff,
      status: stockVal <= 0 ? 'out_of_stock' : (stockVal <= item.minStock ? 'low_stock' : 'available'),
      lastUpdated: new Date().toISOString(),
      updatedBy: currentUser?.name || 'Sistema'
    };

    setInventoryItem(updatedItem);
    
    addInventoryMovement({
      type: movementType,
      typeLabel: diff > 0 ? 'Entrada' : 'Ajuste manual',
      productId: item.productId,
      productName: item.productName,
      sku: item.sku,
      category: item.category,
      size: item.size,
      color: item.color,
      quantity: diff,
      previousStock: item.availableStock,
      newStock: stockVal,
      reference: `AJUSTE-${Date.now().toString().slice(-6)}`,
      sourceModule: 'Ajuste manual',
      user: currentUser?.name || 'Sistema',
      reason,
      notes
    });

    logAction('Ajuste manual', 'Inventario', `Ajustó stock de ${item.sku} de ${item.availableStock} a ${stockVal}`);
    alert("Stock actualizado correctamente.");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-soft-gray bg-bg-warm">
          <h2 className="text-lg font-bold text-text-gray">Ajustar stock</h2>
          <button onClick={onClose} className="p-2 text-text-gray/50 hover:bg-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
           <div className="bg-soft-gray/10 p-3 rounded-lg flex items-start gap-3 border border-soft-gray/30">
              <div className="w-10 h-10 rounded bg-white shadow-sm flex items-center justify-center font-bold text-primary shrink-0 border border-soft-gray/50">
                 {item.size}
              </div>
              <div>
                 <p className="font-bold text-text-gray">{item.productName}</p>
                 <div className="flex text-xs text-text-gray/60 gap-3 mt-1 font-medium">
                    <span>SKU: {item.sku}</span>
                    <span>•</span>
                    <span>Color: {item.color}</span>
                 </div>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-4">
              <div className="bg-bg-warm p-3 rounded-xl border border-soft-gray">
                 <p className="text-[10px] uppercase font-bold text-text-gray/50 mb-1">Stock Actual</p>
                 <p className="text-2xl font-black text-text-gray">{item.availableStock}</p>
              </div>
              <div className="bg-primary/5 p-3 rounded-xl border border-primary/20">
                 <p className="text-[10px] uppercase font-bold text-primary/70 mb-1">Nuevo Stock *</p>
                 <Input 
                   type="number"
                   value={newStock}
                   onChange={e => setNewStock(e.target.value)}
                   className="text-lg font-black h-9 px-2 bg-white border-primary/30"
                   min="0"
                 />
              </div>
           </div>

           <div>
              <label className="block text-xs font-bold text-text-gray/70 mb-2">Motivo del ajuste *</label>
              <select 
                className="w-full rounded-xl border-[1.5px] border-soft-gray px-4 py-2.5 text-sm text-text-gray outline-none focus:border-primary bg-white hover:bg-soft-gray/10 transition-colors"
                value={reason}
                onChange={e => setReason(e.target.value)}
              >
                 {reasons.map(r => (
                    <option key={r} value={r}>{r}</option>
                 ))}
              </select>
           </div>

           <div>
              <label className="block text-xs font-bold text-text-gray/70 mb-2">Observaciones</label>
              <Input 
                 placeholder="Ej. Conteó físico realizado a las 10am"
                 value={notes}
                 onChange={e => setNotes(e.target.value)}
              />
           </div>
        </div>

        <div className="p-4 border-t border-soft-gray bg-bg-warm flex justify-end gap-3">
          <Button variant="outline" className="bg-white" onClick={onClose}>Cancelar</Button>
          <Button className="bg-primary text-white" onClick={handleSave}>
             <Save className="w-4 h-4 mr-2" /> Guardar Ajuste
          </Button>
        </div>
      </div>
    </div>
  );
}
