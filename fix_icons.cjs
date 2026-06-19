const fs = require('fs');
const files = [
  'src/pages/admin/marketing/AdminCampanas.tsx',
  'src/pages/admin/marketing/AdminCupones.tsx',
  'src/pages/admin/marketing/AdminPromociones.tsx',
  'src/pages/admin/marketing/AdminBanners.tsx',
  'src/pages/admin/UsersRoles.tsx'
];

files.forEach(file => {
  let c = fs.readFileSync(file, 'utf8');
  c = c.replace(/icon=\{<([A-Z][a-zA-Z]+)[^>]*\/>\}/g, "icon={$1}");
  fs.writeFileSync(file, c);
  console.log('Fixed icon prop in', file);
});
