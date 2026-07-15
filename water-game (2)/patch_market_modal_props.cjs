const fs = require('fs');

let marketTsx = fs.readFileSync('src/components/MarketModal.tsx', 'utf8');

marketTsx = marketTsx.replace(
  'interface MarketModalProps {',
  `interface MarketModalProps {
  unlockedThemes: string[];
  activeThemeId: string;
  handleEquipTheme: (id: string, cost: number, name: string) => void;
  themes: any[];
  setActiveThemeId: (id: string) => void;`
);

marketTsx = marketTsx.replace(
  'export const MarketModal: React.FC<MarketModalProps> = ({',
  `export const MarketModal: React.FC<MarketModalProps> = ({
  unlockedThemes,
  activeThemeId,
  handleEquipTheme,
  themes,
  setActiveThemeId,`
);

fs.writeFileSync('src/components/MarketModal.tsx', marketTsx);
