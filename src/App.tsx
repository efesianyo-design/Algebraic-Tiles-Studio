import React, { useState, useEffect } from 'react';
import { WorkspaceMode, ColorTheme, PlacedTile, TileType, TileSign, TileOrientation, WorkspaceZone } from './types';
import { Navbar } from './components/Navbar';
import { ExploreWorkspace } from './components/ExploreWorkspace';
import { EquationWorkspace } from './components/EquationWorkspace';
import { FactoringWorkspace } from './components/FactoringWorkspace';
import { LiteralWorkspace } from './components/LiteralWorkspace';
import { ChallengeArena } from './components/ChallengeArena';
import { QuickGuideModal } from './components/QuickGuideModal';
import { WorksheetModal } from './components/WorksheetModal';
import { playTilePlace, playZeroPairSparkle, playTrashSound, playButtonClick } from './utils/audio';

const INITIAL_TILES: PlacedTile[] = [
  // A friendly sample expression x^2 + 2x + 3 with a zero pair
  { id: 'init-x2-1', type: 'var_x2', sign: 1, orientation: 'horizontal', x: 40, y: 50, zone: 'explore_canvas', createdAt: 1 },
  { id: 'init-x-1', type: 'var_x', sign: 1, orientation: 'horizontal', x: 140, y: 50, zone: 'explore_canvas', createdAt: 2 },
  { id: 'init-x-2', type: 'var_x', sign: 1, orientation: 'horizontal', x: 140, y: 90, zone: 'explore_canvas', createdAt: 3 },
  { id: 'init-x-neg', type: 'var_x', sign: -1, orientation: 'horizontal', x: 140, y: 130, zone: 'explore_canvas', createdAt: 4 },
  { id: 'init-u-1', type: 'unit_1', sign: 1, orientation: 'horizontal', x: 240, y: 50, zone: 'explore_canvas', createdAt: 5 },
  { id: 'init-u-2', type: 'unit_1', sign: 1, orientation: 'horizontal', x: 275, y: 50, zone: 'explore_canvas', createdAt: 6 },
  { id: 'init-u-neg', type: 'unit_1', sign: -1, orientation: 'horizontal', x: 240, y: 90, zone: 'explore_canvas', createdAt: 7 },
];

