import React from 'react';
import { WorkspaceMode, ColorTheme } from '../types';
import {
  Compass,
  EqualNot,
  Grid3X3,
  Trophy,
  Volume2,
  VolumeX,
  Palette,
  Magnet,
  Trash2,
  BookOpen,
  Layers,
  Scissors,
  FileText,
} from 'lucide-react';
import { setSoundMuted, playButtonClick } from '../utils/audio';

interface NavbarProps {
  currentMode: WorkspaceMode;
  onSelectMode: (mode: WorkspaceMode) => void;
  theme: ColorTheme;
  onSelectTheme: (theme: ColorTheme) => void;
  isGridSnap: boolean;
  onToggleGridSnap: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onClearWorkspace: () => void;
  onOpenGuide: () => void;
  onOpenWorksheet: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMode,
  onSelectMode,
  theme,
  onSelectTheme,
  isGridSnap,
  onToggleGridSnap,
  isMuted,
  onToggleMute,
  onClearWorkspace,
  onOpenGuide,
  onOpenWorksheet,
}) => {
  const modes: { id: WorkspaceMode; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'explore', label: 'Explore & Simplify', icon: <Compass className="w-4 h-4" />, desc: 'Polynomials & Zero Pairs' },
    { id: 'equation', label: 'Equation Mat', icon: <EqualNot className="w-4 h-4" />, desc: 'Linear Equation Balance' },
    { id: 'factoring', label: 'Area Model & Factoring', icon: <Grid3X3 className="w-4 h-4" />, desc: 'Binomials & Quadratics' },
    { id: 'literal', label: 'Change of Subject', icon: <Scissors className="w-4 h-4" />, desc: 'Literal Formulas & Slicing' },
    { id: 'challenges', label: 'Challenges Arena', icon: <Trophy className="w-4 h-4" />, desc: 'Guided Practice' },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 flex items-center justify-center rounded-sm text-white shadow-sm">
            <div className="w-4 h-4 border-2 border-white rotate-45" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg tracking-tight text-slate-900 flex items-center gap-1">
                Algebra Tiles <span className="font-light text-slate-500">Lab</span>
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                Geometric Balance
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">Visual manipulatives for algebraic reasoning</p>
          </div>
        </div>

        {/* Workspace Mode Tabs */}
        <nav className="flex items-center bg-slate-100/90 p-1 rounded-lg border border-slate-200/80">
          {modes.map((m) => {
            const isActive = currentMode === m.id;
            return (
              <button
                key={m.id}
                id={`nav-mode-${m.id}`}
                onClick={() => {
                  playButtonClick();
                  onSelectMode(m.id);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/60 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Action Controls & Preferences */}
        <div className="flex items-center gap-2">
          {/* Snap to Grid */}
          <button
            id="toggle-snap-grid-btn"
            type="button"
            onClick={() => {
              playButtonClick();
              onToggleGridSnap();
            }}
            title={isGridSnap ? 'Grid Snapping: Active' : 'Grid Snapping: Freeform'}
            className={`p-2 rounded-md text-xs flex items-center gap-1 border transition-colors ${
              isGridSnap
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-sm'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Magnet className="w-4 h-4" />
            <span className="hidden md:inline text-[11px] font-medium">{isGridSnap ? 'Snap On' : 'Snap Off'}</span>
          </button>

          {/* Theme Selector */}
          <div className="relative group">
            <button
              id="theme-select-btn"
              type="button"
              className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-md text-xs flex items-center gap-1 shadow-sm"
              title="Tile Color Theme"
            >
              <Palette className="w-4 h-4 text-indigo-600" />
              <span className="hidden lg:inline text-[11px] capitalize">{theme}</span>
            </button>
            <div className="absolute right-0 top-full mt-1 hidden group-hover:flex flex-col bg-white border border-slate-200 rounded-lg p-1.5 shadow-xl z-50 min-w-[140px] text-xs">
              <button
                onClick={() => {
                  playButtonClick();
                  onSelectTheme('classic');
                }}
                className={`text-left px-2.5 py-1.5 rounded flex items-center justify-between ${
                  theme === 'classic' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>Classic</span>
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              </button>
              <button
                onClick={() => {
                  playButtonClick();
                  onSelectTheme('pastel');
                }}
                className={`text-left px-2.5 py-1.5 rounded flex items-center justify-between ${
                  theme === 'pastel' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>Pastel</span>
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              </button>
              <button
                onClick={() => {
                  playButtonClick();
                  onSelectTheme('high_contrast');
                }}
                className={`text-left px-2.5 py-1.5 rounded flex items-center justify-between ${
                  theme === 'high_contrast' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>High Contrast</span>
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
              </button>
            </div>
          </div>

          {/* Sound Toggle */}
          <button
            id="toggle-audio-btn"
            type="button"
            onClick={() => {
              setSoundMuted(!isMuted);
              onToggleMute();
            }}
            title={isMuted ? 'Audio Muted' : 'Audio Enabled'}
            className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-md text-xs shadow-sm"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
          </button>

          {/* Worksheet / Print Summary Trigger */}
          <button
            id="open-worksheet-btn"
            type="button"
            onClick={() => {
              playButtonClick();
              onOpenWorksheet();
            }}
            className="p-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-md text-xs flex items-center gap-1.5 font-medium shadow-sm transition-colors"
            title="Export / Print Learning Worksheet"
          >
            <FileText className="w-4 h-4" />
            <span className="hidden md:inline text-[11px]">Worksheet</span>
          </button>

          {/* Quick Guide Modal Trigger */}
          <button
            id="open-guide-btn"
            type="button"
            onClick={() => {
              playButtonClick();
              onOpenGuide();
            }}
            className="p-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-md text-xs flex items-center gap-1.5 font-medium shadow-sm transition-colors"
            title="Algebra Tiles Quick Guide"
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline text-[11px]">Guide</span>
          </button>

          {/* Clear Workspace */}
          <button
            id="clear-workspace-btn"
            type="button"
            onClick={() => {
              playButtonClick();
              onClearWorkspace();
            }}
            className="p-2 bg-white hover:bg-rose-50 hover:border-rose-300 border border-slate-200 text-slate-600 hover:text-rose-600 rounded-md text-xs flex items-center gap-1 shadow-sm transition-colors"
            title="Clear all tiles on current workspace"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden xl:inline text-[11px]">Clear</span>
          </button>
        </div>
      </div>
    </header>
  );
};
