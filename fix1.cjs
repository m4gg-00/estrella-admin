const fs = require('fs');
let file = 'src/pages/admin/Payments.tsx';
let c = fs.readFileSync(file, 'utf8');

c = c.replace(/const obj = {};\n\s*if \(Array\.isArray\([^)]+\)\) \{\n\s*[^.]+\.forEach\([^)]+\) => obj\[h\] = r\[i\]\);\n\s*\} else \{\n\s*\/\/ fallback assuming it's headers variable in scope\n\s*[^.]+\.forEach\([^)]+\) => obj\[h\] = r\[i\]\);\n\s*\}/g, 
  "const obj: any = {};\n         headers.forEach((h, i) => obj[h] = r[i]);");

// and replace "Array.isArray(headers) ? headers.map(h => ({ header: h, key: h })) : []"
c = c.replace(/Array\.isArray\(headers\) \? headers\.map\(h => \(\{ header: h, key: h \}\)\) : \[\]/g, "headers.map(h => ({ header: h, key: h }))");

fs.writeFileSync(file, c);
console.log('Fixed payments!');
