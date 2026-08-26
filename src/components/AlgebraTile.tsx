import React, { useState } from 'react';
import { PlacedTile, ColorTheme } from '../types';
import { THEME_CONFIGS } from '../utils/mathUtils';
import { RotateCw, Repeat, Trash2, Copy, Edit2, Check } from 'lucide-react';
import { playTileFlip, playTrashSound, playTilePlace } from '../utils/audio';

interface AlgebraTileProps {
  tile: PlacedTile;
  theme: ColorTheme;
  onUpdate?: (id: string, updates: Partial<PlacedTile>) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (tile: PlacedTile) => void;
  isDraggable?: boolean;
  onDragStart?: (e: React.MouseEvent | React.TouchEvent, tile: PlacedTile) => void;
  compact?: boolean;
}

export const AlgebraTile: React.FC<AlgebraTileProps> = ({
  tile,
  theme,
  onUpdate,
  onDelete,
  onDuplicate,
  isDraggable = true,
  onDragStart,
  compact = false,
}) => {
  const [showControls, setShowControls] = useState(false);
  const [isEditingVar, setIsEditingVar] = useState(false);
  const [tempVarValue, setTempVarValue] = useState(tile.value || 'x');
  const themeConfig = THEME_CONFIGS[theme] || THEME_CONFIGS.classic;

  const isVertical = tile.orientation === 'vertical' || tile.rotation === 90;
  const varLetter = tile.value || 'x';

  // Exact geometric proportionality: unit_1 = 26px, var_x = 78x26px, var_x2 = 78x78px, unit_10 = 104x26px or 78x26px, container = 96x64px
  let width = 26;
  let height = 26;
  let label = '1';

  if (tile.type === 'var_x2') {
    width = 78;
    height = 78;
    label = tile.sign > 0 ? `${varLetter}²` : `-${varLetter}²`;
  } else if (tile.type === 'var_x') {
    if (isVertical) {
      width = 26;
      height = 78;
    } else {
      width = 78;
      height = 26;
    }
    label = tile.sign > 0 ? varLetter : `-${varLetter}`;
  } else if (tile.type === 'unit_10') {
    if (isVertical) {
      width = 26;
      height = 96;
    } else {
      width = 96;
      height = 26;
    }
    label = tile.sign > 0 ? '10' : '-10';
  } else if (tile.type === 'container') {
    width = 92;
    height = 56;
    label = tile.sign > 0 ? `( ${varLetter} )` : `-( ${varLetter} )`;
  } else {
    // unit_1
    width = 26;
    height = 26;
    label = tile.sign > 0 ? '1' : '-1';
  }

  // Determine styling classes
  let colorClass = '';
  if (tile.type === 'var_x2') {
    colorClass = tile.sign > 0 ? themeConfig.x2Pos : themeConfig.x2Neg;
  } else if (tile.type === 'var_x') {
    colorClass = tile.sign > 0 ? themeConfig.xPos : themeConfig.xNeg;
  } else if (tile.type === 'unit_10') {
    colorClass = tile.sign > 0 ? themeConfig.unit10Pos : themeConfig.unit10Neg;
  } else if (tile.type === 'container') {
    colorClass = tile.sign > 0 ? themeConfig.containerPos : themeConfig.containerNeg;
  } else {
    colorClass = tile.sign > 0 ? themeConfig.unitPos : themeConfig.unitNeg;
  }

  const handleFlip = (e: React.MouseEvent) => {
    e.stopPropagation();
    playTileFlip();
    if (onUpdate) {
      onUpdate(tile.id, { sign: (tile.sign * -1) as 1 | -1 });
    }
  };

  const handleRotate = (e: React.MouseEvent) => {
    e.stopPropagation();
    playTileFlip();
    if (onUpdate) {
      const nextOrientation = isVertical ? 'horizontal' : 'vertical';
      const nextRotation: 0 | 90 = isVertical ? 0 : 90;
      onUpdate(tile.id, {
        orientation: nextOrientation,
        rotation: nextRotation,
      });
    }
  };

  const handleSaveVariable = (e: React.MouseEvent | React.FormEvent) => {
    e.stopPropagation();
    if (onUpdate) {
      const clean = tempVarValue.trim().slice(0, 3) || 'x';
      onUpdate(tile.id, { value: clean });
    }
    setIsEditingVar(false);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    playTrashSound();
    if (onDelete) {
      onDelete(tile.id);
    }
  };

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    playTilePlace();
    if (onDuplicate) {
      onDuplicate(tile);
    }
  };

  return (
    <div
      id={`tile-${tile.id}`}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        position:
          tile.zone === 'explore_canvas' ||
          tile.zone.startsWith('factor_') ||
          tile.zone.startsWith('eq_')
            ? 'absolute'
            : 'relative',
        left:
          tile.zone === 'explore_canvas' ||
          tile.zone.startsWith('factor_') ||
          tile.zone.startsWith('eq_')
            ? `${tile.x}px`
            : undefined,
        top:
          tile.zone === 'explore_canvas' ||
          tile.zone.startsWith('factor_') ||
          tile.zone.startsWith('eq_')
            ? `${tile.y}px`
            : undefined,
        userSelect: 'none',
        touchAction: 'none',
      }}
      className={`group select-none rounded-md flex items-center justify-center cursor-grab active:cursor-grabbing transition-transform duration-100 relative shadow-xs ${colorClass} ${
        tile.isSelected ? 'ring-2 ring-indigo-600 ring-offset-2 ring-offset-white scale-105 z-30' : ''
      } ${
        tile.isZeroPairWith ? 'animate-pulse ring-2 ring-amber-400 ring-offset-1 ring-offset-white' : ''
      }`}
      onMouseDown={(e) => {
        if (isDraggable && onDragStart) onDragStart(e, tile);
      }}
      onTouchStart={(e) => {
        if (isDraggable && onDragStart) onDragStart(e, tile);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (tile.type === 'var_x' || tile.type === 'unit_10') {
          handleRotate(e);
        }
      }}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => {
        setShowControls(false);
        setIsEditingVar(false);
      }}
    >
      {/* Unit 10 internal segmentation markings */}
      {tile.type === 'unit_10' && (
        <div
          className={`absolute inset-0 flex ${
            isVertical ? 'flex-col' : 'flex-row'
          } pointer-events-none opacity-25`}
        >
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className={`flex-1 ${
                isVertical ? 'border-b border-black/40' : 'border-r border-black/40'
              }`}
            />
          ))}
        </div>
      )}

      {/* Container visual frame */}
      {tile.type === 'container' && (
        <div className="absolute inset-1 rounded border border-dashed border-indigo-500/40 pointer-events-none flex items-center justify-center text-[10px] uppercase font-bold tracking-widest text-indigo-700/60">
          group
        </div>
      )}

      {/* Tile Label */}
      <span
        className={`font-bold tracking-tight pointer-events-none select-none z-10 ${
          tile.type === 'unit_1' ? 'text-xs' : 'text-sm'
        } ${isVertical && tile.type === 'var_x' ? 'writing-mode-vertical' : ''}`}
      >
        {label}
      </span>

      {/* Variable Rename Inline Editor */}
      {isEditingVar && (
        <div
          className="absolute -bottom-9 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white border border-slate-300 rounded-lg p-1 shadow-lg z-50"
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
        >
          <input
            type="text"
            value={tempVarValue}
            onChange={(e) => setTempVarValue(e.target.value)}
            className="w-10 text-xs px-1.5 py-0.5 border border-slate-200 rounded text-slate-800 font-bold focus:outline-none focus:border-indigo-500"
            maxLength={3}
            placeholder="x"
            autoFocus
          />
          <button
            onClick={handleSaveVariable}
            className="p-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded transition-colors"
          >
            <Check className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Floating Action Controls on Hover */}
      {showControls && !compact && (
        <div
          className="absolute -top-8 left-1/2 -translate-x-1/2 flex items-center gap-0.5 bg-white border border-slate-200 rounded-md px-1.5 py-0.5 shadow-md z-40"
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
        >
          {/* Flip Sign */}
          <button
            id={`tile-flip-${tile.id}`}
            title="Flip Sign (+ / −)"
            onClick={handleFlip}
            className="p-1 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded transition-colors"
          >
            <Repeat className="w-3 h-3" />
          </button>

          {/* Rotate (if var_x or unit_10) */}
          {(tile.type === 'var_x' || tile.type === 'unit_10') && (
            <button
              id={`tile-rotate-${tile.id}`}
              title="Rotate (Horizontal / Vertical)"
              onClick={handleRotate}
              className="p-1 text-slate-600 hover:text-emerald-600 hover:bg-slate-100 rounded transition-colors"
            >
              <RotateCw className="w-3 h-3" />
            </button>
          )}

          {/* Edit Variable Name (for literal equations like 'w', 'h', 'm', 'y') */}
          {(tile.type === 'var_x' || tile.type === 'var_x2' || tile.type === 'container') && (
            <button
              id={`tile-edit-var-${tile.id}`}
              title="Set Variable Name (e.g. x, y, w, h)"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditingVar(!isEditingVar);
              }}
              className="p-1 text-slate-600 hover:text-amber-600 hover:bg-slate-100 rounded transition-colors"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          )}

          {/* Duplicate */}
          {onDuplicate && (
            <button
              id={`tile-dup-${tile.id}`}
              title="Duplicate"
              onClick={handleDuplicate}
              className="p-1 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded transition-colors"
            >
              <Copy className="w-3 h-3" />
            </button>
          )}

          {/* Delete */}
          {onDelete && (
            <button
              id={`tile-del-${tile.id}`}
              title="Remove Tile"
              onClick={handleDelete}
              className="p-1 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
