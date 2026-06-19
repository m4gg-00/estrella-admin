const fs = require('fs');

function processFile(file, objectName) {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  // Add import
  if (!content.includes('ReportPreviewModal')) {
    content = content.replace("import { Card }", "import { ReportPreviewModal } from '@/components/ReportPreviewModal';\nimport { Card }");
    content = content.replace("import { Button }", "import { ReportPreviewModal } from '@/components/ReportPreviewModal';\nimport { Button }");
    if (!content.includes('ReportPreviewModal')) {
       // if we didn't add it, let's just prepend it after other imports
       content = content.replace(/(import.*lucide-react';)/, "$1\nimport { ReportPreviewModal } from '@/components/ReportPreviewModal';");
    }
  }

  // Add state to component (heuristic: find 'const [searchTerm' or 'const { ' or basic state)
  if (!content.includes('previewConfig')) {
    const stateAnchor = content.match(/const \[searchTerm, setSearchTerm\] = useState\([^)]*\);/);
    if (stateAnchor) {
      content = content.replace(stateAnchor[0], stateAnchor[0] + "\n  const [previewConfig, setPreviewConfig] = useState<any>(null);");
    } else {
       const storeAnchor = content.match(/const { .* } = useStore\(\);/);
       if(storeAnchor) {
          content = content.replace(storeAnchor[0], storeAnchor[0] + "\n  const [previewConfig, setPreviewConfig] = useState<any>(null);");
       }
    }
  }

  // Replace blob export with previewConfig
  const exportRegex = /const blob = new Blob\(\[csvRows\.join\('\\n'\)\], { type: 'text\/csv' }\);\s*const url = URL\.createObjectURL\(blob\);\s*const a = document\.createElement\('a'\);\s*a\.href = url;\s*a\.download = `([^`]+)`;\s*a\.click\(\);\s*URL\.revokeObjectURL\(url\);\s*toast\.success\([^)]+\);/g;
  
  if (exportRegex.test(content)) {
    content = content.replace(exportRegex, (match, p1) => {
        return `
    const headers = csvRows[0].split(',');
    const dataRows = csvRows.slice(1).map(rowStr => {
      // Very basic CSV splitting, ignores quoting
      const parts = rowStr.split(',');
      const obj = {};
      headers.forEach((h, i) => obj[h] = parts[i]);
      return obj;
    });

    setPreviewConfig({
      title: 'Reporte de ${objectName}',
      filenamePrefix: '${p1.replace('.csv', '')}',
      columns: headers.map(h => ({ header: h, key: h })),
      data: dataRows,
      onExportCsv: () => {
        const blob = new Blob([csvRows.join('\\n')], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = \`${p1}\`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success("Exportado correctamente");
      }
    });
`;
    });
    changed = true;
  }
  
  // Inject modal rendering at the bottom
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
}

// Map files to their logical names
const files = {
  'src/pages/admin/Shipments.tsx': 'Envíos',
  'src/pages/admin/Pickups.tsx': 'Recolección',
  'src/pages/admin/Customers.tsx': 'Clientes',
  'src/pages/admin/UsersRoles.tsx': 'Usuarios',
  'src/pages/admin/marketing/AdminCampanas.tsx': 'Campañas',
  'src/pages/admin/marketing/AdminCupones.tsx': 'Cupones',
  'src/pages/admin/marketing/AdminPromociones.tsx': 'Promociones',
  'src/pages/admin/marketing/AdminBanners.tsx': 'Banners',
  'src/pages/admin/settings/AdminAuditLog.tsx': 'Bitácora'
};

Object.entries(files).forEach(([f, name]) => processFile(f, name));
