import React, { useState, useRef } from 'react';
import { PlacedTile, ColorTheme, TileType, TileSign, TileOrientation, WorkspaceZone } from '../types';
import { AlgebraTile } from './AlgebraTile';
import { TileBank } from './TileBank';
import { MathView } from './MathView';
import { SocraticHintCard } from './SocraticHintCard';
import { MathInputBar } from './MathInputBar';
import { BalanceScale } from './BalanceScale';
import { getCounts, formatPolynomialLatex, findZeroPairs, computeEquationState } from '../utils/mathUtils';
import {
  Scale,
  Equal,
  Sparkles,
  PlusCircle,
  MinusCircle,
  Divide,
  CheckCircle2,
  History,
  Send,
  Layers,
  Flame,
  Lightbulb,
  ArrowRight,
} from 'lucide-react';
import { playZeroPairSparkle, playTilePlace, playSuccess, playButtonClick } from '../utils/audio';
import confetti from 'canvas-confetti';

interface EquationWorkspaceProps {
  tiles: PlacedTile[];
  theme: ColorTheme;
  isGridSnap: boolean;
  onAddTile: (type: TileType, sign: TileSign, orientation: TileOrientation, zone?: WorkspaceZone, value?: string) => void;
  onAddZeroPair: (type: TileType, zone?: WorkspaceZone) => void;
  onUpdateTile: (id: string, updates: Partial<PlacedTile>) => void;
  onDeleteTile: (id: string) => void;
  onDuplicateTile: (tile: PlacedTile) => void;
  onSetTiles: React.Dispatch<React.SetStateAction<PlacedTile[]>>;
}

