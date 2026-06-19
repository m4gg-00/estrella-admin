const fs = require('fs');
const glob = require('fs').readdirSync;

function processFile(file) {
  let content = fs.readFileSync(file, 'utf8');
  if (content.includes('previewConfig') && !content.includes('<ReportPreviewModal')) {
     const endPattern = /\n    <\/div>\n\s*\);\n\}/s;
     if (endPattern.test(content)) {
        content = content.replace(endPattern, `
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
}`);
        fs.writeFileSync(file, content);
        console.log('Processed', file);
     } else {
        // More generic match for </div>); }
        const genericEnd = /<\/div>\s*\);\s*\}/s;
        if (genericEnd.test(content)) {
            content = content.replace(genericEnd, `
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
}`);
          fs.writeFileSync(file, content);
          console.log('Processed generically', file);
        } else {
          console.log('Could not find end of', file);
        }
     }
  }
}

const paths = [
  'src/pages/admin/AdminInventoryMovements.tsx',
  'src/pages/admin/AdminInventoryStock.tsx',
  'src/pages/admin/Customers.tsx',
  'src/pages/admin/Dashboard.tsx',
  'src/pages/admin/Orders.tsx',
  'src/pages/admin/Payments.tsx',
  'src/pages/admin/Pickups.tsx',
  'src/pages/admin/Returns.tsx',
  'src/pages/admin/Shipments.tsx',
  'src/pages/admin/UsersRoles.tsx',
  'src/pages/admin/marketing/AdminBanners.tsx',
  'src/pages/admin/marketing/AdminCampanas.tsx',
  'src/pages/admin/marketing/AdminCupones.tsx',
  'src/pages/admin/marketing/AdminPromociones.tsx',
  'src/pages/admin/reports/Inventory.tsx',
  'src/pages/admin/reports/Marketing.tsx',
  'src/pages/admin/reports/Payments.tsx',
  'src/pages/admin/reports/Sales.tsx',
  'src/pages/admin/reports/Shipments.tsx',
  'src/pages/admin/settings/AdminAuditLog.tsx',
];

paths.forEach(processFile);
