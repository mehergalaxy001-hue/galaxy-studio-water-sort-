const fs = require('fs');
let marketTsx = fs.readFileSync('src/components/MarketModal.tsx', 'utf8');

const tabInsertIndex = marketTsx.indexOf('            </div>\n\n            {/* Scrollable grid content */}');
if (tabInsertIndex !== -1) {
  const backgroundsTab = `              <button
                onClick={() => { audio.playClick(); setMarketTab('backgrounds'); }}
                className={\`flex-1 py-4 text-center font-bold text-[10px] sm:text-xs uppercase tracking-wider transition-all duration-300 border-b-2 flex items-center justify-center gap-1.5 cursor-pointer select-none \${
                  marketTab === 'backgrounds' ? 'border-amber-400 text-amber-300 bg-slate-900/40 font-black' : 'border-transparent text-slate-400 hover:text-slate-200'
                }\`}
              >
                🖼️ SCENES
              </button>\n`;
  marketTsx = marketTsx.slice(0, tabInsertIndex) + backgroundsTab + marketTsx.slice(tabInsertIndex);
  fs.writeFileSync('src/components/MarketModal.tsx', marketTsx);
} else {
  console.log("Not found");
}
