const fs = require('fs');

const files = [
  { path: 'src/pages/admin/marketing/AdminCampanas.tsx', name: 'Campañas' },
  { path: 'src/pages/admin/marketing/AdminCupones.tsx', name: 'Cupones' },
  { path: 'src/pages/admin/marketing/AdminPromociones.tsx', name: 'Promociones' },
  { path: 'src/pages/admin/marketing/AdminBanners.tsx', name: 'Banners' },
  { path: 'src/pages/admin/settings/AdminAuditLog.tsx', name: 'Bitácora' }
];

function processFile(fileInfo) {
  const file = fileInfo.path;
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  if (!content.includes('ReportPreviewModal')) {
     content = content.replace(/(import.*lucide-react';)/, "$1\nimport { ReportPreviewModal } from '@/components/ReportPreviewModal';\n");
  }

  if (!content.includes('previewConfig')) {
    const storeAnchor = content.match(/const { .* } = useStore\(\);/);
    if(storeAnchor) {
       content = content.replace(storeAnchor[0], storeAnchor[0] + "\n  const [previewConfig, setPreviewConfig] = useState<any>(null);");
    } else {
       const logAnchor = content.match(/const \[logs, setLogs\] = useState/);
       if (logAnchor) {
          content = content.replace(logAnchor[0], logAnchor[0] + "\n  const [previewConfig, setPreviewConfig] = useState<any>(null);");
       }
    }
  }

  // Check for exportToCsv calls
  const downloadCsvRegex = /exportToCsv\("([^"]+)", ([^,]+), (rows)\);\n(\s*)logAction\([^;]+\);/g;
  if (downloadCsvRegex.test(content)) {
      content = content.replace(downloadCsvRegex, (match, p1, p2, p3, p4) => {
          return `
      setPreviewConfig({
        title: 'Reporte de ${fileInfo.name}',
        filenamePrefix: '${p1.replace('.csv', '')}',
        columns: Array.isArray(${p2}) ? ${p2}.map(h => ({ header: h, key: h })) : [],
        data: ${p3}.map(r => {
           const obj = {};
           if (Array.isArray(${p2})) {
               ${p2}.forEach((h, i) => obj[h] = r[i]);
           }
           return obj;
        }),
        onExportCsv: () => exportToCsv("${p1}", ${p2}, ${p3})
      });
      // Logging skipped in inject, handled visually
  `;
      });
      changed = true;
  }
  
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
  } else {
    // console.log('No changes in ' + file);
  }
}

files.forEach(processFile);
