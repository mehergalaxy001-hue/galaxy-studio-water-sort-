const fs = require('fs');

let appTsx = fs.readFileSync('src/App.tsx', 'utf8');

const targetStr = `  const handleSelectTheme = (theme: ThemeConfig) => {
    const isUnlocked = unlockedThemes.includes(theme.id);
    if (isUnlocked) {
      audio.playClick();
      setActiveTheme(theme);
      localStorage.setItem('water_sort_theme', theme.id);
    }
  };`;

const newStr = `  const handleSelectTheme = (theme: ThemeConfig) => {
    const isUnlocked = unlockedThemes.includes(theme.id);
    if (isUnlocked) {
      audio.playClick();
      setActiveTheme(theme);
      localStorage.setItem('water_sort_theme', theme.id);
    }
  };

  const handleEquipTheme = (themeId: string, cost: number, name: string) => {
    const isUnlocked = unlockedThemes.includes(themeId);
    if (isUnlocked) {
      audio.playClick();
      const t = THEMES.find(th => th.id === themeId);
      if (t) {
        setActiveTheme(t);
        localStorage.setItem('water_sort_theme', themeId);
      }
    } else {
      if (coins >= cost) {
        audio.playWin();
        const updatedCoins = coins - cost;
        setCoins(updatedCoins);
        localStorage.setItem('water_sort_coins', String(updatedCoins));
        
        const updatedUnlocked = [...unlockedThemes, themeId];
        setUnlockedThemes(updatedUnlocked);
        localStorage.setItem('water_sort_unlocked_themes', JSON.stringify(updatedUnlocked));
        
        const t = THEMES.find(th => th.id === themeId);
        if (t) {
          setActiveTheme(t);
          localStorage.setItem('water_sort_theme', themeId);
        }
        
        setClaimedReward(\`🎉 PURCHASE SUCCESSFUL!\\nYou unlocked the premium \${name} Background!\`);
        setShowClaimModal(true);
      } else {
        audio.playError();
      }
    }
  };`;

appTsx = appTsx.replace(targetStr, newStr);

// Update MarketModal props binding
appTsx = appTsx.replace(
`        unlockedThemes={unlockedThemes}
        activeTheme={activeTheme}
        handleSelectTheme={handleSelectTheme}`,
`        unlockedThemes={unlockedThemes}
        activeThemeId={activeTheme.id}
        themes={THEMES}
        setActiveThemeId={(id) => { const t = THEMES.find(th => th.id === id); if(t) handleSelectTheme(t); }}
        handleEquipTheme={handleEquipTheme}`
);

fs.writeFileSync('src/App.tsx', appTsx);
