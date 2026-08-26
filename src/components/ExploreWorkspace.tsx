import React, { useState, useRef } from 'react';
import { PlacedTile, ColorTheme, TileType, TileSign, TileOrientation, WorkspaceZone } from '../types';
import { AlgebraTile } from './AlgebraTile';
import { TileBank } from './TileBank';
import { MathView } from './MathView';
import { SocraticHintCard } from './SocraticHintCard';
import { ExpressionInputBar } from './ExpressionInputBar';
import { getCounts, formatPolynomialLatex, findZeroPairs } from '../utils/mathUtils';
import {
  Sparkles,
  LayoutGrid,
  Calculator,
  Copy,
  Check,
  RotateCcw,
  Sliders,
  Maximize2,
  Trash2,
  Lightbulb,
} from 'lucide-react';
import { playZeroPairSparkle, playTilePlace, playTrashSound, playButtonClick } from '../utils/audio';

interface ExploreWorkspaceProps {
  tiles: PlacedTile[];
  theme: ColorTheme;
  isGridSnap: boolean;
  onAddTile: (type: TileType, sign: TileSign, orientation: TileOrientation, zone?: WorkspaceZone) => void;
  onAddZeroPair: (type: TileType, zone?: WorkspaceZone) => void;
  onUpdateTile: (id: string, updates: Partial<PlacedTile>) => void;
  onDeleteTile: (id: string) => void;
  onDuplicateTile: (tile: PlacedTile) => void;
  onSetTiles: React.Dispatch<React.SetStateAction<PlacedTile[]>>;
  onLoadPolynomial: (counts: { x2Pos: number; x2Neg: number; xPos: number; xNeg: number; unitPos: number; unitNeg: number }) => void;
}

