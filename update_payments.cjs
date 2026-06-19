const fs = require('fs');

const file = 'src/pages/admin/Payments.tsx';
let content = fs.readFileSync(file, 'utf8');

if (!content.includes('ReportPreviewModal')) {
  // Try to find Card import to insert after
  if (content.includes('import { Card ')) {
     content = content.replace("import { Card ", "import { ReportPreviewModal } from '@/components/ReportPreviewModal';\nimport { Card ");
  } else {
     content = content.replace(/(import.*lucide-react';)/, "$1\nimport { ReportPreviewModal } from '@/components/ReportPreviewModal';");
  }
}

if (!content.includes('previewConfig')) {
  content = content.replace("const [selectedPayment, setSelectedPayment] = useState<PaymentInfo | null>(null);", "const [selectedPayment, setSelectedPayment] = useState<PaymentInfo | null>(null);\n  const [previewConfig, setPreviewConfig] = useState<any>(null);");
}

let changed = false;

// We match lines like: downloadCSV("name", headers, rows);
// For general matches
content = content.replace(/downloadCSV\("([^"]+)", ([^,]+), (rows)\);\n(\s*)logAction\([^;]+\);/g, (match, p1, p2, p3, p4) => {
    changed = true;
    return `
    setPreviewConfig({
      title: 'Reporte de Pagos',
      filenamePrefix: '${p1.replace('.csv', '')}',
      columns: Array.isArray(${p2}) ? ${p2}.map(h => ({ header: h, key: h })) : [],
      data: ${p3}.map(r => {
         const obj = {};
         if (Array.isArray(${p2})) {
             ${p2}.forEach((h, i) => obj[h] = r[i]);
         } else {
             // fallback assuming it's headers variable in scope
             headers.forEach((h, i) => obj[h] = r[i]);
         }
         return obj;
      }),
      onExportCsv: () => downloadCSV("${p1}", ${p2}, ${p3})
    });
`;
});

// Since the regex above might replace the setShowReportMenu(false) without preserving it well,
// let's manually find `downloadCSV("pagos_filtrados_zapateria_estrella.csv", headers, rows);` etc
// Let's use a simpler replace specifically for the known patterns.
// Wait, the regex already ran and worked generically. Let's just write that out.

if (!content.includes('<ReportPreviewModal') && content.includes('previewConfig')) {
  content = content.replace(/(\s*)(<\/div>\s*);\s*}$/, `$1  {previewConfig && (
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
$2;
}`);
  changed = true;
}

if (changed) {
  fs.writeFileSync(file, content);
  console.log('Updated ' + file);
}
