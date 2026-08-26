import React, { useState, useEffect } from 'react';
import {
  validateAndParseExpressionAST,
  ExpressionASTValidationResult,
  generateTilesFromExpressionAST,
} from '../utils/astParser';
import { MathView } from './MathView';
import { PlacedTile } from '../types';
import { Sparkles, CheckCircle2, AlertCircle, ArrowRight, Keyboard, X, Layers } from 'lucide-react';
import { playButtonClick, playTilePlace } from '../utils/audio';
import { MathKeypad } from './MathKeypad';

interface ExpressionInputBarProps {
  onLoadExpression: (tiles: PlacedTile[], rawExpr: string) => void;
  initialExpression?: string;
}

const EXPRESSION_PRESETS = [
  '2x^2 + 3x - 4',
  '3x + 5 - (x + 2)',
  'x^2 - 2x + 3',
  '2(x + 3) - 4',
  '-x^2 + 4x - 2',
  '3x^2 - 5x + 6',
];

export const ExpressionInputBar: React.FC<ExpressionInputBarProps> = ({
  onLoadExpression,
  initialExpression = '2x^2 + 3x - 4',
}) => {
  const [expressionText, setExpressionText] = useState(initialExpression);
  const [showKeypad, setShowKeypad] = useState(false);
  const [astResult, setAstResult] = useState<ExpressionASTValidationResult>(() =>
    validateAndParseExpressionAST(initialExpression)
  );

  useEffect(() => {
    const res = validateAndParseExpressionAST(expressionText);
    setAstResult(res);
  }, [expressionText]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!astResult.isValid) return;

    playButtonClick();
    playTilePlace();
    const newTiles = generateTilesFromExpressionAST(astResult, 'explore_canvas');
    onLoadExpression(newTiles, expressionText);
  };

  const handleQuickLoad = (expr: string) => {
    setExpressionText(expr);
    const res = validateAndParseExpressionAST(expr);
    setAstResult(res);
    if (res.isValid) {
      playButtonClick();
      playTilePlace();
      const newTiles = generateTilesFromExpressionAST(res, 'explore_canvas');
      onLoadExpression(newTiles, expr);
    }
  };

  const handleKeypadInsert = (char: string) => {
    setExpressionText((prev) => prev + char);
  };

  const handleKeypadBackspace = () => {
    setExpressionText((prev) => prev.slice(0, -1));
  };

  const handleKeypadClear = () => {
    setExpressionText('');
  };

  return (
    <div id="expression-input-bar" className="w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-md bg-blue-50 border border-blue-200 text-blue-700">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Expression Builder & Explorer
            </h3>
            <p className="text-[11px] text-slate-400">
              Type any polynomial expression to instantly render and place algebra tiles on the canvas
            </p>
          </div>
        </div>

        {/* Real-time Validation Status Badge & Keypad toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowKeypad(!showKeypad)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
              showKeypad
                ? 'bg-blue-600 text-white border-blue-700 shadow-xs'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>{showKeypad ? 'Close Keypad' : 'Math Keypad'}</span>
          </button>

          {astResult.isValid ? (
            <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-lg">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Valid Expression</span>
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
            id="math-expression-input"
            type="text"
            value={expressionText}
            onChange={(e) => setExpressionText(e.target.value)}
            placeholder="e.g. 2x^2 + 3x - 4, 3(x + 2) - 5, x^2 - 4x + 4"
            className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-sm font-mono px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 focus:bg-white transition-all shadow-inner pr-8"
          />
          {expressionText && (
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
          id="load-expression-btn"
          type="submit"
          disabled={!astResult.isValid}
          className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold shadow-sm transition-all ${
            astResult.isValid
              ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer hover:shadow-md active:scale-98'
              : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Place Tiles on Canvas</span>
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
            showEquals={false}
            showVariableButtons={true}
            variableSymbol="x"
          />
        </div>
      )}

      {/* Live LaTeX Rendering & Preset Chips */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
        {/* Rendered Expression */}
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="font-semibold text-slate-400">Expression Preview:</span>
          {astResult.isValid ? (
            <div className="bg-slate-100 px-3 py-1 rounded-lg border border-slate-200 font-serif italic text-slate-900 font-bold">
              <MathView math={astResult.latex} inline={true} />
            </div>
          ) : (
            <span className="text-slate-400 italic">Type an expression (e.g. 2x^2 + 3x - 4)</span>
          )}
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400 font-medium mr-1">Examples:</span>
          {EXPRESSION_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handleQuickLoad(preset)}
              className="bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-slate-200 text-[11px] font-mono px-2 py-0.5 rounded-md text-slate-700 transition-colors cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