export const EquationWorkspace: React.FC<EquationWorkspaceProps> = ({
  tiles,
  theme,
  isGridSnap,
  onAddTile,
  onAddZeroPair,
  onUpdateTile,
  onDeleteTile,
  onDuplicateTile,
  onSetTiles,
}) => {
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);

  const [activeZone, setActiveZone] = useState<WorkspaceZone>('eq_left');
  const [viewMode, setViewMode] = useState<'dual_pan' | 'balance_scale'>('dual_pan');
  const [testVarValue, setTestVarValue] = useState<number>(5);
  const [historySteps, setHistorySteps] = useState<string[]>([
    'Initial Equation Setup',
  ]);
  const [customEquationText, setCustomEquationText] = useState('');
  const [draggedTileId, setDraggedTileId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showGuide, setShowGuide] = useState(false);

  const leftTiles = tiles.filter((t) => t.zone === 'eq_left');
  const rightTiles = tiles.filter((t) => t.zone === 'eq_right');

  const leftCounts = getCounts(leftTiles);
  const rightCounts = getCounts(rightTiles);

  const leftInfo = formatPolynomialLatex(leftCounts);
  const rightInfo = formatPolynomialLatex(rightCounts);

  const leftZeroPairs = findZeroPairs(leftTiles);
  const rightZeroPairs = findZeroPairs(rightTiles);

  // Compute canonical equation state using our domain model
  const eqState = computeEquationState(leftTiles, rightTiles, 'x');

  // Check if solved: e.g. Left has 1 x and 0 units, Right has 0 x and c units
  const isSolvedLeft = leftInfo.netX === 1 && leftInfo.netUnit === 0 && rightInfo.netX === 0 && leftInfo.netX2 === 0 && rightInfo.netX2 === 0;
  const isSolvedRight = rightInfo.netX === 1 && rightInfo.netUnit === 0 && leftInfo.netX === 0 && leftInfo.netX2 === 0 && rightInfo.netX2 === 0;
  const isEquationSolved = eqState.isSolved || isSolvedLeft || isSolvedRight;
  const solvedValue = isSolvedLeft ? rightInfo.netUnit : isSolvedRight ? leftInfo.netUnit : null;

  // Check if ready to divide: strictly ax = b or b = ax with |a| > 1 (no variables on the other side, no constants on variable side)
  const varSideForDivision =
    leftInfo.netX !== 0 && leftInfo.netUnit === 0 && rightInfo.netX === 0 && leftInfo.netX2 === 0 && rightInfo.netX2 === 0
      ? 'left'
      : rightInfo.netX !== 0 && rightInfo.netUnit === 0 && leftInfo.netX === 0 && leftInfo.netX2 === 0 && rightInfo.netX2 === 0
      ? 'right'
      : null;

  const divisionCoeff = varSideForDivision === 'left' ? leftInfo.netX : varSideForDivision === 'right' ? rightInfo.netX : 0;
  const isDividable = varSideForDivision !== null && Math.abs(divisionCoeff) > 1;

  // Detect exact algebraic stage to provide intelligent next-step guidance
  const getAlgebraicAdvice = () => {
    // 1. Zero pairs exist on the scale
    const totalZP = leftZeroPairs.length + rightZeroPairs.length;
    if (totalZP > 0) {
      return {
        stage: 'zero_pairs',
        title: 'Cancel Zero Pairs',
        message: `There ${totalZP === 1 ? 'is 1 zero pair' : `are ${totalZP} zero pairs`} on the scale. Pop them first to simplify both sides.`,
        buttonHighlight: 'pop_zp',
        actionButton: {
          label: `Pop Zero Pairs (${totalZP})`,
          onClick: handleCancelAllZeroPairs,
        },
      };
    }

    // 2. Variables on BOTH sides (e.g. 3x = x + 8, or 3x - 1 = x + 5)
    if (leftInfo.netX !== 0 && rightInfo.netX !== 0) {
      if (leftInfo.netX > 0 && rightInfo.netX > 0) {
        const smallerCoeff = Math.min(leftInfo.netX, rightInfo.netX);
        const subVarText = smallerCoeff === 1 ? 'x' : `${smallerCoeff}x`;
        return {
          stage: 'eliminate_var',
          title: 'Collect Variables on One Side',
          message: `Variables are on both sides (${leftInfo.netX}x vs ${rightInfo.netX}x). Subtract ${subVarText} from both sides (Add −x).`,
          buttonHighlight: 'add_neg_x',
          actionButton: {
            label: `Add −x to Both Sides`,
            onClick: () => handleAddToBothSides('var_x', -1),
          },
        };
      } else {
        return {
          stage: 'eliminate_var',
          title: 'Eliminate Negative Variable (−x)',
          message: `Add +x to both sides to cancel opposing negative x tiles.`,
          buttonHighlight: 'add_pos_x',
          actionButton: {
            label: `Add +x to Both Sides`,
            onClick: () => handleAddToBothSides('var_x', 1),
          },
        };
      }
    }

    // 3. Constants on the variable side
    if (leftInfo.netX !== 0 && rightInfo.netX === 0) {
      if (leftInfo.netUnit > 0) {
        return {
          stage: 'eliminate_const',
          title: 'Isolate Variable Term',
          message: `Left side has constant +${leftInfo.netUnit}. Subtract 1 from both sides (Add −1) to isolate the variable.`,
          buttonHighlight: 'add_neg_1',
          actionButton: {
            label: `Add −1 to Both Sides`,
            onClick: () => handleAddToBothSides('unit_1', -1),
          },
        };
      } else if (leftInfo.netUnit < 0) {
        return {
          stage: 'eliminate_const',
          title: 'Isolate Variable Term',
          message: `Left side has constant ${leftInfo.netUnit}. Add +1 to both sides to cancel negative units.`,
          buttonHighlight: 'add_pos_1',
          actionButton: {
            label: `Add +1 to Both Sides`,
            onClick: () => handleAddToBothSides('unit_1', 1),
          },
        };
      }
    }

    if (rightInfo.netX !== 0 && leftInfo.netX === 0) {
      if (rightInfo.netUnit > 0) {
        return {
          stage: 'eliminate_const',
          title: 'Isolate Variable Term',
          message: `Right side has constant +${rightInfo.netUnit}. Subtract 1 from both sides (Add −1) to isolate the variable.`,
          buttonHighlight: 'add_neg_1',
          actionButton: {
            label: `Add −1 to Both Sides`,
            onClick: () => handleAddToBothSides('unit_1', -1),
          },
        };
      } else if (rightInfo.netUnit < 0) {
        return {
          stage: 'eliminate_const',
          title: 'Isolate Variable Term',
          message: `Right side has constant ${rightInfo.netUnit}. Add +1 to both sides to cancel negative units.`,
          buttonHighlight: 'add_pos_1',
          actionButton: {
            label: `Add +1 to Both Sides`,
            onClick: () => handleAddToBothSides('unit_1', 1),
          },
        };
      }
    }

    // 4. Divide both sides
    if (isDividable) {
      const constVal = varSideForDivision === 'left' ? rightInfo.netUnit : leftInfo.netUnit;
      return {
        stage: 'divide',
        title: 'Divide by Coefficient',
        message: `Both sides are isolated (${divisionCoeff}x = ${constVal}). Divide both sides by ${divisionCoeff} to isolate 1x.`,
        buttonHighlight: 'divide',
        actionButton: {
          label: `Divide Both Sides by ${divisionCoeff}`,
          onClick: handleDivideBothSides,
        },
      };
    }

    // 5. Solved
    if (isEquationSolved) {
      return {
        stage: 'solved',
        title: 'Equation Solved!',
        message: `x = ${solvedValue}`,
        buttonHighlight: null,
        actionButton: null,
      };
    }

    return null;
  };

  const advice = getAlgebraicAdvice();

  // Dragging inside Left/Right panes
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, tile: PlacedTile) => {
    const targetPane = tile.zone === 'eq_left' ? leftRef.current : rightRef.current;
    if (!targetPane) return;

    const rect = targetPane.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    setDraggedTileId(tile.id);
    setDragOffset({
      x: clientX - rect.left - tile.x,
      y: clientY - rect.top - tile.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent, zone: 'eq_left' | 'eq_right') => {
    if (!draggedTileId) return;
    const targetPane = zone === 'eq_left' ? leftRef.current : rightRef.current;
    if (!targetPane) return;

    const tile = tiles.find((t) => t.id === draggedTileId);
    if (!tile || tile.zone !== zone) return;

    const rect = targetPane.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    let newX = clientX - rect.left - dragOffset.x;
    let newY = clientY - rect.top - dragOffset.y;

    newX = Math.max(10, Math.min(rect.width - 60, newX));
    newY = Math.max(10, Math.min(rect.height - 60, newY));

    if (isGridSnap) {
      const snap = 26;
      newX = Math.round(newX / snap) * snap;
      newY = Math.round(newY / snap) * snap;
    }

    onUpdateTile(draggedTileId, { x: newX, y: newY });
  };

  // Zero-Pair Pop action when opposite-signed tiles collide
  const handleMouseUp = () => {
    if (draggedTileId) {
      const currentTile = tiles.find((t) => t.id === draggedTileId);
      if (currentTile) {
        // Check collision with opposite signed tiles in same zone
        const collidingOpposite = tiles.find(
          (t) =>
            t.id !== currentTile.id &&
            t.zone === currentTile.zone &&
            t.type === currentTile.type &&
            t.sign === -currentTile.sign &&
            Math.hypot(t.x - currentTile.x, t.y - currentTile.y) < 40
        );

        if (collidingOpposite) {
          playZeroPairSparkle();
          confetti({
            particleCount: 25,
            spread: 45,
            origin: { y: 0.5 },
            colors: ['#fbbf24', '#f43f5e', '#10b981'],
          });
          onSetTiles((prev) =>
            prev.filter((t) => t.id !== currentTile.id && t.id !== collidingOpposite.id)
          );
          setHistorySteps((prev) => [
            ...prev,
            `Popped Zero Pair (+${currentTile.type === 'var_x' ? 'x' : '1'} & -${currentTile.type === 'var_x' ? 'x' : '1'}) via collision!`,
          ]);
        }
      }
      setDraggedTileId(null);
    }
  };

  // Handle AST Math Input Bar Load
  const handleLoadFromMathInputBar = (
    loadedLeftTiles: PlacedTile[],
    loadedRightTiles: PlacedTile[],
    rawEq: string
  ) => {
    onSetTiles((prev) => [
      ...prev.filter((t) => t.zone !== 'eq_left' && t.zone !== 'eq_right'),
      ...loadedLeftTiles,
      ...loadedRightTiles,
    ]);
    setHistorySteps([`Loaded equation via MathJS AST: ${rawEq}`]);
  };

  // Add same tile to BOTH sides to maintain algebraic balance!
  const handleAddToBothSides = (type: TileType, sign: TileSign) => {
    playTilePlace();
    const idLeft = 'eq_b_l_' + Math.random().toString(36).substr(2, 9);
    const idRight = 'eq_b_r_' + Math.random().toString(36).substr(2, 9);

    const signStr = sign > 0 ? '+' : '-';
    const termStr = type === 'var_x' ? `${signStr}x` : type === 'unit_10' ? `${signStr}10` : type === 'unit_1' ? `${signStr}1` : `${signStr}x²`;

    const newLeft: PlacedTile = {
      id: idLeft,
      type,
      sign,
      orientation: type === 'var_x' ? 'vertical' : 'horizontal',
      rotation: type === 'var_x' ? 90 : 0,
      x: 30 + (leftTiles.length % 6) * 32,
      y: 40 + Math.floor(leftTiles.length / 6) * 32,
      zone: 'eq_left',
      createdAt: Date.now(),
    };

    const newRight: PlacedTile = {
      id: idRight,
      type,
      sign,
      orientation: type === 'var_x' ? 'vertical' : 'horizontal',
      rotation: type === 'var_x' ? 90 : 0,
      x: 30 + (rightTiles.length % 6) * 32,
      y: 40 + Math.floor(rightTiles.length / 6) * 32,
      zone: 'eq_right',
      createdAt: Date.now() + 1,
    };

    onSetTiles((prev) => [...prev, newLeft, newRight]);
    setHistorySteps((prev) => [...prev, `Added ${termStr} to both sides`]);
  };

  // Eliminate zero pairs on both sides simultaneously
  const handleCancelAllZeroPairs = () => {
    const totalPairs = leftZeroPairs.length + rightZeroPairs.length;
    if (totalPairs === 0) return;

    playZeroPairSparkle();
    const removeIds = new Set<string>();
    leftZeroPairs.forEach(([a, b]) => {
      removeIds.add(a);
      removeIds.add(b);
    });
    rightZeroPairs.forEach(([a, b]) => {
      removeIds.add(a);
      removeIds.add(b);
    });

    onSetTiles((prev) => prev.filter((t) => !removeIds.has(t.id)));
    setHistorySteps((prev) => [...prev, `Canceled ${totalPairs} zero pairs across both sides`]);
  };

  // Divide both sides by coefficient of x
  const handleDivideBothSides = () => {
    // Isolate & Divide condition: only when variables are on ONE side and constants on the OTHER side
    const varSide =
      leftInfo.netX !== 0 && leftInfo.netUnit === 0 && rightInfo.netX === 0 && leftInfo.netX2 === 0 && rightInfo.netX2 === 0
        ? 'left'
        : rightInfo.netX !== 0 && rightInfo.netUnit === 0 && leftInfo.netX === 0 && leftInfo.netX2 === 0 && rightInfo.netX2 === 0
        ? 'right'
        : null;

    const coeff = varSide === 'left' ? leftInfo.netX : varSide === 'right' ? rightInfo.netX : 0;
    const currentConst = varSide === 'left' ? rightInfo.netUnit : varSide === 'right' ? leftInfo.netUnit : 0;

    if (!varSide || Math.abs(coeff) <= 1) return;

    playButtonClick();

    const quotient = currentConst / coeff;
    const isInteger = Number.isInteger(quotient);
    const absQuotient = Math.abs(Math.round(quotient));

    // Rebuild tiles: 1 x on target side, quotient units on const side
    const remainingLeft: PlacedTile = {
      id: 'div_x_' + Math.random().toString(36).substr(2, 9),
      type: 'var_x',
      sign: 1,
      orientation: 'vertical',
      rotation: 90,
      x: 50,
      y: 50,
      zone: varSide === 'left' ? 'eq_left' : 'eq_right',
      createdAt: Date.now(),
    };

    const remainingRightUnits: PlacedTile[] = Array.from({ length: absQuotient }).map((_, i) => ({
      id: `div_u_${i}_` + Math.random().toString(36).substr(2, 9),
      type: 'unit_1' as const,
      sign: (quotient >= 0 ? 1 : -1) as TileSign,
      orientation: 'horizontal' as const,
      rotation: 0 as const,
      x: 35 + (i % 4) * 35,
      y: 50 + Math.floor(i / 4) * 35,
      zone: varSide === 'left' ? ('eq_right' as const) : ('eq_left' as const),
      createdAt: Date.now() + i,
    }));

    onSetTiles((prev) => [
      ...prev.filter((t) => t.zone !== 'eq_left' && t.zone !== 'eq_right'),
      remainingLeft,
      ...remainingRightUnits,
    ]);

    setHistorySteps((prev) => [...prev, `Divided both sides by ${coeff} → x = ${isInteger ? quotient : quotient.toFixed(2)}`]);
    playSuccess();
    confetti({ particleCount: 60, spread: 55, origin: { y: 0.6 } });
  };

  // Load Preset equation
  const loadPresetEquation = (leftStr: string, rightStr: string) => {
    playTilePlace();
    const parsedLeft = parseEqSide(leftStr);
    const parsedRight = parseEqSide(rightStr);

    const newTiles: PlacedTile[] = [];

    // Spawn left
    let lIdx = 0;
    for (let i = 0; i < parsedLeft.xPos; i++) {
      newTiles.push({
        id: `pl_x_${lIdx++}`,
        type: 'var_x',
        sign: 1,
        orientation: 'vertical',
        rotation: 90,
        x: 30 + (lIdx % 4) * 35,
        y: 40 + Math.floor(lIdx / 4) * 85,
        zone: 'eq_left',
        createdAt: Date.now() + lIdx,
      });
    }
    for (let i = 0; i < parsedLeft.xNeg; i++) {
      newTiles.push({
        id: `pl_xn_${lIdx++}`,
        type: 'var_x',
        sign: -1,
        orientation: 'vertical',
        rotation: 90,
        x: 30 + (lIdx % 4) * 35,
        y: 40 + Math.floor(lIdx / 4) * 85,
        zone: 'eq_left',
        createdAt: Date.now() + lIdx,
      });
    }
    for (let i = 0; i < parsedLeft.unitPos; i++) {
      newTiles.push({
        id: `pl_u_${lIdx++}`,
        type: 'unit_1',
        sign: 1,
        orientation: 'horizontal',
        rotation: 0,
        x: 40 + (lIdx % 4) * 35,
        y: 50 + Math.floor(lIdx / 4) * 35,
        zone: 'eq_left',
        createdAt: Date.now() + lIdx,
      });
    }
    for (let i = 0; i < parsedLeft.unitNeg; i++) {
      newTiles.push({
        id: `pl_un_${lIdx++}`,
        type: 'unit_1',
        sign: -1,
        orientation: 'horizontal',
        rotation: 0,
        x: 40 + (lIdx % 4) * 35,
        y: 50 + Math.floor(lIdx / 4) * 35,
        zone: 'eq_left',
        createdAt: Date.now() + lIdx,
      });
    }

    // Spawn right
    let rIdx = 0;
    for (let i = 0; i < parsedRight.xPos; i++) {
      newTiles.push({
        id: `pr_x_${rIdx++}`,
        type: 'var_x',
        sign: 1,
        orientation: 'vertical',
        rotation: 90,
        x: 30 + (rIdx % 4) * 35,
        y: 40 + Math.floor(rIdx / 4) * 85,
        zone: 'eq_right',
        createdAt: Date.now() + rIdx + 100,
      });
    }
    for (let i = 0; i < parsedRight.xNeg; i++) {
      newTiles.push({
        id: `pr_xn_${rIdx++}`,
        type: 'var_x',
        sign: -1,
        orientation: 'vertical',
        rotation: 90,
        x: 30 + (rIdx % 4) * 35,
        y: 40 + Math.floor(rIdx / 4) * 85,
        zone: 'eq_right',
        createdAt: Date.now() + rIdx + 100,
      });
    }
    for (let i = 0; i < parsedRight.unitPos; i++) {
      newTiles.push({
        id: `pr_u_${rIdx++}`,
        type: 'unit_1',
        sign: 1,
        orientation: 'horizontal',
        rotation: 0,
        x: 40 + (rIdx % 4) * 35,
        y: 50 + Math.floor(rIdx / 4) * 35,
        zone: 'eq_right',
        createdAt: Date.now() + rIdx + 100,
      });
    }
    for (let i = 0; i < parsedRight.unitNeg; i++) {
      newTiles.push({
        id: `pr_un_${rIdx++}`,
        type: 'unit_1',
        sign: -1,
        orientation: 'horizontal',
        rotation: 0,
        x: 40 + (rIdx % 4) * 35,
        y: 50 + Math.floor(rIdx / 4) * 35,
        zone: 'eq_right',
        createdAt: Date.now() + rIdx + 100,
      });
    }

    onSetTiles((prev) => [
      ...prev.filter((t) => t.zone !== 'eq_left' && t.zone !== 'eq_right'),
      ...newTiles,
    ]);

    setHistorySteps([`Loaded equation: ${leftStr} = ${rightStr}`]);
  };

  const handleCustomEquation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEquationText.includes('=')) return;
    const [leftStr, rightStr] = customEquationText.split('=');
    loadPresetEquation(leftStr.trim(), rightStr.trim());
    setCustomEquationText('');
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Top Math Input Bar with AST Validation */}
      <MathInputBar
        onLoadEquation={handleLoadFromMathInputBar}
        initialEquation="3x + 5 = 20"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
        {/* Left Column: Tile Bank + Balance Tools */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
          {/* Active Side Selector */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col gap-2 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Target Side for Palette</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                id="select-left-pane-btn"
                type="button"
                onClick={() => {
                  playButtonClick();
                  setActiveZone('eq_left');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all border ${
                  activeZone === 'eq_left'
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-300 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Left Side ({leftTiles.length})
              </button>
              <button
                id="select-right-pane-btn"
                type="button"
                onClick={() => {
                  playButtonClick();
                  setActiveZone('eq_right');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all border ${
                  activeZone === 'eq_right'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Right Side ({rightTiles.length})
              </button>
            </div>
          </div>

          <TileBank
            theme={theme}
            activeZone={activeZone}
            onAddTile={onAddTile}
            onAddZeroPair={onAddZeroPair}
            totalTilesCount={leftTiles.length + rightTiles.length}
          />

          {/* Both-Sides Balancing Operations (Algebraic Rules) */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700">
                <Scale className="w-3.5 h-3.5 text-emerald-600" />
                <span>Balance Operations (Both Sides)</span>
              </div>
            </div>

            {/* Smart Step-by-Step Algebraic Guide */}
            {advice && advice.stage !== 'solved' && (
              <div className="bg-linear-to-br from-indigo-50/80 to-purple-50/80 border border-indigo-200/80 rounded-lg p-3 flex flex-col gap-2 shadow-2xs">
                <div className="flex items-start gap-2">
                  <div className="p-1 rounded bg-indigo-600 text-white shrink-0 mt-0.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-indigo-950">{advice.title}</span>
                    <span className="text-[11px] text-indigo-800 leading-snug">{advice.message}</span>
                  </div>
                </div>

                {advice.actionButton && (
                  <button
                    type="button"
                    onClick={advice.actionButton.onClick}
                    className="w-full flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white py-1.5 px-2.5 rounded-md text-xs font-bold shadow-xs transition-all cursor-pointer"
                  >
                    <span>{advice.actionButton.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                id="add-pos-unit-both-btn"
                type="button"
                onClick={() => handleAddToBothSides('unit_1', 1)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  advice?.buttonHighlight === 'add_pos_1'
                    ? 'bg-amber-50 border-amber-400 text-amber-900 ring-2 ring-amber-400/50 shadow-xs font-bold'
                    : 'bg-slate-50 hover:bg-amber-50 hover:border-amber-200 text-slate-700 border-slate-200'
                }`}
                title="Add +1 to left and right sides"
              >
                <PlusCircle className="w-3.5 h-3.5 text-amber-500" />
                <span>Add +1</span>
              </button>

              <button
                id="add-neg-unit-both-btn"
                type="button"
                onClick={() => handleAddToBothSides('unit_1', -1)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  advice?.buttonHighlight === 'add_neg_1'
                    ? 'bg-rose-50 border-rose-400 text-rose-900 ring-2 ring-rose-400/50 shadow-xs font-bold'
                    : 'bg-slate-50 hover:bg-rose-50 hover:border-rose-200 text-slate-700 border-slate-200'
                }`}
                title="Add -1 (Subtract 1) from both sides"
              >
                <MinusCircle className="w-3.5 h-3.5 text-rose-500" />
                <span>Add −1</span>
              </button>

              <button
                id="add-pos-x-both-btn"
                type="button"
                onClick={() => handleAddToBothSides('var_x', 1)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  advice?.buttonHighlight === 'add_pos_x'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900 ring-2 ring-emerald-400/50 shadow-xs font-bold'
                    : 'bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 text-slate-700 border-slate-200'
                }`}
                title="Add +x to both sides"
              >
                <PlusCircle className="w-3.5 h-3.5 text-emerald-500" />
                <span>Add +x</span>
              </button>

              <button
                id="add-neg-x-both-btn"
                type="button"
                onClick={() => handleAddToBothSides('var_x', -1)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  advice?.buttonHighlight === 'add_neg_x'
                    ? 'bg-rose-50 border-rose-400 text-rose-900 ring-2 ring-rose-400/50 shadow-xs font-bold'
                    : 'bg-slate-50 hover:bg-rose-50 hover:border-rose-200 text-slate-700 border-slate-200'
                }`}
                title="Add -x (Subtract x) from both sides"
              >
                <MinusCircle className="w-3.5 h-3.5 text-rose-500" />
                <span>Add −x</span>
              </button>
            </div>

            <button
              id="cancel-all-zp-btn"
              type="button"
              onClick={handleCancelAllZeroPairs}
              disabled={leftZeroPairs.length === 0 && rightZeroPairs.length === 0}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                leftZeroPairs.length > 0 || rightZeroPairs.length > 0
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm animate-pulse ring-2 ring-amber-300'
                  : 'bg-slate-100 text-slate-400 opacity-50 cursor-not-allowed border border-slate-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Pop Zero Pairs ({leftZeroPairs.length + rightZeroPairs.length})</span>
            </button>

            {/* Divide Both Sides Button: ONLY active when variable is isolated on one side and constant on other */}
            {isDividable && (
              <button
                id="divide-both-sides-btn"
                type="button"
                onClick={handleDivideBothSides}
                className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-3 rounded-lg text-xs font-bold shadow-sm transition-all animate-pulse cursor-pointer"
              >
                <Divide className="w-4 h-4" />
                <span>Divide Both Sides by {divisionCoeff}</span>
              </button>
            )}
          </div>

          {/* AI Socratic Tutor Hint */}
          <SocraticHintCard
            context={{
              mode: 'linear',
              equation: `${leftInfo.simplifiedLatex} = ${rightInfo.simplifiedLatex}`,
              targetVariable: 'x',
              currentState: `Left side: ${leftInfo.netX}x + (${leftInfo.netUnit}). Right side: ${rightInfo.netX}x + (${rightInfo.netUnit}). Zero pairs: ${leftZeroPairs.length + rightZeroPairs.length}. Variables on both sides: ${leftInfo.netX !== 0 && rightInfo.netX !== 0}.`,
            }}
          />

          {/* Preset Equation Loader */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-2.5 shadow-sm">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Preset Equations</span>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <button
                onClick={() => loadPresetEquation('x + 3', '7')}
                className="bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 py-1.5 px-2 rounded border border-slate-200 text-center font-mono font-medium transition-colors"
              >
                x + 3 = 7
              </button>
              <button
                onClick={() => loadPresetEquation('2x + 2', '8')}
                className="bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 py-1.5 px-2 rounded border border-slate-200 text-center font-mono font-medium transition-colors"
              >
                2x + 2 = 8
              </button>
              <button
                onClick={() => loadPresetEquation('3x - 1', 'x + 5')}
                className="bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 py-1.5 px-2 rounded border border-slate-200 text-center font-mono font-medium transition-colors"
              >
                3x - 1 = x + 5
              </button>
              <button
                onClick={() => loadPresetEquation('2x + 4', '10')}
                className="bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 py-1.5 px-2 rounded border border-slate-200 text-center font-mono font-medium transition-colors"
              >
                2x + 4 = 10
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Equation Balance Pan Mat + Step Log */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4">
          {/* Real-time Equation Bar & View Toggle */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Current Balance State</span>
                <div className="text-xl font-extrabold text-slate-900 flex items-center gap-3 mt-1">
                  <div className="bg-slate-100 border border-slate-200 px-4 py-1.5 rounded-md font-serif italic">
                    <MathView math={leftInfo.simplifiedLatex} inline={true} className="text-xl" />
                  </div>
                  <Equal className="w-5 h-5 text-indigo-600 font-bold" />
                  <div className="bg-slate-100 border border-slate-200 px-4 py-1.5 rounded-md font-serif italic">
                    <MathView math={rightInfo.simplifiedLatex} inline={true} className="text-xl" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowGuide((prev) => !prev)}
                className="flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                <span>{showGuide ? 'Hide Guide' : '📖 How to Use'}</span>
              </button>

              {/* View Switcher */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    playButtonClick();
                    setViewMode('dual_pan');
                  }}
                  className={`py-1.5 px-3 rounded-lg transition-all ${
                    viewMode === 'dual_pan'
                      ? 'bg-white text-indigo-700 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Dual Pan Mat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playButtonClick();
                    setViewMode('balance_scale');
                  }}
                  className={`py-1.5 px-3 rounded-lg transition-all flex items-center gap-1.5 ${
                    viewMode === 'balance_scale'
                      ? 'bg-white text-emerald-700 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>Interactive Scale</span>
                </button>
              </div>

              {/* Solved Status Indicator */}
              {isEquationSolved && (
                <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-2 rounded-xl flex items-center gap-2 font-bold text-sm shadow-sm animate-bounce">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Solved: x = {solvedValue}</span>
                </div>
              )}
            </div>
          </div>

          {/* Collapsible Learner Instructions */}
          {showGuide && (
            <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 text-xs text-amber-950 flex flex-col gap-2 shadow-sm animate-fadeIn">
              <div className="flex items-center justify-between font-bold text-amber-900">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>The 3 Steps to Solve Equations on the Balance Mat:</span>
                </span>
                <span className="text-[10px] uppercase font-mono bg-amber-200 text-amber-900 px-2 py-0.5 rounded">
                  Balance Guide
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] mt-1">
                <div className="bg-white/80 p-2.5 rounded-xl border border-amber-200 flex flex-col gap-1">
                  <strong className="text-amber-950">1. Balance Equality</strong>
                  <p className="text-amber-800">Add or subtract matching tiles to BOTH sides (e.g. click "Add -1" or "Subtract x" on the left balance deck).</p>
                </div>
                <div className="bg-white/80 p-2.5 rounded-xl border border-amber-200 flex flex-col gap-1">
                  <strong className="text-amber-950">2. Pop Zero Pairs</strong>
                  <p className="text-amber-800">Click "Pop Zero Pairs" whenever + and - unit tiles cancel out on either pan.</p>
                </div>
                <div className="bg-white/80 p-2.5 rounded-xl border border-amber-200 flex flex-col gap-1">
                  <strong className="text-amber-950">3. Divide into Equal Groups</strong>
                  <p className="text-amber-800">When you reach <MathView math="ax = b" inline={true} />, click "Divide Both Sides by a" to isolate 1x and find the solution!</p>
                </div>
              </div>
            </div>
          )}

          {/* Conditional Scale or Dual Pan Mat */}
          {viewMode === 'balance_scale' ? (
            <div className="flex flex-col gap-3">
              <BalanceScale
                leftTiles={leftTiles}
                rightTiles={rightTiles}
                leftLatex={leftInfo.simplifiedLatex}
                rightLatex={rightInfo.simplifiedLatex}
                theme={theme}
                testVarValue={testVarValue}
                onUpdateTile={onUpdateTile}
                onDeleteTile={onDeleteTile}
                onDuplicateTile={onDuplicateTile}
                onDragStart={handleDragStart}
              />
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center justify-between shadow-2xs">
                <span className="text-xs font-semibold text-slate-600">Simulate Variable Value (x):</span>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="1"
                    max="15"
                    value={testVarValue}
                    onChange={(e) => setTestVarValue(Number(e.target.value))}
                    className="w-36 accent-indigo-600 cursor-pointer"
                  />
                  <span className="font-mono font-bold text-xs bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded text-indigo-700">
                    x = {testVarValue}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* Dual Side Equation Mat */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left Pan */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs px-1 text-slate-600 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                    <span>Left Balance Pan</span>
                  </span>
                  <span className="font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                    <MathView math={leftInfo.simplifiedLatex} />
                  </span>
                </div>

                <div
                  ref={leftRef}
                  id="eq-left-container"
                  onMouseMove={(e) => handleMouseMove(e, 'eq_left')}
                  onMouseUp={handleMouseUp}
                  onTouchMove={(e) => handleMouseMove(e, 'eq_left')}
                  onTouchEnd={handleMouseUp}
                  onClick={() => setActiveZone('eq_left')}
                  className={`relative w-full h-[400px] bg-slate-50 border-2 rounded-2xl overflow-hidden bg-grid-pattern shadow-sm transition-colors ${
                    activeZone === 'eq_left' ? 'border-indigo-400 ring-2 ring-indigo-200/50' : 'border-slate-200'
                  }`}
                >
                  {leftTiles.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400 select-none">
                      Left side is empty (Drag tiles here or enter equation above)
                    </div>
                  )}
                  {leftTiles.map((tile) => (
                    <AlgebraTile
                      key={tile.id}
                      tile={{
                        ...tile,
                        isZeroPairWith: leftZeroPairs.find((pair) => pair[0] === tile.id || pair[1] === tile.id)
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

              {/* Right Pan */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs px-1 text-slate-600 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span>Right Balance Pan</span>
                  </span>
                  <span className="font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                    <MathView math={rightInfo.simplifiedLatex} />
                  </span>
                </div>

                <div
                  ref={rightRef}
                  id="eq-right-container"
                  onMouseMove={(e) => handleMouseMove(e, 'eq_right')}
                  onMouseUp={handleMouseUp}
                  onTouchMove={(e) => handleMouseMove(e, 'eq_right')}
                  onTouchEnd={handleMouseUp}
                  onClick={() => setActiveZone('eq_right')}
                  className={`relative w-full h-[400px] bg-slate-50 border-2 rounded-2xl overflow-hidden bg-grid-pattern shadow-sm transition-colors ${
                    activeZone === 'eq_right' ? 'border-emerald-400 ring-2 ring-emerald-200/50' : 'border-slate-200'
                  }`}
                >
                  {rightTiles.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400 select-none">
                      Right side is empty (Drag tiles here or enter equation above)
                    </div>
                  )}
                  {rightTiles.map((tile) => (
                    <AlgebraTile
                      key={tile.id}
                      tile={{
                        ...tile,
                        isZeroPairWith: rightZeroPairs.find((pair) => pair[0] === tile.id || pair[1] === tile.id)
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
          )}

          {/* Step-by-Step Algebraic History Log */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-2.5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-indigo-600" />
                <span>Step-by-Step Algebraic Reasoning Log</span>
              </span>
              <button
                onClick={() => setHistorySteps(['Reset Log'])}
                className="text-[11px] text-slate-400 hover:text-slate-600 font-medium"
              >
                Clear Log
              </button>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {historySteps.map((step, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-slate-700 flex items-center gap-2"
                >
                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 w-4 h-4 rounded-full flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="font-medium">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function parseEqSide(str: string) {
  let clean = str.replace(/\s+/g, '').toLowerCase();
  if (!clean.startsWith('+') && !clean.startsWith('-')) clean = '+' + clean;

  const termRegex = /([+-])([0-9]*)(x|)/g;
  let match: RegExpExecArray | null;

  let xPos = 0;
  let xNeg = 0;
  let unitPos = 0;
  let unitNeg = 0;

  while ((match = termRegex.exec(clean)) !== null) {
    if (match[0] === '') break;
    const sign = match[1] === '-' ? -1 : 1;
    const numStr = match[2];
    const isVar = match[3] === 'x';

    const count = numStr === '' ? 1 : parseInt(numStr, 10);

    if (isVar) {
      if (sign > 0) xPos += count;
      else xNeg += count;
    } else {
      if (sign > 0) unitPos += count;
      else unitNeg += count;
    }
  }

  return { xPos, xNeg, unitPos, unitNeg };
}
