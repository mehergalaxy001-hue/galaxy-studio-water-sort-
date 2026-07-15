/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, ArrowDown, ArrowUp, X } from 'lucide-react';
import { Bottle } from './Bottle';
import { MARKET_VESSELS, MARKET_SKINS, ThemeConfig, THEMES } from '../App';

interface MarketModalProps {
  unlockedThemes: string[];
  activeThemeId: string;
  handleEquipTheme: (id: string, cost: number, name: string) => void;
  themes: any[];
  setActiveThemeId: (id: string) => void;
  show: boolean;
  onClose: () => void;
  coins: number;
  unlockedVessels: string[];
  activeVesselStyle: string;
  handleEquipVessel: (id: string, cost: number, name: string) => void;
  unlockedSkins: string[];
  activeSkinId: string;
  handleEquipSkin: (id: string, color: string, cost: number, name: string) => void;
  setActiveSkinId: (id: string) => void;
  setActiveSkinGlowColor: (color: string | undefined) => void;
  setActiveVesselStyle: (style: string) => void;
  setShowClaimModal: (show: boolean) => void;
  setClaimedReward: (reward: string) => void;
  audio: any;
  initialTab?: 'vessels' | 'skins' | 'backgrounds';
  skinEnabled: boolean;
  setSkinEnabled: (enabled: boolean) => void;
}

const ZERO_OFFSET = { x: 0, y: 0 };

