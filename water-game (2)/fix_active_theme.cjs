const fs = require('fs');
let marketTsx = fs.readFileSync('src/components/MarketModal.tsx', 'utf8');

marketTsx = marketTsx.replace(
  'const [selectedDemoThemeId, setSelectedDemoThemeId] = useState<string>(activeTheme.id);',
  'const [selectedDemoThemeId, setSelectedDemoThemeId] = useState<string>(activeThemeId);'
);

marketTsx = marketTsx.replace(
  'const demoTheme = THEMES.find((t) => t.id === selectedDemoThemeId) || activeTheme;',
  'const demoTheme = THEMES.find((t) => t.id === selectedDemoThemeId) || THEMES.find((t) => t.id === activeThemeId) || THEMES[0];'
);

fs.writeFileSync('src/components/MarketModal.tsx', marketTsx);
