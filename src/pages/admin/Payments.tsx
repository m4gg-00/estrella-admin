import React, { useState, useMemo } from 'react';
import { useStore } from '@/StoreContext';
import { Card, Input, Button, Badge, MetricCard } from '@/components/ui';
import { Search, Eye, Download, CreditCard, Plus, FileText, ChevronDown, FilterX } from 'lucide-react';
import { ReportPreviewModal } from '@/components/ReportPreviewModal';
import { Payment, Order } from '@/types';
import { PaymentModal } from './PaymentModal';
import { ManualPaymentModal } from './ManualPaymentModal';

export function AdminPayments() {
  const { payments, orders, currentUser, logAction } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [gatewayFilter, setGatewayFilter] = useState('');
  const [reconciledFilter, setReconciledFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [showReportMenu, setShowReportMenu] = useState(false);
  const [previewConfig, setPreviewConfig] = useState<any>(null);

  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  // Example permission logic:
  const canEdit = currentUser?.role === 'super_admin' || currentUser?.role === 'commercial_admin';
  const canExport = canEdit || currentUser?.role === 'view_only' || currentUser?.role === 'order_manager';

  const filtered = useMemo(() => {
    return payments.filter(p => {
      const searchTarget = searchTerm.toLowerCase();
      const matchSearch =
        p.reference.toLowerCase().includes(searchTarget) ||
        p.transactionId?.toLowerCase().includes(searchTarget) ||
        p.orderFolio?.toLowerCase().includes(searchTarget) ||
        p.customer.name.toLowerCase().includes(searchTarget) ||
        p.customer.phone.toLowerCase().includes(searchTarget) ||
        p.customer.email.toLowerCase().includes(searchTarget);

      const matchStatus = statusFilter ? p.status === statusFilter : true;
      const matchMethod = methodFilter ? p.method === methodFilter : true;
      const matchGateway = gatewayFilter ? p.gateway === gatewayFilter : true;
      const matchReconciled = reconciledFilter ? 
        (reconciledFilter === 'true' ? p.reconciled : !p.reconciled) : true;

      let matchDate = true;
      const paymentTime = new Date(p.paidAt || p.createdAt).getTime();
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      
      if (dateFilter === 'today') {
        matchDate = paymentTime >= todayStart;
      } else if (dateFilter === 'yesterday') {
        const yesterdayStart = todayStart - 86400000;
        matchDate = paymentTime >= yesterdayStart && paymentTime < todayStart;
      } else if (dateFilter === 'last7') {
        matchDate = paymentTime >= todayStart - 7 * 86400000;
      } else if (dateFilter === 'last30') {
        matchDate = paymentTime >= todayStart - 30 * 86400000;
      } else if (dateFilter === 'thisMonth') {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
        matchDate = paymentTime >= monthStart;
      } else if (dateFilter === 'custom') {
        if (startDate) {
           const start = new Date(startDate).getTime();
           matchDate = matchDate && (paymentTime >= start);
        }
        if (endDate) {
           const end = new Date(endDate).getTime() + 86400000;
           matchDate = matchDate && (paymentTime < end);
        }
      }

      return matchSearch && matchStatus && matchMethod && matchGateway && matchReconciled && matchDate;
    });
  }, [payments, searchTerm, statusFilter, methodFilter, gatewayFilter, reconciledFilter, dateFilter, startDate, endDate]);

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setMethodFilter('');
    setGatewayFilter('');
    setReconciledFilter('');
    setDateFilter('all');
    setStartDate('');
    setEndDate('');
  };

  const downloadCSV = (filename: string, headers: string[], rows: any[][]) => {
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.map(cell => `"${cell || ''}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportFilteredPayments = () => {
    if(!filtered.length) return;
    const headers = [
      'Referencia', 'ID transacción', 'Pedido', 'Cliente', 'Teléfono', 'Correo',
      'Método de pago', 'Pasarela', 'Monto', 'Moneda', 'Estatus', 'Conciliado',
      'Fecha creación', 'Fecha pago', 'Fecha expiración', 'Reembolso', 'Notas'
    ];
    const rows = filtered.map(p => [
      p.reference, p.transactionId || '', p.orderFolio || p.orderId, p.customer.name, p.customer.phone, p.customer.email,
      p.methodLabel, p.gatewayLabel, p.amount.toString(), p.currency, p.statusLabel, p.reconciled ? 'Sí' : 'No',
      new Date(p.createdAt).toLocaleString('es-MX'), p.paidAt ? new Date(p.paidAt).toLocaleString('es-MX') : '',
      p.expiresAt ? new Date(p.expiresAt).toLocaleString('es-MX') : '', p.refund?.amount.toString() || '', p.notes || ''
    ]);
    
    setPreviewConfig({
      title: 'Reporte de Pagos',
      filenamePrefix: 'pagos_filtrados_zapateria_estrella',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
         const obj: any = {};
         headers.forEach((h, i) => obj[h] = r[i]);
         return obj;
      }),
      onExportCsv: () => downloadCSV("pagos_filtrados_zapateria_estrella.csv", headers, rows)
    });

    setShowReportMenu(false);
  };

  const exportGeneralPaymentsReport = () => {
    const pms = filtered.length > 0 ? filtered : payments;
    const totalPayments = pms.length;
    const totalCollected = pms.filter(p => ['paid', 'partial_refund'].includes(p.status)).reduce((acc, p) => acc + p.amount, 0);
    const paidCount = pms.filter(p => p.status === 'paid').length;
    const pendingCount = pms.filter(p => p.status === 'pending').length;
    const rejectedCount = pms.filter(p => p.status === 'rejected').length;
    const expiredCount = pms.filter(p => p.status === 'expired').length;
    const refundedCount = pms.filter(p => p.refund).length;
    const chargebackCount = pms.filter(p => p.status === 'chargeback').length;
    const reconciledAmount = pms.filter(p => p.reconciled).reduce((acc, p) => acc + p.amount, 0);
    const unReconciledAmount = pms.filter(p => !p.reconciled).reduce((acc, p) => acc + p.amount, 0);

    const headers = ['Periodo', 'Total de pagos', 'Total cobrado', 'Pagos confirmados', 'Pagos pendientes', 'Pagos rechazados', 'Pagos expirados', 'Reembolsos', 'Contracargos', 'Monto conciliado', 'Monto sin conciliar'];
    const rows = [[dateFilter, totalPayments.toString(), totalCollected.toFixed(2), paidCount.toString(), pendingCount.toString(), rejectedCount.toString(), expiredCount.toString(), refundedCount.toString(), chargebackCount.toString(), reconciledAmount.toFixed(2), unReconciledAmount.toFixed(2)]];
    
    setPreviewConfig({
      title: 'Reporte de Pagos',
      filenamePrefix: 'reporte_general_pagos_zapateria_estrella',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
         const obj: any = {};
         headers.forEach((h, i) => obj[h] = r[i]);
         return obj;
      }),
      onExportCsv: () => downloadCSV("reporte_general_pagos_zapateria_estrella.csv", headers, rows)
    });

    setShowReportMenu(false);
  };

  const exportPaymentsByMethodReport = () => {
    const pms = filtered.length > 0 ? filtered : payments;
    const methods = Array.from(new Set(pms.map(p => p.methodLabel)));
    const totalAllAmount = pms.reduce((a, b) => a + b.amount, 0) || 1; // avoid div by 0

    const rows = methods.map(m => {
       const mPmts = pms.filter(p => p.methodLabel === m);
       const mTotal = mPmts.reduce((sum, p) => sum + p.amount, 0);
       const mPaid = mPmts.filter(p => ['paid', 'partial_refund'].includes(p.status)).reduce((sum, p) => sum + p.amount, 0);
       const mPending = mPmts.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
       const mRej = mPmts.filter(p => p.status === 'rejected').reduce((sum, p) => sum + p.amount, 0);
       return [m, mPmts.length.toString(), mTotal.toFixed(2), mPaid.toFixed(2), mPending.toFixed(2), mRej.toFixed(2), mPmts.length ? (mTotal / mPmts.length).toFixed(2) : '0', ((mTotal / totalAllAmount) * 100).toFixed(2) + '%'];
    });

    const headers = ['Método de pago', 'Número de pagos', 'Monto total', 'Monto pagado', 'Monto pendiente', 'Monto rechazado', 'Ticket promedio', 'Porcentaje de participación'];
    setPreviewConfig({
      title: 'Reporte de Pagos por Método',
      filenamePrefix: 'reporte_pagos_por_metodo',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
        const obj: any = {};
        headers.forEach((h, i) => obj[h] = r[i]);
        return obj;
      }),
      onExportCsv: () => downloadCSV("reporte_pagos_por_metodo_zapateria_estrella.csv", headers, rows)
    });
    logAction('Visualizar', 'Pagos', `Administrador ${currentUser?.name} vio preview de reporte de pagos por método.`);
    setShowReportMenu(false);
  };

  const exportPaymentsByGatewayReport = () => {
    const pms = filtered.length > 0 ? filtered : payments;
    const gateways = Array.from(new Set(pms.map(p => p.gatewayLabel)));
    const totalAllAmount = pms.reduce((a, b) => a + b.amount, 0) || 1;

    const rows = gateways.map(g => {
       const gPmts = pms.filter(p => p.gatewayLabel === g);
       const gTotal = gPmts.reduce((sum, p) => sum + p.amount, 0);
       const gPaid = gPmts.filter(p => p.status === 'paid').length;
       const gPend = gPmts.filter(p => p.status === 'pending').length;
       const gRej = gPmts.filter(p => p.status === 'rejected').length;
       const gRef = gPmts.filter(p => p.status === 'refunded' || p.status === 'partial_refund').length;
       const gCb = gPmts.filter(p => p.status === 'chargeback').length;
       
       return [g, gPmts.length.toString(), gTotal.toFixed(2), gPaid.toString(), gPend.toString(), gRej.toString(), gRef.toString(), gCb.toString(), ((gTotal / totalAllAmount) * 100).toFixed(2) + '%'];
    });

    const headers = ['Pasarela', 'Número de pagos', 'Monto total', 'Pagados', 'Pendientes', 'Rechazados', 'Reembolsados', 'Contracargos', 'Porcentaje de participación'];
    setPreviewConfig({
      title: 'Reporte de Pagos por Pasarela',
      filenamePrefix: 'reporte_pagos_por_pasarela',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
        const obj: any = {};
        headers.forEach((h, i) => obj[h] = r[i]);
        return obj;
      }),
      onExportCsv: () => downloadCSV("reporte_pagos_por_pasarela_zapateria_estrella.csv", headers, rows)
    });
    logAction('Visualizar', 'Pagos', `Administrador ${currentUser?.name} vio preview de reporte de pagos por pasarela.`);
    setShowReportMenu(false);
  };

  const exportPaymentsByStatusReport = () => {
     const pms = filtered.length > 0 ? filtered : payments;
     const statuses = Array.from(new Set(pms.map(p => p.statusLabel)));
     const totalCount = pms.length || 1;

     const rows = statuses.map(s => {
       const sPmts = pms.filter(p => p.statusLabel === s);
       const sTotal = sPmts.reduce((sum, p) => sum + p.amount, 0);
       return [s, sPmts.length.toString(), sTotal.toFixed(2), ((sPmts.length / totalCount) * 100).toFixed(2) + '%'];
     });

     const headers = ['Estatus', 'Número de pagos', 'Monto total', 'Porcentaje'];
     setPreviewConfig({
      title: 'Reporte de Pagos por Estatus',
      filenamePrefix: 'reporte_pagos_por_estatus',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
        const obj: any = {};
        headers.forEach((h, i) => obj[h] = r[i]);
        return obj;
      }),
      onExportCsv: () => downloadCSV("reporte_pagos_por_estatus_zapateria_estrella.csv", headers, rows)
     });
     logAction('Visualizar', 'Pagos', `Administrador ${currentUser?.name} vio preview de reporte de pagos por estatus.`);
     setShowReportMenu(false);
  };

  const exportPaymentReconciliationReport = () => {
    const pms = filtered.length > 0 ? filtered : payments;
    
    const states = ['Conciliados', 'No conciliados'];
    const rows = states.map(st => {
      const isReconciled = st === 'Conciliados';
      const sPmts = pms.filter(p => p.reconciled === isReconciled && p.status !== 'pending' && p.status !== 'cancelled' && p.status !== 'rejected');
      const sTotal = sPmts.reduce((sum, p) => sum + p.amount, 0);
      const mainMethods = Array.from(new Set(sPmts.map(p => p.methodLabel))).join(' | ');
      const mainGateways = Array.from(new Set(sPmts.map(p => p.gatewayLabel))).join(' | ');
      // Assuming a fake "last reconciliation date" could be derived from paidAt if we tracked it, using paidAt for demo
      const lastDates = sPmts.map(p => p.paidAt).sort().filter(Boolean);
      const lastDateStr = lastDates.length ? new Date(lastDates[lastDates.length - 1]!).toLocaleDateString('es-MX') : 'N/A';
      
      return [st, sPmts.length.toString(), sTotal.toFixed(2), mainMethods || '-', mainGateways || '-', lastDateStr];
    });

    const headers = ['Estado de conciliación', 'Número de pagos', 'Monto total', 'Métodos principales', 'Pasarelas principales', 'Última fecha de conciliación'];
    setPreviewConfig({
      title: 'Reporte de Conciliación',
      filenamePrefix: 'reporte_conciliacion_pagos',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
        const obj: any = {};
        headers.forEach((h, i) => obj[h] = r[i]);
        return obj;
      }),
      onExportCsv: () => downloadCSV("reporte_conciliacion_pagos_zapateria_estrella.csv", headers, rows)
    });
    logAction('Visualizar', 'Pagos', `Administrador ${currentUser?.name} vio preview de reporte de conciliación.`);
    setShowReportMenu(false);
  };

  const exportRefundsReport = () => {
    const pms = filtered.length > 0 ? filtered : payments;
    const refunds = pms.filter(p => !!p.refund);

    const headers = ['Referencia', 'Pedido', 'Cliente', 'Monto original', 'Monto reembolsado', 'Tipo de reembolso', 'Motivo', 'Fecha', 'Estatus', 'Usuario'];
    const rows = refunds.map(p => [
       p.reference, p.orderFolio || p.orderId, p.customer.name, p.amount.toString(),
       p.refund?.amount.toString() || '', p.status === 'partial_refund' ? 'Parcial' : 'Total', p.refund?.reason || '',
       p.refund?.date ? new Date(p.refund.date).toLocaleString('es-MX') : '',
       p.statusLabel, p.customer.name // using customer name as place holder for operator
    ]);

    
    setPreviewConfig({
      title: 'Reporte de Pagos',
      filenamePrefix: 'reporte_reembolsos_zapateria_estrella',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
         const obj: any = {};
         headers.forEach((h, i) => obj[h] = r[i]);
         return obj;
      }),
      onExportCsv: () => downloadCSV("reporte_reembolsos_zapateria_estrella.csv", headers, rows)
    });

    setShowReportMenu(false);
  };


  const getStatusBadgeParams = (status: string) => {
    switch (status) {
      case 'pending': return { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Pendiente' };
      case 'paid': return { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'Pagado' };
      case 'rejected': return { bg: 'bg-red-100', text: 'text-red-800', label: 'Rechazado' };
      case 'expired': return { bg: 'bg-gray-200', text: 'text-gray-800', label: 'Expirado' };
      case 'refunded': return { bg: 'bg-slate-200', text: 'text-slate-800', label: 'Reembolsado' };
      case 'partial_refund': return { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Reem. Parcial' };
      case 'chargeback': return { bg: 'bg-red-200', text: 'text-red-900', label: 'Contracargo' };
      case 'cancelled': return { bg: 'bg-gray-200', text: 'text-gray-800', label: 'Cancelado' };
      default: return { bg: 'bg-gray-100', text: 'text-gray-800', label: status };
    }
  };

  const getReconciledBadgeParams = (reconciled: boolean, status: string) => {
    if (status === 'pending' || status === 'cancelled') return { bg: 'bg-gray-100', text: 'text-gray-800', label: 'N/A' };
    if (reconciled) return { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'Sí' };
    return { bg: 'bg-orange-100', text: 'text-orange-800', label: 'No' };
  };

  // Metrics
  const totalCollected = payments.filter(p => ['paid', 'partial_refund'].includes(p.status)).reduce((acc, p) => acc + p.amount, 0);
  const paidCount = payments.filter(p => p.status === 'paid').length;
  const pendingCount = payments.filter(p => p.status === 'pending').length;
  const rejectedCount = payments.filter(p => p.status === 'rejected').length;
  const refundedAmount = payments.filter(p => p.refund).reduce((acc, p) => acc + (p.refund?.amount || 0), 0);
  const chargebackCount = payments.filter(p => p.status === 'chargeback').length;
  const pendingReconciliationCount = payments.filter(p => !p.reconciled && ['paid', 'partial_refund'].includes(p.status)).length;

  return (
    <div className="space-y-6 pb-20 fade-in h-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-gray display-title">Pagos</h1>
          <p className="text-sm text-text-gray/60 max-w-xl">Consulta pagos, valida estatus, aplica filtros operativos y descarga reportes cuando necesites análisis financiero.</p>
        </div>
        <div className="flex gap-2 relative">
          <div className="relative">
            {canExport ? (
              <div className="relative">
                <Button onClick={() => setShowReportMenu(!showReportMenu)} className="rounded-[18px] h-10 px-4 flex items-center bg-white border border-[rgba(232,226,216,0.9)] text-text-gray hover:bg-bg-warm">
                  <FileText className="w-4 h-4 mr-2" /> Reportes <ChevronDown className="w-4 h-4 ml-2" />
                </Button>
                {showReportMenu && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-[rgba(232,226,216,0.9)] rounded-[18px] shadow-lg z-50 py-2 flex flex-col hidden-scroll max-h-[80vh] overflow-y-auto">
                    <button onClick={exportFilteredPayments} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Exportar pagos filtrados</button>
                    <button onClick={exportGeneralPaymentsReport} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Reporte general de pagos</button>
                    <button onClick={exportPaymentsByMethodReport} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Reporte por método de pago</button>
                    <button onClick={exportPaymentsByGatewayReport} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Reporte por pasarela</button>
                    <button onClick={exportPaymentsByStatusReport} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Reporte por estatus de pago</button>
                    <button onClick={exportPaymentReconciliationReport} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Reporte de conciliación</button>
                    <button onClick={exportRefundsReport} className="text-left px-4 py-2 text-sm text-text-gray hover:bg-bg-warm transition-colors w-full">Reporte de reembolsos</button>
                  </div>
                )}
              </div>
            ) : (
               <p className="text-xs text-text-gray/50 line-clamp-1 border border-[rgba(232,226,216,0.9)] px-3 py-2 rounded-[18px] flex items-center h-10">No tienes permisos para descargar reportes.</p>
            )}
          </div>
          {(canEdit) && (
             <Button onClick={() => setIsManualModalOpen(true)} className="rounded-[18px] bg-primary text-white hover:bg-primary/90 h-10"><Plus className="w-4 h-4 mr-2" /> Registrar pago manual</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <MetricCard title="Total cobrado" value={`$${totalCollected.toLocaleString()}`} variant="info" className="min-h-[110px]" />
        <MetricCard title="Confirmados" value={paidCount} variant="positive" className="min-h-[110px]" />
        <MetricCard title="Pendientes" value={pendingCount} variant="alert" className="min-h-[110px]" />
        <MetricCard title="Rechazados" value={rejectedCount} variant="critical" className="min-h-[110px]" />
        <MetricCard title="Por conciliar" value={pendingReconciliationCount} className="min-h-[110px]" />
        <MetricCard title="Reembolsos" value={`$${refundedAmount.toLocaleString()}`} className="min-h-[110px]" />
        <MetricCard title="Contracargos" value={chargebackCount} variant="critical" className="min-h-[110px]" />
      </div>

      <Card className="rounded-[18px]">
        {/* Mobile Filters Toggle */}
        <div className="p-4 border-b border-[rgba(232,226,216,0.9)] flex lg:hidden gap-2 bg-bg-warm rounded-t-[18px]">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
            <Input 
              placeholder="Buscar por referencia, pedido, cliente..." 
              className="pl-9 h-10 w-full rounded-[18px] border-[rgba(232,226,216,0.9)] text-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" onClick={() => setShowFiltersMobile(!showFiltersMobile)} className="rounded-[18px] h-10 border-[rgba(232,226,216,0.9)] bg-white px-3 text-text-gray">
             <FilterX className="w-5 h-5" />
          </Button>
        </div>

        {/* Filters */}
        <div className={`p-4 border-b border-[rgba(232,226,216,0.9)] bg-soft-gray/5 ${showFiltersMobile ? 'flex' : 'hidden lg:flex'} flex-col gap-4 lg:rounded-t-[18px]`}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
            <div className="hidden lg:flex flex-col gap-1.5 lg:col-span-2">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Buscar pago</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-gray/40" />
                <Input 
                  placeholder="Referencia, pedido, cliente, transacción..." 
                  className="pl-9 h-10 w-full rounded-xl border-soft-gray text-sm"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Estatus</label>
              <select className="h-10 border border-soft-gray rounded-xl px-3 text-sm text-text-gray outline-none bg-white focus:border-primary w-full"
                value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="">Todos</option>
                <option value="pending">Pendiente</option>
                <option value="paid">Pagado</option>
                <option value="rejected">Rechazado</option>
                <option value="expired">Expirado</option>
                <option value="refunded">Reembolsado</option>
                <option value="partial_refund">Reembolso parcial</option>
                <option value="chargeback">Contracargo</option>
                <option value="cancelled">Cancelado</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Método</label>
              <select className="h-10 border border-soft-gray rounded-xl px-3 text-sm text-text-gray outline-none bg-white focus:border-primary w-full"
                value={methodFilter} onChange={e => setMethodFilter(e.target.value)}>
                <option value="">Todos</option>
                <option value="card">Tarjeta</option>
                <option value="spei">SPEI</option>
                <option value="transfer">Transferencia</option>
                <option value="payment_link">Link de pago</option>
                <option value="cash_reference">Pago referenciado</option>
                <option value="manual">Pago manual</option>
                <option value="cash">Efectivo</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Pasarela</label>
              <select className="h-10 border border-soft-gray rounded-xl px-3 text-sm text-text-gray outline-none bg-white focus:border-primary w-full"
                value={gatewayFilter} onChange={e => setGatewayFilter(e.target.value)}>
                <option value="">Todas</option>
                <option value="mercado_pago">Mercado Pago</option>
                <option value="stripe">Stripe</option>
                <option value="openpay">Openpay</option>
                <option value="conekta">Conekta</option>
                <option value="manual">Manual</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Conciliación</label>
              <select className="h-10 border border-soft-gray rounded-xl px-3 text-sm text-text-gray outline-none bg-white focus:border-primary w-full"
                value={reconciledFilter} onChange={e => setReconciledFilter(e.target.value)}>
                <option value="">Todo</option>
                <option value="true">Conciliados</option>
                <option value="false">No conciliados</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Fecha pago</label>
              <select className="h-10 border border-soft-gray rounded-xl px-3 text-sm text-text-gray outline-none bg-white focus:border-primary w-full"
                value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
                <option value="all">Todas</option>
                <option value="today">Hoy</option>
                <option value="yesterday">Ayer</option>
                <option value="last7">Últimos 7 días</option>
                <option value="last30">Últimos 30 días</option>
                <option value="thisMonth">Mes actual</option>
                <option value="custom">Personalizado</option>
              </select>
            </div>
          </div>
          {dateFilter === 'custom' && (
            <div className="flex flex-col sm:flex-row gap-3 animate-in fade-in duration-200 lg:ml-auto">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Desde</label>
                <Input type="date" className="h-10 rounded-xl border-soft-gray" value={startDate} onChange={e => setStartDate(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-gray/60 uppercase tracking-wide">Hasta</label>
                <Input type="date" className="h-10 rounded-xl border-soft-gray" value={endDate} onChange={e => setEndDate(e.target.value)} />
              </div>
            </div>
          )}

          {(statusFilter !== '' || methodFilter !== '' || gatewayFilter !== '' || reconciledFilter !== '' || dateFilter !== 'all' || (dateFilter === 'custom' && (startDate || endDate))) && (
             <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[rgba(232,226,216,0.5)]">
                <span className="text-xs font-bold text-text-gray/60 uppercase tracking-wider mr-1">Filtros activos:</span>
                {statusFilter && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Estatus: {statusFilter}</Badge>}
                {methodFilter && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Método: {methodFilter}</Badge>}
                {gatewayFilter && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Pasarela: {gatewayFilter}</Badge>}
                {reconciledFilter && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Conciliado: {reconciledFilter === 'true' ? 'Sí' : 'No'}</Badge>}
                {dateFilter !== 'all' && dateFilter !== 'custom' && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Fecha: {dateFilter}</Badge>}
                {dateFilter === 'custom' && (startDate || endDate) && <Badge className="bg-primary/10 text-primary text-xs border border-primary/20">Fecha: Del {startDate || '-'} al {endDate || '-'}</Badge>}
                <button onClick={clearFilters} className="ml-auto text-xs text-text-gray/50 hover:text-primary font-bold hover:underline transition-colors px-2 py-1">
                   Limpiar filtros
                </button>
             </div>
          )}
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1100px]">
            <thead>
              <tr className="bg-soft-gray/20 text-text-gray/60 uppercase tracking-wider text-xs">
                <th className="p-4 font-medium">Referencia</th>
                <th className="p-4 font-medium">Pedido</th>
                <th className="p-4 font-medium">Cliente</th>
                <th className="p-4 font-medium">Método / Pasarela</th>
                <th className="p-4 font-medium text-right">Monto</th>
                <th className="p-4 font-medium">Estatus</th>
                <th className="p-4 font-medium text-center">Conciliado</th>
                <th className="p-4 font-medium">Fecha</th>
                <th className="p-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soft-gray text-sm">
              {filtered.map(p => {
                const dateObj = new Date(p.paidAt || p.createdAt);
                const dateStr = dateObj.toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
                const stStyle = getStatusBadgeParams(p.status);
                const recStyle = getReconciledBadgeParams(p.reconciled, p.status);
                
                return (
                  <tr key={p.id} className="hover:bg-soft-gray/5 transition group">
                    <td className="p-4">
                      <div className="font-bold text-primary">{p.reference}</div>
                      <div className="text-[10px] text-text-gray/50 line-clamp-1">{p.transactionId}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-text-gray">{p.orderFolio || p.orderId}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-text-gray line-clamp-1">{p.customer.name}</div>
                    </td>
                    <td className="p-4">
                       <span className="inline-block bg-soft-gray/20 border border-soft-gray px-2 py-0.5 rounded text-[10px] font-bold text-text-gray/70">
                         {p.methodLabel}
                       </span>
                       <div className="text-[10px] text-text-gray/50 mt-1">{p.gatewayLabel}</div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="font-bold text-text-gray">${p.amount.toFixed(2)}</div>
                      <div className="text-[10px] text-text-gray/50">{p.currency}</div>
                    </td>
                    <td className="p-4">
                       <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border ${stStyle.bg} ${stStyle.text}`}>
                         {stStyle.label}
                       </span>
                    </td>
                    <td className="p-4 text-center">
                       <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${recStyle.bg} ${recStyle.text}`}>
                         {recStyle.label}
                       </span>
                    </td>
                    <td className="p-4">
                      <div className="text-xs text-text-gray/80">{dateStr}</div>
                    </td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedPayment(p)} className="h-8 w-8 p-0 inline-flex text-primary hover:bg-primary/10 rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition" title="Ver detalle">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-16 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-soft-gray/20 rounded-full flex items-center justify-center mb-4">
                <CreditCard className="w-8 h-8 text-text-gray/30" />
              </div>
              <h3 className="text-text-gray font-bold text-lg">No se encontraron pagos</h3>
              <p className="text-text-gray/50 text-sm mt-1 max-w-sm">No se encontraron pagos con los filtros seleccionados.</p>
              <Button variant="outline" className="mt-4 rounded-[18px] border-[rgba(232,226,216,0.9)] text-text-gray" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            </div>
          )}
        </div>
      </Card>

      {selectedPayment && (
        <PaymentModal 
          payment={selectedPayment} 
          onClose={() => setSelectedPayment(null)} 
          canEdit={canEdit}
        />
      )}

      {isManualModalOpen && (
        <ManualPaymentModal onClose={() => setIsManualModalOpen(false)} />
      )}
      {previewConfig && (
        <ReportPreviewModal
          isOpen={!!previewConfig}
          onClose={() => setPreviewConfig(null)}
          title={previewConfig.title}
          columns={previewConfig.columns}
          data={previewConfig.data}
          onExportCsv={previewConfig.onExportCsv}
          filenamePrefix={previewConfig.filenamePrefix}
        />
      )}
    </div>
  );
}
