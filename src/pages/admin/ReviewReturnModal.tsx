import React, { useState } from 'react';
import { ReturnRequest, ReturnResolution, ReturnStatus } from '@/types';
import { Card, Button, Input } from '@/components/ui';
import { X, CheckCircle } from 'lucide-react';
import { useStore } from '@/StoreContext';
import { toast } from 'react-toastify';

interface ReviewReturnModalProps {
  returnReq: ReturnRequest;
  onClose: () => void;
}

export function ReviewReturnModal({ returnReq, onClose }: ReviewReturnModalProps) {
  const { updateReturnRequest, logAction, currentUser } = useStore();
  const [resolution, setResolution] = useState<ReturnResolution>('exchange_authorized');
  const [nextStep, setNextStep] = useState<ReturnStatus>('waiting_product');
  const [notes, setNotes] = useState('');

  const handleApprove = (e: React.FormEvent) => {
    e.preventDefault();

    const d = new Date().toISOString();
    updateReturnRequest(returnReq.id, {
       status: nextStep,
       resolution: resolution,
       review: {
          ...returnReq.review,
          reviewedBy: currentUser?.name || 'Sistema',
          reviewedAt: d,
          decision: 'approved',
          internalNotes: notes
       },
       history: [
          { date: d, action: `Solicitud aprobada: ${resolution}. Estatus: ${nextStep}`, user: currentUser?.name || 'Sistema' },
          ...returnReq.history
       ]
    });
    logAction('Aprobó solicitud', 'Postventa', `Solicitud ${returnReq.folio} aprobada.`);
    toast.success("Solicitud aprobada correctamente.");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <Card className="w-full max-w-md flex flex-col bg-white shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-5 border-b border-soft-gray bg-green-50">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                <CheckCircle className="w-5 h-5"/>
             </div>
             <div>
                <h2 className="text-lg font-bold tracking-tight text-green-900">Aprobar Solicitud</h2>
                <div className="text-xs text-green-800/70 font-medium">Folio: {returnReq.folio}</div>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-green-200 rounded-full text-green-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleApprove} className="p-6">
           <div className="space-y-4 font-medium text-sm text-text-gray">
              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Resolución Autorizada <span className="text-red-500">*</span></label>
                 <select className="h-10 px-3 w-full border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-green-500" value={resolution} onChange={e => setResolution(e.target.value as any)} required>
                    <option value="exchange_authorized">Cambio autorizado</option>
                    <option value="refund_authorized">Reembolso autorizado</option>
                    <option value="store_credit_authorized">Saldo a favor</option>
                 </select>
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Siguiente Paso (Estatus) <span className="text-red-500">*</span></label>
                 <select className="h-10 px-3 w-full border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-green-500" value={nextStep} onChange={e => setNextStep(e.target.value as any)} required>
                    <option value="approved">Aprobado (Preparar cambio)</option>
                    <option value="waiting_product">Esperar producto del cliente</option>
                    <option value="product_received">Registrar como producto ya recibido</option>
                    <option value="refund_pending">Pasar a reembolso pendiente</option>
                 </select>
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Notas internas</label>
                 <textarea 
                    className="w-full p-3 border border-soft-gray rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-green-500 resize-none h-20"
                    placeholder="Instrucciones para el equipo..." 
                    value={notes} 
                    onChange={e => setNotes(e.target.value)} 
                 />
              </div>

              <div>
                 <label className="block text-xs uppercase tracking-wider font-bold mb-1 opacity-70">Responsable</label>
                 <Input value={currentUser?.name || 'Sistema'} disabled className="bg-soft-gray/10" />
              </div>
           </div>

           <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="outline" className="rounded-xl border-soft-gray" onClick={onClose}>Cancelar</Button>
              <Button type="submit" variant="primary" className="rounded-xl bg-green-600 hover:bg-green-700 font-bold border-0 text-white">Aprobar Solicitud</Button>
           </div>
        </form>
      </Card>
    </div>
  );
}
