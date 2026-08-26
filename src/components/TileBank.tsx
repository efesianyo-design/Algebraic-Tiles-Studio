import React, { useState } from 'react';
import { TileType, TileSign, TileOrientation, ColorTheme, WorkspaceZone } from '../types';
import { THEME_CONFIGS, parseExpressionToCounts } from '../utils/mathUtils';
import { RotateCw, Sparkles, Send, Lightbulb, Package, Hash } from 'lucide-react';
import { playTilePlace, playZeroPairSparkle } from '../utils/audio';

interface TileBankProps {
  theme: ColorTheme;
  activeZone: WorkspaceZone;
  onAddTile: (
    type: TileType,
    sign: TileSign,
    orientation: TileOrientation,
    zone?: WorkspaceZone,
    value?: string
  ) => void;
  onAddZeroPair: (type: TileType, zone?: WorkspaceZone) => void;
  onLoadPolynomial?: (counts: {
    x2Pos: number;
    x2Neg: number;
    xPos: number;
    xNeg: number;
    unitPos: number;
    unitNeg: number;
  }) => void;
  totalTilesCount: number;
}

export const TileBank: React.FC<TileBankProps> = ({
  theme,
  activeZone,
  onAddTile,
  onAddZeroPair,
  onLoadPolynomial,
  totalTilesCount,
}) => {
  const [selectedSign, setSelectedSign] = useState<TileSign>(1);
  const [xOrientation, setXOrientation] = useState<TileOrientation>('horizontal');
  const [activeVarName, setActiveVarName] = useState<string>('x');
  const [customExpr, setCustomExpr] = useState('');
  const [exprError, setExprError] = useState(false);
  const themeConfig = THEME_CONFIGS[theme] || THEME_CONFIGS.classic;

  const handleCreate = (type: TileType) => {
    playTilePlace();
    onAddTile(type, selectedSign, xOrientation, activeZone, activeVarName);
  };

  const handleCreateZeroPair = (type: TileType) => {
    playZeroPairSparkle();
    onAddZeroPair(type, activeZone);
  };

  const handleLoadCustomExpr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customExpr.trim()) return;

    const counts = parseExpressionToCounts(customExpr);
    if (!counts) {
      setExprError(true);
      setTimeout(() => setExprError(false), 2000);
      return;
    }

    if (onLoadPolynomial) {
      playTilePlace();
      onLoadPolynomial(counts);
      setCustomExpr('');
    }
  };

  const variableLetter = activeVarName || 'x';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-5 text-slate-800">
      {/* Tile Palette Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Tile Palette</h3>
          <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full font-medium">
            {totalTilesCount} on canvas
          </span>
        </div>

        {/* Literal Variable Selector */}
        <div className="mb-3 flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg p-2">
          <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <span>Variable:</span>
          </span>
          <div className="flex items-center gap-1">
            {['x', 'y', 'w', 'h', 'm'].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setActiveVarName(v)}
                className={`w-6 h-6 rounded text-xs font-mono font-bold transition-all border ${
                  activeVarName === v
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {/* var_x2 Tile */}
          <div
            onClick={() => handleCreate('var_x2')}
            className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 rounded-lg cursor-pointer transition-all group shadow-2xs"
            title={`Add ${selectedSign > 0 ? `+${variableLetter}²` : `-${variableLetter}²`} tile`}
          >
            <div
              className={`w-11 h-11 rounded-sm flex items-center justify-center font-bold text-sm transition-transform group-hover:scale-105 ${
                selectedSign > 0 ? themeConfig.x2Pos : themeConfig.x2Neg
              }`}
            >
              {selectedSign > 0 ? `${variableLetter}²` : `-${variableLetter}²`}
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold text-slate-700 block">Quadratic ({variableLetter}²)</span>
              <span className="text-[10px] text-slate-400">Area = {variableLetter}²</span>
            </div>
          </div>

          {/* var_x Tile */}
          <div
            onClick={() => handleCreate('var_x')}
            className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 rounded-lg cursor-pointer transition-all group shadow-2xs"
            title={`Add ${selectedSign > 0 ? `+${variableLetter}` : `-${variableLetter}`} tile`}
          >
            <div
              style={{
                width: xOrientation === 'horizontal' ? '44px' : '16px',
                height: xOrientation === 'horizontal' ? '16px' : '44px',
              }}
              className={`rounded-sm flex items-center justify-center font-bold text-xs transition-transform group-hover:scale-105 ${
                selectedSign > 0 ? themeConfig.xPos : themeConfig.xNeg
              }`}
            >
              {selectedSign > 0 ? variableLetter : `-${variableLetter}`}
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold text-slate-700 block">Linear ({variableLetter})</span>
              <span className="text-[10px] text-slate-400">Length = {variableLetter}</span>
            </div>
          </div>

          {/* unit_10 Tile (Ten Rod) */}
          <div
            onClick={() => handleCreate('unit_10')}
            className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 rounded-lg cursor-pointer transition-all group shadow-2xs"
            title={`Add ${selectedSign > 0 ? '+10' : '-10'} Ten Rod`}
          >
            <div
              className={`w-14 h-5 rounded-sm flex items-center justify-center font-extrabold text-[11px] transition-transform group-hover:scale-105 ${
                selectedSign > 0 ? themeConfig.unit10Pos : themeConfig.unit10Neg
              }`}
            >
              {selectedSign > 0 ? '10-Rod' : '-10-Rod'}
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold text-slate-700 block flex items-center justify-end gap-1">
                <Hash className="w-3 h-3 text-amber-500" />
                <span>10-Unit Rod</span>
              </span>
              <span className="text-[10px] text-slate-400">Value = 10 units</span>
            </div>
          </div>

          {/* unit_1 Tile */}
          <div
            onClick={() => handleCreate('unit_1')}
            className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 rounded-lg cursor-pointer transition-all group shadow-2xs"
            title={`Add ${selectedSign > 0 ? '+1' : '-1'} tile`}
          >
            <div
              className={`w-6 h-6 rounded-sm flex items-center justify-center font-bold text-xs transition-transform group-hover:scale-110 ${
                selectedSign > 0 ? themeConfig.unitPos : themeConfig.unitNeg
              }`}
            >
              {selectedSign > 0 ? '1' : '-1'}
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold text-slate-700 block">Unit Square (1)</span>
              <span className="text-[10px] text-slate-400">1 × 1 dimension</span>
            </div>
          </div>

          {/* container Tile (Grouping bracket/cup) */}
          <div
            onClick={() => handleCreate('container')}
            className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 rounded-lg cursor-pointer transition-all group shadow-2xs"
            title={`Add Grouping Container ( )`}
          >
            <div
              className={`w-14 h-7 rounded-md flex items-center justify-center font-bold text-xs transition-transform group-hover:scale-105 ${
                selectedSign > 0 ? themeConfig.containerPos : themeConfig.containerNeg
              }`}
            >
              ( {variableLetter} )
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold text-slate-700 block flex items-center justify-end gap-1">
                <Package className="w-3 h-3 text-indigo-500" />
                <span>Container Group</span>
              </span>
              <span className="text-[10px] text-slate-400">Parentheses bucket</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sign Toggle */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Sign Toggle</h3>
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200/60">
          <button
            id="sign-positive-btn"
            type="button"
            onClick={() => setSelectedSign(1)}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
              selectedSign === 1
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            POSITIVE (+)
          </button>
          <button
            id="sign-negative-btn"
            type="button"
            onClick={() => setSelectedSign(-1)}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
              selectedSign === -1
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            NEGATIVE (−)
          </button>
        </div>
      </div>

      {/* Orientation Switch for linear tiles */}
      <div className="flex items-center justify-between pt-0.5">
        <span className="text-xs font-medium text-slate-500">Linear Tile Rotation</span>
        <button
          id="toggle-orientation-btn"
          type="button"
          onClick={() => setXOrientation(xOrientation === 'horizontal' ? 'vertical' : 'horizontal')}
          className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-indigo-600 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-md transition-colors font-medium border border-slate-200"
        >
          <RotateCw className="w-3.5 h-3.5 text-indigo-600" />
          <span className="capitalize">{xOrientation === 'horizontal' ? '0° (H)' : '90° (V)'}</span>
        </button>
      </div>

      {/* Zero Pairs & Fast Spawns */}
      <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 flex flex-col gap-2">
        <div className="flex items-center gap-1.5 text-xs text-amber-700 font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Quick Zero-Pair (+ & −)</span>
        </div>
        <div className="grid grid-cols-4 gap-1 text-xs">
          <button
            id="add-zp-x2-btn"
            type="button"
            onClick={() => handleCreateZeroPair('var_x2')}
            className="bg-white hover:bg-indigo-50 text-slate-700 py-1 px-1 rounded border border-slate-200 hover:border-indigo-300 font-medium transition-colors text-[10px] shadow-2xs text-center"
          >
            ± {variableLetter}²
          </button>
          <button
            id="add-zp-x-btn"
            type="button"
            onClick={() => handleCreateZeroPair('var_x')}
            className="bg-white hover:bg-indigo-50 text-slate-700 py-1 px-1 rounded border border-slate-200 hover:border-indigo-300 font-medium transition-colors text-[10px] shadow-2xs text-center"
          >
            ± {variableLetter}
          </button>
          <button
            id="add-zp-unit-btn"
            type="button"
            onClick={() => handleCreateZeroPair('unit_1')}
            className="bg-white hover:bg-indigo-50 text-slate-700 py-1 px-1 rounded border border-slate-200 hover:border-indigo-300 font-medium transition-colors text-[10px] shadow-2xs text-center"
          >
            ± 1
          </button>
          <button
            id="add-zp-unit10-btn"
            type="button"
            onClick={() => handleCreateZeroPair('unit_10')}
            className="bg-white hover:bg-indigo-50 text-slate-700 py-1 px-1 rounded border border-slate-200 hover:border-indigo-300 font-medium transition-colors text-[10px] shadow-2xs text-center"
          >
            ± 10
          </button>
        </div>
      </div>

      {/* Expression Quick Loader */}
      {onLoadPolynomial && (
        <form onSubmit={handleLoadCustomExpr} className="flex flex-col gap-1.5">
          <label htmlFor="custom-expr-input" className="text-[11px] font-semibold text-slate-500">
            Spawn Expression (e.g. 2x² - 3x + 4):
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="custom-expr-input"
              type="text"
              value={customExpr}
              onChange={(e) => setCustomExpr(e.target.value)}
              placeholder="e.g. x^2 + 5x + 6"
              className={`flex-1 bg-slate-50 border ${
                exprError ? 'border-rose-400 text-rose-600' : 'border-slate-200 text-slate-900'
              } text-xs px-2.5 py-1.5 rounded-lg focus:border-indigo-500 focus:bg-white focus:outline-none placeholder-slate-400`}
            />
            <button
              id="load-expr-btn"
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white p-1.5 rounded-lg transition-colors flex items-center justify-center shrink-0 shadow-sm"
              title="Spawn Expression Tiles"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
          {exprError && (
            <span className="text-[10px] text-rose-500 font-medium">
              Please enter a valid algebraic expression
            </span>
          )}
        </form>
      )}

      {/* Geometric Tip Card */}
      <div className="mt-auto p-3 bg-indigo-50/80 border border-indigo-100 rounded-xl flex items-start gap-2 text-indigo-800">
        <Lightbulb className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed">
          <strong>Tip:</strong> Hover over any tile to flip its sign, rotate linear bars, or customize its literal variable name!
        </p>
      </div>
    </div>
  );
};
