import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Sparkles,
  Scale,
  Grid3X3,
  Layers,
  Scissors,
  Trophy,
  Compass,
  CheckCircle2,
  ArrowRight,
  Lightbulb,
  Workflow,
  Keyboard,
  HelpCircle,
} from 'lucide-react';
import { MathView } from './MathView';
import { WorkspaceMode } from '../types';

interface QuickGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeMode?: WorkspaceMode;
}

export const QuickGuideModal: React.FC<QuickGuideModalProps> = ({ isOpen, onClose, activeMode = 'explore' }) => {
  const [selectedGuideTab, setSelectedGuideTab] = useState<string>(activeMode || 'overview');

  if (!isOpen) return null;

  const guideTabs = [
    { id: 'overview', label: 'Overview & Basics', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'explore', label: '1. Explore & Simplify', icon: <Compass className="w-4 h-4" /> },
    { id: 'equation', label: '2. Equation Mat', icon: <Scale className="w-4 h-4" /> },
    { id: 'factoring', label: '3. Area Model & Factoring', icon: <Grid3X3 className="w-4 h-4" /> },
    { id: 'literal', label: '4. Change of Subject', icon: <Scissors className="w-4 h-4" /> },
    { id: 'challenges', label: '5. Challenges Arena', icon: <Trophy className="w-4 h-4" /> },
    { id: 'shortcuts', label: 'Shortcuts & Tips', icon: <Keyboard className="w-4 h-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-4xl w-full p-6 sm:p-7 shadow-2xl flex flex-col gap-5 text-slate-700 animate-fadeIn my-8 max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 shadow-xs">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <span>Algebra Tiles Lab</span>
                <span className="text-xs bg-indigo-50 text-indigo-700 font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-indigo-200">
                  Learner's Handbook
                </span>
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Step-by-step visual guides to master every workspace tab and solve algebra problems easily
              </p>
            </div>
          </div>

          <button
            id="close-guide-btn"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-100 scrollbar-none">
          {guideTabs.map((tab) => {
            const isActive = selectedGuideTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedGuideTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Guide Content Body */}
        <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-4 text-xs leading-relaxed max-h-[60vh]">
          {/* TAB 0: OVERVIEW & BASICS */}
          {selectedGuideTab === 'overview' && (
            <div className="flex flex-col gap-4">
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4.5 flex flex-col gap-2.5">
                <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Welcome to the Geometric Algebra Lab!</span>
                </div>
                <p className="text-indigo-950 leading-relaxed text-xs">
                  Algebra Tiles turn abstract symbols like <MathView math="x^2 + 5x + 6" inline={true} /> or <MathView math="2x + 3 = 11" inline={true} /> into concrete geometric shapes that you can see, move, combine, and balance.
                </p>
              </div>

              {/* Geometric Meanings */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 flex flex-col gap-3">
                <span className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  <span>The 3 Fundamental Tile Types & Their Dimensions</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col items-center gap-2 text-center shadow-2xs">
                    <div className="w-12 h-12 bg-blue-600 rounded-lg border border-blue-500 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                      x²
                    </div>
                    <span className="font-bold text-slate-900">Large Square (<MathView math="x^2" inline={true} />)</span>
                    <span className="text-[11px] text-slate-500">Dimensions: <span className="font-mono">x × x</span></span>
                    <span className="text-[11px] text-indigo-700 font-bold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      Area = <MathView math="x^2" inline={true} />
                    </span>
                  </div>

                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col items-center gap-2 text-center shadow-2xs">
                    <div className="w-14 h-5 bg-emerald-600 rounded-md border border-emerald-500 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                      x
                    </div>
                    <span className="font-bold text-slate-900">Rectangle (<MathView math="x" inline={true} />)</span>
                    <span className="text-[11px] text-slate-500">Dimensions: <span className="font-mono">x × 1</span></span>
                    <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Area = <MathView math="x" inline={true} />
                    </span>
                  </div>

                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col items-center gap-2 text-center shadow-2xs">
                    <div className="w-5 h-5 bg-amber-500 rounded-sm border border-amber-400 text-slate-950 font-bold flex items-center justify-center text-[10px] shadow-xs">
                      1
                    </div>
                    <span className="font-bold text-slate-900">Unit Square (<MathView math="1" inline={true} />)</span>
                    <span className="text-[11px] text-slate-500">Dimensions: <span className="font-mono">1 × 1</span></span>
                    <span className="text-[11px] text-amber-800 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      Area = <MathView math="1" inline={true} />
                    </span>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 text-[11px] text-slate-600 flex flex-col gap-1">
                  <span className="font-bold text-slate-800">Color Conventions:</span>
                  <p>• <strong>Positive Tiles (+)</strong>: Blue (<MathView math="+x^2" inline={true} />), Green (<MathView math="+x" inline={true} />), Yellow (<MathView math="+1" inline={true} />).</p>
                  <p>• <strong>Negative Tiles (−)</strong>: Red (<MathView math="-x^2, -x, -1" inline={true} />).</p>
                </div>
              </div>

              {/* The Zero Pair Principle */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 flex flex-col gap-3">
                <span className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>The Core Principle: Zero Pairs</span>
                </span>
                <p className="text-slate-600 text-xs">
                  When a positive tile and a negative tile of the same type touch or are paired, they cancel out to <strong>zero</strong>:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-center gap-2 text-center shadow-2xs font-mono font-bold">
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">(+x)</span>
                    <span>+</span>
                    <span className="text-rose-700 bg-rose-50 px-2 py-1 rounded border border-rose-200">(−x)</span>
                    <span>=</span>
                    <span className="text-slate-900 bg-slate-100 px-2 py-1 rounded border border-slate-200">0</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-center gap-2 text-center shadow-2xs font-mono font-bold">
                    <span className="text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200">(+1)</span>
                    <span>+</span>
                    <span className="text-rose-700 bg-rose-50 px-2 py-1 rounded border border-rose-200">(−1)</span>
                    <span>=</span>
                    <span className="text-slate-900 bg-slate-100 px-2 py-1 rounded border border-slate-200">0</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: EXPLORE & SIMPLIFY */}
          {selectedGuideTab === 'explore' && (
            <div className="flex flex-col gap-4">
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4.5 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <Compass className="w-4 h-4 text-emerald-600" />
                  <span>How to Use the Explore & Simplify Tab</span>
                </div>
                <p className="text-emerald-950 text-xs leading-relaxed">
                  Use this free-form canvas to build algebraic expressions, combine like terms, eliminate zero pairs, and test substitutions with numerical values.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 shadow-2xs">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Step-by-Step Instructions:</h4>
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">1</span>
                    <div>
                      <strong className="text-slate-900">Add Tiles to the Canvas:</strong> Click any tile in the left Tile Bank (e.g. <MathView math="+x^2, +x, +1" inline={true} /> or negative tiles).
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">2</span>
                    <div>
                      <strong className="text-slate-900">Observe Real-Time Polynomial Formula:</strong> Watch the top math bar update instantly to show your exact simplified expression in LaTeX.
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">3</span>
                    <div>
                      <strong className="text-slate-900">Cancel Zero Pairs:</strong> Whenever opposite signs coexist (e.g., 3 positive units and 2 negative units), click the <span className="font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">"Cancel Zero Pairs"</span> sparkle button to eliminate them.
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">4</span>
                    <div>
                      <strong className="text-slate-900">Evaluate with Substitution Slider:</strong> Click "Test Value of x" to plug in numbers like <MathView math="x = 2" inline={true} /> or <MathView math="x = 5" inline={true} /> and calculate the total numerical output!
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EQUATION MAT */}
          {selectedGuideTab === 'equation' && (
            <div className="flex flex-col gap-4">
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4.5 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
                  <Scale className="w-4 h-4 text-indigo-600" />
                  <span>How to Use the Equation Mat & Balance Scale</span>
                </div>
                <p className="text-indigo-950 text-xs leading-relaxed">
                  Solve linear equations like <MathView math="2x + 3 = 11" inline={true} /> or <MathView math="3x - 2 = x + 6" inline={true} /> by keeping the scale balanced at every step.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 shadow-2xs">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">The 3 Golden Rules of Linear Equations:</h4>
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">1</span>
                    <div>
                      <strong className="text-slate-900">Balance Equality Rule:</strong> Whatever tiles you add or subtract on the Left side, you <em>must</em> also add or subtract on the Right side.
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">2</span>
                    <div>
                      <strong className="text-slate-900">Isolate Variable Terms:</strong> Add opposite unit tiles to both sides to eliminate constants from the variable side (e.g. add 3 negative units to cancel +3).
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">3</span>
                    <div>
                      <strong className="text-slate-900">Divide into Equal Groups:</strong> When you reach <MathView math="2x = 8" inline={true} />, click the <span className="font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">"Divide into 2 Equal Groups"</span> button to find what <MathView math="1x" inline={true} /> equals!
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AREA MODEL & FACTORING */}
          {selectedGuideTab === 'factoring' && (
            <div className="flex flex-col gap-4">
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4.5 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                  <Grid3X3 className="w-4 h-4 text-amber-600" />
                  <span>How to Use Area Model & Factoring Workspace</span>
                </div>
                <p className="text-amber-950 text-xs leading-relaxed">
                  Understand binomial multiplication <MathView math="(x + 3)(x + 4)" inline={true} /> and quadratic factoring <MathView math="x^2 + 7x + 12" inline={true} /> geometrically as the length, width, and area of a rectangle.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-2.5 shadow-2xs">
                  <span className="font-bold text-slate-900 text-xs uppercase tracking-wider text-indigo-700">
                    A. Multiplying Binomials (Expand)
                  </span>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-600 text-[11px]">
                    <li>Set Factor 1 along the <strong>Top Track</strong> (e.g. <MathView math="x + 3" inline={true} /> using <span className="font-bold">+x</span>, <span className="font-bold">+1</span>).</li>
                    <li>Set Factor 2 along the <strong>Left Track</strong> (e.g. <MathView math="x + 4" inline={true} />).</li>
                    <li>Click <strong>"Multiply & Fill Product Area"</strong> or observe the 4 quadrants:
                      <ul className="list-disc list-inside ml-2 mt-1 space-y-0.5 text-slate-500">
                        <li><MathView math="x \times x = x^2" inline={true} /> (Large Square)</li>
                        <li><MathView math="x \times 3 = 3x" inline={true} /> & <MathView math="4 \times x = 4x" inline={true} /> (<MathView math="7x" inline={true} /> bars)</li>
                        <li><MathView math="3 \times 4 = 12" inline={true} /> (12 Unit squares)</li>
                      </ul>
                    </li>
                  </ol>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-2.5 shadow-2xs">
                  <span className="font-bold text-slate-900 text-xs uppercase tracking-wider text-emerald-700">
                    B. Factoring Trinomials (Solve Rectangle)
                  </span>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-600 text-[11px]">
                    <li>Start with the product tiles (e.g. <MathView math="x^2 + 7x + 12" inline={true} />).</li>
                    <li>Arrange all tiles into a <strong>solid, gap-free rectangle</strong>.</li>
                    <li>The dimensions of the finished rectangle are your binomial factors <MathView math="(x + 3)(x + 4)" inline={true} />!</li>
                    <li>Use the <strong>2×2 Box Method</strong> tab to see the classroom FOIL breakdown.</li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CHANGE OF SUBJECT */}
          {selectedGuideTab === 'literal' && (
            <div className="flex flex-col gap-4">
              <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4.5 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-rose-900 font-bold text-sm">
                  <Scissors className="w-4 h-4 text-rose-600" />
                  <span>How to Use the Change of Subject Workspace</span>
                </div>
                <p className="text-rose-950 text-xs leading-relaxed">
                  Learn to rearrange formulas from physics, geometry, and science (e.g. <MathView math="y = mx + c" inline={true} />, <MathView math="v = u + at" inline={true} />, <MathView math="A = \frac{1}{2}bh" inline={true} />, <MathView math="P = 2l + 2w" inline={true} />).
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 shadow-2xs">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                  The "Onion Peeling" / Reverse BODMAS Method:
                </h4>
                <div className="space-y-2 text-[11px] text-slate-600">
                  <p>
                    When a variable is trapped inside a formula, we unpack it like an onion from the <strong>outside in</strong>:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col gap-1">
                      <span className="font-bold text-slate-900">Forward Build Machine</span>
                      <p className="font-mono text-indigo-700 font-semibold">
                        x → (× m) → mx → (+ c) → mx + c = y
                      </p>
                      <span className="text-[10px] text-slate-400">Target x is multiplied by m, then c is added.</span>
                    </div>

                    <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 flex flex-col gap-1">
                      <span className="font-bold text-amber-950">Reverse Unpacking Machine</span>
                      <p className="font-mono text-amber-800 font-semibold">
                        y → (− c) → y − c → (÷ m) → (y − c)/m = x
                      </p>
                      <span className="text-[10px] text-amber-900/70">Undo addition (−c) first, then undo multiplication (÷m)!</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: CHALLENGES ARENA */}
          {selectedGuideTab === 'challenges' && (
            <div className="flex flex-col gap-4">
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4.5 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                  <Trophy className="w-4 h-4 text-amber-600" />
                  <span>How to Use Challenges Arena</span>
                </div>
                <p className="text-amber-950 text-xs leading-relaxed">
                  Put your skills to the test with progressive missions across 5 categories, earn badges, build win streaks, and ask the AI Socratic Tutor for guidance.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 shadow-2xs">
                <div className="space-y-2 text-[11px] text-slate-600">
                  <p>• <strong>Select a Mission:</strong> Browse categories from Beginner to Advanced.</p>
                  <p>• <strong>Build & Validate:</strong> Place the required tiles or solve the equation on the interactive mat, then click <span className="font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">"Check Answer"</span>.</p>
                  <p>• <strong>Get Hints:</strong> If you are stuck, click "Need a Hint?" for step-by-step guidance without giving away the answer.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: SHORTCUTS & TIPS */}
          {selectedGuideTab === 'shortcuts' && (
            <div className="flex flex-col gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 flex flex-col gap-3">
                <span className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <Keyboard className="w-4 h-4 text-indigo-600" />
                  <span>Keyboard Shortcuts</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between shadow-2xs">
                    <span className="font-medium text-slate-700">Open Learner's Guide</span>
                    <kbd className="bg-slate-100 border border-slate-300 px-2 py-0.5 rounded font-mono font-bold text-slate-800">?</kbd>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between shadow-2xs">
                    <span className="font-medium text-slate-700">Toggle Grid Snap</span>
                    <kbd className="bg-slate-100 border border-slate-300 px-2 py-0.5 rounded font-mono font-bold text-slate-800">G</kbd>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between shadow-2xs">
                    <span className="font-medium text-slate-700">Toggle Sound FX</span>
                    <kbd className="bg-slate-100 border border-slate-300 px-2 py-0.5 rounded font-mono font-bold text-slate-800">M</kbd>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between shadow-2xs">
                    <span className="font-medium text-slate-700">Printable Worksheet</span>
                    <kbd className="bg-slate-100 border border-slate-300 px-2 py-0.5 rounded font-mono font-bold text-slate-800">Ctrl + P</kbd>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium">
            Press <kbd className="bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded font-mono text-[10px] text-slate-600 font-bold">Esc</kbd> or click Close to return to workspace
          </span>
          <button
            onClick={onClose}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
          >
            Got It, Let's Practice!
          </button>
        </div>
      </div>
    </div>
  );
};
