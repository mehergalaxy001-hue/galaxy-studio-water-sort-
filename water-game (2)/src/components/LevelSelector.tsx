/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { HelpCircle, Flame, Star, Lock, Unlock, ArrowDown, ArrowUp, Check } from 'lucide-react';
import { audio } from '../utils/audio';

interface LevelSelectorProps {
  currentLevel: number;
  maxUnlockedLevel: number;
  onSelectLevel: (level: number) => void;
  activeTheme?: any;
}

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  currentLevel,
  maxUnlockedLevel,
  onSelectLevel,
  activeTheme,
}) => {
  const totalLevels = 10000;

  const [searchError, setSearchError] = useState<string>('');
  const [showArrow, setShowArrow] = useState<'down' | 'up' | 'none'>('none');

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const isDark = activeTheme && (
    activeTheme.containerBg.includes('slate-90') || 
    activeTheme.containerBg.includes('slate-95') || 
    activeTheme.containerBg.includes('950') || 
    activeTheme.containerBg.includes('900') ||
    activeTheme.containerBg.includes('teal-95') ||
    activeTheme.containerBg.includes('orange-95') ||
    activeTheme.containerBg.includes('indigo-95')
  );

  const getDifficulty = (lvl: number): { name: string; color: string; icon: React.ReactNode } => {
    if (lvl <= 10) {
      return { name: 'Easy', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: <Star className="w-3 h-3 mr-0.5" /> };
    }
    if (lvl <= 50) {
      return { name: 'Medium', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30', icon: <HelpCircle className="w-3 h-3 mr-0.5" /> };
    }
    if (lvl <= 500) {
      return { name: 'Medium Hard', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30', icon: <HelpCircle className="w-3 h-3 mr-0.5" /> };
    }
    if (lvl <= 1500) {
      return { name: 'Hard', color: 'bg-rose-500/20 text-rose-400 border-rose-500/30', icon: <Flame className="w-3 h-3 mr-0.5" /> };
    }
    if (lvl <= 3000) {
      return { name: 'Full Hard', color: 'bg-red-500/25 text-red-500 border-red-500/35', icon: <Flame className="w-3 h-3 mr-0.5" /> };
    }
    if (lvl <= 6500) {
      return { name: 'Expert', color: 'bg-purple-500/25 text-purple-400 border-purple-500/35', icon: <Flame className="w-3 h-3 mr-0.5" /> };
    }
    return { name: 'Insane', color: 'bg-fuchsia-500/25 text-fuchsia-400 border-fuchsia-500/35 animate-pulse', icon: <Flame className="w-3 h-3 mr-0.5" /> };
  };

  const handleLevelClick = (lvl: number) => {
    if (lvl > maxUnlockedLevel) {
      audio.playInvalid();
      setSearchError(`Level ${lvl} is locked! Clear previous levels first!`);
      setTimeout(() => setSearchError(''), 3000);
      return;
    }
    audio.playClick();
    setSearchError('');
    onSelectLevel(lvl);
  };

  const [visibleCount, setVisibleCount] = useState<number>(() => {
    return Math.min(totalLevels, Math.max(maxUnlockedLevel + 100, 200));
  });

  const levels = Array.from({ length: visibleCount }, (_, i) => i + 1);

  // Handle scroll to determine floating arrow status and dynamic infinite loading
  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    
    // If we are close to the bottom (within 250px), load more levels instantly for perfect virtual loading
    if (scrollTop + clientHeight >= scrollHeight - 250) {
      setVisibleCount((prev) => Math.min(totalLevels, prev + 150));
    }

    // If the content is not scrollable, hide the arrow
    if (scrollHeight <= clientHeight + 10) {
      setShowArrow('none');
      return;
    }

    // If we've reached the bottom, show the Up Arrow
    if (scrollTop + clientHeight >= scrollHeight - 30) {
      setShowArrow('up');
    } else {
      setShowArrow('down');
    }
  };

  // Smooth scroll helper
  const scrollNextOrTop = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    audio.playClick();

    if (showArrow === 'down') {
      // Scroll down by 250px
      container.scrollBy({
        top: 250,
        behavior: 'smooth'
      });
    } else if (showArrow === 'up') {
      // Scroll back to top
      container.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  // Set initial arrow state and listen to scroll
  useEffect(() => {
    // Small delay to allow layout to mount and paint
    const timer = setTimeout(() => {
      handleScroll();
    }, 100);
    return () => clearTimeout(timer);
  }, [visibleCount]);

  // Smoothly scroll to center the current active level on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      const activeBtn = document.getElementById(`level-btn-${currentLevel}`);
      if (activeBtn && scrollContainerRef.current) {
        activeBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [currentLevel]);

  return (
    <div className={`w-full h-full flex flex-col relative overflow-hidden transition-all duration-300 ${activeTheme ? activeTheme.textColor : 'text-slate-800'}`}>
      
      {/* Visual background highlight decor */}
      <div className="absolute -top-12 -left-12 w-24 h-24 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-sky-400/10 rounded-full blur-2xl pointer-events-none" />

      {searchError && (
        <div className="mb-3.5 text-[10.5px] font-black text-rose-600 bg-rose-50 border border-rose-100 p-3 rounded-xl font-mono animate-shake flex-none">
          ⚠️ {searchError}
        </div>
      )}

      {/* Grid of levels - Page list, scrollbar hidden, full width */}
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 min-h-0 overflow-y-auto pr-0 select-none scroll-smooth [&::-webkit-scrollbar]:hidden"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
        id="level-selector-scrollable-grid"
      >
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2.5 pb-20">
          {levels.map((lvl) => {
            const isCurrent = lvl === currentLevel;
            const isLocked = lvl > maxUnlockedLevel;
            const isCompleted = lvl < maxUnlockedLevel;
            const diff = getDifficulty(lvl);

            return (
              <button
                onClick={() => handleLevelClick(lvl)}
                key={lvl}
                id={`level-btn-${lvl}`}
                className={`relative flex flex-col items-center justify-center h-18 sm:h-22 md:h-26 rounded-[20px] border-2 transition-all duration-300 focus:outline-none select-none cursor-pointer transform hover:scale-103 active:scale-97 ${
                  isCurrent
                    ? 'bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 border-amber-300 font-bold shadow-[0_4px_12px_rgba(245,158,11,0.3)] ring-2 ring-amber-400/40'
                    : isLocked
                    ? isDark
                      ? 'bg-slate-950/40 text-slate-600 border-slate-900/60 opacity-60'
                      : 'bg-slate-100/40 text-slate-400 border-slate-200/50 opacity-70'
                    : isCompleted
                    ? isDark
                      ? 'bg-emerald-950/25 hover:bg-emerald-900/20 text-emerald-300 border-emerald-500/30 shadow-sm'
                      : 'bg-emerald-50/50 hover:bg-emerald-100/80 text-emerald-800 border-emerald-200 shadow-xs'
                    : isDark
                    ? 'bg-slate-900/80 hover:bg-slate-850 text-slate-100 border-slate-800/60 shadow-sm'
                    : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200/80 shadow-xs'
                }`}
              >
                <div className="absolute top-1.5 right-1.5 opacity-80">
                  {isLocked ? (
                    <Lock className={`w-2.5 h-2.5 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
                  ) : isCurrent ? (
                    <Unlock className="w-2.5 h-2.5 text-slate-950" />
                  ) : (
                    <Check className="w-3 h-3 text-emerald-500" />
                  )}
                </div>

                <div className={`text-[8.5px] font-mono font-black uppercase tracking-wider ${isCurrent ? 'text-slate-950/70' : isCompleted ? (isDark ? 'text-emerald-450' : 'text-emerald-600') : (isDark ? 'text-slate-400' : 'text-slate-450')} mb-0.5`}>
                  Lvl
                </div>
                <div className="text-sm sm:text-base md:text-lg font-black leading-none my-0.5">{lvl}</div>

                {!isLocked && (
                  <div
                    className={`mt-1.5 flex items-center text-[7.5px] uppercase font-black tracking-wider px-1.5 py-0.5 rounded-md ${
                      isCurrent
                        ? 'bg-slate-950/15 text-slate-900'
                        : isCompleted
                        ? isDark
                          ? 'bg-emerald-950/60 text-emerald-400'
                          : 'bg-emerald-100 text-emerald-800'
                        : isDark
                        ? 'bg-slate-950/70 text-slate-300'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {diff.name}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
};
