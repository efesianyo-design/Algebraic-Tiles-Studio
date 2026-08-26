import React from 'react';
import { motion } from 'motion/react';
import { PlacedTile, ColorTheme } from '../types';
import { AlgebraTile } from './AlgebraTile';
import { MathView } from './MathView';
import { Scale, CheckCircle2, ArrowDownUp } from 'lucide-react';

interface BalanceScaleProps {
  leftTiles: PlacedTile[];
  rightTiles: PlacedTile[];
  leftLatex: string;
  rightLatex: string;
  theme: ColorTheme;
  testVarValue?: number;
  onUpdateTile?: (id: string, updates: Partial<PlacedTile>) => void;
  onDeleteTile?: (id: string) => void;
  onDuplicateTile?: (tile: PlacedTile) => void;
  onDragStart?: (e: React.MouseEvent | React.TouchEvent, tile: PlacedTile) => void;
}

export const BalanceScale: React.FC<BalanceScaleProps> = ({
  leftTiles,
  rightTiles,
  leftLatex,
  rightLatex,
  theme,
  testVarValue = 5,
  onUpdateTile,
  onDeleteTile,
  onDuplicateTile,
  onDragStart,
}) => {
  // Compute approximate weight for tilting dynamics
  const computeSideWeight = (tiles: PlacedTile[], varVal: number) => {
    return tiles.reduce((acc, t) => {
      let val = 1;
      if (t.type === 'unit_1') val = 1;
      else if (t.type === 'unit_10') val = 10;
      else if (t.type === 'var_x') val = varVal;
      else if (t.type === 'var_x2') val = varVal * varVal;
      return acc + t.sign * val;
    }, 0);
  };

  const leftWeight = computeSideWeight(leftTiles, testVarValue);
  const rightWeight = computeSideWeight(rightTiles, testVarValue);
  const weightDiff = rightWeight - leftWeight;

  // Maximum tilt angle clamped to [-14deg, +14deg]
  const tiltAngle = Math.max(-14, Math.min(14, weightDiff * 1.5));
  const isEquilibrium = Math.abs(weightDiff) < 0.1 && (leftTiles.length > 0 || rightTiles.length > 0);

  return (
    <div id="interactive-balance-scale" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white flex flex-col items-center relative overflow-hidden shadow-lg">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-radial from-indigo-950/40 via-transparent to-transparent pointer-events-none" />

      {/* Header Status Bar */}
      <div className="w-full flex items-center justify-between z-10 mb-4 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-600/30 border border-indigo-500/40 text-indigo-300">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Interactive Fulcrum Scale</h4>
            <p className="text-[11px] text-slate-400">Physics-inspired balance of algebraic equations</p>
          </div>
        </div>

        {/* Dynamic Equilibrium Badge */}
        <div className="flex items-center gap-2">
          {isEquilibrium ? (
            <span className="flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Balanced (L = R)</span>
            </span>
          ) : weightDiff > 0 ? (
            <span className="flex items-center gap-1 bg-amber-500/20 border border-amber-500/40 text-amber-300 px-2.5 py-1 rounded-full text-xs font-semibold">
              <ArrowDownUp className="w-3 h-3 text-emerald-400 rotate-180" />
              <span>Right Pan Heavier</span>
            </span>
          ) : weightDiff < 0 ? (
            <span className="flex items-center gap-1 bg-amber-500/20 border border-amber-500/40 text-amber-300 px-2.5 py-1 rounded-full text-xs font-semibold">
              <ArrowDownUp className="w-3 h-3 text-indigo-400" />
              <span>Left Pan Heavier</span>
            </span>
          ) : (
            <span className="text-xs text-slate-500">Empty Scale</span>
          )}
        </div>
      </div>

      {/* Mechanical Scale Visualization */}
      <div className="w-full max-w-2xl relative flex flex-col items-center my-4 h-[320px]">
        {/* Central Fulcrum Stand */}
        <div className="absolute bottom-4 flex flex-col items-center z-10 pointer-events-none">
          {/* Fulcrum Pivot Triangle */}
          <div className="w-0 h-0 border-l-[18px] border-l-transparent border-r-[18px] border-r-transparent border-b-[34px] border-b-slate-400 filter drop-shadow-md" />
          {/* Base Stand */}
          <div className="w-32 h-3.5 bg-slate-700 rounded-full border border-slate-600 shadow-md" />
        </div>

        {/* Rotating Scale Beam */}
        <motion.div
          animate={{ rotate: tiltAngle }}
          transition={{ type: 'spring', stiffness: 120, damping: 15 }}
          className="absolute top-10 w-[92%] h-4 bg-linear-to-r from-slate-600 via-slate-400 to-slate-600 rounded-full shadow-md flex items-center justify-between px-2 origin-center z-20"
        >
          {/* Left Pivot Joint */}
          <div className="w-3 h-3 rounded-full bg-indigo-400 border border-white shadow-xs" />
          {/* Center Pin */}
          <div className="w-4 h-4 rounded-full bg-amber-400 border-2 border-slate-900 shadow-sm" />
          {/* Right Pivot Joint */}
          <div className="w-3 h-3 rounded-full bg-emerald-400 border border-white shadow-xs" />

          {/* Left Hanging Pan Assembly */}
          <motion.div
            animate={{ rotate: -tiltAngle }}
            transition={{ type: 'spring', stiffness: 120, damping: 15 }}
            className="absolute -left-2 top-3 flex flex-col items-center origin-top w-56 sm:w-64"
          >
            {/* Hanging Chains */}
            <div className="w-full flex justify-between px-6">
              <div className="w-0.5 h-16 bg-slate-500/70 border-r border-slate-400/40" />
              <div className="w-0.5 h-16 bg-slate-500/70 border-r border-slate-400/40" />
            </div>

            {/* Left Pan Tray */}
            <div className="w-full min-h-[140px] bg-slate-800/90 border-2 border-indigo-500/60 rounded-2xl p-2.5 backdrop-blur-md shadow-xl flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-1.5 mb-2">
                <span className="text-[11px] font-bold text-indigo-300">Left Pan</span>
                <span className="text-[11px] font-mono text-indigo-200">
                  <MathView math={leftLatex || '0'} />
                </span>
              </div>
              <div className="flex-1 flex flex-wrap gap-1.5 items-center justify-center p-1 bg-slate-900/50 rounded-xl min-h-[70px]">
                {leftTiles.length === 0 ? (
                  <span className="text-[10px] text-slate-500">Empty</span>
                ) : (
                  leftTiles.map((tile) => (
                    <AlgebraTile
                      key={tile.id}
                      tile={tile}
                      theme={theme}
                      compact={true}
                      onUpdate={onUpdateTile}
                      onDelete={onDeleteTile}
                      onDuplicate={onDuplicateTile}
                      onDragStart={onDragStart}
                    />
                  ))
                )}
              </div>
            </div>
          </motion.div>

          {/* Right Hanging Pan Assembly */}
          <motion.div
            animate={{ rotate: -tiltAngle }}
            transition={{ type: 'spring', stiffness: 120, damping: 15 }}
            className="absolute -right-2 top-3 flex flex-col items-center origin-top w-56 sm:w-64"
          >
            {/* Hanging Chains */}
            <div className="w-full flex justify-between px-6">
              <div className="w-0.5 h-16 bg-slate-500/70 border-r border-slate-400/40" />
              <div className="w-0.5 h-16 bg-slate-500/70 border-r border-slate-400/40" />
            </div>

            {/* Right Pan Tray */}
            <div className="w-full min-h-[140px] bg-slate-800/90 border-2 border-emerald-500/60 rounded-2xl p-2.5 backdrop-blur-md shadow-xl flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-1.5 mb-2">
                <span className="text-[11px] font-bold text-emerald-300">Right Pan</span>
                <span className="text-[11px] font-mono text-emerald-200">
                  <MathView math={rightLatex || '0'} />
                </span>
              </div>
              <div className="flex-1 flex flex-wrap gap-1.5 items-center justify-center p-1 bg-slate-900/50 rounded-xl min-h-[70px]">
                {rightTiles.length === 0 ? (
                  <span className="text-[10px] text-slate-500">Empty</span>
                ) : (
                  rightTiles.map((tile) => (
                    <AlgebraTile
                      key={tile.id}
                      tile={tile}
                      theme={theme}
                      compact={true}
                      onUpdate={onUpdateTile}
                      onDelete={onDeleteTile}
                      onDuplicate={onDuplicateTile}
                      onDragStart={onDragStart}
                    />
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};
