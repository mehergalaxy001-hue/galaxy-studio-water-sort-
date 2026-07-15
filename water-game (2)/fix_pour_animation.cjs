const fs = require('fs');

let appTsx = fs.readFileSync('src/App.tsx', 'utf8');

appTsx = appTsx.replace(
  /const shiftX = dx \+ \(isRight \? -bottleWidth \* 0.45 : bottleWidth \* 0.45\);\n\s*const shiftY = dy - bottleHeight \* 0.4;/g,
  `const shiftX = dx + (isRight ? -15 : 15);
      const shiftY = dy - 40;`
);

fs.writeFileSync('src/App.tsx', appTsx);
