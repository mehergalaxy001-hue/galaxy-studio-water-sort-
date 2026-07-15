const fs = require('fs');

let modalTsx = fs.readFileSync('src/components/MarketModal.tsx', 'utf8');

if (!modalTsx.includes('initialTab?:')) {
  modalTsx = modalTsx.replace(
    '  audio: any;',
    `  audio: any;
  initialTab?: 'vessels' | 'skins' | 'backgrounds';`
  );

  modalTsx = modalTsx.replace(
    '  audio,\n}) => {',
    `  audio,
  initialTab = 'vessels',
}) => {`
  );

  modalTsx = modalTsx.replace(
    `const [marketTab, setMarketTab] = useState<'vessels' | 'skins' | 'backgrounds'>('vessels');`,
    `const [marketTab, setMarketTab] = useState<'vessels' | 'skins' | 'backgrounds'>(initialTab);

  // Sync with prop changes if modal is reopened with a different tab
  React.useEffect(() => {
    setMarketTab(initialTab);
  }, [initialTab, show]);`
  );
  
  fs.writeFileSync('src/components/MarketModal.tsx', modalTsx);
}

let appTsx = fs.readFileSync('src/App.tsx', 'utf8');
if (!appTsx.includes('initialTab={marketTab}')) {
  appTsx = appTsx.replace(
    'const [marketTab, setMarketTab] = useState<\'vessels\' | \'skins\' | \'themes\'>(\'vessels\');',
    'const [marketTab, setMarketTab] = useState<\'vessels\' | \'skins\' | \'backgrounds\'>(\'vessels\');'
  );
  
  appTsx = appTsx.replace(
    `setMarketTab('themes');`,
    `setMarketTab('backgrounds');`
  );

  appTsx = appTsx.replace(
    'handleEquipTheme={handleEquipTheme}',
    'handleEquipTheme={handleEquipTheme}\n        initialTab={marketTab}'
  );
  fs.writeFileSync('src/App.tsx', appTsx);
}