export const ExploreWorkspace: React.FC<ExploreWorkspaceProps> = ({
  tiles,
  theme,
  isGridSnap,
  onAddTile,
  onAddZeroPair,
  onUpdateTile,
  onDeleteTile,
  onDuplicateTile,
  onSetTiles,
  onLoadPolynomial,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [copiedLatex, setCopiedLatex] = useState(false);
  const [evalX, setEvalX] = useState<number>(2);
  const [showEvaluator, setShowEvaluator] = useState(false);
  const [draggedTileId, setDraggedTileId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showGuide, setShowGuide] = useState(false);

  const exploreTiles = tiles.filter((t) => t.zone === 'explore_canvas');
  const counts = getCounts(exploreTiles);
  const polyInfo = formatPolynomialLatex(counts);
  const zeroPairs = findZeroPairs(exploreTiles);

  // Drag handlers
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, tile: PlacedTile) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    setDraggedTileId(tile.id);
    setDragOffset({
      x: clientX - rect.left - tile.x,
      y: clientY - rect.top - tile.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!draggedTileId || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    let newX = clientX - rect.left - dragOffset.x;
    let newY = clientY - rect.top - dragOffset.y;

    // Bound within container
    newX = Math.max(10, Math.min(rect.width - 90, newX));
    newY = Math.max(10, Math.min(rect.height - 90, newY));

    if (isGridSnap) {
      const snapSize = 26;
      newX = Math.round(newX / snapSize) * snapSize;
      newY = Math.round(newY / snapSize) * snapSize;
    }

    onUpdateTile(draggedTileId, { x: newX, y: newY });
  };

  const handleMouseUp = () => {
    if (draggedTileId) {
      setDraggedTileId(null);
    }
  };

  const handleLoadExpression = (newTiles: PlacedTile[], _rawExpr: string) => {
    onSetTiles((prev) => [...prev.filter((t) => t.zone !== 'explore_canvas'), ...newTiles]);
  };

  // Tidy & organize tiles into neat algebraic columns
  const handleTidyOrganize = () => {
    playTilePlace();
    let currentX = 30;
    const gap = 16;
    const updatedTiles = [...tiles];

    // Group by category: var_x2, var_x, unit_10, unit_1, container
    const x2s = exploreTiles.filter((t) => t.type === 'var_x2');
    const xs = exploreTiles.filter((t) => t.type === 'var_x');
    const unit10s = exploreTiles.filter((t) => t.type === 'unit_10');
    const units = exploreTiles.filter((t) => t.type === 'unit_1');
    const containers = exploreTiles.filter((t) => t.type === 'container');

    // Place var_x2 column
    if (x2s.length > 0) {
      let y = 30;
      x2s.forEach((t) => {
        const idx = updatedTiles.findIndex((item) => item.id === t.id);
        if (idx !== -1) {
          updatedTiles[idx] = { ...updatedTiles[idx], x: currentX, y };
        }
        y += 78 + gap;
      });
      currentX += 78 + gap * 2;
    }

    // Place var_x column
    if (xs.length > 0) {
      let y = 30;
      xs.forEach((t) => {
        const idx = updatedTiles.findIndex((item) => item.id === t.id);
        if (idx !== -1) {
          updatedTiles[idx] = { ...updatedTiles[idx], orientation: 'horizontal', rotation: 0, x: currentX, y };
        }
        y += 26 + gap;
      });
      currentX += 78 + gap * 2;
    }

    // Place unit_10 column
    if (unit10s.length > 0) {
      let y = 30;
      unit10s.forEach((t) => {
        const idx = updatedTiles.findIndex((item) => item.id === t.id);
        if (idx !== -1) {
          updatedTiles[idx] = { ...updatedTiles[idx], orientation: 'horizontal', rotation: 0, x: currentX, y };
        }
        y += 26 + gap;
      });
      currentX += 96 + gap * 2;
    }

    // Place unit_1 column in 2-wide or 4-wide grid
    if (units.length > 0) {
      let uX = currentX;
      let uY = 30;
      units.forEach((t, i) => {
        const idx = updatedTiles.findIndex((item) => item.id === t.id);
        if (idx !== -1) {
          updatedTiles[idx] = { ...updatedTiles[idx], x: uX, y: uY };
        }
        if ((i + 1) % 4 === 0) {
          uX = currentX;
          uY += 26 + gap;
        } else {
          uX += 26 + gap;
        }
      });
      currentX += 4 * (26 + gap) + gap;
    }

    // Place container column
    if (containers.length > 0) {
      let y = 30;
      containers.forEach((t) => {
        const idx = updatedTiles.findIndex((item) => item.id === t.id);
        if (idx !== -1) {
          updatedTiles[idx] = { ...updatedTiles[idx], x: currentX, y };
        }
        y += 56 + gap;
      });
    }

    onSetTiles(updatedTiles);
  };

  // Eliminate zero pairs with animation & sound
  const handleCancelZeroPairs = () => {
    if (zeroPairs.length === 0) return;
    playZeroPairSparkle();

    const idsToRemove = new Set<string>();
    zeroPairs.forEach(([id1, id2]) => {
      idsToRemove.add(id1);
      idsToRemove.add(id2);
    });

    onSetTiles((prev) => prev.filter((t) => !idsToRemove.has(t.id)));
  };

  // Flip all signs (+ -> - and - -> +)
  const handleFlipAll = () => {
    playTilePlace();
    onSetTiles((prev) =>
      prev.map((t) => (t.zone === 'explore_canvas' ? { ...t, sign: (t.sign * -1) as TileSign } : t))
    );
  };

  // Copy LaTeX
  const handleCopyLatex = () => {
    playButtonClick();
    navigator.clipboard.writeText(polyInfo.simplifiedLatex);
    setCopiedLatex(true);
    setTimeout(() => setCopiedLatex(false), 2000);
  };

  // Evaluate polynomial numeric value
  const numericValue =
    polyInfo.netX2 * Math.pow(evalX, 2) + polyInfo.netX * evalX + polyInfo.netUnit;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
      {/* Left Column: Tile Bank & Actions */}
      <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
        <TileBank
          theme={theme}
          activeZone="explore_canvas"
          onAddTile={onAddTile}
          onAddZeroPair={onAddZeroPair}
          onLoadPolynomial={onLoadPolynomial}
          totalTilesCount={exploreTiles.length}
        />

        {/* Canvas Tools */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-2.5">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Workspace Actions</span>
          
          <SocraticHintCard
            context={{
              mode: 'linear',
              equation: polyInfo.simplifiedLatex,
              targetVariable: 'x',
              currentState: `Raw tiles on board: ${exploreTiles.length}. Simplified polynomial: ${polyInfo.simplifiedLatex}. Active zero pairs: ${zeroPairs.length}.`,
            }}
          />
          
          <button
            id="tidy-organize-btn"
            type="button"
            onClick={handleTidyOrganize}
            disabled={exploreTiles.length === 0}
            className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200/80 disabled:opacity-40 text-slate-700 py-2 px-3 rounded-lg text-xs font-semibold transition-colors border border-slate-200/60"
          >
            <LayoutGrid className="w-4 h-4 text-indigo-600" />
            <span>Tidy & Group Like Terms</span>
          </button>

          <button
            id="cancel-zero-pairs-btn"
            type="button"
            onClick={handleCancelZeroPairs}
            disabled={zeroPairs.length === 0}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
              zeroPairs.length > 0
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-sm animate-pulse'
                : 'bg-slate-100 text-slate-400 opacity-50 cursor-not-allowed border border-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Cancel {zeroPairs.length} Zero Pair{zeroPairs.length === 1 ? '' : 's'}</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              id="flip-all-btn"
              type="button"
              onClick={handleFlipAll}
              disabled={exploreTiles.length === 0}
              className="flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 disabled:opacity-40 text-slate-700 py-1.5 px-2 rounded-lg text-xs transition-colors border border-slate-200/60 font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
              <span>Flip Signs (−1×)</span>
            </button>

            <button
              id="toggle-evaluator-btn"
              type="button"
              onClick={() => {
                playButtonClick();
                setShowEvaluator(!showEvaluator);
              }}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs transition-colors border ${
                showEvaluator
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-semibold'
                  : 'bg-slate-100 border-slate-200/60 text-slate-700 hover:bg-slate-200/80 font-medium'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Evaluate for x</span>
            </button>
          </div>
        </div>

        {/* Interactive Numeric Evaluator Widget */}
        {showEvaluator && (
          <div className="bg-white border border-indigo-100 rounded-xl p-4 flex flex-col gap-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5 text-indigo-600" />
                <span>Evaluate When x = {evalX}</span>
              </span>
              <span className="text-xs font-mono bg-indigo-50 px-2.5 py-0.5 rounded text-indigo-700 border border-indigo-200 font-semibold">
                f({evalX}) = {numericValue}
              </span>
            </div>

            <input
              id="eval-x-slider"
              type="range"
              min="-6"
              max="6"
              step="1"
              value={evalX}
              onChange={(e) => setEvalX(parseInt(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />

            <div className="text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex flex-col gap-1 font-mono">
              <div>
                • {polyInfo.netX2} × ({evalX})² = {polyInfo.netX2 * Math.pow(evalX, 2)}
              </div>
              <div>
                • {polyInfo.netX} × ({evalX}) = {polyInfo.netX * evalX}
              </div>
              <div>• Units = {polyInfo.netUnit}</div>
              <div className="text-indigo-700 font-bold border-t border-slate-200 pt-1">
                Total = {numericValue}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Custom Expression Builder + Status Bar + Interactive Mat Canvas */}
      <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4">
        {/* Custom Expression Builder with Brainingcamp-Style Math Keypad */}
        <ExpressionInputBar onLoadExpression={handleLoadExpression} />

        {/* Math Formula Status Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <span className="text-[11px] uppercase tracking-widest text-slate-400 font-bold">Standard Form:</span>
              <div className="text-lg font-bold text-slate-900 bg-slate-100 px-4 py-1.5 rounded-md border border-slate-200 inline-flex items-center font-serif italic">
                <MathView math={polyInfo.simplifiedLatex} inline={true} className="text-xl" />
              </div>
            </div>

            {/* Expanded Term-by-Term View */}
            {exploreTiles.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                <span>Raw Sum:</span>
                <div className="max-w-md overflow-x-auto text-slate-700 font-mono">
                  <MathView math={polyInfo.expandedLatex} inline={true} className="text-xs" />
                </div>
              </div>
            )}
          </div>

          {/* Counts and Copy Button */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowGuide((prev) => !prev)}
              className="flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
              <span>{showGuide ? 'Hide Guide' : '📖 How to Use'}</span>
            </button>

            <div className="flex items-center gap-2 text-xs bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              <span className="text-blue-600 font-bold">{counts.x2Pos - counts.x2Neg}x²</span>
              <span className="text-slate-300">|</span>
              <span className="text-emerald-600 font-bold">{counts.xPos - counts.xNeg}x</span>
              <span className="text-slate-300">|</span>
              <span className="text-amber-600 font-bold">{counts.unitPos - counts.unitNeg}</span>
            </div>

            <button
              id="copy-latex-btn"
              type="button"
              onClick={handleCopyLatex}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 transition-colors shadow-2xs"
              title="Copy standard LaTeX polynomial"
            >
              {copiedLatex ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLatex ? 'Copied' : 'Copy LaTeX'}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Learner Instructions */}
        {showGuide && (
          <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 text-xs text-amber-950 flex flex-col gap-2 shadow-sm animate-fadeIn">
            <div className="flex items-center justify-between font-bold text-amber-900">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>How to Master the Explore & Simplify Canvas:</span>
              </span>
              <span className="text-[10px] uppercase font-mono bg-amber-200 text-amber-900 px-2 py-0.5 rounded">
                Quick Guide
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] mt-1">
              <div className="bg-white/80 p-2.5 rounded-xl border border-amber-200 flex flex-col gap-1">
                <strong className="text-amber-950">1. Place & Drag Tiles</strong>
                <p className="text-amber-800">Click tiles from the left bank (or drag them) to construct polynomial expressions like <MathView math="2x^2 + 3x - 4" inline={true} />.</p>
              </div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-amber-200 flex flex-col gap-1">
                <strong className="text-amber-950">2. Zero Pair Sparkles</strong>
                <p className="text-amber-800">Opposite tiles (+ and -) cancel out to 0. Click "Cancel Zero Pairs" to eliminate matching opposites automatically.</p>
              </div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-amber-200 flex flex-col gap-1">
                <strong className="text-amber-950">3. Evaluate Values</strong>
                <p className="text-amber-800">Click "Evaluate When x =" on the left to test what number your algebraic expression equals when substituting <MathView math="x = 2, 3, \dots" inline={true} />.</p>
              </div>
            </div>
          </div>
        )}

        {/* Interactive Exploration Mat Canvas */}
        <div
          ref={containerRef}
          id="explore-canvas-container"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
          className="relative w-full h-[530px] bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden bg-grid-pattern shadow-sm"
        >
          {/* Subtle center workspace dashed layout guide */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[85%] h-[80%] border border-slate-200 border-dashed rounded-3xl" />
          </div>

          {/* Watermark / Empty state */}
          {exploreTiles.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-slate-400 select-none">
              <Maximize2 className="w-12 h-12 mb-2 stroke-[1.2] opacity-40 text-slate-400" />
              <p className="text-sm font-semibold text-slate-600">Workspace is empty</p>
              <p className="text-xs text-slate-400">Click tiles from the palette on the left to add them here</p>
            </div>
          )}

          {/* Render Placed Tiles */}
          {exploreTiles.map((tile) => (
            <AlgebraTile
              key={tile.id}
              tile={{
                ...tile,
                isZeroPairWith: zeroPairs.find((pair) => pair[0] === tile.id || pair[1] === tile.id)
                  ? 'paired'
                  : undefined,
              }}
              theme={theme}
              onUpdate={onUpdateTile}
              onDelete={onDeleteTile}
              onDuplicate={onDuplicateTile}
              onDragStart={handleDragStart}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
