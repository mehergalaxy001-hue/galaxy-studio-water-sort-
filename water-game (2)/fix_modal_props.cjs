const fs = require('fs');

let marketTsx = fs.readFileSync('src/components/MarketModal.tsx', 'utf8');

marketTsx = marketTsx.replace(
`  unlockedThemes,
  activeTheme,
  handleSelectTheme,
})`,
`})`
);

marketTsx = marketTsx.replace(
`  unlockedThemes: string[];
  activeTheme: ThemeConfig;
  handleSelectTheme: (theme: ThemeConfig) => void;
}`,
`}`
);

fs.writeFileSync('src/components/MarketModal.tsx', marketTsx);
