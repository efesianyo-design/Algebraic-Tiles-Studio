import React, { useState, useRef } from 'react';
import { PlacedTile, ColorTheme, TileType, TileSign, TileOrientation, WorkspaceZone } from '../types';
import { AlgebraTile } from './AlgebraTile';
import { TileBank } from './TileBank';
import { MathView } from './MathView';
import { AreaCanvas } from './AreaCanvas';
import { BoxMethodCard } from './BoxMethodCard';
import { SocraticHintCard } from './SocraticHintCard';
import { FactoringInputBar } from './FactoringInputBar';
import { getCounts, formatPolynomialLatex, getFactorPolynomialLatex, findZeroPairs } from '../utils/mathUtils';
import {
  Grid3X3,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowDownRight,
  Layers,
  Grid2X2,
  Play,
  RotateCcw,
  Target,
  Trophy,
  ChevronRight,
  Plus,
  Minus,
  Trash2,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';
import { playTilePlace, playSuccess, playButtonClick, playZeroPairSparkle } from '../utils/audio';
import confetti from 'canvas-confetti';

interface FactoringWorkspaceProps {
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

type FactoringTabMode = 'multiply' | 'factor_puzzle' | 'box_method' | 'perimeter_canvas' | 'quests';

interface FactoringQuest {
  id: string;
  title: string;
  type: 'multiply' | 'factor';
  top: string;
  left: string;
  expanded: string;
  description: string;
  hint: string;
}

const FACTORING_QUESTS: FactoringQuest[] = [
  {
    id: 'q1',
    title: 'Mission 1: Multiply (x + 2)(x + 3)',
    type: 'multiply',
    top: 'x + 2',
    left: 'x + 3',
    expanded: 'x^2 + 5x + 6',
    description: 'Set (x + 2) across the top and (x + 3) down the left. Fill the product area to find the trinomial.',
    hint: '1 x² in top-left, 2 horizontal x-bars, 3 vertical x-bars, and 6 yellow unit squares.',
  },
  {
    id: 'q2',
    title: 'Mission 2: Multiply (x + 3)(x + 4)',
    type: 'multiply',
    top: 'x + 3',
    left: 'x + 4',
    expanded: 'x^2 + 7x + 12',
    description: 'Build the classic area model from the YouTube lesson: (x + 3) by (x + 4) = x² + 7x + 12.',
    hint: 'Top has x + 3. Left has x + 4. Total area will have 1 x², 7 x-bars, and 12 units.',
  },
  {
    id: 'q3',
    title: 'Mission 3: Perfect Square (x + 2)²',
    type: 'multiply',
    top: 'x + 2',
    left: 'x + 2',
    expanded: 'x^2 + 4x + 4',
    description: 'When length and height are equal, you get a geometric square: (x + 2)²',
    hint: 'Notice the symmetry: 2 x-bars along top, 2 x-bars along side, and a 2×2 square of 4 units in the corner.',
  },
  {
    id: 'q4',
    title: 'Mission 4: Factor Trinomial x² + 5x + 6',
    type: 'factor',
    top: 'x + 3',
    left: 'x + 2',
    expanded: 'x^2 + 5x + 6',
    description: 'Arrange 1 x² tile, 5 x-tiles, and 6 unit tiles into a solid, gap-free rectangle.',
    hint: 'Find two numbers that multiply to 6 and add to 5 (3 and 2). Form a rectangle with dimensions (x + 3) and (x + 2).',
  },
  {
    id: 'q5',
    title: 'Mission 5: Factor Trinomial x² + 7x + 12',
    type: 'factor',
    top: 'x + 4',
    left: 'x + 3',
    expanded: 'x^2 + 7x + 12',
    description: 'Arrange 1 x² tile, 7 x-tiles, and 12 unit tiles into a complete solid rectangle.',
    hint: 'Organize 3 x-bars on one wing and 4 x-bars on the other wing so the 12 unit tiles fit as a 3×4 block.',
  },
  {
    id: 'q6',
    title: 'Mission 6: Leading Coefficient (2x + 1)(x + 2)',
    type: 'multiply',
    top: '2x + 1',
    left: 'x + 2',
    expanded: '2x^2 + 5x + 2',
    description: 'Construct a 2-block wide quadratic rectangle: (2x + 1)(x + 2) = 2x² + 5x + 2.',
    hint: 'Top axis has 2 x-tiles and 1 unit. Left axis has 1 x-tile and 2 units. Interior has 2 x² squares.',
  },
];

export const FactoringWorkspace: React.FC<FactoringWorkspaceProps> = ({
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
  const topRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);

  const [activeZone, setActiveZone] = useState<WorkspaceZone>('factor_area');
  const [tabMode, setTabMode] = useState<FactoringTabMode>('multiply');
  const [currentQuestIndex, setCurrentQuestIndex] = useState(0);
  const [draggedTileId, setDraggedTileId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showBoxOverlay, setShowBoxOverlay] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const topTiles = tiles.filter((t) => t.zone === 'factor_top');
  const leftTiles = tiles.filter((t) => t.zone === 'factor_left');
  const areaTiles = tiles.filter((t) => t.zone === 'factor_area');

  const topFactor = getFactorPolynomialLatex(topTiles);
  const leftFactor = getFactorPolynomialLatex(leftTiles);

  const areaCounts = getCounts(areaTiles);
  const areaInfo = formatPolynomialLatex(areaCounts);
  const areaZeroPairs = findZeroPairs(areaTiles);

  // Expected product from factors: (ax + b)(cx + d) = (ac)x^2 + (ad+bc)x + bd
  const expectedX2 = topFactor.netX * leftFactor.netX;
  const expectedX = topFactor.netX * leftFactor.netUnit + topFactor.netUnit * leftFactor.netX;
  const expectedUnit = topFactor.netUnit * leftFactor.netUnit;

  const hasFactors = (topFactor.netX !== 0 || topFactor.netUnit !== 0) && (leftFactor.netX !== 0 || leftFactor.netUnit !== 0);
  const isMatch =
    hasFactors &&
    areaInfo.netX2 === expectedX2 &&
    areaInfo.netX === expectedX &&
    areaInfo.netUnit === expectedUnit &&
    areaTiles.length > 0;

  // Drag handlers
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, tile: PlacedTile) => {
    const targetEl =
      tile.zone === 'factor_top'
        ? topRef.current
        : tile.zone === 'factor_left'
        ? leftRef.current
        : areaRef.current;
    if (!targetEl) return;

    const rect = targetEl.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    setDraggedTileId(tile.id);
    setDragOffset({
      x: clientX - rect.left - tile.x,
      y: clientY - rect.top - tile.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent, zone: WorkspaceZone) => {
    if (!draggedTileId) return;
    const targetEl =
      zone === 'factor_top'
        ? topRef.current
        : zone === 'factor_left'
        ? leftRef.current
        : areaRef.current;
    if (!targetEl) return;

    const tile = tiles.find((t) => t.id === draggedTileId);
    if (!tile || tile.zone !== zone) return;

    const rect = targetEl.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    let newX = clientX - rect.left - dragOffset.x;
    let newY = clientY - rect.top - dragOffset.y;

    newX = Math.max(2, Math.min(rect.width - 50, newX));
    newY = Math.max(2, Math.min(rect.height - 50, newY));

    if (isGridSnap) {
      const snap = 26;
      newX = Math.round(newX / snap) * snap;
      newY = Math.round(newY / snap) * snap;
    }

    onUpdateTile(draggedTileId, { x: newX, y: newY });
  };

  const handleMouseUp = () => {
    if (draggedTileId) {
      setDraggedTileId(null);
    }
  };

  // Quick Direct Track Adders (no menu diving!)
  const handleQuickAddTop = (type: TileType, sign: TileSign) => {
    playTilePlace();
    const currentTop = tiles.filter((t) => t.zone === 'factor_top');
    // Calculate next X position neatly along top track
    let nextX = 10;
    currentTop.forEach((t) => {
      nextX += (t.type === 'var_x' ? 78 : 26) + 6;
    });

    const newTile: PlacedTile = {
      id: `top_${Date.now()}_` + Math.random().toString(36).substr(2, 6),
      type,
      sign,
      orientation: 'horizontal',
      rotation: 0,
      x: Math.min(nextX, 550),
      y: 12,
      zone: 'factor_top',
      createdAt: Date.now(),
    };

    onSetTiles((prev) => [...prev, newTile]);
  };

  const handleQuickAddLeft = (type: TileType, sign: TileSign) => {
    playTilePlace();
    const currentLeft = tiles.filter((t) => t.zone === 'factor_left');
    // Calculate next Y position neatly along left track
    let nextY = 10;
    currentLeft.forEach((t) => {
      nextY += (t.type === 'var_x' ? 78 : 26) + 6;
    });

    const newTile: PlacedTile = {
      id: `left_${Date.now()}_` + Math.random().toString(36).substr(2, 6),
      type,
      sign,
      orientation: 'vertical',
      rotation: 90,
      x: 10,
      y: Math.min(nextY, 450),
      zone: 'factor_left',
      createdAt: Date.now(),
    };

    onSetTiles((prev) => [...prev, newTile]);
  };

  // Handle custom trinomial input load
  const handleLoadTrinomial = (
    a: number,
    b: number,
    c: number,
    _raw: string,
    factors?: { top: { x: number; unit: number }; left: { x: number; unit: number } }
  ) => {
    const newTiles: PlacedTile[] = [];

    if (factors) {
      // Top track
      let topX = 10;
      for (let i = 0; i < factors.top.x; i++) {
        newTiles.push({
          id: `top_x_${i}_${Date.now()}`,
          type: 'var_x',
          sign: 1,
          orientation: 'horizontal',
          rotation: 0,
          x: topX,
          y: 12,
          zone: 'factor_top',
          createdAt: Date.now() + i,
        });
        topX += 78 + 6;
      }
      const unitPos = factors.top.unit > 0 ? factors.top.unit : 0;
      const unitNeg = factors.top.unit < 0 ? Math.abs(factors.top.unit) : 0;
      for (let i = 0; i < unitPos; i++) {
        newTiles.push({
          id: `top_u_p_${i}_${Date.now()}`,
          type: 'unit_1',
          sign: 1,
          orientation: 'horizontal',
          rotation: 0,
          x: topX,
          y: 12,
          zone: 'factor_top',
          createdAt: Date.now() + 10 + i,
        });
        topX += 26 + 6;
      }
      for (let i = 0; i < unitNeg; i++) {
        newTiles.push({
          id: `top_u_n_${i}_${Date.now()}`,
          type: 'unit_1',
          sign: -1,
          orientation: 'horizontal',
          rotation: 0,
          x: topX,
          y: 12,
          zone: 'factor_top',
          createdAt: Date.now() + 10 + i,
        });
        topX += 26 + 6;
      }

      // Left track
      let leftY = 10;
      for (let i = 0; i < factors.left.x; i++) {
        newTiles.push({
          id: `left_x_${i}_${Date.now()}`,
          type: 'var_x',
          sign: 1,
          orientation: 'vertical',
          rotation: 90,
          x: 10,
          y: leftY,
          zone: 'factor_left',
          createdAt: Date.now() + 20 + i,
        });
        leftY += 78 + 6;
      }
      const leftUnitPos = factors.left.unit > 0 ? factors.left.unit : 0;
      const leftUnitNeg = factors.left.unit < 0 ? Math.abs(factors.left.unit) : 0;
      for (let i = 0; i < leftUnitPos; i++) {
        newTiles.push({
          id: `left_u_p_${i}_${Date.now()}`,
          type: 'unit_1',
          sign: 1,
          orientation: 'vertical',
          rotation: 0,
          x: 10,
          y: leftY,
          zone: 'factor_left',
          createdAt: Date.now() + 30 + i,
        });
        leftY += 26 + 6;
      }
      for (let i = 0; i < leftUnitNeg; i++) {
        newTiles.push({
          id: `left_u_n_${i}_${Date.now()}`,
          type: 'unit_1',
          sign: -1,
          orientation: 'vertical',
          rotation: 0,
          x: 10,
          y: leftY,
          zone: 'factor_left',
          createdAt: Date.now() + 30 + i,
        });
        leftY += 26 + 6;
      }

      // Fill area grid
      let pIdx = 0;
      for (let row = 0; row < factors.left.x; row++) {
        for (let col = 0; col < factors.top.x; col++) {
          newTiles.push({
            id: `area_x2_${pIdx++}_${Date.now()}`,
            type: 'var_x2',
            sign: 1,
            orientation: 'horizontal',
            rotation: 0,
            x: 16 + col * (78 + 4),
            y: 16 + row * (78 + 4),
            zone: 'factor_area',
            createdAt: Date.now() + 50 + pIdx,
          });
        }
      }
      const topU = factors.top.unit;
      for (let row = 0; row < factors.left.x; row++) {
        for (let col = 0; col < Math.abs(topU); col++) {
          newTiles.push({
            id: `area_x_tr_${pIdx++}_${Date.now()}`,
            type: 'var_x',
            sign: topU > 0 ? 1 : -1,
            orientation: 'horizontal',
            rotation: 0,
            x: 16 + factors.top.x * (78 + 4) + col * (26 + 4),
            y: 16 + row * (78 + 4),
            zone: 'factor_area',
            createdAt: Date.now() + 50 + pIdx,
          });
        }
      }
      const leftU = factors.left.unit;
      for (let row = 0; row < Math.abs(leftU); row++) {
        for (let col = 0; col < factors.top.x; col++) {
          newTiles.push({
            id: `area_x_bl_${pIdx++}_${Date.now()}`,
            type: 'var_x',
            sign: leftU > 0 ? 1 : -1,
            orientation: 'vertical',
            rotation: 90,
            x: 16 + col * (78 + 4),
            y: 16 + factors.left.x * (78 + 4) + row * (26 + 4),
            zone: 'factor_area',
            createdAt: Date.now() + 50 + pIdx,
          });
        }
      }
      for (let row = 0; row < Math.abs(leftU); row++) {
        for (let col = 0; col < Math.abs(topU); col++) {
          newTiles.push({
            id: `area_u_br_${pIdx++}_${Date.now()}`,
            type: 'unit_1',
            sign: leftU * topU > 0 ? 1 : -1,
            orientation: 'horizontal',
            rotation: 0,
            x: 16 + factors.top.x * (78 + 4) + col * (26 + 4),
            y: 16 + factors.left.x * (78 + 4) + row * (26 + 4),
            zone: 'factor_area',
            createdAt: Date.now() + 50 + pIdx,
          });
        }
      }
    } else {
      let idx = 0;
      for (let i = 0; i < a; i++) {
        newTiles.push({
          id: `area_x2_${idx++}_${Date.now()}`,
          type: 'var_x2',
          sign: 1,
          orientation: 'horizontal',
          rotation: 0,
          x: 20 + i * 84,
          y: 20,
          zone: 'factor_area',
          createdAt: Date.now() + idx,
        });
      }
      for (let i = 0; i < Math.abs(b); i++) {
        newTiles.push({
          id: `area_x_${idx++}_${Date.now()}`,
          type: 'var_x',
          sign: b > 0 ? 1 : -1,
          orientation: 'vertical',
          rotation: 90,
          x: 20 + (i % 4) * 32,
          y: 120 + Math.floor(i / 4) * 84,
          zone: 'factor_area',
          createdAt: Date.now() + idx,
        });
      }
      for (let i = 0; i < Math.abs(c); i++) {
        newTiles.push({
          id: `area_u_${idx++}_${Date.now()}`,
          type: 'unit_1',
          sign: c > 0 ? 1 : -1,
          orientation: 'horizontal',
          rotation: 0,
          x: 220 + (i % 5) * 32,
          y: 120 + Math.floor(i / 5) * 32,
          zone: 'factor_area',
          createdAt: Date.now() + idx,
        });
      }
    }

    onSetTiles((prev) => [...prev.filter((t) => !t.zone.startsWith('factor_')), ...newTiles]);
  };

  const handleClearZone = (zone: WorkspaceZone) => {
    playButtonClick();
    onSetTiles((prev) => prev.filter((t) => t.zone !== zone));
  };

  const handleClearAllFactoring = () => {
    playButtonClick();
    onSetTiles((prev) => prev.filter((t) => !t.zone.startsWith('factor_')));
  };

  // Pop all zero pairs in area mat
  const handlePopAreaZeroPairs = () => {
    if (areaZeroPairs.length === 0) return;
    playZeroPairSparkle();
    const toRemove = new Set<string>();
    areaZeroPairs.forEach(([a, b]) => {
      toRemove.add(a);
      toRemove.add(b);
    });
    onSetTiles((prev) => prev.filter((t) => !toRemove.has(t.id)));
    confetti({ particleCount: 30, spread: 45, origin: { y: 0.6 } });
  };

  // Auto-Fill Product Area from Factors (Brainingcamp style)
  const handleAutoFillArea = () => {
    if (!hasFactors) return;
    playSuccess();

    const newAreaTiles: PlacedTile[] = [];
    const topCountX = Math.max(0, topFactor.netX);
    const topCountU = Math.max(0, topFactor.netUnit);
    const leftCountX = Math.max(0, leftFactor.netX);
    const leftCountU = Math.max(0, leftFactor.netUnit);

    const startX = 20;
    const startY = 20;

    // 1. x^2 region: topCountX * leftCountX
    for (let r = 0; r < leftCountX; r++) {
      for (let c = 0; c < topCountX; c++) {
        newAreaTiles.push({
          id: `area_x2_${r}_${c}_` + Math.random().toString(36).substr(2, 6),
          type: 'var_x2',
          sign: 1,
          orientation: 'horizontal',
          rotation: 0,
          x: startX + c * 78,
          y: startY + r * 78,
          zone: 'factor_area',
          createdAt: Date.now() + newAreaTiles.length,
        });
      }
    }

    const x2Width = topCountX * 78;
    const x2Height = leftCountX * 78;

    // 2. Right of x2 (Quadrant II): leftCountX rows of vertical x-tiles (width 26, height 78), topCountU columns
    for (let r = 0; r < leftCountX; r++) {
      for (let c = 0; c < topCountU; c++) {
        newAreaTiles.push({
          id: `area_xv_${r}_${c}_` + Math.random().toString(36).substr(2, 6),
          type: 'var_x',
          sign: 1,
          orientation: 'vertical',
          rotation: 90,
          x: startX + x2Width + c * 26,
          y: startY + r * 78,
          zone: 'factor_area',
          createdAt: Date.now() + newAreaTiles.length,
        });
      }
    }

    // 3. Below x2 (Quadrant III): leftCountU rows of horizontal x-tiles (width 78, height 26), topCountX columns
    for (let r = 0; r < leftCountU; r++) {
      for (let c = 0; c < topCountX; c++) {
        newAreaTiles.push({
          id: `area_xh_${r}_${c}_` + Math.random().toString(36).substr(2, 6),
          type: 'var_x',
          sign: 1,
          orientation: 'horizontal',
          rotation: 0,
          x: startX + c * 78,
          y: startY + x2Height + r * 26,
          zone: 'factor_area',
          createdAt: Date.now() + newAreaTiles.length,
        });
      }
    }

    // 4. Unit tiles corner (Quadrant IV): leftCountU * topCountU
    for (let r = 0; r < leftCountU; r++) {
      for (let c = 0; c < topCountU; c++) {
        newAreaTiles.push({
          id: `area_u_${r}_${c}_` + Math.random().toString(36).substr(2, 6),
          type: 'unit_1',
          sign: 1,
          orientation: 'horizontal',
          rotation: 0,
          x: startX + x2Width + c * 26,
          y: startY + x2Height + r * 26,
          zone: 'factor_area',
          createdAt: Date.now() + newAreaTiles.length,
        });
      }
    }

    onSetTiles((prev) => [
      ...prev.filter((t) => t.zone !== 'factor_area'),
      ...newAreaTiles,
    ]);

    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
  };

  // Auto-Arrange Existing Area Tiles into a Solid Rectangle
  const handleAutoArrangeSolidRectangle = () => {
    if (areaTiles.length === 0) return;
    playSuccess();

    const x2Tiles = areaTiles.filter((t) => t.type === 'var_x2');
    const xTiles = areaTiles.filter((t) => t.type === 'var_x');
    const unitTiles = areaTiles.filter((t) => t.type === 'unit_1');

    const countX2 = x2Tiles.length;
    const countX = xTiles.length;
    const countU = unitTiles.length;

    // Find factor split for units and x-tiles: p * q = countU and p + q = countX (for monic x^2)
    let p = 0;
    let q = 0;
    for (let i = 1; i <= Math.sqrt(Math.max(1, countU)); i++) {
      if (countU % i === 0) {
        const other = countU / i;
        if (i + other === countX) {
          p = Math.min(i, other);
          q = Math.max(i, other);
          break;
        }
      }
    }

    if (p === 0 && q === 0) {
      // Fallback: arrange square-like or default 3 & 4
      p = Math.floor(countX / 2);
      q = countX - p;
    }

    const startX = 20;
    const startY = 20;
    const updatedTiles: PlacedTile[] = [];

    // 1. Arrange x2 tile in top-left
    x2Tiles.forEach((tile, i) => {
      updatedTiles.push({
        ...tile,
        x: startX + (i % 2) * 78,
        y: startY + Math.floor(i / 2) * 78,
        orientation: 'horizontal',
        rotation: 0,
      });
    });

    const x2Width = countX2 > 0 ? 78 : 0;
    const x2Height = countX2 > 0 ? 78 : 0;

    // 2. Arrange p vertical x-tiles in top-right
    let xIdx = 0;
    for (let c = 0; c < p && xIdx < xTiles.length; c++) {
      updatedTiles.push({
        ...xTiles[xIdx],
        x: startX + x2Width + c * 26,
        y: startY,
        orientation: 'vertical',
        rotation: 90,
      });
      xIdx++;
    }

    // 3. Arrange q horizontal x-tiles in bottom-left
    for (let r = 0; r < q && xIdx < xTiles.length; r++) {
      updatedTiles.push({
        ...xTiles[xIdx],
        x: startX,
        y: startY + x2Height + r * 26,
        orientation: 'horizontal',
        rotation: 0,
      });
      xIdx++;
    }

    // 4. Arrange unit tiles in bottom-right corner (p columns x q rows)
    unitTiles.forEach((tile, i) => {
      const col = p > 0 ? i % p : i;
      const row = p > 0 ? Math.floor(i / p) : 0;
      updatedTiles.push({
        ...tile,
        x: startX + x2Width + col * 26,
        y: startY + x2Height + row * 26,
        orientation: 'horizontal',
        rotation: 0,
      });
    });

    onSetTiles((prev) => [
      ...prev.filter((t) => t.zone !== 'factor_area'),
      ...updatedTiles,
    ]);

    // Also auto-populate top and left factors to match!
    const newTopTiles: PlacedTile[] = [
      {
        id: `ft_x_auto`,
        type: 'var_x',
        sign: 1,
        orientation: 'horizontal',
        rotation: 0,
        x: 10,
        y: 12,
        zone: 'factor_top',
        createdAt: Date.now(),
      },
      ...Array.from({ length: p }).map((_, i) => ({
        id: `ft_u_${i}_auto`,
        type: 'unit_1' as const,
        sign: 1 as const,
        orientation: 'horizontal' as const,
        rotation: 0 as const,
        x: 10 + 78 + 6 + i * 32,
        y: 12,
        zone: 'factor_top' as const,
        createdAt: Date.now() + i + 1,
      })),
    ];

    const newLeftTiles: PlacedTile[] = [
      {
        id: `fl_x_auto`,
        type: 'var_x',
        sign: 1,
        orientation: 'vertical',
        rotation: 90,
        x: 10,
        y: 10,
        zone: 'factor_left',
        createdAt: Date.now() + 10,
      },
      ...Array.from({ length: q }).map((_, i) => ({
        id: `fl_u_${i}_auto`,
        type: 'unit_1' as const,
        sign: 1 as const,
        orientation: 'horizontal' as const,
        rotation: 0 as const,
        x: 10,
        y: 10 + 78 + 6 + i * 32,
        zone: 'factor_left' as const,
        createdAt: Date.now() + i + 11,
      })),
    ];

    onSetTiles((prev) => [
      ...prev.filter((t) => t.zone === 'explore_canvas' || t.zone === 'eq_left' || t.zone === 'eq_right'),
      ...updatedTiles,
      ...newTopTiles,
      ...newLeftTiles,
    ]);

    confetti({ particleCount: 60, spread: 65, origin: { y: 0.6 } });
  };

  // Load Preset
  const loadFactoringPreset = (topStr: string, leftStr: string) => {
    playTilePlace();
    const topX = topStr.includes('2x') ? 2 : topStr.includes('x') ? 1 : 0;
    const topU = parseInt(topStr.replace(/[^0-9]/g, '') || '0', 10);

    const leftX = leftStr.includes('2x') ? 2 : leftStr.includes('x') ? 1 : 0;
    const leftU = parseInt(leftStr.replace(/[^0-9]/g, '') || '0', 10);

    const newTiles: PlacedTile[] = [];

    // Top factor tiles
    let tX = 10;
    for (let i = 0; i < topX; i++) {
      newTiles.push({
        id: `ft_x_${i}_` + Math.random().toString(36).substr(2, 5),
        type: 'var_x',
        sign: 1,
        orientation: 'horizontal',
        rotation: 0,
        x: tX,
        y: 12,
        zone: 'factor_top',
        createdAt: Date.now() + i,
      });
      tX += 78 + 6;
    }
    for (let i = 0; i < topU; i++) {
      newTiles.push({
        id: `ft_u_${i}_` + Math.random().toString(36).substr(2, 5),
        type: 'unit_1',
        sign: 1,
        orientation: 'horizontal',
        rotation: 0,
        x: tX,
        y: 12,
        zone: 'factor_top',
        createdAt: Date.now() + i + 10,
      });
      tX += 26 + 6;
    }

    // Left factor tiles
    let lY = 10;
    for (let i = 0; i < leftX; i++) {
      newTiles.push({
        id: `fl_x_${i}_` + Math.random().toString(36).substr(2, 5),
        type: 'var_x',
        sign: 1,
        orientation: 'vertical',
        rotation: 90,
        x: 10,
        y: lY,
        zone: 'factor_left',
        createdAt: Date.now() + i + 20,
      });
      lY += 78 + 6;
    }
    for (let i = 0; i < leftU; i++) {
      newTiles.push({
        id: `fl_u_${i}_` + Math.random().toString(36).substr(2, 5),
        type: 'unit_1',
        sign: 1,
        orientation: 'horizontal',
        rotation: 0,
        x: 10,
        y: lY,
        zone: 'factor_left',
        createdAt: Date.now() + i + 30,
      });
      lY += 26 + 6;
    }

    onSetTiles((prev) => [
      ...prev.filter((t) => !t.zone.startsWith('factor_')),
      ...newTiles,
    ]);
  };

  const handleSelectQuest = (index: number) => {
    playButtonClick();
    setCurrentQuestIndex(index);
    const q = FACTORING_QUESTS[index];
    loadFactoringPreset(q.top, q.left);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
      {/* Left Column: Hands-on Palette, Quick Presets & AI Socratic Coach */}
      <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
        {/* Workspace Mode Sub-Tabs */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm flex flex-col gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Factoring & Area Workspaces
          </span>
          <div className="grid grid-cols-2 gap-1.5 text-xs font-bold">
            <button
              onClick={() => {
                playButtonClick();
                setTabMode('multiply');
              }}
              className={`py-2 px-2.5 rounded-lg border transition-all flex items-center justify-center gap-1.5 ${
                tabMode === 'multiply'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Multiply Binomials</span>
            </button>
            <button
              onClick={() => {
                playButtonClick();
                setTabMode('factor_puzzle');
              }}
              className={`py-2 px-2.5 rounded-lg border transition-all flex items-center justify-center gap-1.5 ${
                tabMode === 'factor_puzzle'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>Factor Trinomial</span>
            </button>
            <button
              onClick={() => {
                playButtonClick();
                setTabMode('box_method');
              }}
              className={`py-2 px-2.5 rounded-lg border transition-all flex items-center justify-center gap-1.5 ${
                tabMode === 'box_method'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Grid2X2 className="w-3.5 h-3.5" />
              <span>2×2 Box Method</span>
            </button>
            <button
              onClick={() => {
                playButtonClick();
                setTabMode('quests');
              }}
              className={`py-2 px-2.5 rounded-lg border transition-all flex items-center justify-center gap-1.5 ${
                tabMode === 'quests'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 text-amber-300" />
              <span>Practice Quests</span>
            </button>
          </div>
        </div>

        {/* Active Zone Selector for TileBank */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col gap-2 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Palette Destination
            </span>
            <span className="text-[10px] font-mono text-indigo-600 font-bold bg-indigo-50 px-1.5 py-0.5 rounded">
              {activeZone === 'factor_top'
                ? 'Top Track'
                : activeZone === 'factor_left'
                ? 'Left Track'
                : 'Area Mat'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1 text-[11px] font-bold">
            <button
              onClick={() => {
                playButtonClick();
                setActiveZone('factor_top');
              }}
              className={`py-1.5 px-1 rounded-lg border transition-all text-center ${
                activeZone === 'factor_top'
                  ? 'bg-blue-50 text-blue-800 border-blue-300 ring-2 ring-blue-300/40 font-extrabold'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Top ({topTiles.length})
            </button>
            <button
              onClick={() => {
                playButtonClick();
                setActiveZone('factor_left');
              }}
              className={`py-1.5 px-1 rounded-lg border transition-all text-center ${
                activeZone === 'factor_left'
                  ? 'bg-blue-50 text-blue-800 border-blue-300 ring-2 ring-blue-300/40 font-extrabold'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Left ({leftTiles.length})
            </button>
            <button
              onClick={() => {
                playButtonClick();
                setActiveZone('factor_area');
              }}
              className={`py-1.5 px-1 rounded-lg border transition-all text-center ${
                activeZone === 'factor_area'
                  ? 'bg-indigo-50 text-indigo-800 border-indigo-300 ring-2 ring-indigo-300/40 font-extrabold'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Area ({areaTiles.length})
            </button>
          </div>
        </div>

        {/* Tile Bank for manual drops */}
        <TileBank
          theme={theme}
          activeZone={activeZone}
          onAddTile={onAddTile}
          onAddZeroPair={onAddZeroPair}
          totalTilesCount={topTiles.length + leftTiles.length + areaTiles.length}
        />

        {/* 1-Click Smart Factoring & Area Operations */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-2.5 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Interactive Helpers
          </span>

          <button
            id="autofill-area-btn"
            type="button"
            onClick={handleAutoFillArea}
            disabled={!hasFactors}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:scale-98 disabled:opacity-40 text-white py-2 px-3 rounded-lg text-xs font-bold shadow-sm transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Multiply & Fill Product Area</span>
          </button>

          <button
            id="arrange-solid-rect-btn"
            type="button"
            onClick={handleAutoArrangeSolidRectangle}
            disabled={areaTiles.length === 0}
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-98 disabled:opacity-40 text-white py-2 px-3 rounded-lg text-xs font-bold shadow-sm transition-all cursor-pointer"
          >
            <Grid3X3 className="w-4 h-4 text-emerald-200" />
            <span>Arrange as Solid Rectangle</span>
          </button>

          {areaZeroPairs.length > 0 && (
            <button
              type="button"
              onClick={handlePopAreaZeroPairs}
              className="flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 py-2 px-3 rounded-lg text-xs font-bold shadow-sm transition-all animate-pulse cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pop Zero Pairs in Area ({areaZeroPairs.length})</span>
            </button>
          )}

          <div className="flex gap-2 pt-1 border-t border-slate-100">
            <button
              type="button"
              onClick={() => handleClearZone('factor_area')}
              className="flex-1 text-[11px] font-semibold text-slate-600 hover:text-rose-600 py-1.5 px-2 rounded bg-slate-50 hover:bg-rose-50 border border-slate-200 transition-colors"
            >
              Clear Area
            </button>
            <button
              type="button"
              onClick={handleClearAllFactoring}
              className="flex-1 text-[11px] font-semibold text-slate-600 hover:text-rose-600 py-1.5 px-2 rounded bg-slate-50 hover:bg-rose-50 border border-slate-200 transition-colors"
            >
              Reset All
            </button>
          </div>
        </div>

        {/* Socratic Hint Card */}
        <SocraticHintCard
          context={{
            mode: 'quadratic',
            equation: `${areaInfo.simplifiedLatex || 'x^2 + 7x + 12'} = (${topFactor.latex || '?'})(${leftFactor.latex || '?'})`,
            targetVariable: 'x',
            currentState: `Top Factor: ${topFactor.latex || 'empty'}. Left Factor: ${leftFactor.latex || 'empty'}. Product Area tiles: ${areaTiles.length} tiles (${areaInfo.netX2}x^2, ${areaInfo.netX}x, ${areaInfo.netUnit} units). Rectangle solid match: ${isMatch ? 'Yes' : 'No'}.`,
          }}
        />

        {/* Curriculum Example Presets */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-2.5 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Curriculum Factoring Models
          </span>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <button
              onClick={() => loadFactoringPreset('x + 3', 'x + 4')}
              className="bg-indigo-50/70 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 py-1.5 px-2 rounded text-center font-mono font-bold transition-colors cursor-pointer"
            >
              (x + 3)(x + 4)
            </button>
            <button
              onClick={() => loadFactoringPreset('x + 2', 'x + 3')}
              className="bg-slate-50 hover:bg-indigo-50 text-slate-700 py-1.5 px-2 rounded border border-slate-200 text-center font-mono font-medium transition-colors cursor-pointer"
            >
              (x + 2)(x + 3)
            </button>
            <button
              onClick={() => loadFactoringPreset('x + 2', 'x + 2')}
              className="bg-slate-50 hover:bg-indigo-50 text-slate-700 py-1.5 px-2 rounded border border-slate-200 text-center font-mono font-medium transition-colors cursor-pointer"
            >
              (x + 2)²
            </button>
            <button
              onClick={() => loadFactoringPreset('x + 3', 'x + 3')}
              className="bg-slate-50 hover:bg-indigo-50 text-slate-700 py-1.5 px-2 rounded border border-slate-200 text-center font-mono font-medium transition-colors cursor-pointer"
            >
              (x + 3)²
            </button>
            <button
              onClick={() => loadFactoringPreset('2x + 1', 'x + 2')}
              className="bg-slate-50 hover:bg-indigo-50 text-slate-700 py-1.5 px-2 rounded border border-slate-200 text-center font-mono font-medium transition-colors cursor-pointer"
            >
              (2x + 1)(x + 2)
            </button>
            <button
              onClick={() => loadFactoringPreset('2x + 3', 'x + 1')}
              className="bg-slate-50 hover:bg-indigo-50 text-slate-700 py-1.5 px-2 rounded border border-slate-200 text-center font-mono font-medium transition-colors cursor-pointer"
            >
              (2x + 3)(x + 1)
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Custom Factoring Builder + T-Frame / L-Corner Axis Manipulative Area Mat */}
      <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4">
        {/* Custom Trinomial & Binomial Builder with Brainingcamp-Style Math Keypad */}
        <FactoringInputBar onLoadTrinomial={handleLoadTrinomial} />

        {/* Top Formula Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
              <span>(Factor 1 / Width) × (Factor 2 / Height) = Product Area</span>
            </span>
            <div className="flex items-center gap-3 text-lg font-bold text-slate-900 mt-0.5">
              <div className="bg-slate-100 border border-slate-200 px-3.5 py-1 rounded-xl font-serif">
                <span className="text-slate-400 font-mono">(</span>
                <MathView math={topFactor.latex || '0'} inline={true} />
                <span className="text-slate-400 font-mono">)(</span>
                <MathView math={leftFactor.latex || '0'} inline={true} />
                <span className="text-slate-400 font-mono">)</span>
              </div>
              <span className="text-slate-400 text-lg font-normal">=</span>
              <div className="bg-slate-100 border border-slate-200 px-3.5 py-1 rounded-xl font-serif">
                <MathView math={areaInfo.simplifiedLatex} inline={true} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowGuide((prev) => !prev)}
              className="flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
              <span>{showGuide ? 'Hide Guide' : '📖 How to Use'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowBoxOverlay(!showBoxOverlay)}
              className={`flex items-center gap-1.5 text-xs font-bold py-1.5 px-3 rounded-xl border transition-all cursor-pointer ${
                showBoxOverlay
                  ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              <Grid2X2 className="w-4 h-4 text-indigo-600" />
              <span>{showBoxOverlay ? 'Hide 2×2 Box' : 'Show 2×2 Box Overlay'}</span>
            </button>

            {/* Validation Match Status Badge */}
            {isMatch ? (
              <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 font-bold text-xs shadow-xs animate-bounce">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Solid Rectangle Verified!</span>
              </div>
            ) : hasFactors && areaTiles.length > 0 ? (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-medium">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                <span>Target: {expectedX2 !== 0 ? `${expectedX2}x² + ` : ''}{expectedX}x + {expectedUnit}</span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Collapsible Learner Instructions */}
        {showGuide && (
          <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 text-xs text-amber-950 flex flex-col gap-2 shadow-sm animate-fadeIn">
            <div className="flex items-center justify-between font-bold text-amber-900">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>How to Use the Area Model & Factoring Workspace:</span>
              </span>
              <span className="text-[10px] uppercase font-mono bg-amber-200 text-amber-900 px-2 py-0.5 rounded">
                Factoring Guide
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] mt-1">
              <div className="bg-white/80 p-2.5 rounded-xl border border-amber-200 flex flex-col gap-1">
                <strong className="text-amber-950">1. Multiplying Binomials</strong>
                <p className="text-amber-800">Add factor terms across the Top Track (<MathView math="x+3" inline={true} />) and Left Track (<MathView math="x+4" inline={true} />), then click "Multiply & Fill Product Area".</p>
              </div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-amber-200 flex flex-col gap-1">
                <strong className="text-amber-950">2. Factoring Trinomials</strong>
                <p className="text-amber-800">Given a set of tiles for <MathView math="x^2+7x+12" inline={true} />, arrange them into a gap-free rectangle or click "Arrange as Solid Rectangle" to reveal the binomial factors!</p>
              </div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-amber-200 flex flex-col gap-1">
                <strong className="text-amber-950">3. 2×2 Box Method (FOIL)</strong>
                <p className="text-amber-800">Switch to the "2×2 Box Method" sub-tab to see how the 4 geometric quadrants directly map to First, Outer, Inner, and Last algebraic terms.</p>
              </div>
            </div>
          </div>
        )}

        {/* 2x2 Box Method Tab Mode */}
        {tabMode === 'box_method' ? (
          <BoxMethodCard
            topFactor={topFactor}
            leftFactor={leftFactor}
            areaInfo={areaInfo}
            onApplyPreset={loadFactoringPreset}
          />
        ) : tabMode === 'quests' ? (
          /* Guided Practice Quests Mode */
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-100 text-amber-800 rounded-lg">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Hands-on Factoring Missions</h3>
                  <p className="text-xs text-slate-500">Step-by-step interactive algebra tile quests</p>
                </div>
              </div>
              <span className="text-xs font-bold text-slate-400">
                Level {currentQuestIndex + 1} of {FACTORING_QUESTS.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {FACTORING_QUESTS.map((quest, idx) => (
                <button
                  key={quest.id}
                  onClick={() => handleSelectQuest(idx)}
                  className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                    currentQuestIndex === idx
                      ? 'bg-indigo-50 border-indigo-400 ring-2 ring-indigo-200 shadow-xs'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                      Level {idx + 1}
                    </span>
                    {idx === currentQuestIndex && <Target className="w-3.5 h-3.5 text-indigo-600" />}
                  </div>
                  <span className="text-xs font-bold text-slate-900 line-clamp-1">{quest.title}</span>
                </button>
              ))}
            </div>

            {/* Active Quest Card */}
            <div className="bg-linear-to-br from-indigo-50/80 to-purple-50/80 border border-indigo-200 rounded-xl p-4 flex flex-col gap-2">
              <span className="text-xs font-bold text-indigo-950">
                {FACTORING_QUESTS[currentQuestIndex].title}
              </span>
              <p className="text-xs text-indigo-800 leading-relaxed">
                {FACTORING_QUESTS[currentQuestIndex].description}
              </p>
              <div className="bg-white/90 p-2.5 rounded-lg border border-indigo-100 flex items-center justify-between text-xs mt-1">
                <span className="text-slate-600 font-medium">
                  <strong>Hint:</strong> {FACTORING_QUESTS[currentQuestIndex].hint}
                </span>
                <button
                  type="button"
                  onClick={handleAutoFillArea}
                  className="bg-indigo-600 text-white font-bold px-3 py-1 rounded-md text-[11px] hover:bg-indigo-700 shrink-0 ml-2"
                >
                  Fill Solution
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* 2x2 Box Overlay inside Manipulative View if toggled */}
        {showBoxOverlay && tabMode !== 'box_method' && (
          <BoxMethodCard
            topFactor={topFactor}
            leftFactor={leftFactor}
            areaInfo={areaInfo}
            onApplyPreset={loadFactoringPreset}
          />
        )}

        {/* The Brainingcamp / YouTube Style L-Corner Axis Manipulative Mat */}
        <div className="bg-slate-100/70 border border-slate-200 rounded-3xl p-5 flex flex-col gap-3 shadow-xs">
          {/* Top Axis Bar (Factor 1 / Width) */}
          <div className="flex items-end">
            {/* Origin Corner Junction */}
            <div className="w-36 h-20 bg-slate-900 text-white rounded-2xl flex flex-col items-center justify-center shrink-0 shadow-sm border-2 border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Origin</span>
              <div className="flex items-center gap-1 text-sm font-extrabold text-amber-300 font-mono mt-0.5">
                <span>Top × Left</span>
              </div>
            </div>

            {/* Top Factor Track with Live Dimension Label and Direct Quick-Add Buttons */}
            <div className="flex-1 flex flex-col gap-1 ml-3">
              {/* Header track control bar */}
              <div className="flex items-center justify-between bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-blue-900 font-mono">
                    Width: ({topFactor.latex || '0'})
                  </span>
                  <span className="text-[10px] text-slate-400 font-sans">
                    ({topTiles.length} tiles)
                  </span>
                </div>

                {/* Direct quick add pills */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleQuickAddTop('var_x', 1)}
                    className="bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-0.5 cursor-pointer shadow-2xs"
                    title="Add +x to Top factor"
                  >
                    <Plus className="w-3 h-3 text-emerald-600" />
                    <span>+x</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAddTop('unit_1', 1)}
                    className="bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-0.5 cursor-pointer shadow-2xs"
                    title="Add +1 to Top factor"
                  >
                    <Plus className="w-3 h-3 text-amber-600" />
                    <span>+1</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAddTop('unit_1', -1)}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-300 text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-0.5 cursor-pointer shadow-2xs"
                    title="Add -1 to Top factor"
                  >
                    <Minus className="w-3 h-3 text-rose-600" />
                    <span>-1</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleClearZone('factor_top')}
                    className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-100 ml-1 cursor-pointer"
                    title="Clear Top factor"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Top Factor Drop Mat */}
              <div
                ref={topRef}
                id="factor-top-container"
                onClick={() => setActiveZone('factor_top')}
                onMouseMove={(e) => handleMouseMove(e, 'factor_top')}
                onMouseUp={handleMouseUp}
                onTouchMove={(e) => handleMouseMove(e, 'factor_top')}
                onTouchEnd={handleMouseUp}
                className={`relative h-14 bg-white border-2 rounded-xl overflow-hidden bg-grid-dense transition-all shadow-inner ${
                  activeZone === 'factor_top'
                    ? 'border-blue-500 ring-2 ring-blue-200'
                    : 'border-slate-200'
                }`}
              >
                {topTiles.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400 select-none">
                    Place Top Factor (Length) Tiles e.g. x + 3
                  </div>
                )}
                {topTiles.map((tile) => (
                  <AlgebraTile
                    key={tile.id}
                    tile={tile}
                    theme={theme}
                    onUpdate={onUpdateTile}
                    onDelete={onDeleteTile}
                    onDuplicate={onDuplicateTile}
                    onDragStart={handleDragStart}
                    compact={true}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Left Axis + Main Product Area */}
          <div className="flex items-start">
            {/* Left Factor Track */}
            <div className="w-36 flex flex-col gap-1 shrink-0">
              {/* Header track control bar */}
              <div className="flex items-center justify-between bg-white border border-slate-200 px-2 py-1.5 rounded-xl shadow-2xs">
                <span className="text-[11px] font-bold text-blue-900 font-mono truncate">
                  Ht: ({leftFactor.latex || '0'})
                </span>
                <button
                  type="button"
                  onClick={() => handleClearZone('factor_left')}
                  className="text-slate-400 hover:text-rose-600 p-0.5 rounded hover:bg-slate-100 cursor-pointer"
                  title="Clear Left factor"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>

              {/* Quick Add Pills for Left Track */}
              <div className="grid grid-cols-3 gap-1 bg-white border border-slate-200 p-1 rounded-xl shadow-2xs">
                <button
                  type="button"
                  onClick={() => handleQuickAddLeft('var_x', 1)}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-bold py-1 rounded flex items-center justify-center gap-0.5 cursor-pointer"
                  title="Add +x to Left factor"
                >
                  <Plus className="w-2.5 h-2.5" />
                  <span>x</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAddLeft('unit_1', 1)}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-[10px] font-bold py-1 rounded flex items-center justify-center gap-0.5 cursor-pointer"
                  title="Add +1 to Left factor"
                >
                  <Plus className="w-2.5 h-2.5" />
                  <span>1</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAddLeft('unit_1', -1)}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-300 text-[10px] font-bold py-1 rounded flex items-center justify-center gap-0.5 cursor-pointer"
                  title="Add -1 to Left factor"
                >
                  <Minus className="w-2.5 h-2.5" />
                  <span>-1</span>
                </button>
              </div>

              {/* Left Factor Drop Mat */}
              <div
                ref={leftRef}
                id="factor-left-container"
                onClick={() => setActiveZone('factor_left')}
                onMouseMove={(e) => handleMouseMove(e, 'factor_left')}
                onMouseUp={handleMouseUp}
                onTouchMove={(e) => handleMouseMove(e, 'factor_left')}
                onTouchEnd={handleMouseUp}
                className={`relative h-[440px] bg-white border-2 rounded-2xl overflow-hidden bg-grid-dense transition-all shadow-inner ${
                  activeZone === 'factor_left'
                    ? 'border-blue-500 ring-2 ring-blue-200'
                    : 'border-slate-200'
                }`}
              >
                {leftTiles.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400 text-center p-2 select-none">
                    Place Left Factor (Height) Tiles e.g. x + 4
                  </div>
                )}
                {leftTiles.map((tile) => (
                  <AlgebraTile
                    key={tile.id}
                    tile={tile}
                    theme={theme}
                    onUpdate={onUpdateTile}
                    onDelete={onDeleteTile}
                    onDuplicate={onDuplicateTile}
                    onDragStart={handleDragStart}
                    compact={true}
                  />
                ))}
              </div>
            </div>

            {/* Central Product Area Mat (The Geometric Rectangle) */}
            <div className="flex-1 flex flex-col gap-1 ml-3">
              {/* Product Area Header info */}
              <div className="flex items-center justify-between bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs">
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-bold text-slate-800">
                    Product Area Mat ({areaTiles.length} tiles)
                  </span>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded font-bold">
                      {areaInfo.netX2}x²
                    </span>
                    <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-bold">
                      {areaInfo.netX >= 0 ? `+${areaInfo.netX}x` : `${areaInfo.netX}x`}
                    </span>
                    <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded font-bold">
                      {areaInfo.netUnit >= 0 ? `+${areaInfo.netUnit}` : `${areaInfo.netUnit}`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleAutoArrangeSolidRectangle}
                    disabled={areaTiles.length === 0}
                    className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded border border-indigo-200 transition-colors cursor-pointer"
                  >
                    Snap Rectangle
                  </button>
                  <button
                    type="button"
                    onClick={() => handleClearZone('factor_area')}
                    className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-100 cursor-pointer"
                    title="Clear Product Area"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Drop Canvas */}
              <div
                ref={areaRef}
                id="factor-area-container"
                onClick={() => setActiveZone('factor_area')}
                onMouseMove={(e) => handleMouseMove(e, 'factor_area')}
                onMouseUp={handleMouseUp}
                onTouchMove={(e) => handleMouseMove(e, 'factor_area')}
                onTouchEnd={handleMouseUp}
                className={`relative h-[480px] bg-slate-50 border-2 rounded-2xl overflow-hidden bg-grid-pattern shadow-inner transition-all ${
                  activeZone === 'factor_area'
                    ? 'border-indigo-500 ring-2 ring-indigo-200'
                    : 'border-slate-300'
                }`}
              >
                {/* 4-Quadrant Guidelines & Watermarks */}
                <div className="absolute top-4 left-4 pointer-events-none opacity-20 text-slate-400 font-mono font-bold text-xs">
                  QUAD I: x²
                </div>
                <div className="absolute top-4 left-40 pointer-events-none opacity-20 text-slate-400 font-mono font-bold text-xs">
                  QUAD II: Vertical x-bars
                </div>
                <div className="absolute top-36 left-4 pointer-events-none opacity-20 text-slate-400 font-mono font-bold text-xs">
                  QUAD III: Horizontal x-bars
                </div>
                <div className="absolute top-36 left-40 pointer-events-none opacity-20 text-slate-400 font-mono font-bold text-xs">
                  QUAD IV: 1-Unit Squares
                </div>

                {areaTiles.length === 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 select-none p-6 text-center">
                    <Grid3X3 className="w-12 h-12 mb-2 text-indigo-400 opacity-60" />
                    <span className="text-sm font-bold text-slate-700">Product Area Mat</span>
                    <span className="text-xs text-slate-500 max-w-sm mt-1">
                      Set factors along the Top and Left axes, then click &quot;Multiply &amp; Fill Product Area&quot; or drag tiles to assemble a solid rectangle.
                    </span>
                  </div>
                )}

                {areaTiles.map((tile) => (
                  <AlgebraTile
                    key={tile.id}
                    tile={tile}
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
        </div>
      </div>
    </div>
  );
};
