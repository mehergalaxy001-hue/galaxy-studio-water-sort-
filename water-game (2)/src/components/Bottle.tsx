/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BottleState, WaterLayer } from '../types';

interface BottleProps {
  bottle: BottleState;
  isSelected: boolean;
  isHintSource: boolean;
  isHintTarget: boolean;
  onSelect: (id: number) => void;
  pourAngle: number;    // Animation angle (degrees)
  pourOffset: { x: number; y: number }; // Offset for translation during pour
  isStreamActive?: boolean;
  streamColor?: string;
  // Custom Purchased Style & Skins (Supports 10 styles, 110+ skins)
  vesselStyle?: string; 
  skinGlowColor?: string;
  isCompact?: boolean;
  isDarkTheme?: boolean;
  isGiant?: boolean;
  animatingLayers?: WaterLayer[];
  isRightPour?: boolean;
  width?: number;
  height?: number;
}

const BottleComponent: React.FC<BottleProps> = ({
  bottle,
  isSelected,
  isHintSource,
  isHintTarget,
  onSelect,
  pourAngle,
  pourOffset,
  isStreamActive = false,
  streamColor,
  vesselStyle = 'standard',
  skinGlowColor,
  isCompact = false,
  isDarkTheme = false,
  isGiant = false,
  animatingLayers,
  isRightPour = true,
  width,
  height,
}) => {
  const layers = animatingLayers || bottle.layers;
  const { capacity } = bottle;
  
  // Calculate total volume currently inside the bottle
  const totalVolume = layers.reduce((sum, l) => sum + l.volume, 0);

  // Height configurations (We distribute up to 4 units of liquid beautifully inside the bottle body)
  const UNIT_HEIGHT = 50; // px height scaled appropriately in our 300px coordinate space
  const BOTTOM_PADDING = 0;

  // Build the rendered liquid blocks inside SVG
  let accumulatedHeight = BOTTOM_PADDING;
  const liquidSegments = layers.map((layer, index) => {
    const height = layer.volume * UNIT_HEIGHT;
    const startY = accumulatedHeight;
    accumulatedHeight += height;
    
    return {
      ...layer,
      startY,
      height,
      isTop: index === layers.length - 1,
    };
  });

  const isPouring = pourAngle !== 0 || pourOffset.x !== 0 || pourOffset.y !== 0;

  // Base volume before any animation for stable rotation origin
  const baseVolume = layers.reduce((sum, l) => sum + l.volume, 0);
  const originY = 240 - (baseVolume * UNIT_HEIGHT + BOTTOM_PADDING);

  // Calculate top water surface height inside SVG coordinate space (viewBox height 240)
  const surfaceY = 240 - (totalVolume * UNIT_HEIGHT + BOTTOM_PADDING);

  // Generates different SVG paths for 10 vessel designs / structures or 100 procedural ones
  const getVesselPath = (style: string): string => {
    if (style.startsWith('vessel_')) {
      const idx = parseInt(style.replace('vessel_', ''), 10);
      if (!isNaN(idx)) {
        // Procedurally generate 100 entirely distinct bottle designs
        // We use 5 base structural families, and apply index-based parameters for 100% unique shapes!
        const family = idx % 5;
        
        // Parameter variation ranges based on idx, scaled down for 240 height
        const nw = 14 + (idx * 0.13) % 5; // Neck half-width: 14 to 19
        const nh = 35 + (idx * 0.5) % 20;  // Neck height: 35 to 55
        const sh = nh + 10 + (idx * 0.4) % 12; // Shoulder height
        const sw = nw + 10 + (idx * 0.5) % 18;  // Shoulder half-width
        const wh = 130 + (idx * 0.9) % 35; // Waist height
        const ww = sw - 3 - (idx * 0.29) % 12; // Waist half-width
        const bw = sw + ((idx % 3 === 0) ? 6 : -4) + (idx * 0.17) % 8; // Base half-width
        const bh = 240;

        switch (family) {
          case 0: {
            // Family 0: Triangular/Slanted flask with customized slope & neck length
            return `M ${50 - nw},15 L ${50 + nw},15 L ${50 + nw},${nh} L ${50 + sw},${sh} L ${50 + bw},${bh - 25} C ${50 + bw + 5},${bh} ${50 - bw - 5},${bh} ${50 - bw},${bh - 25} L ${50 - sw},${sh} L ${50 - nw},${nh} Z`;
          }
          case 1: {
            // Family 1: Curvy Decanter/Hourglass shape with dynamic waist squeeze
            return `M ${50 - nw},15 L ${50 + nw},15 L ${50 + nw},${nh} Q ${50 + sw},${sh} ${50 + ww},${wh} Q ${50 + bw},${wh + 35} ${50 + bw},${bh - 20} C ${50 + bw},${bh} ${50 - bw},${bh} ${50 - bw},${bh - 20} Q ${50 - bw},${wh + 35} ${50 - ww},${wh} Q ${50 - sw},${sh} ${50 - nw},${nh} Z`;
          }
          case 2: {
            // Family 2: Faceted Prism/Hexagonal/Star geometric cuts
            const topY = 15;
            return `M ${50 - nw},${topY} L ${50 + nw},${topY} L ${50 + nw},${nh} L ${50 + sw},${sh} L ${50 + sw},${wh} L ${50 + bw},${bh - 30} L ${50 + bw - 10},${bh} L ${50 - bw + 10},${bh} L ${50 - bw},${bh - 30} L ${50 - sw},${wh} L ${50 - sw},${sh} L ${50 - nw},${nh} Z`;
          }
          case 3: {
            // Family 3: Bullet Capsule / Specimen jar with customizable bottom sphere ratio
            const neckY = nh;
            const roundFactor = 15 + (idx * 0.3) % 15;
            return `M ${50 - nw},15 L ${50 + nw},15 L ${50 + nw},${neckY} L ${50 + sw},${neckY + 12} L ${50 + sw},${bh - roundFactor} C ${50 + sw},${bh} ${50 - sw},${bh} ${50 - sw},${bh - roundFactor} L ${50 - sw},${neckY + 12} L ${50 - nw},${neckY} Z`;
          }
          case 4:
          default: {
            // Family 4: High-end Royal Chalice / Goblet on pedestal style
            const cupDepth = wh - 10;
            const stemY = bh - 30;
            const stemW = 8 + (idx * 0.08) % 6;
            const baseW = sw + 2;
            return `M ${50 - nw},15 L ${50 + nw},15 L ${50 + sw},${nh + 20} L ${50 + sw},${cupDepth} Q 50,${cupDepth + 20} ${50 + stemW},${cupDepth + 30} L ${50 + stemW},${stemY} L ${50 + baseW},${bh - 10} L ${50 + baseW},${bh} L ${50 - baseW},${bh} L ${50 - baseW},${bh - 10} L ${50 - stemW},${stemY} L ${50 - stemW},${cupDepth + 30} Q 50,${cupDepth + 20} ${50 - sw},${cupDepth} L ${50 - sw},${nh + 20} Z`;
          }
        }
      }
    }

    let resolvedStyle = style;

    switch (resolvedStyle) {
      case 'heart':
        return "M 38,15 L 62,15 L 62,60 C 72,60 88,70 88,95 C 88,135 78,180 50,240 C 22,180 12,135 12,95 C 12,70 28,60 38,60 Z";
      case 'flask':
        return "M 36,15 L 64,15 L 64,70 L 88,210 C 91,230 80,240 50,240 C 20,240 9,230 12,210 L 36,70 Z";
      case 'beaker':
        return "M 32,15 L 68,15 L 68,50 L 82,50 L 82,225 C 82,238 70,240 50,240 C 30,240 18,238 18,225 L 18,50 L 32,50 Z";
      case 'hex':
        return "M 35,15 L 65,15 L 65,45 L 82,75 L 82,200 L 65,240 L 35,240 L 18,200 L 18,75 L 35,45 Z";
      case 'potion':
        return "M 36,15 L 64,15 L 64,70 C 84,85 88,115 88,150 C 88,200 71,240 50,240 C 29,240 12,200 12,150 C 12,115 16,85 36,70 Z";
      case 'square':
        return "M 35,15 L 65,15 L 65,60 L 82,65 L 82,225 C 82,235 76,240 50,240 C 24,240 18,235 18,225 L 18,65 L 35,60 Z";
      case 'decanter':
        return "M 32,15 Q 50,25 68,15 L 62,65 C 82,80 86,110 86,150 Q 86,230 50,240 Q 14,230 14,150 C 14,110 18,80 38,65 Z";
      case 'star':
        return "M 34,15 L 66,15 L 66,60 C 85,75 90,110 84,150 L 84,215 C 84,230 65,240 50,240 C 35,240 16,230 16,215 L 16,150 C 10,110 15,75 34,60 Z";
      case 'goblet':
        return "M 22,15 L 78,15 L 82,90 L 64,140 Q 64,190 59,215 L 73,215 L 73,240 L 27,240 L 27,215 L 41,215 Q 36,190 36,140 L 18,90 Z";
      case 'testtube':
        return "M 32,15 L 68,15 L 68,205 C 68,230 58,240 50,240 C 42,240 32,230 32,205 Z";
      case 'standard':
      default:
        return "M 32,15 L 68,15 L 68,60 C 68,75 85,80 85,100 L 85,220 C 85,235 70,240 50,240 C 30,240 15,235 15,220 L 15,100 C 15,80 32,75 32,60 Z";
    }
  };

  const bottlePath = React.useMemo(() => getVesselPath(vesselStyle), [vesselStyle]);

  // Custom inline dynamic glow factor if special skin glow color is purchased!
  const customGlowShadow = skinGlowColor 
    ? { filter: `drop-shadow(0 0 10px ${skinGlowColor})` } 
    : undefined;

  return (
    <div
      onClick={() => onSelect(bottle.id)}
      className="relative flex flex-col items-center cursor-pointer select-none group focus:outline-none"
      id={`bottle-item-${bottle.id}`}
      style={{
        transformOrigin: isPouring ? '50% 5%' : '50% 50%',
        transform: isPouring
          ? `translate3d(${pourOffset.x}px, ${pourOffset.y}px, 0) rotate(${pourAngle}deg)`
          : isSelected
          ? (isCompact ? 'translate3d(0, -16px, 0)' : 'translate3d(0, -28px, 0)')
          : 'translate3d(0, 0, 0)',
        transition: isPouring ? 'none' : 'transform 0.38s cubic-bezier(0.25, 1, 0.5, 1)',
        zIndex: isSelected || isPouring ? 50 : 10,
      }}
    >
      {/* 2D soft selection glowing backlight shadow with custom skin glow compatibility */}
      {isSelected && (
        <div 
          className="absolute top-[4px] bottom-[-2px] inset-x-0.5 rounded-[36px] blur-lg -z-10 animate-pulse"
          style={{ backgroundColor: skinGlowColor || 'rgba(34, 211, 238, 0.5)' }}
        />
      )}
      {isHintSource && !isSelected && (
        <div className="absolute top-[4px] bottom-[-2px] inset-x-0.5 bg-amber-400/25 rounded-[36px] blur-md -z-10 animate-pulse" />
      )}
      {isHintTarget && (
        <div className="absolute top-[4px] bottom-[-2px] inset-x-0.5 bg-emerald-400/25 rounded-[36px] blur-md -z-10 animate-pulse" />
      )}

      {/* The Vessel - scaled perfectly for high-fidelity spacious gameplay */}
      <div 
        className={
          width && height ? "relative" : (
            isGiant
              ? "relative w-[100px] h-[240px] min-[360px]:w-[110px] min-[360px]:h-[264px] min-[400px]:w-[120px] min-[400px]:h-[288px] sm:w-[145px] sm:h-[348px] md:w-[165px] md:h-[396px] lg:w-[185px] lg:h-[444px]"
              : isCompact
              ? "relative w-[54px] h-[129px] min-[360px]:w-[58px] min-[360px]:h-[139px] min-[400px]:w-[64px] min-[400px]:h-[153px] sm:w-[78px] sm:h-[187px] md:w-[88px] md:h-[211px] lg:w-[98px] lg:h-[235px]"
              : "relative w-[68px] h-[163px] min-[360px]:w-[76px] min-[360px]:h-[182px] min-[400px]:w-[84px] min-[400px]:h-[201px] sm:w-[98px] sm:h-[235px] md:w-[110px] md:h-[264px] lg:w-[122px] lg:h-[292px]"
          )
        }
        style={{
          width: width ? `${width}px` : undefined,
          height: height ? `${height}px` : undefined,
          ...customGlowShadow
        }}
      >
        <svg
          viewBox="0 0 100 240"
          className="w-full h-full overflow-visible drop-shadow-[0_12px_16px_rgba(0,0,0,0.5)]"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Defs block */}
          <defs>
            {/* Rich, vibrant liquid gradient for each color */}
            {layers.map((l, index) => {
              const uniqId = `liq-${bottle.id}-${index}-${l.volume.toFixed(3)}`;
              return (
                <linearGradient key={index} id={uniqId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={l.color} stopOpacity="0.85" />
                  <stop offset="15%" stopColor={l.color} stopOpacity="1" />
                  <stop offset="85%" stopColor={l.color} stopOpacity="1" />
                  <stop offset="100%" stopColor={l.color} stopOpacity="0.75" />
                </linearGradient>
              );
            })}

            {/* Specular highlighting overlay for premium glossy glass */}
            <linearGradient id="glassShinyGloss" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
              <stop offset="10%" stopColor="#FFFFFF" stopOpacity="0.2" />
              <stop offset="25%" stopColor="#FFFFFF" stopOpacity="0.0" />
              <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.0" />
              <stop offset="85%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="95%" stopColor="#FFFFFF" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.8" />
            </linearGradient>

            {/* Realistic edge refraction for 3D depth */}
            <linearGradient id="glassEdgeRefraction" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.35" />
              <stop offset="8%" stopColor="#000000" stopOpacity="0.0" />
              <stop offset="92%" stopColor="#000000" stopOpacity="0.0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.35" />
            </linearGradient>

            {/* Premium glass look background gradient */}
            <linearGradient id="glassBodyBg" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
              <stop offset="30%" stopColor="#ffffff" stopOpacity="0.12" />
              <stop offset="70%" stopColor="#ffffff" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.28" />
            </linearGradient>

            {/* Double dark gradient reflection inside */}
            <linearGradient id="solidBackShadow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.0" />
              <stop offset="90%" stopColor="#000000" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* Liquid content clipping mask using our custom 2D narrow-neck bottle shape */}
          <clipPath id={`clip-${bottle.id}`}>
            <path d={bottlePath} />
          </clipPath>

          {/* BACKGROUND: Premium transparent glass look */}
          <path
            d={bottlePath}
            fill={skinGlowColor ? "rgba(255, 255, 255, 0.15)" : "url(#glassBodyBg)"}
          />
          {/* Inner refraction shadow to give thickness to the glass */}
          <path
            d={bottlePath}
            fill="url(#glassEdgeRefraction)"
            pointerEvents="none"
          />

          {/* Liquid layers inside the narrow neck flask clipping boundary */}
          <g clipPath={`url(#clip-${bottle.id})`}>
            <g style={{
              transformOrigin: isPouring ? '50px 12px' : `50px ${originY}px`,
              transform: isPouring ? `rotate(${-pourAngle}deg)` : 'rotate(0deg)',
              transition: isPouring ? 'none' : 'transform 0.38s cubic-bezier(0.25, 1, 0.5, 1)'
            }}>
              {liquidSegments.map((segment, index) => {
                const heightY = 240 - (segment.startY + segment.height);
                const isBottom = segment.startY === 0;
                const uniqId = `liq-${bottle.id}-${index}-${segment.volume.toFixed(3)}`;

                return (
                  <g key={index}>
                    {/* Liquid solid rectangle (broad to fully cover body) */}
                    <rect
                      x="-250"
                      y={heightY - 1}
                      width="600"
                      height={segment.height + (isBottom ? 200 : 3)}
                      fill={`url(#${uniqId})`}
                    />

                    {/* Gentle shadow divider between colors for incredible physical layering */}
                    {!isBottom && (
                      <rect
                        x="-150"
                        y={heightY + segment.height - 4}
                        width="400"
                        height="8"
                        fill="url(#solidBackShadow)"
                        opacity="0.85"
                      />
                    )}

                    {/* Mini physical curved bubble line for realistic 2D liquid layer meniscus */}
                    <path
                      d={`M -150,${heightY} Q 50,${heightY + 4} 250,${heightY}`}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.4"
                      strokeWidth="2.5"
                    />

                    {/* High quality curvy surface top highlights for the topmost layer */}
                    {segment.isTop && (
                      <>
                        {/* Curved meniscus surface filled with the layer color to represent the liquid surface curvature */}
                        <ellipse
                          cx="50"
                          cy={heightY}
                          rx="70"
                          ry="5.5"
                          fill={`url(#${uniqId})`}
                        />
                        <ellipse
                          cx="50"
                          cy={heightY}
                          rx="70"
                          ry="6"
                          fill="#FFFFFF"
                          opacity="0.45"
                        />
                      </>
                    )}
                  </g>
                );
              })}
            </g>
          </g>

            {/* Dynamic Pour Stream (cascading matching liquid block flowing directly into the destination bottle) */}
            {isStreamActive && streamColor && (
              <>
                {/* Subtle Ripples at the destination surface */}
                <ellipse cx="50" cy={surfaceY} rx="20" ry="4" fill="none" stroke={streamColor} strokeWidth="2" opacity="0.8">
                  <animate attributeName="rx" values="10;30" dur="0.6s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.8;0" dur="0.6s" repeatCount="indefinite" />
                </ellipse>
                <ellipse cx="50" cy={surfaceY} rx="10" ry="2" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.6">
                  <animate attributeName="rx" values="5;20" dur="0.6s" repeatCount="indefinite" begin="0.3s" />
                  <animate attributeName="opacity" values="0.6;0" dur="0.6s" repeatCount="indefinite" begin="0.3s" />
                </ellipse>

                {/* Straight downward stream from the target bottle mouth to the liquid surface */}
                <path
                  d={`M 50,-30 L 50,${surfaceY}`}
                  fill="none"
                  stroke={streamColor}
                  strokeWidth="11.5"
                  strokeLinecap="round"
                  opacity="0.95"
                />
                {/* Inner shiny highlights for realistic fluid flow */}
                <path
                  d={`M 50,-30 L 50,${surfaceY}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity="0.45"
                />
                {/* Moving fluid downward dash highlight to show downward flow motion */}
                <path
                  d={`M 50,-30 L 50,${surfaceY}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="15, 15"
                  opacity="0.6"
                >
                  <animate attributeName="strokeDashoffset" values="0;30" dur="0.4s" repeatCount="indefinite" />
                </path>

                {/* Subtle splash particles / droplets flying up from the impact point */}
                <g opacity="0.85">
                  {/* Left splash particle */}
                  <circle cx="50" cy={surfaceY} r="2.5" fill={streamColor}>
                    <animate attributeName="cx" values="50;35;30" dur="0.45s" repeatCount="indefinite" />
                    <animate attributeName="cy" values={`${surfaceY};${surfaceY - 20};${surfaceY}`} dur="0.45s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1;1;0" dur="0.45s" repeatCount="indefinite" />
                  </circle>
                  {/* Right splash particle */}
                  <circle cx="50" cy={surfaceY} r="2.5" fill={streamColor}>
                    <animate attributeName="cx" values="50;65;70" dur="0.45s" repeatCount="indefinite" begin="0.12s" />
                    <animate attributeName="cy" values={`${surfaceY};${surfaceY - 22};${surfaceY}`} dur="0.45s" repeatCount="indefinite" begin="0.12s" />
                    <animate attributeName="opacity" values="1;1;0" dur="0.45s" repeatCount="indefinite" begin="0.12s" />
                  </circle>
                  {/* Upper white spark particle */}
                  <circle cx="50" cy={surfaceY} r="2" fill="#FFFFFF">
                    <animate attributeName="cx" values="50;46;42" dur="0.4s" repeatCount="indefinite" begin="0.25s" />
                    <animate attributeName="cy" values={`${surfaceY};${surfaceY - 25};${surfaceY - 5}`} dur="0.4s" repeatCount="indefinite" begin="0.25s" />
                    <animate attributeName="opacity" values="1;0.8;0" dur="0.4s" repeatCount="indefinite" begin="0.25s" />
                  </circle>
                  {/* Lower white spark particle */}
                  <circle cx="50" cy={surfaceY} r="1.8" fill="#FFFFFF">
                    <animate attributeName="cx" values="50;54;58" dur="0.4s" repeatCount="indefinite" begin="0.06s" />
                    <animate attributeName="cy" values={`${surfaceY};${surfaceY - 18};${surfaceY - 3}`} dur="0.4s" repeatCount="indefinite" begin="0.06s" />
                    <animate attributeName="opacity" values="1;0.8;0" dur="0.4s" repeatCount="indefinite" begin="0.06s" />
                  </circle>
                </g>

                {/* Subtle bubbles rising up in the target bottle */}
                <g opacity="0.7">
                  <circle cx="45" cy={surfaceY + 30} r="2.5" fill="#FFFFFF">
                    <animate attributeName="cy" values={`${surfaceY + 40};${surfaceY}`} dur="0.8s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0;0.7;0" dur="0.8s" repeatCount="indefinite" />
                  </circle>
                  <circle cx="55" cy={surfaceY + 20} r="3.5" fill="#FFFFFF">
                    <animate attributeName="cy" values={`${surfaceY + 30};${surfaceY}`} dur="1s" repeatCount="indefinite" begin="0.4s" />
                    <animate attributeName="opacity" values="0;0.7;0" dur="1s" repeatCount="indefinite" begin="0.4s" />
                  </circle>
                </g>
              </>
            )}
          {/* Integrated Premium Glowing Glass Effect */}
          {/* Integrated Premium Glowing Glass Effect */}
          {skinGlowColor ? (
            <>
              {/* Outer soft bloom (wide) with subtle animated shimmer */}
              <path
                d={bottlePath}
                fill="none"
                stroke={skinGlowColor}
                strokeOpacity="0.25"
                strokeWidth="18"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-pulse"
                style={{ animationDuration: '2.5s' }}
              />
              {/* Mid bloom */}
              <path
                d={bottlePath}
                fill="none"
                stroke={skinGlowColor}
                strokeOpacity="0.5"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Core neon light */}
              <path
                d={bottlePath}
                fill="none"
                stroke={skinGlowColor}
                strokeOpacity="1"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Inner bright reflection for the neon tube look */}
              <path
                d={bottlePath}
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.7"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <>
              {/* Clean elegant glass outline */}
              <path
                d={bottlePath}
                fill="none"
                stroke={isDarkTheme ? "rgba(255, 255, 255, 0.45)" : "rgba(0, 0, 0, 0.2)"}
                strokeOpacity="1"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Bright inner edge highlight for premium glass realism */}
              <path
                d={bottlePath}
                fill="none"
                stroke="rgba(255, 255, 255, 0.85)"
                strokeOpacity="1"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {/* Subtle inner shiny glass stroke highlight (Standard bottles) */}
          {!skinGlowColor && (
            <path
              d={bottlePath}
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.5"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          )}

          {/* Specular vector glaze gloss across the vertical axis */}
          <path
            d={bottlePath}
            fill="url(#glassShinyGloss)"
            pointerEvents="none"
          />

          {/* Elegant Open Glass Rim */}
          <g>
            {skinGlowColor ? (
              <>
                {/* Glow rim bloom */}
                <rect x="26" y="11" width="48" height="8" rx="4" fill="none" stroke={skinGlowColor} strokeOpacity="0.3" strokeWidth="12" className="animate-pulse" style={{ animationDuration: '2.5s' }} />
                {/* Core rim neon */}
                <rect x="26" y="11" width="48" height="8" rx="4" fill="none" stroke={skinGlowColor} strokeOpacity="1" strokeWidth="4" />
                <rect x="26" y="11" width="48" height="8" rx="4" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.5" />
              </>
            ) : (
              <>
                <rect
                  x="26"
                  y="11"
                  width="48"
                  height="8"
                  rx="4"
                  fill={isDarkTheme ? "rgba(255, 255, 255, 0.15)" : "rgba(255, 255, 255, 0.4)"}
                  stroke={isDarkTheme ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.2)"}
                  strokeWidth="3"
                />
                <rect
                  x="26"
                  y="11"
                  width="48"
                  height="8"
                  rx="4"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.8)"
                  strokeWidth="1"
                />
              </>
            )}
          </g>
        </svg>

        {/* Level completed glittering celebration star overlay */}
        {totalVolume === capacity && layers.length === 1 && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-br from-yellow-300 via-amber-400 to-amber-500 text-neutral-950 rounded-full w-8 h-8 flex items-center justify-center text-xs font-black animate-bounce shadow-[0_4px_12px_rgba(245,158,11,0.5)] border-2 border-white">
            ⭐
          </div>
        )}
      </div>
    </div>
  );
};

export const Bottle = React.memo(BottleComponent, (prev, next) => {
  let layersEqual = false;
  if (!prev.animatingLayers && !next.animatingLayers) layersEqual = true;
  else if (prev.animatingLayers && next.animatingLayers && prev.animatingLayers.length === next.animatingLayers.length) {
    layersEqual = prev.animatingLayers.every((l, i) => {
      const nextL = next.animatingLayers![i];
      return l.color === nextL.color && l.volume === nextL.volume && l.colorName === nextL.colorName;
    });
  }

  return prev.bottle === next.bottle &&
    prev.isSelected === next.isSelected &&
    prev.isHintSource === next.isHintSource &&
    prev.isHintTarget === next.isHintTarget &&
    prev.pourAngle === next.pourAngle &&
    prev.pourOffset.x === next.pourOffset.x &&
    prev.pourOffset.y === next.pourOffset.y &&
    prev.isStreamActive === next.isStreamActive &&
    prev.streamColor === next.streamColor &&
    prev.vesselStyle === next.vesselStyle &&
    prev.skinGlowColor === next.skinGlowColor &&
    prev.isGiant === next.isGiant &&
    prev.isCompact === next.isCompact &&
    prev.isDarkTheme === next.isDarkTheme &&
    layersEqual;
});
