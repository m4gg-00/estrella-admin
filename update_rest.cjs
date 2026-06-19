const fs = require('fs');

const files = [
  { path: 'src/pages/admin/AdminInventoryStock.tsx', name: 'Stock e-commerce', downloadPattern: /const csvContent = "data:text\/csv;charset=utf-8," \+ \[headers\.join\("\,"\), \.\.\.rows\.map\(e => e\.join\("\,"\)\)\]\.join\("\\n"\);\s*const encodedUri = encodeURI\(csvContent\);\s*const link = document\.createElement\("a"\);\s*link\.setAttribute\("href", encodedUri\);\s*link\.setAttribute\("download", "([^"]+)"\);\s*document\.body\.appendChild\(link\);\s*link\.click\(\);\s*document\.body\.removeChild\(link\);/g },
  { path: 'src/pages/admin/AdminInventoryMovements.tsx', name: 'Movimientos de Inventario', downloadPattern: /const csvContent = "data:text\/csv;charset=utf-8," \+ \[headers\.join\("\,"\), \.\.\.rows\.map\(e => e\.join\("\,"\)\)\]\.join\("\\n"\);\s*const encodedUri = encodeURI\(csvContent\);\s*const link = document\.createElement\("a"\);\s*link\.setAttribute\("href", encodedUri\);\s*link\.setAttribute\("download", "([^"]+)"\);\s*document\.body\.appendChild\(link\);\s*link\.click\(\);\s*document\.body\.removeChild\(link\);/g },
  { path: 'src/pages/admin/Dashboard.tsx', name: 'Dashboard' }
];

function processFile(fileInfo) {
  const file = fileInfo.path;
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  if (!content.includes('ReportPreviewModal')) {
    if (content.includes('import { Card ')) {
       content = content.replace("import { Card ", "import { ReportPreviewModal } from '@/components/ReportPreviewModal';\nimport { Card ");
    } else {
       content = content.replace(/(import.*lucide-react';)/, "$1\nimport { ReportPreviewModal } from '@/components/ReportPreviewModal';");
    }
  }

  if (!content.includes('previewConfig')) {
    const stateAnchor = content.match(/const \[searchTerm, setSearchTerm\] = useState\([^)]*\);/);
    if (stateAnchor) {
      content = content.replace(stateAnchor[0], stateAnchor[0] + "\n  const [previewConfig, setPreviewConfig] = useState<any>(null);");
    } else {
       const storeAnchor = content.match(/const { .* } = useStore\(\);/);
       if(storeAnchor) {
          content = content.replace(storeAnchor[0], storeAnchor[0] + "\n  const [previewConfig, setPreviewConfig] = useState<any>(null);");
       } else {
          // fallback
          content = content.replace("export function ", "export function \n  const [previewConfig, setPreviewConfig] = useState<any>(null);\n");
       }
    }
  }

  // Check for downloadCSV calls first (like reports)
  const downloadCsvRegex = /downloadCSV\("([^"]+)", ([^,]+), (rows)\);\n(\s*)logAction\([^;]+\);/g;
  if (downloadCsvRegex.test(content)) {
      content = content.replace(downloadCsvRegex, (match, p1, p2, p3, p4) => {
          return `
      setPreviewConfig({
        title: 'Reporte',
        filenamePrefix: '${p1.replace('.csv', '')}',
        columns: Array.isArray(${p2}) ? ${p2}.map(h => ({ header: h, key: h })) : [],
        data: ${p3}.map(r => {
           const obj = {};
           if (Array.isArray(${p2})) {
               ${p2}.forEach((h, i) => obj[h] = r[i]);
           }
           return obj;
        }),
        onExportCsv: () => downloadCSV("${p1}", ${p2}, ${p3})
      });
  `;
      });
      changed = true;
  }

  // Check for data:text/csv pattern 
  if (fileInfo.downloadPattern && fileInfo.downloadPattern.test(content)) {
    content = content.replace(fileInfo.downloadPattern, (match, p1) => {
        return `
    setPreviewConfig({
      title: 'Reporte de ${fileInfo.name}',
      filenamePrefix: '${p1.replace('.csv', '')}',
      columns: headers.map(h => ({ header: h, key: h })),
      data: rows.map(r => {
        const obj = {};
        headers.forEach((h, i) => obj[h] = typeof r[i] === 'string' ? r[i].replace(/^"|"$/g, '') : r[i]);
        return obj;
      }),
      onExportCsv: () => {
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "${p1}");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    });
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

// Also try to hit generic reports in reports folder just in case
const glob = require('fs');
['Sales.tsx','Inventory.tsx','Marketing.tsx','Shipments.tsx','Payments.tsx'].forEach(f => {
  const p = 'src/pages/admin/reports/' + f;
  processFile({ path: p, name: f.replace('.tsx','') });
});
