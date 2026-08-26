import React, { useState, useEffect } from 'react';
import { validateAndParseEquationAST, EquationASTValidationResult, generateTilesFromAST } from '../utils/astParser';
import { MathView } from './MathView';
import { PlacedTile } from '../types';
import { Sparkles, CheckCircle2, AlertCircle, ArrowRight, Keyboard, X, RotateCcw } from 'lucide-react';
import { playButtonClick, playTilePlace } from '../utils/audio';
import { MathKeypad } from './MathKeypad';

interface MathInputBarProps {
  onLoadEquation: (leftTiles: PlacedTile[], rightTiles: PlacedTile[], rawEq: string) => void;
  initialEquation?: string;
}

const PRESET_CATEGORIES = [
  {
    category: '1-Step',
    equations: ['x + 4 = 10', 'x - 3 = 5', '3x = 12'],
  },
  {
    category: '2-Step',
    equations: ['2x + 4 = 10', '3x - 5 = 10', '4x + 2 = 14'],
  },
  {
    category: 'Both Sides',
    equations: ['3x + 2 = x + 8', '4x - 3 = 2x + 5', '5x + 1 = 2x + 10'],
  },
  {
    category: 'Parentheses',
    equations: ['2(x + 3) = 14', '3(x - 2) = 9', '2(2x + 1) = 10'],
  },
  {
    category: 'Negatives',
    equations: ['-2x + 8 = 2', '4 - x = 2', '-3x - 4 = -10'],
  },
];

export const MathInputBar: React.FC<MathInputBarProps> = ({
  onLoadEquation,
  initialEquation = '3x + 5 = 20',
}) => {
  const [equationText, setEquationText] = useState(initialEquation);
  const [showKeypad, setShowKeypad] = useState(false);
  const [astResult, setAstResult] = useState<EquationASTValidationResult>(() =>
    validateAndParseEquationAST(initialEquation)
  );

  useEffect(() => {
    const res = validateAndParseEquationAST(equationText);
    setAstResult(res);
  }, [equationText]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!astResult.isValid) return;

    playButtonClick();
    playTilePlace();
    const { leftTiles, rightTiles } = generateTilesFromAST(astResult);
    onLoadEquation(leftTiles, rightTiles, equationText);
  };

  const handleQuickLoad = (eq: string) => {
    setEquationText(eq);
    const res = validateAndParseEquationAST(eq);
    setAstResult(res);
    if (res.isValid) {
      playButtonClick();
      playTilePlace();
      const { leftTiles, rightTiles } = generateTilesFromAST(res);
      onLoadEquation(leftTiles, rightTiles, eq);
    }
  };

  const handleKeypadInsert = (char: string) => {
    setEquationText((prev) => prev + char);
  };

  const handleKeypadBackspace = () => {
    setEquationText((prev) => prev.slice(0, -1));
  };

  const handleKeypadClear = () => {
    setEquationText('');
  };

  return (
    <div id="math-input-bar-container" className="w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700">
            <Sparkles className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Custom Equation Builder & Solver
            </h3>
            <p className="text-[11px] text-slate-400">
              Type or build any linear equation to instantly populate algebra tiles on the balance scale
            </p>
          </div>
        </div>

        {/* Real-time AST Validation Status Badge & Keypad toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowKeypad(!showKeypad)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
              showKeypad
                ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>{showKeypad ? 'Close Keypad' : 'Math Keypad'}</span>
          </button>

          {astResult.isValid ? (
            <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-lg">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Valid Equation ({astResult.astNodesCount} nodes)</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-2.5 py-1 rounded-lg">
              <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
              <span className="truncate max-w-[200px]">{astResult.error || 'Invalid Syntax'}</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Input Form */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="relative flex-1">
          <input
            id="math-ast-equation-input"
            type="text"
            value={equationText}
            onChange={(e) => setEquationText(e.target.value)}
            placeholder="e.g. 3x + 5 = 20, 2(x + 3) = 14, 4x - 3 = 2x + 5"
            className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-sm font-mono px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-600 focus:bg-white transition-all shadow-inner pr-8"
          />
          {equationText && (
            <button
              type="button"
              onClick={handleKeypadClear}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              title="Clear input"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          id="load-ast-equation-btn"
          type="submit"
          disabled={!astResult.isValid}
          className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold shadow-sm transition-all ${
            astResult.isValid
              ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer hover:shadow-md active:scale-98'
              : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Load to Balance Mat</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Embedded Math Keypad */}
      {showKeypad && (
        <div className="flex justify-center py-2 bg-slate-950/5 rounded-xl border border-slate-200/60 animate-fadeIn">
          <MathKeypad
            onInsert={handleKeypadInsert}
            onBackspace={handleKeypadBackspace}
            onClear={handleKeypadClear}
            onEnter={() => handleSubmit()}
            showEquals={true}
            showVariableButtons={true}
            variableSymbol="x"
          />
        </div>
      )}

      {/* Live LaTeX Rendering & Preset Categories */}
      <div className="flex flex-col gap-2 pt-1 border-t border-slate-100">
        {/* Rendered Equation */}
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="font-semibold text-slate-400">Equation Preview:</span>
          {astResult.isValid ? (
            <div className="bg-slate-100 px-3 py-1 rounded-lg border border-slate-200 font-serif italic text-slate-900 font-bold">
              <MathView math={`${astResult.lhsLatex} = ${astResult.rhsLatex}`} inline={true} />
            </div>
          ) : (
            <span className="text-slate-400 italic">Type an equation (e.g. 3x + 5 = 20) or click an example below</span>
          )}
        </div>

        {/* Categorized Example Equation Presets */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px]">
          <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Curriculum Presets:</span>
          {PRESET_CATEGORIES.map((group) => (
            <div key={group.category} className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
              <span className="font-semibold text-slate-500 text-[10px] uppercase mr-0.5">{group.category}:</span>
              {group.equations.map((eq) => (
                <button
                  key={eq}
                  type="button"
                  onClick={() => handleQuickLoad(eq)}
                  className="hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 border border-transparent font-mono px-1.5 py-0.5 rounded text-slate-700 transition-colors cursor-pointer"
                >
                  {eq}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

