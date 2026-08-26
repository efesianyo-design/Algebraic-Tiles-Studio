import React, { useState } from 'react';
import { motion } from 'motion/react';
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';
import { CheckCircle2, Sparkles, HelpCircle, ArrowRight, Layers, Lightbulb } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playSuccess, playButtonClick } from '../utils/audio';

export interface AreaCanvasProps {
  expression: string; // e.g. "x^2 + 7x + 12"
  factors: { top: string; side: string }; // e.g., "(x + 3)", "(x + 4)"
  topCountX?: number;
  topCountU?: number;
  leftCountX?: number;
  leftCountU?: number;
  onApplyPreset?: (top: string, left: string) => void;
}

export const AreaCanvas: React.FC<AreaCanvasProps> = ({
  expression,
  factors,
  topCountX = 1,
  topCountU = 3,
  leftCountX = 1,
  leftCountU = 4,
  onApplyPreset,
}) => {
  const [showExplanation, setShowExplanation] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const handleVerify = () => {
    setIsCompleted(true);
    playSuccess();
    confetti({ particleCount: 60, spread: 65, origin: { y: 0.6 } });
  };

  const topX = Math.max(1, topCountX);
  const topU = Math.max(0, topCountU);
  const leftX = Math.max(1, leftCountX);
  const leftU = Math.max(0, leftCountU);

  const totalX = topX * leftU + leftX * topU;
  const totalUnits = topU * leftU;

  return (
    <div id="area-canvas-container" className="flex flex-col bg-white p-6 rounded-2xl shadow-sm border border-slate-200 gap-6">
      {/* Top Banner: Algebraic Identity */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-4 gap-3">
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Geometric Area Model & Factoring Bridge</span>
          </span>
          <div className="mt-1 text-lg font-bold text-slate-900">
            <BlockMath
              math={`${expression} = ${isCompleted ? `${factors.top}${factors.side}` : '(\\quad \\text{Length} \\quad)(\\quad \\text{Height} \\quad)'}`}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playButtonClick();
              setShowExplanation(!showExplanation);
            }}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-indigo-600" />
            <span>{showExplanation ? 'Hide Concept' : 'How Area Modeling Works'}</span>
          </button>
        </div>
      </div>

      {showExplanation && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-4 text-xs text-indigo-950 flex flex-col gap-2.5"
        >
          <div className="flex items-center gap-2 font-bold text-indigo-900">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span>Why Algebra Tiles Make Factoring Easy & Visual:</span>
          </div>
          <p className="leading-relaxed">
            In arithmetic, <strong className="font-semibold">Area = Length × Height</strong> (e.g., a $3 \times 4$ rectangle has an area of 12).
            In algebra, the area of a rectangle represents the quadratic polynomial $x^2 + 7x + 12$, while its outside dimensions
            represent the linear binomial factors $(x + 3)$ and $(x + 4)$!
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1 font-mono text-[11px]">
            <div className="bg-white p-2 rounded border border-indigo-100 flex flex-col">
              <span className="text-blue-700 font-bold">1. Corner Square:</span>
              <span>$x \times x = x^2$</span>
            </div>
            <div className="bg-white p-2 rounded border border-indigo-100 flex flex-col">
              <span className="text-emerald-700 font-bold">2. Linear Wings:</span>
              <span>$3x + 4x = 7x$</span>
            </div>
            <div className="bg-white p-2 rounded border border-indigo-100 flex flex-col">
              <span className="text-amber-700 font-bold">3. Unit Corner:</span>
              <span>$3 \times 4 = 12$</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Interactive Factoring Rectangle with Dimension Headers */}
      <div className="flex flex-col items-center justify-center p-6 bg-slate-50 border border-slate-200 rounded-2xl relative overflow-x-auto">
        {/* Top Dimension Header Track */}
        <div className="flex items-end mb-2">
          {/* Corner origin gap */}
          <div className="w-16 h-8 flex items-center justify-center text-xs font-bold text-slate-400 font-mono">
            Origin
          </div>
          {/* Top dimension bar */}
          <div className="flex items-center bg-blue-100/80 border-2 border-blue-400 px-4 py-1 rounded-xl shadow-2xs">
            <span className="text-xs font-bold text-blue-950 font-mono tracking-wide">
              Width: {factors.top || '(x + 3)'}
            </span>
          </div>
        </div>

        <div className="flex items-start">
          {/* Left Dimension Header Track */}
          <div className="flex items-center justify-center bg-blue-100/80 border-2 border-blue-400 px-2 py-6 rounded-xl mr-2.5 shadow-2xs -rotate-90 origin-center min-w-[120px]">
            <span className="text-xs font-bold text-blue-950 font-mono whitespace-nowrap">
              Height: {factors.side || '(x + 4)'}
            </span>
          </div>

          {/* 4 Quadrants Solid Rectangle Visualization */}
          <div className="border-4 border-slate-700 rounded-2xl bg-white p-3 shadow-md flex flex-col gap-2">
            {/* Top Row: x^2 (Blue) + Vertical x-bars (Green) */}
            <div className="flex gap-2">
              {/* Top-Left Quadrant: x^2 square */}
              <div
                className="w-32 h-32 bg-blue-500 border-2 border-blue-600 rounded-xl flex flex-col items-center justify-center text-white font-bold text-xl shadow-sm relative group"
                title="x * x = x²"
              >
                <span>x²</span>
                <span className="text-[10px] text-blue-100 font-mono mt-1 opacity-80 font-normal">
                  ({topX}x · {leftX}x)
                </span>
              </div>

              {/* Top-Right Quadrant: topU vertical x-bars */}
              <div className="flex gap-1.5 h-32">
                {Array.from({ length: topU }).map((_, i) => (
                  <div
                    key={i}
                    className="w-7 h-32 bg-emerald-500 border border-emerald-600 rounded-md flex items-center justify-center text-white font-bold text-xs shadow-2xs"
                    title={`Top-Right x-bar ${i + 1}`}
                  >
                    +x
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Row: leftU horizontal x-bars (Green) + (topU * leftU) unit squares (Yellow) */}
            <div className="flex gap-2">
              {/* Bottom-Left Quadrant: leftU horizontal x-bars */}
              <div className="flex flex-col gap-1.5 w-32">
                {Array.from({ length: leftU }).map((_, i) => (
                  <div
                    key={i}
                    className="w-32 h-7 bg-emerald-500 border border-emerald-600 rounded-md flex items-center justify-center text-white font-bold text-xs shadow-2xs"
                    title={`Bottom-Left x-bar ${i + 1}`}
                  >
                    +x
                  </div>
                ))}
              </div>

              {/* Bottom-Right Quadrant: topU x leftU unit squares */}
              <div
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${topU}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${leftU}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: totalUnits }).map((_, i) => (
                  <div
                    key={i}
                    className="w-7 h-7 bg-amber-400 border border-amber-500 rounded flex items-center justify-center text-amber-950 font-bold text-[11px] shadow-2xs"
                    title={`Unit tile ${i + 1}`}
                  >
                    +1
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block"></span>
            <span>1 × x²</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
            <span>{totalX} × x</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span>
            <span>{totalUnits} × 1</span>
          </div>
        </div>

        <button
          id="verify-solid-rect-btn"
          type="button"
          onClick={handleVerify}
          className={`px-5 py-2 font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 text-xs cursor-pointer ${
            isCompleted
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white'
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-200" />
              <span>Perfect Solid Rectangle Verified!</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Verify Solid Rectangle & Factors</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