export const MarketModal: React.FC<MarketModalProps> = ({
  unlockedThemes,
  activeThemeId,
  handleEquipTheme,
  themes,
  setActiveThemeId,
  show,
  onClose,
  coins,
  unlockedVessels,
  activeVesselStyle,
  handleEquipVessel,
  unlockedSkins,
  activeSkinId,
  handleEquipSkin,
  setActiveSkinId,
  setActiveSkinGlowColor,
  setActiveVesselStyle,
  setShowClaimModal,
  setClaimedReward,
  audio,
  initialTab = 'vessels',
  skinEnabled,
  setSkinEnabled,
}) => {
  const [marketTab, setMarketTab] = useState<'vessels' | 'skins' | 'backgrounds'>(initialTab);

  // Sync with prop changes if modal is reopened with a different tab
  useEffect(() => {
    setMarketTab(initialTab);
  }, [initialTab, show]);

  const [vesselPage, setVesselPage] = useState<number>(0);
  const [backgroundPage, setBackgroundPage] = useState<number>(0);
  
  const [selectedDemoVesselId, setSelectedDemoVesselId] = useState<string>(activeVesselStyle);
  const [selectedDemoSkinId, setSelectedDemoSkinId] = useState<string>(activeSkinId);
  const [selectedDemoThemeId, setSelectedDemoThemeId] = useState<string>(activeThemeId);

  const mainScrollRef = useRef<HTMLDivElement>(null);
  const [skinArrow, setSkinArrow] = useState<'down' | 'up' | 'none'>('none');

  // Safely grab selected theme for background preview playground
  const demoTheme = THEMES.find((t) => t.id === selectedDemoThemeId) || THEMES.find((t) => t.id === activeThemeId) || THEMES[0];

  // Handle scrolling of the main content box to update floating navigation arrows in the skins tab
  const handleSkinsScroll = () => {
    if (marketTab !== 'skins') {
      setSkinArrow('none');
      return;
    }
    const container = mainScrollRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    if (scrollHeight <= clientHeight + 10) {
      setSkinArrow('none');
      return;
    }

    // Check if player has scrolled to the bottom of the list
    if (scrollTop + clientHeight >= scrollHeight - 35) {
      setSkinArrow('up');
    } else {
      setSkinArrow('down');
    }
  };

  // Floating Arrow action handler
  const scrollSkinsNextOrTop = () => {
    const container = mainScrollRef.current;
    if (!container) return;

    audio.playClick();

    if (skinArrow === 'down') {
      // Find the next skin row relative to currently selected demo
      const currentIndex = MARKET_SKINS.findIndex(s => s.id === selectedDemoSkinId);
      const nextIndex = Math.min(MARKET_SKINS.length - 1, currentIndex + 1);
      const nextSkin = MARKET_SKINS[nextIndex];
      setSelectedDemoSkinId(nextSkin.id);
    } else if (skinArrow === 'up') {
      // Scroll back up to the very first skin (and select it)
      setSelectedDemoSkinId(MARKET_SKINS[0].id);
    }
  };

  // Center the selected skin row smoothly inside the main container
  useEffect(() => {
    if (marketTab !== 'skins' || !show) return;

    const timer = setTimeout(() => {
      const container = mainScrollRef.current;
      const element = document.getElementById(`skin-row-${selectedDemoSkinId}`);
      if (container && element) {
        const containerHeight = container.clientHeight;
        const elementTop = element.offsetTop;
        const elementHeight = element.clientHeight;
        const targetScrollTop = elementTop - (containerHeight / 2) + (elementHeight / 2);

        container.scrollTo({
          top: targetScrollTop,
          behavior: 'smooth'
        });
      }
    }, 80);

    return () => clearTimeout(timer);
  }, [selectedDemoSkinId, marketTab, show]);

  // Handle scroll trigger state when tab switches to skins or show status changes
  useEffect(() => {
    if (marketTab === 'skins' && show) {
      const timer = setTimeout(() => {
        handleSkinsScroll();
      }, 150);
      return () => clearTimeout(timer);
    } else {
      setSkinArrow('none');
    }
  }, [marketTab, show]);

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 bg-[#070b19] z-50 flex flex-col select-none">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ type: 'spring', damping: 25, stiffness: 150 }}
            className="w-full h-full flex flex-col relative overflow-hidden text-white bg-[#070b19]"
            id="galaxy-market-container"
          >
            {/* Header */}
            <div className="p-5 bg-slate-900 border-b border-slate-800 flex items-center justify-between flex-none px-6">
              <div className="flex items-center gap-3">
                <div className="bg-amber-400 text-neutral-950 p-2 rounded-2xl text-xl font-black font-mono shadow-md">🎰</div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-100 font-display leading-none">GALAXY MARKET</h3>
                  <p className="text-[10px] text-slate-400 font-mono mt-1 uppercase tracking-wider font-bold">
                    Customize Shapes, Glowing Skins &amp; Backgrounds!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-amber-500/10 border border-amber-450/20 text-amber-400 px-4 py-2 rounded-2xl flex items-center gap-1.5 font-black font-mono text-xs sm:text-sm shadow-inner">
                  <span>🪙</span>
                  <span>{coins.toLocaleString()}</span>
                </div>
                <button
                  onClick={() => { audio.playClick(); onClose(); }}
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 hover:text-white rounded-2xl border border-slate-700 transition cursor-pointer flex items-center justify-center"
                  title="Close Market"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex bg-slate-950/60 font-mono text-[9px] font-black border-b border-slate-900 flex-none overflow-x-auto">
              <button
                onClick={() => { audio.playClick(); setMarketTab('vessels'); }}
                className={`flex-1 py-4 text-center font-bold text-xs uppercase tracking-wider transition-all duration-300 border-b-2 flex items-center justify-center gap-1.5 cursor-pointer select-none ${
                  marketTab === 'vessels' ? 'border-amber-400 text-amber-300 bg-slate-900/40 font-black' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                🧪 BOTTLE
              </button>
              <button
                onClick={() => { audio.playClick(); setMarketTab('skins'); }}
                className={`flex-1 py-4 text-center font-bold text-xs uppercase tracking-wider transition-all duration-300 border-b-2 flex items-center justify-center gap-1.5 cursor-pointer select-none ${
                  marketTab === 'skins' ? 'border-cyan-400 text-cyan-300 bg-slate-900/40 font-black' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                🌌 SKINS
              </button>
              <button
                onClick={() => { audio.playClick(); setMarketTab('backgrounds'); }}
                className={`flex-1 py-4 text-center font-bold text-[10px] sm:text-xs uppercase tracking-wider transition-all duration-300 border-b-2 flex items-center justify-center gap-1.5 cursor-pointer select-none ${
                  marketTab === 'backgrounds' ? 'border-amber-400 text-amber-300 bg-slate-900/40 font-black' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                🖼️ BACKGROUNDS
              </button>
            </div>

            {/* Scrollable grid content */}
            <div 
              ref={mainScrollRef}
              onScroll={handleSkinsScroll}
              className="flex-1 overflow-y-auto p-4 scrollbar-none bg-slate-950/40 relative"
            >
              {marketTab === 'vessels' ? (
                <div className="flex flex-col gap-4">
                  {/* Vessels Grid Catalog */}
                  <div className="grid grid-cols-2 gap-3 pb-24">
                    {MARKET_VESSELS.map((v) => {
                      const isUnlocked = unlockedVessels.includes(v.id);
                      const isEquipped = activeVesselStyle === v.id;
                      const isSelected = selectedDemoVesselId === v.id;

                      return (
                        <div
                          key={v.id}
                          onClick={() => {
                            audio.playClick();
                            setSelectedDemoVesselId(v.id);
                          }}
                          className={`p-3.5 rounded-2xl border flex flex-col items-center justify-between transition-all duration-300 cursor-pointer relative group h-[225px] overflow-hidden ${
                            isEquipped
                              ? 'border-amber-400/85 bg-gradient-to-b from-amber-400/5 to-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.15)] ring-1 ring-amber-400/30'
                              : isSelected
                              ? 'border-indigo-400 bg-slate-900/60 ring-2 ring-indigo-500/30'
                              : isUnlocked
                              ? 'border-slate-800 bg-slate-900/30 hover:border-slate-700 hover:bg-slate-900/50'
                              : 'border-slate-800/40 bg-slate-900/15 hover:border-slate-700/60 opacity-90'
                          }`}
                        >
                          {/* Badges */}
                          {isEquipped && (
                            <span className="absolute top-2 left-2 bg-gradient-to-r from-amber-400 to-amber-500 text-neutral-950 font-black font-mono text-[7px] uppercase tracking-wider px-1.5 py-0.5 rounded-full shadow-sm z-20">
                              Equipped
                            </span>
                          )}
                          
                          {!isUnlocked && (
                            <span className="absolute top-2 right-2 text-slate-500 text-[9px] z-20">
                              🔒
                            </span>
                          )}

                          {/* Rotating Live Preview - EMPTY BOTTLE */}
                          <div className={`w-20 h-32 flex items-center justify-center relative z-10 scale-[0.85] transform-origin-center ${isSelected ? 'animate-3d-spin-fast' : 'animate-3d-rotate'}`}>
                            <Bottle
                              bottle={{
                                id: -999,
                                layers: [], // No liquid rendered!
                                capacity: 4
                              }}
                              isSelected={false}
                              isHintSource={false}
                              isHintTarget={false}
                              onSelect={() => {}}
                              pourAngle={0}
                              pourOffset={ZERO_OFFSET}
                              vesselStyle={v.id}
                              isCompact={true}
                              isDarkTheme={true}
                            />
                          </div>

                          {/* Info & Action Button */}
                          <div className="w-full text-center mt-2 relative z-10 flex flex-col items-center">
                            <h4 className="text-[9.5px] font-black text-slate-100 uppercase tracking-wider truncate max-w-full leading-tight">
                              {v.name}
                            </h4>
                            <p className="text-[7.5px] font-mono font-bold text-slate-500 mt-0.5 uppercase tracking-widest leading-none">
                              Code #{v.id === 'standard' ? '00' : v.id.split('_')[1]}
                            </p>

                            {/* Action Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEquipVessel(v.id, v.cost, v.name);
                              }}
                              className={`mt-2.5 w-full py-1 rounded-xl text-[8px] font-mono font-black uppercase tracking-widest border transition-all ${
                                isEquipped
                                  ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-neutral-950 border-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.3)]'
                                  : isUnlocked
                                  ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'
                                  : 'bg-purple-600 hover:bg-purple-500 text-white border-purple-500 hover:shadow-[0_0_10px_rgba(147,51,234,0.4)]'
                              }`}
                            >
                              {isEquipped 
                                ? 'ACTIVE' 
                                : isUnlocked 
                                ? 'EQUIP'
                                : `🪙 ${v.cost >= 1000 ? `${v.cost / 1000}K` : v.cost}`
                              }
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : marketTab === 'skins' ? (
                <div className="flex flex-col">
                  {/* ON/OFF Skin Glow Outline Toggle Panel - Moved inside Skins Shop as requested */}
                  <div className="bg-slate-900/85 border border-cyan-500/25 rounded-2xl p-4 flex items-center justify-between shadow-[0_4px_12px_rgba(6,182,212,0.1)] mb-4 select-none flex-none">
                    <div className="flex items-center gap-3">
                      <span className="text-cyan-400 text-xl animate-pulse">🌌</span>
                      <div>
                        <h4 className="text-xs font-black text-slate-100 uppercase tracking-wider font-display">AURA GLOW OUTLINES</h4>
                        <p className="text-[8.5px] text-slate-400 font-mono mt-0.5 leading-tight">
                          {skinEnabled ? "Aura glow borders and special ambient shaders are active!" : "Skins disabled. Toggle ON to see purchased tube border glows."}
                        </p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => {
                        audio.playClick();
                        const nextVal = !skinEnabled;
                        setSkinEnabled(nextVal);
                        localStorage.setItem('water_sort_skin_enabled', String(nextVal));
                        handleSkinsScroll();
                      }}
                      className={`w-12 h-6.5 rounded-full p-1 transition-all duration-300 relative cursor-pointer flex items-center ${
                        skinEnabled 
                          ? 'bg-gradient-to-r from-cyan-400 to-indigo-500 shadow-[0_0_10px_rgba(34,211,238,0.4)] border-none' 
                          : 'bg-slate-800 border border-slate-750'
                      }`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-all duration-300 ${
                        skinEnabled ? 'translate-x-5.5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Skins Catalog - One Single Scrollable List (No Pagination) */}
                  <div className="flex flex-col gap-3.5 pb-24">
                    {MARKET_SKINS.map((s) => {
                      const isUnlocked = unlockedSkins.includes(s.id);
                      const isEquipped = activeSkinId === s.id;
                      const isSelected = selectedDemoSkinId === s.id;

                      return (
                        <div
                          key={s.id}
                          id={`skin-row-${s.id}`}
                          onClick={() => {
                            audio.playClick();
                            setSelectedDemoSkinId(s.id);
                          }}
                          className={`p-4 rounded-2xl border flex items-center justify-between transition-all duration-300 cursor-pointer relative group h-[125px] overflow-hidden ${
                            isEquipped
                              ? 'border-cyan-400/85 bg-gradient-to-r from-cyan-400/5 to-cyan-500/10 shadow-[0_0_15px_rgba(6,182,212,0.15)] ring-1 ring-cyan-400/30'
                              : isSelected
                              ? 'border-indigo-400 bg-slate-900 ring-2 ring-indigo-500/30'
                              : isUnlocked
                              ? 'border-slate-800 bg-slate-900/30 hover:border-slate-700 hover:bg-slate-900/50'
                              : 'border-slate-800/40 bg-slate-900/15 hover:border-slate-700/60 opacity-90'
                          }`}
                        >
                          {/* Left: Rotating Live Preview of Skin applied - EMPTY BOTTLE */}
                          <div className="flex items-center gap-4">
                            <div className={`w-16 h-24 flex items-center justify-center relative z-10 scale-[0.85] transform-origin-center ${isSelected ? 'animate-3d-spin-fast' : 'animate-3d-rotate'}`}>
                              <Bottle
                                bottle={{
                                  id: -777,
                                  layers: [], // Completely clean and empty!
                                  capacity: 4
                                }}
                                isSelected={false}
                                isHintSource={false}
                                isHintTarget={false}
                                onSelect={() => {}}
                                pourAngle={0}
                                pourOffset={ZERO_OFFSET}
                                vesselStyle={activeVesselStyle}
                                skinGlowColor={s.id === 'skin_none' ? undefined : s.color}
                                isCompact={true}
                                isDarkTheme={true}
                              />
                            </div>

                            {/* Middle: Info */}
                            <div className="flex flex-col text-left">
                              <span className={`absolute top-2 left-2 text-[7px] uppercase tracking-wider px-1.5 py-0.5 rounded-full shadow-sm z-20 font-black font-mono ${
                                isEquipped 
                                  ? 'bg-gradient-to-r from-cyan-400 to-cyan-500 text-neutral-950' 
                                  : isUnlocked 
                                  ? 'bg-slate-800 text-slate-300' 
                                  : 'bg-slate-950 text-slate-500'
                              }`}>
                                {isEquipped ? 'Equipped' : isUnlocked ? 'Unlocked' : 'Locked'}
                              </span>
                              <h4 className={`text-xs font-black uppercase tracking-wider leading-tight transition-colors ${isSelected ? 'text-cyan-300' : 'text-slate-100'}`}>
                                {s.name}
                              </h4>
                              <p className="text-[8px] font-mono font-bold text-slate-500 mt-1 uppercase tracking-widest leading-none">
                                {s.id === 'skin_none' ? 'Standard' : `Code #${s.id.split('_')[1]}`}
                              </p>
                              <p className="text-[8.5px] text-slate-400 mt-1 max-w-[180px] leading-snug font-mono">
                                {s.desc}
                              </p>
                            </div>
                          </div>

                          {/* Right: Action Button */}
                          <div className="flex flex-col items-end z-10 flex-shrink-0">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEquipSkin(s.id, s.color, s.cost || 0, s.name);
                              }}
                              className={`py-2 px-3.5 rounded-xl text-[8.5px] font-mono font-black uppercase tracking-widest border transition-all cursor-pointer ${
                                isEquipped
                                  ? 'bg-gradient-to-r from-cyan-400 to-cyan-500 text-neutral-950 border-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                                  : isUnlocked
                                  ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'
                                  : 'bg-purple-600 hover:bg-purple-500 text-white border-purple-500 hover:shadow-[0_0_10px_rgba(147,51,234,0.4)]'
                              }`}
                            >
                              {isEquipped 
                                ? 'ACTIVE' 
                                : isUnlocked 
                                ? 'EQUIP'
                                : s.cost === 0
                                ? 'FREE'
                                : `🪙 ${s.cost >= 1000 ? `${(s.cost / 1000).toFixed(0)}K` : s.cost}`
                              }
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : marketTab === 'backgrounds' ? (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3 pb-4">
                    {themes.map((theme) => {
                      const isUnlocked = unlockedThemes.includes(theme.id);
                      const isEquipped = activeThemeId === theme.id;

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
                          className={`p-3.5 rounded-2xl border flex flex-col items-center justify-between transition-all duration-300 cursor-pointer relative group h-[200px] overflow-hidden ${
                            isEquipped
                              ? 'border-emerald-400/85 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.15)] ring-1 ring-emerald-400/30'
                              : 'border-slate-800 bg-slate-900/40 hover:bg-slate-800/60 hover:border-slate-700'
                          }`}
                        >
                          {/* Live CSS Background Preview */}
                          <div className={`absolute inset-0 opacity-40 ${theme.bgClass} pointer-events-none`} />
                          
                          {/* Top bar info */}
                          <div className="w-full flex justify-between items-start mb-2 relative z-10">
                            <span className="font-mono font-bold text-slate-100 text-[11px] leading-tight flex-1 pr-1">{theme.name}</span>
                            {isEquipped && (
                              <span className="bg-emerald-500 text-emerald-950 px-1.5 py-0.5 rounded-[5px] font-black text-[9px] uppercase tracking-wider flex-shrink-0 shadow-lg ring-1 ring-emerald-400">EQUIPPED</span>
                            )}
                          </div>
                          
                          {/* Price / Unlock Action */}
                          <div className="w-full relative z-10 mt-auto">
                            {isUnlocked ? (
                               isEquipped ? (
                                <button className="w-full py-2 bg-amber-500/20 text-amber-400 rounded-xl font-black text-xs cursor-default border-none">
                                  EQUIPPED
                                </button>
                               ) : (
                                <button className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-black text-xs transition-colors shadow-md border-b-2 border-slate-900">
                                  EQUIP
                                </button>
                               )
                            ) : (
                              <button className={`w-full py-2 rounded-xl font-black text-[11px] sm:text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-lg border-b-2 ${
                                coins >= theme.cost 
                                ? 'bg-amber-400 hover:bg-amber-300 text-amber-950 border-amber-600'
                                : 'bg-slate-800 text-slate-400 border-slate-950 cursor-not-allowed opacity-80'
                              }`}>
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
              ) : null}
            </div>

            <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-center flex-none">
              <button
                onClick={() => { audio.playClick(); onClose(); }}
                className="w-full max-w-sm py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border-2 border-slate-700 rounded-2xl font-black uppercase tracking-widest text-xs transition-all active:scale-95 shadow-lg cursor-pointer"
              >
                RETURN TO GAME
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
