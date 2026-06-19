import React, { useState } from 'react';
import { ReturnRequest } from '@/types';
import { Card, Button } from '@/components/ui';
import { X, CheckSquare, XCircle } from 'lucide-react';
import { useStore } from '@/StoreContext';
import { toast } from 'react-toastify';

interface CloseReturnModalProps {
  returnReq: ReturnRequest;
  onClose: () => void;
}

export function CloseReturnModal({ returnReq, onClose }: CloseReturnModalProps) {
  const { updateReturnRequest, logAction, currentUser } = useStore();

  const handleClose = () => {
    if (returnReq.status === 'refund_pending') {
      return toast.error("No se puede cerrar: hay un reembolso pendiente.");
    }
    if (returnReq.incident && returnReq.incident.status !== 'resolved') {
      return toast.error("No se puede cerrar: hay una incidencia activa sin resolver.");
    }

    const d = new Date().toISOString();
    updateReturnRequest(returnReq.id, {
       status: 'closed',
       history: [
          { date: d, action: `Solicitud cerrada`, user: currentUser?.name || 'Sistema' },
          ...returnReq.history
       ]
    });
    logAction('Cerró solicitud', 'Postventa', `Solicitud ${returnReq.folio} cerrada.`);
    toast.success("Solicitud cerrada correctamente.");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <Card className="w-full max-w-sm flex flex-col bg-white shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="p-6 text-center">
           <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center text-stone-600 mx-auto mb-4">
              <CheckSquare className="w-8 h-8"/>
           </div>
           <h2 className="text-xl font-bold tracking-tight text-accent mb-2">Cerrar Solicitud</h2>
           <p className="text-sm text-text-gray/70 mb-6">
              Estás a punto de cerrar la solicitud <strong>{returnReq.folio}</strong>. Asegúrate de que todos los procesos hayan concluido.
           </p>

           <div className="flex gap-3 justify-center">
              <Button type="button" variant="outline" className="rounded-xl border-soft-gray w-full" onClick={onClose}>Cancelar</Button>
              <Button type="button" variant="primary" className="rounded-xl bg-stone-800 hover:bg-stone-900 font-bold w-full" onClick={handleClose}>Confirmar</Button>
           </div>
        </div>
      </Card>
    </div>
  );
}

export function RejectReturnModal({ returnReq, onClose }: CloseReturnModalProps) {
  const { updateReturnRequest, logAction, currentUser } = useStore();
  const [reason, setReason] = useState('Fuera del periodo permitido');
  const [notes, setNotes] = useState('');

  const reasons = [
    'Fuera del periodo permitido',
    'Producto usado o dañado por cliente',
    'Producto sin empaque original',
    'Producto en liquidación sin cambio',
    'No cumple políticas de devolución',
    'Solicitud duplicada',
    'Otro'
  ];

  const handleReject = (e: React.FormEvent) => {
    e.preventDefault();
    const d = new Date().toISOString();
    updateReturnRequest(returnReq.id, {
       status: 'rejected',
       resolution: 'rejected',
       review: {
          ...returnReq.review,
          reviewedBy: currentUser?.name || 'Sistema',
          reviewedAt: d,
          decision: 'rejected',
          rejectionReason: reason,
          internalNotes: notes
       },
       history: [
          { date: d, action: `Solicitud rechazada: ${reason}`, user: currentUser?.name || 'Sistema' },
          ...returnReq.history
       ]
    });
    logAction('Rechazó solicitud', 'Postventa', `Solicitud ${returnReq.folio} rechazada.`);
    toast.success("Solicitud rechazada.");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <Card className="w-full max-w-md flex flex-col bg-white shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-5 border-b border-soft-gray bg-red-50">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                <XCircle className="w-5 h-5"/>
             </div>
             <div>
                <h2 className="text-lg font-bold tracking-tight text-red-900">Rechazar Solicitud</h2>
                <div className="text-xs text-red-800/70 font-medium">Folio: {returnReq.folio}</div>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-red-200 rounded-full text-red-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleReject} className="p-6">
           <div className="space-y-4 font-medium text-sm text-text-gray">
              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Motivo de rechazo <span className="text-red-500">*</span></label>
                 <select className="h-10 px-3 w-full border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-red-500" value={reason} onChange={e => setReason(e.target.value)} required>
                    {reasons.map(t => <option key={t} value={t}>{t}</option>)}
                 </select>
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Notas internas</label>
                 <textarea 
                    className="w-full p-3 border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-red-500 resize-none h-20"
                    placeholder="Detalles..." 
                    value={notes} 
                    onChange={e => setNotes(e.target.value)} 
                 />
              </div>
           </div>

           <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="outline" className="rounded-xl border-soft-gray" onClick={onClose}>Cancelar</Button>
              <Button type="submit" variant="primary" className="rounded-xl bg-red-600 hover:bg-red-700 font-bold">Rechazar</Button>
           </div>
        </form>
      </Card>
    </div>
  );
}
