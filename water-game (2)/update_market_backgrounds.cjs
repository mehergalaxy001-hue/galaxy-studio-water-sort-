const fs = require('fs');

let code = fs.readFileSync('src/components/MarketModal.tsx', 'utf8');

const targetStr = `              ) : null} </div> <div className="p-4`;

const backgroundBlock = `              ) : marketTab === 'backgrounds' ? (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3 pb-4">
                    {themes.map((theme) => {
                      const isUnlocked = unlockedThemes.includes(theme.id);
                      const isEquipped = activeThemeId === theme.id;
                      const isSelected = activeThemeId === theme.id; // Just directly use active/equip logic

                      return (
                        <div
                          key={theme.id}
                          onClick={() => {
                            audio.playClick();
                            if (isUnlocked) {
                              setActiveThemeId(theme.id);
                            } else {
                              handleEquipTheme(theme.id, theme.cost, theme.name);
                            }
                          }}
                          className={\`p-3.5 rounded-2xl border flex flex-col items-center justify-between transition-all duration-300 cursor-pointer relative group h-[200px] overflow-hidden \${
                            isEquipped
                              ? 'border-amber-400/85 bg-amber-500/10 shadow-[0_0_15px_rgba(251,191,36,0.15)] ring-1 ring-amber-400/30'
                              : 'border-slate-800 bg-slate-900/40 hover:bg-slate-800/60 hover:border-slate-700'
                          }\`}
                        >
                          {/* Live CSS Background Preview */}
                          <div className={\`absolute inset-0 opacity-40 \${theme.bgClass} pointer-events-none\`} />
                          
                          {/* Top bar info */}
                          <div className="w-full flex justify-between items-start mb-2 relative z-10">
                            <span className="font-mono font-bold text-slate-100 text-[11px] leading-tight flex-1 pr-1">{theme.name}</span>
                            {isEquipped && (
                              <span className="bg-amber-500 text-amber-950 px-1.5 py-0.5 rounded-[5px] font-black text-[9px] uppercase tracking-wider flex-shrink-0 shadow-lg ring-1 ring-amber-400">EQUIPPED</span>
                            )}
                          </div>
                          
                          {/* Price / Unlock Action */}
                          <div className="w-full relative z-10 mt-auto">
                            {isUnlocked ? (
                               isEquipped ? (
                                <button className="w-full py-2 bg-amber-500/20 text-amber-400 rounded-xl font-black text-xs cursor-default">
                                  IN USE
                                </button>
                               ) : (
                                <button className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-black text-xs transition-colors shadow-md border-b-2 border-slate-900">
                                  EQUIP
                                </button>
                               )
                            ) : (
                              <button className={\`w-full py-2 rounded-xl font-black text-[11px] sm:text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-lg border-b-2 \${
                                coins >= theme.cost 
                                ? 'bg-amber-400 hover:bg-amber-300 text-amber-950 border-amber-600'
                                : 'bg-slate-800 text-slate-400 border-slate-950 cursor-not-allowed opacity-80'
                              }\`}>
                                <Lock className="w-3.5 h-3.5" />
                                {theme.cost.toLocaleString()}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null} </div> <div className="p-4`;

code = code.replace(targetStr, backgroundBlock);
fs.writeFileSync('src/components/MarketModal.tsx', code);