export default function App() {
  const [currentMode, setCurrentMode] = useState<WorkspaceMode>('explore');
  const [theme, setTheme] = useState<ColorTheme>('classic');
  const [isGridSnap, setIsGridSnap] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isWorksheetOpen, setIsWorksheetOpen] = useState(false);
  const [tiles, setTiles] = useState<PlacedTile[]>(INITIAL_TILES);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger when typing in input or textarea
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        setIsGuideOpen((prev) => !prev);
      } else if (e.key === 'g' || e.key === 'G') {
        setIsGridSnap((prev) => !prev);
      } else if (e.key === 'm' || e.key === 'M') {
        setIsMuted((prev) => !prev);
      } else if (e.key === 'p' || e.key === 'P') {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          setIsWorksheetOpen(true);
        }
      } else if (e.key === 'Escape') {
        setIsGuideOpen(false);
        setIsWorksheetOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Add individual tile
  const handleAddTile = (
    type: TileType,
    sign: TileSign,
    orientation: TileOrientation,
    zone: WorkspaceZone = 'explore_canvas',
    value?: string
  ) => {
    playTilePlace();
    const zoneTiles = tiles.filter((t) => t.zone === zone);
    const count = zoneTiles.length;

    const newTile: PlacedTile = {
      id: 'tile_' + Math.random().toString(36).substr(2, 9),
      type,
      sign,
      orientation,
      rotation: orientation === 'vertical' ? 90 : 0,
      value: value || (type === 'var_x' || type === 'var_x2' ? 'x' : undefined),
      x: 30 + (count % 8) * 35,
      y: 40 + Math.floor(count / 8) * 45,
      zone,
      createdAt: Date.now(),
    };

    setTiles((prev) => [...prev, newTile]);
  };

  // Add Zero Pair (e.g. +x and -x)
  const handleAddZeroPair = (type: TileType, zone: WorkspaceZone = 'explore_canvas') => {
    playZeroPairSparkle();
    const zoneTiles = tiles.filter((t) => t.zone === zone);
    const count = zoneTiles.length;

    const id1 = 'tile_pos_' + Math.random().toString(36).substr(2, 9);
    const id2 = 'tile_neg_' + Math.random().toString(36).substr(2, 9);

    const posTile: PlacedTile = {
      id: id1,
      type,
      sign: 1,
      orientation: 'horizontal',
      rotation: 0,
      x: 30 + (count % 7) * 40,
      y: 40 + Math.floor(count / 7) * 45,
      zone,
      createdAt: Date.now(),
    };

    const negTile: PlacedTile = {
      id: id2,
      type,
      sign: -1,
      orientation: 'horizontal',
      rotation: 0,
      x: posTile.x + (type === 'var_x2' ? 84 : type === 'var_x' ? 84 : type === 'unit_10' ? 102 : 32),
      y: posTile.y,
      zone,
      createdAt: Date.now() + 1,
    };

    setTiles((prev) => [...prev, posTile, negTile]);
  };

  // Update tile properties
  const handleUpdateTile = (id: string, updates: Partial<PlacedTile>) => {
    setTiles((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  // Delete tile
  const handleDeleteTile = (id: string) => {
    setTiles((prev) => prev.filter((t) => t.id !== id));
  };

  // Duplicate tile
  const handleDuplicateTile = (tile: PlacedTile) => {
    const newTile: PlacedTile = {
      ...tile,
      id: 'tile_dup_' + Math.random().toString(36).substr(2, 9),
      x: tile.x + 20,
      y: tile.y + 20,
      createdAt: Date.now(),
    };
    setTiles((prev) => [...prev, newTile]);
  };

  // Clear tiles belonging to active mode / zone
  const handleClearWorkspace = () => {
    playTrashSound();
    if (currentMode === 'explore') {
      setTiles((prev) => prev.filter((t) => t.zone !== 'explore_canvas'));
    } else if (currentMode === 'equation') {
      setTiles((prev) => prev.filter((t) => !t.zone.startsWith('eq_')));
    } else if (currentMode === 'factoring') {
      setTiles((prev) => prev.filter((t) => !t.zone.startsWith('factor_')));
    } else {
      setTiles([]);
    }
  };

  // Load custom polynomial counts onto canvas
  const handleLoadPolynomial = (counts: {
    x2Pos: number;
    x2Neg: number;
    xPos: number;
    xNeg: number;
    unitPos: number;
    unitNeg: number;
  }) => {
    const newTiles: PlacedTile[] = [];
    let idx = 0;

    // x2 pos
    for (let i = 0; i < counts.x2Pos; i++) {
      newTiles.push({
        id: `spawn_x2p_${idx++}`,
        type: 'var_x2',
        sign: 1,
        orientation: 'horizontal',
        x: 30 + (idx % 4) * 85,
        y: 40 + Math.floor(idx / 4) * 85,
        zone: 'explore_canvas',
        createdAt: Date.now() + idx,
      });
    }
    // x2 neg
    for (let i = 0; i < counts.x2Neg; i++) {
      newTiles.push({
        id: `spawn_x2n_${idx++}`,
        type: 'var_x2',
        sign: -1,
        orientation: 'horizontal',
        x: 30 + (idx % 4) * 85,
        y: 40 + Math.floor(idx / 4) * 85,
        zone: 'explore_canvas',
        createdAt: Date.now() + idx,
      });
    }
    // x pos
    for (let i = 0; i < counts.xPos; i++) {
      newTiles.push({
        id: `spawn_xp_${idx++}`,
        type: 'var_x',
        sign: 1,
        orientation: 'horizontal',
        x: 30 + (idx % 4) * 85,
        y: 40 + Math.floor(idx / 4) * 35,
        zone: 'explore_canvas',
        createdAt: Date.now() + idx,
      });
    }
    // x neg
    for (let i = 0; i < counts.xNeg; i++) {
      newTiles.push({
        id: `spawn_xn_${idx++}`,
        type: 'var_x',
        sign: -1,
        orientation: 'horizontal',
        x: 30 + (idx % 4) * 85,
        y: 40 + Math.floor(idx / 4) * 35,
        zone: 'explore_canvas',
        createdAt: Date.now() + idx,
      });
    }
    // unit pos
    for (let i = 0; i < counts.unitPos; i++) {
      newTiles.push({
        id: `spawn_up_${idx++}`,
        type: 'unit_1',
        sign: 1,
        orientation: 'horizontal',
        x: 40 + (idx % 6) * 35,
        y: 40 + Math.floor(idx / 6) * 35,
        zone: 'explore_canvas',
        createdAt: Date.now() + idx,
      });
    }
    // unit neg
    for (let i = 0; i < counts.unitNeg; i++) {
      newTiles.push({
        id: `spawn_un_${idx++}`,
        type: 'unit_1',
        sign: -1,
        orientation: 'horizontal',
        x: 40 + (idx % 6) * 35,
        y: 40 + Math.floor(idx / 6) * 35,
        zone: 'explore_canvas',
        createdAt: Date.now() + idx,
      });
    }

    setTiles((prev) => [...prev.filter((t) => t.zone !== 'explore_canvas'), ...newTiles]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      {/* Header Navigation Bar */}
      <Navbar
        currentMode={currentMode}
        onSelectMode={setCurrentMode}
        theme={theme}
        onSelectTheme={setTheme}
        isGridSnap={isGridSnap}
        onToggleGridSnap={() => setIsGridSnap(!isGridSnap)}
        isMuted={isMuted}
        onToggleMute={() => setIsMuted(!isMuted)}
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenWorksheet={() => setIsWorksheetOpen(true)}
        onClearWorkspace={handleClearWorkspace}
      />

      {/* Main Mode View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col">
        {currentMode === 'explore' && (
          <ExploreWorkspace
            tiles={tiles}
            theme={theme}
            isGridSnap={isGridSnap}
            onAddTile={handleAddTile}
            onAddZeroPair={handleAddZeroPair}
            onUpdateTile={handleUpdateTile}
            onDeleteTile={handleDeleteTile}
            onDuplicateTile={handleDuplicateTile}
            onSetTiles={setTiles}
            onLoadPolynomial={handleLoadPolynomial}
          />
        )}

        {currentMode === 'equation' && (
          <EquationWorkspace
            tiles={tiles}
            theme={theme}
            isGridSnap={isGridSnap}
            onAddTile={handleAddTile}
            onAddZeroPair={handleAddZeroPair}
            onUpdateTile={handleUpdateTile}
            onDeleteTile={handleDeleteTile}
            onDuplicateTile={handleDuplicateTile}
            onSetTiles={setTiles}
          />
        )}

        {currentMode === 'factoring' && (
          <FactoringWorkspace
            tiles={tiles}
            theme={theme}
            isGridSnap={isGridSnap}
            onAddTile={handleAddTile}
            onAddZeroPair={handleAddZeroPair}
            onUpdateTile={handleUpdateTile}
            onDeleteTile={handleDeleteTile}
            onDuplicateTile={handleDuplicateTile}
            onSetTiles={setTiles}
          />
        )}

        {currentMode === 'literal' && (
          <LiteralWorkspace
            theme={theme}
          />
        )}

        {currentMode === 'challenges' && (
          <ChallengeArena
            tiles={tiles}
            theme={theme}
            isGridSnap={isGridSnap}
            onAddTile={handleAddTile}
            onAddZeroPair={handleAddZeroPair}
            onUpdateTile={handleUpdateTile}
            onDeleteTile={handleDeleteTile}
            onDuplicateTile={handleDuplicateTile}
            onSetTiles={setTiles}
            onLoadPolynomial={handleLoadPolynomial}
          />
        )}
      </main>

      {/* Quick Guide & Teacher Reference Modal */}
      <QuickGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        activeMode={currentMode}
      />

      {/* Printable Learning Worksheet & Proof Summary */}
      <WorksheetModal
        isOpen={isWorksheetOpen}
        onClose={() => setIsWorksheetOpen(false)}
        mode={currentMode}
        tiles={tiles}
        theme={theme}
      />
    </div>
  );
}
