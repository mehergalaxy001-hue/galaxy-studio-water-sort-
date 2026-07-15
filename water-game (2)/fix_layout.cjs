const fs = require('fs');
let appTsx = fs.readFileSync('src/App.tsx', 'utf8');

appTsx = appTsx.replace(
  'const availWidth = Math.min(windowSize.width, 576) - 32;',
  'const availWidth = Math.min(windowSize.width, 576) - 16;'
);
appTsx = appTsx.replace(
  'const availHeight = Math.max(160, windowSize.height - 280);',
  'const availHeight = Math.max(200, windowSize.height - 360); // Provide enough space for headers, stats, bottom controls, and FUTURE BANNER ADS'
);

fs.writeFileSync('src/App.tsx', appTsx);
