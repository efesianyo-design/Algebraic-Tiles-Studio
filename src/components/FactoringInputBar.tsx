import React, { useState, useEffect } from 'react';
import {
  validateAndParseFactoringAST,
  FactoringASTValidationResult,
} from '../utils/astParser';
import { MathView } from './MathView';
import { PlacedTile } from '../types';
import { Sparkles, CheckCircle2, AlertCircle, ArrowRight, Keyboard, X, Grid } from 'lucide-react';
import { playButtonClick, playTilePlace } from '../utils/audio';
import { MathKeypad } from './MathKeypad';

interface FactoringInputBarProps {
  onLoadTrinomial: (a: number, b: number, c: number, raw: string, factors?: { top: { x: number; unit: number }; left: { x: number; unit: number } }) => void;
  initialInput?: string;
}

const FACTORING_PRESETS = [
  'x^2 + 5x + 6',
  'x^2 + 7x + 12',
  'x^2 + 4x + 4',
  '2x^2 + 5x + 2',
  '(x + 3)(x + 2)',
  '(x + 4)(x + 1)',
];

export const FactoringInputBar: React.FC<FactoringInputBarProps> = ({
  onLoadTrinomial,
  initialInput = 'x^2 + 5x + 6',
}) => {
  const [inputText, setInputText] = useState(initialInput);
  const [showKeypad, setShowKeypad] = useState(false);
  const [astResult, setAstResult] = useState<FactoringASTValidationResult>(() =>
    validateAndParseFactoringAST(initialInput)
  );

  useEffect(() => {
    const res = validateAndParseFactoringAST(inputText);
    setAstResult(res);
  }, [inputText]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!astResult.isValid) return;

    playButtonClick();
    playTilePlace();
    onLoadTrinomial(astResult.a, astResult.b, astResult.c, inputText, astResult.factors);
  };

  const handleQuickLoad = (val: string) => {
    setInputText(val);
    const res = validateAndParseFactoringAST(val);
    setAstResult(res);
    if (res.isValid) {
      playButtonClick();
      playTilePlace();
      onLoadTrinomial(res.a, res.b, res.c, val, res.factors);
    }
  };

  const handleKeypadInsert = (char: string) => {
    setInputText((prev) => prev + char);
  };

  const handleKeypadBackspace = () => {
    setInputText((prev) => prev.slice(0, -1));
  };

  const handleKeypadClear = () => {
    setInputText('');
  };

  return (
    <div id="factoring-input-bar" className="w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700">
            <Grid className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Trinomial & Binomial Factoring Builder
            </h3>
            <p className="text-[11px] text-slate-400">
              Type any quadratic trinomial (e.g. <span className="font-mono text-slate-600">x^2 + 5x + 6</span>) or binomials (e.g. <span className="font-mono text-slate-600">(x+2)(x+3)</span>) to auto-configure the area mat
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
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>{showKeypad ? 'Close Keypad' : 'Math Keypad'}</span>
          </button>

          {astResult.isValid ? (
            <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-lg">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{astResult.isFactorable ? 'Factorable' : 'Custom Polynomial'}</span>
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
            id="math-factoring-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="e.g. x^2 + 5x + 6, 2x^2 + 7x + 3, (x + 3)(x + 4)"
            className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-sm font-mono px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600 focus:bg-white transition-all shadow-inner pr-8"
          />
          {inputText && (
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
          id="load-factoring-btn"
          type="submit"
          disabled={!astResult.isValid}
          className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold shadow-sm transition-all ${
            astResult.isValid
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer hover:shadow-md active:scale-98'
              : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Load into Area Model</span>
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
        {/* Rendered Expression and Factor Preview */}
        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span className="font-semibold text-slate-400">Area Preview:</span>
          {astResult.isValid ? (
            <div className="flex items-center gap-2">
              <div className="bg-slate-100 px-3 py-1 rounded-lg border border-slate-200 font-serif italic text-slate-900 font-bold">
                <MathView math={astResult.latex} inline={true} />
              </div>
              {astResult.factors && (
                <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-800 px-2 py-1 rounded-lg text-xs font-serif font-semibold">
                  <span>Factors:</span>
                  <MathView
                    math={`(${astResult.factors.top.x === 1 ? '' : astResult.factors.top.x}x ${astResult.factors.top.unit >= 0 ? '+' : ''}${astResult.factors.top.unit})(${astResult.factors.left.x === 1 ? '' : astResult.factors.left.x}x ${astResult.factors.left.unit >= 0 ? '+' : ''}${astResult.factors.left.unit})`}
                    inline={true}
                  />
                </div>
              )}
            </div>
          ) : (
            <span className="text-slate-400 italic">Type a quadratic (e.g. x^2 + 5x + 6)</span>
          )}
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400 font-medium mr-1">Presets:</span>
          {FACTORING_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handleQuickLoad(preset)}
              className="bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 border border-slate-200 text-[11px] font-mono px-2 py-0.5 rounded-md text-slate-700 transition-colors cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
