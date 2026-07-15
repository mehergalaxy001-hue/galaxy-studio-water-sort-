/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Footprints, ArrowLeft, Settings } from 'lucide-react';

interface StatsProps {
  currentLevel: number;
  movesCount: number;
  status: 'playing' | 'won' | 'menu' | 'home' | 'level-select';
  onBack?: () => void;
  onOpenSettings?: () => void;
  coins?: number;
}

export const Stats: React.FC<StatsProps> = ({
  currentLevel,
  movesCount,
  onBack,
  onOpenSettings,
  coins = 0,
}) => {
  return (
    <div id="gameplay-stats-bar" className="w-full flex items-center justify-between py-3.5 px-1 sm:px-2 select-none">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="w-10 h-10 flex items-center justify-center bg-slate-900/35 hover:bg-slate-900/50 text-white rounded-full border border-white/10 active:scale-95 transition cursor-pointer"
        title="Back to Levels"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>

      {/* Level Banner */}
      <div className="flex flex-col items-center">
        <span className="text-[10px] font-mono uppercase tracking-[0.25em] opacity-60 text-current font-bold">
          Water Sort
        </span>
        <h2 className="text-xl font-display font-black tracking-widest text-current uppercase leading-tight">
          Level {currentLevel}
        </h2>
      </div>

      {/* Stats indicators (Moves, Coins, Settings) */}
      <div className="flex items-center gap-2">
        {/* Moves Counter */}
        <div className="bg-slate-900/35 border border-white/10 px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-xs font-black font-mono shadow-inner text-white">
          <Footprints className="w-3.5 h-3.5 text-cyan-400" />
          <span>{movesCount}</span>
        </div>

        {/* Coins indicator */}
        <div className="bg-amber-500/10 border border-amber-400/20 text-amber-400 px-3 py-1.5 rounded-2xl flex items-center gap-1 font-black font-mono text-xs shadow-inner">
          <span>🪙</span>
          <span>{coins.toLocaleString()}</span>
        </div>

        {/* Settings Button */}
        <button
          onClick={onOpenSettings}
          className="w-10 h-10 flex items-center justify-center bg-slate-900/35 hover:bg-slate-900/50 text-white rounded-full border border-white/10 active:scale-95 transition cursor-pointer"
          title="Open Settings"
        >
          <Settings className="w-5 h-5" style={{ animation: 'slowRotate 15s linear infinite' }} />
        </button>
      </div>
    </div>
  );
};
