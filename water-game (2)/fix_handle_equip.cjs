const fs = require('fs');
let appTsx = fs.readFileSync('src/App.tsx', 'utf8');

const strToFind = `        setActiveThemeId={(id) => { const t = THEMES.find(th => th.id === id); if(t) handleSelectTheme(t); }}`;

const equipThemeFunc = `
        handleEquipTheme={(id) => {
          const t = THEMES.find(th => th.id === id);
          if (t) handleSelectTheme(t);
        }}`;

appTsx = appTsx.replace(
  /handleEquipTheme=\{handleEquipTheme\}/g,
  equipThemeFunc
);

fs.writeFileSync('src/App.tsx', appTsx);
