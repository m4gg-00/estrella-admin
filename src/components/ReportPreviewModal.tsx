import React, { useRef } from 'react';
import { X, Printer, FileDown, MessageCircle, Mail, FileSpreadsheet } from 'lucide-react';
import { Button } from './ui/Button';

interface Column {
  header: string;
  key: string;
  render?: (row: any) => React.ReactNode;
}

interface ReportPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  filters?: { label: string; value: string }[];
  summary?: { label: string; value: string | number }[];
  columns: Column[];
  data: any[];
  onExportCsv?: () => void;
  filenamePrefix?: string;
  userName?: string;
}

export function ReportPreviewModal({
  isOpen,
  onClose,
  title,
  filters = [],
  summary = [],
  columns,
  data,
  onExportCsv,
  filenamePrefix = 'reporte',
  userName = 'Administrador'
}: ReportPreviewModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    // Basic approach to print just the report content
    const printContent = contentRef.current;
    const originalContents = document.body.innerHTML;
    
    if (printContent) {
      document.body.innerHTML = printContent.innerHTML;
      window.print();
      document.body.innerHTML = originalContents;
      window.location.reload(); // Quick hack to restore React listeners after innerHTML override
    }
  };

  const currentDateTime = new Date().toLocaleString('es-MX', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  const handleDownloadPDF = () => {
    handlePrint(); // In a real app we'd use html2pdf.js or similar to generate true PDF
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(`Hola, te comparto el ${title} generado el ${currentDateTime}. Descarga el PDF y adjúntalo.`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(`${title} - ${currentDateTime}`);
    const body = encodeURIComponent(`Adjunto el ${title} generado el ${currentDateTime}.`);
    window.open(`mailto:?subject=${subject}&body=${body}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-center items-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-bg-light w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden border border-soft-gray/50">
        
        {/* Header */}
        <div className="p-4 border-b border-soft-gray/50 flex justify-between items-center bg-white">
          <div>
            <h2 className="text-xl font-bold font-serif text-text-dark">Vista previa del reporte</h2>
            <p className="text-sm text-text-gray">{title}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-soft-gray/20 rounded-full transition-colors text-text-gray">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-3 bg-soft-gray/10 border-b border-soft-gray/50 flex flex-wrap gap-2 justify-center sm:justify-start">
          <Button variant="outline" className="h-9 text-xs rounded-xl bg-white" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" /> Imprimir
          </Button>
          <Button variant="outline" className="h-9 text-xs rounded-xl bg-white" onClick={handleDownloadPDF}>
            <FileDown className="w-4 h-4 mr-2" /> Descargar PDF
          </Button>
          <Button variant="outline" className="h-9 text-xs rounded-xl bg-white text-emerald-600 border-emerald-200 hover:bg-emerald-50" onClick={handleWhatsApp}>
            <MessageCircle className="w-4 h-4 mr-2" /> WhatsApp
          </Button>
          <Button variant="outline" className="h-9 text-xs rounded-xl bg-white" onClick={handleEmail}>
            <Mail className="w-4 h-4 mr-2" /> Correo
          </Button>
          {onExportCsv && (
            <Button variant="outline" className="h-9 text-xs rounded-xl bg-white" onClick={onExportCsv}>
              <FileSpreadsheet className="w-4 h-4 mr-2" /> Exportar CSV
            </Button>
          )}
        </div>

        {/* Scrollable Preview Area */}
        <div className="flex-1 overflow-auto p-4 sm:p-8 bg-soft-gray/5">
          {data.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-soft-gray/50 shadow-sm">
               <FileDown className="w-12 h-12 text-soft-gray mx-auto mb-4" />
               <h3 className="text-lg font-bold text-text-dark mb-2">Reporte vacío</h3>
               <p className="text-text-gray text-sm">No hay información para generar este reporte con los filtros seleccionados.</p>
            </div>
          ) : (
            <div 
              ref={contentRef} 
              className="bg-white rounded-xl border border-soft-gray/50 shadow-sm p-8 print:p-0 print:border-none print:shadow-none mx-auto max-w-4xl"
              style={{ minHeight: '800px' }}
            >
              {/* Report Document Header */}
              <div className="flex justify-between items-start mb-8 pb-4 border-b-2 border-primary/20">
                <div>
                  <h1 className="text-2xl font-bold font-serif text-text-dark uppercase tracking-wide">ZAPATERÍA ESTRELLA</h1>
                  <p className="text-text-gray mt-1 font-medium">{title}</p>
                </div>
                <div className="text-right text-xs text-text-gray/80 space-y-1">
                  <p><strong>Fecha generación:</strong> {currentDateTime}</p>
                  <p><strong>Generado por:</strong> {userName}</p>
                </div>
              </div>

              {/* Filters */}
              {filters.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xs font-bold text-text-gray/60 uppercase tracking-widest mb-2">Filtros aplicados</h3>
                  <div className="flex flex-wrap gap-2">
                    {filters.map((f, i) => (
                      <div key={i} className="text-xs bg-bg-warm px-2 py-1 flex items-center border border-soft-gray/50">
                        <span className="font-semibold mr-1">{f.label}:</span> {f.value}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Summary */}
              {summary.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xs font-bold text-text-gray/60 uppercase tracking-widest mb-3">Resumen</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {summary.map((s, i) => (
                      <div key={i} className="p-3 bg-soft-gray/5 border border-soft-gray/30 rounded-lg text-center">
                        <div className="text-xl font-bold text-text-dark mb-1">{s.value}</div>
                        <div className="text-[10px] text-text-gray uppercase tracking-wider font-semibold">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Data Table */}
              <div className="mb-8">
                <h3 className="text-xs font-bold text-text-gray/60 uppercase tracking-widest mb-3">Detalle</h3>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-soft-gray">
                      {columns.map((c, i) => (
                        <th key={i} className="py-2 px-1 font-bold text-text-gray/80 uppercase tracking-wider bg-soft-gray/5">{c.header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((row, i) => (
                      <tr key={i} className="border-b border-soft-gray/50 hover:bg-soft-gray/5">
                        {columns.map((c, j) => (
                          <td key={j} className="py-2 px-1 text-text-gray">
                            {c.render ? c.render(row) : row[c.key]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Footer */}
              <div className="pt-8 border-t border-soft-gray mt-12 text-center text-[10px] text-text-gray/60 flex justify-between">
                <span>ZAPATERÍA ESTRELLA - Sistema de Gestión</span>
                <span>Página 1</span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          #print-content, #print-content * {
            visibility: visible;
          }
          #print-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          @page { margin: 1cm; }
        }
      `}} />
    </div>
  );
}
