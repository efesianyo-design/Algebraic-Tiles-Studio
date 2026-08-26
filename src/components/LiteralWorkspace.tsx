import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ColorTheme } from '../types';
import { MathView } from './MathView';
import { SocraticHintCard } from './SocraticHintCard';
import {
  Scissors,
  Layers,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Box,
  Divide,
  Minus,
  Plus,
  HelpCircle,
  Play,
  Flame,
  Scale,
  Workflow,
  Lightbulb,
  Check,
  ChevronRight,
  Trophy,
  Undo2,
  BookOpen,
  PlusCircle,
  MinusCircle,
  X as XIcon,
} from 'lucide-react';
import { playButtonClick, playTilePlace, playZeroPairSparkle, playSuccess } from '../utils/audio';
import confetti from 'canvas-confetti';

export interface LiteralFormulaPreset {
  id: string;
  name: string;
  category: 'Physics & Kinematics' | 'Geometry & Area' | 'Algebra & Lines' | 'Science & Gas';
  formulaLatex: string;
  defaultLhs: string;
  defaultRhs: string;
  targetOptions: string[];
  defaultTarget: string;
  description: string;
  // Step-by-step unpacking machine definitions
  forwardSteps: {
    stage: string;
    operation: string;
    result: string;
  }[];
  inverseSteps: {
    target: string;
    description: string;
    actionLabel: string;
    actionType: 'subtract' | 'divide' | 'multiply' | 'add' | 'sqrt' | 'square';
    operand: string;
    resultingLhsLatex: string;
    resultingRhsLatex: string;
  }[];
}

export const FORMULA_PRESETS: LiteralFormulaPreset[] = [
  {
    id: 'linear-slope',
    name: 'Slope-Intercept Form',
    category: 'Algebra & Lines',
    formulaLatex: 'y = mx + c',
    defaultLhs: 'y',
    defaultRhs: 'mx + c',
    targetOptions: ['x', 'm', 'c'],
    defaultTarget: 'x',
    description: 'Isolate x using reverse BODMAS: first undo the outer constant (+c) by subtracting c, then undo the coefficient (m) by dividing by m.',
    forwardSteps: [
      { stage: 'Start with target', operation: 'Input x', result: 'x' },
      { stage: 'Multiply by m', operation: '× m', result: 'mx' },
      { stage: 'Add constant c', operation: '+ c', result: 'mx + c = y' },
    ],
    inverseSteps: [
      {
        target: 'x',
        description: 'Step 1: Peel off the outer additive layer by subtracting c from both sides.',
        actionLabel: 'Subtract c (−c)',
        actionType: 'subtract',
        operand: 'c',
        resultingLhsLatex: 'y - c',
        resultingRhsLatex: 'mx',
      },
      {
        target: 'x',
        description: 'Step 2: Peel off the coefficient by dividing both sides by m.',
        actionLabel: 'Divide by m (÷m)',
        actionType: 'divide',
        operand: 'm',
        resultingLhsLatex: '\\frac{y - c}{m}',
        resultingRhsLatex: 'x',
      },
    ],
  },
  {
    id: 'kinematics-speed',
    name: 'Velocity Formula (Kinematics)',
    category: 'Physics & Kinematics',
    formulaLatex: 'v = u + at',
    defaultLhs: 'v',
    defaultRhs: 'u + at',
    targetOptions: ['t', 'a', 'u'],
    defaultTarget: 't',
    description: 'Isolate time t: first subtract initial velocity u from both sides, then divide by acceleration a.',
    forwardSteps: [
      { stage: 'Start with target', operation: 'Input t', result: 't' },
      { stage: 'Multiply by a', operation: '× a', result: 'at' },
      { stage: 'Add initial speed u', operation: '+ u', result: 'u + at = v' },
    ],
    inverseSteps: [
      {
        target: 't',
        description: 'Step 1: Subtract initial velocity u from both sides.',
        actionLabel: 'Subtract u (−u)',
        actionType: 'subtract',
        operand: 'u',
        resultingLhsLatex: 'v - u',
        resultingRhsLatex: 'at',
      },
      {
        target: 't',
        description: 'Step 2: Divide both sides by acceleration a to isolate time t.',
        actionLabel: 'Divide by a (÷a)',
        actionType: 'divide',
        operand: 'a',
        resultingLhsLatex: '\\frac{v - u}{a}',
        resultingRhsLatex: 't',
      },
    ],
  },
  {
    id: 'perimeter-rect',
    name: 'Perimeter of a Rectangle',
    category: 'Geometry & Area',
    formulaLatex: 'P = 2l + 2w',
    defaultLhs: 'P',
    defaultRhs: '2l + 2w',
    targetOptions: ['l', 'w'],
    defaultTarget: 'l',
    description: 'Isolate length l: subtract the 2 widths (2w) from total perimeter P, then divide by 2.',
    forwardSteps: [
      { stage: 'Start with target', operation: 'Input l', result: 'l' },
      { stage: 'Double length', operation: '× 2', result: '2l' },
      { stage: 'Add 2 widths', operation: '+ 2w', result: '2l + 2w = P' },
    ],
    inverseSteps: [
      {
        target: 'l',
        description: 'Step 1: Subtract 2w from both sides to isolate the 2l term.',
        actionLabel: 'Subtract 2w (−2w)',
        actionType: 'subtract',
        operand: '2w',
        resultingLhsLatex: 'P - 2w',
        resultingRhsLatex: '2l',
      },
      {
        target: 'l',
        description: 'Step 2: Divide both sides by 2 to get a single length l.',
        actionLabel: 'Divide by 2 (÷2)',
        actionType: 'divide',
        operand: '2',
        resultingLhsLatex: '\\frac{P - 2w}{2}',
        resultingRhsLatex: 'l',
      },
    ],
  },
  {
    id: 'triangle-area',
    name: 'Area of a Triangle',
    category: 'Geometry & Area',
    formulaLatex: 'A = \\frac{1}{2}bh',
    defaultLhs: 'A',
    defaultRhs: '\\frac{1}{2}bh',
    targetOptions: ['h', 'b'],
    defaultTarget: 'h',
    description: 'Isolate height h: multiply both sides by 2 to eliminate the half fraction, then divide by base b.',
    forwardSteps: [
      { stage: 'Start with target', operation: 'Input h', result: 'h' },
      { stage: 'Multiply by base', operation: '× b', result: 'bh' },
      { stage: 'Multiply by half', operation: '× 1/2', result: '\\frac{1}{2}bh = A' },
    ],
    inverseSteps: [
      {
        target: 'h',
        description: 'Step 1: Multiply both sides by 2 to clear the fraction multiplier.',
        actionLabel: 'Multiply by 2 (×2)',
        actionType: 'multiply',
        operand: '2',
        resultingLhsLatex: '2A',
        resultingRhsLatex: 'bh',
      },
      {
        target: 'h',
        description: 'Step 2: Divide both sides by base b to isolate height h.',
        actionLabel: 'Divide by b (÷b)',
        actionType: 'divide',
        operand: 'b',
        resultingLhsLatex: '\\frac{2A}{b}',
        resultingRhsLatex: 'h',
      },
    ],
  },
  {
    id: 'temp-celsius',
    name: 'Fahrenheit to Celsius Formula',
    category: 'Science & Gas',
    formulaLatex: 'F = \\frac{9}{5}C + 32',
    defaultLhs: 'F',
    defaultRhs: '\\frac{9}{5}C + 32',
    targetOptions: ['C'],
    defaultTarget: 'C',
    description: 'Isolate Celsius C: first subtract 32 from both sides, then multiply both sides by 5/9.',
    forwardSteps: [
      { stage: 'Start with target', operation: 'Input C', result: 'C' },
      { stage: 'Scale by 9/5', operation: '× 9/5', result: '\\frac{9}{5}C' },
      { stage: 'Shift by freezing', operation: '+ 32', result: '\\frac{9}{5}C + 32 = F' },
    ],
    inverseSteps: [
      {
        target: 'C',
        description: 'Step 1: Subtract 32 from both sides to remove the freezing offset.',
        actionLabel: 'Subtract 32 (−32)',
        actionType: 'subtract',
        operand: '32',
        resultingLhsLatex: 'F - 32',
        resultingRhsLatex: '\\frac{9}{5}C',
      },
      {
        target: 'C',
        description: 'Step 2: Multiply both sides by 5/9 (or multiply by 5 then divide by 9).',
        actionLabel: 'Multiply by 5/9',
        actionType: 'multiply',
        operand: '\\frac{5}{9}',
        resultingLhsLatex: '\\frac{5}{9}(F - 32)',
        resultingRhsLatex: 'C',
      },
    ],
  },
  {
    id: 'circle-area',
    name: 'Area of a Circle (Quadratic Literal)',
    category: 'Geometry & Area',
    formulaLatex: 'A = \\pi r^2',
    defaultLhs: 'A',
    defaultRhs: '\\pi r^2',
    targetOptions: ['r'],
    defaultTarget: 'r',
    description: 'Isolate radius r: divide both sides by π, then take the square root of both sides.',
    forwardSteps: [
      { stage: 'Start with target', operation: 'Input r', result: 'r' },
      { stage: 'Square radius', operation: 'Square ( )²', result: 'r^2' },
      { stage: 'Multiply by π', operation: '× π', result: '\\pi r^2 = A' },
    ],
    inverseSteps: [
      {
        target: 'r',
        description: 'Step 1: Divide both sides by π to isolate r².',
        actionLabel: 'Divide by π (÷π)',
        actionType: 'divide',
        operand: '\\pi',
        resultingLhsLatex: '\\frac{A}{\\pi}',
        resultingRhsLatex: 'r^2',
      },
      {
        target: 'r',
        description: 'Step 2: Take the square root of both sides to isolate radius r.',
        actionLabel: 'Square Root (√)',
        actionType: 'sqrt',
        operand: '\\sqrt{}',
        resultingLhsLatex: '\\sqrt{\\frac{A}{\\pi}}',
        resultingRhsLatex: 'r',
      },
    ],
  },
  {
    id: 'energy-einstein',
    name: 'Mass-Energy Equivalence',
    category: 'Physics & Kinematics',
    formulaLatex: 'E = mc^2',
    defaultLhs: 'E',
    defaultRhs: 'mc^2',
    targetOptions: ['m', 'c'],
    defaultTarget: 'm',
    description: 'Isolate mass m by dividing both sides by the speed of light squared (c²).',
    forwardSteps: [
      { stage: 'Start with target', operation: 'Input m', result: 'm' },
      { stage: 'Multiply by c²', operation: '× c²', result: 'mc^2 = E' },
    ],
    inverseSteps: [
      {
        target: 'm',
        description: 'Divide both sides by c² to isolate mass m.',
        actionLabel: 'Divide by c² (÷c²)',
        actionType: 'divide',
        operand: 'c^2',
        resultingLhsLatex: '\\frac{E}{c^2}',
        resultingRhsLatex: 'm',
      },
    ],
  },
  {
    id: 'volume-cylinder',
    name: 'Volume of a Cylinder',
    category: 'Geometry & Area',
    formulaLatex: 'V = \\pi r^2 h',
    defaultLhs: 'V',
    defaultRhs: '\\pi r^2 h',
    targetOptions: ['h', 'r'],
    defaultTarget: 'h',
    description: 'Isolate height h by dividing both sides by the circular base area (πr²).',
    forwardSteps: [
      { stage: 'Start with target', operation: 'Input h', result: 'h' },
      { stage: 'Multiply by πr²', operation: '× πr²', result: '\\pi r^2 h = V' },
    ],
    inverseSteps: [
      {
        target: 'h',
        description: 'Divide both sides by πr² to isolate height h.',
        actionLabel: 'Divide by πr² (÷πr²)',
        actionType: 'divide',
        operand: '\\pi r^2',
        resultingLhsLatex: '\\frac{V}{\\pi r^2}',
        resultingRhsLatex: 'h',
      },
    ],
  },
];

interface LiteralQuest {
  id: string;
  title: string;
  formula: string;
  target: string;
  description: string;
  expectedFinalLhs: string;
  stepsCount: number;
}

const LITERAL_QUESTS: LiteralQuest[] = [
  {
    id: 'lq1',
    title: 'Quest 1: The Linear Slope',
    formula: 'y = mx + c',
    target: 'x',
    description: 'Make x the subject of the formula y = mx + c by undoing addition first, then multiplication.',
    expectedFinalLhs: '\\frac{y - c}{m}',
    stepsCount: 2,
  },
  {
    id: 'lq2',
    title: 'Quest 2: Speed & Acceleration',
    formula: 'v = u + at',
    target: 't',
    description: 'Make t (time) the subject of the kinematics equation v = u + at.',
    expectedFinalLhs: '\\frac{v - u}{a}',
    stepsCount: 2,
  },
  {
    id: 'lq3',
    title: 'Quest 3: Geometry Perimeter',
    formula: 'P = 2l + 2w',
    target: 'l',
    description: 'Make l (length) the subject of the perimeter formula P = 2l + 2w.',
    expectedFinalLhs: '\\frac{P - 2w}{2}',
    stepsCount: 2,
  },
  {
    id: 'lq4',
    title: 'Quest 4: Triangle Area',
    formula: 'A = \\frac{1}{2}bh',
    target: 'h',
    description: 'Make h (height) the subject of the triangle area formula A = (1/2)bh.',
    expectedFinalLhs: '\\frac{2A}{b}',
    stepsCount: 2,
  },
  {
    id: 'lq5',
    title: 'Quest 5: Temperature Conversion',
    formula: 'F = \\frac{9}{5}C + 32',
    target: 'C',
    description: 'Convert Fahrenheit formula to find Celsius C: subtract 32 then multiply by 5/9.',
    expectedFinalLhs: '\\frac{5}{9}(F - 32)',
    stepsCount: 2,
  },
  {
    id: 'lq6',
    title: 'Quest 6: Circle Radius (Roots)',
    formula: 'A = \\pi r^2',
    target: 'r',
    description: 'Make r the subject of the circle area formula: divide by π then take the square root.',
    expectedFinalLhs: '\\sqrt{\\frac{A}{\\pi}}',
    stepsCount: 2,
  },
];

interface LiteralWorkspaceProps {
  theme: ColorTheme;
}

type WorkspaceSubTab = 'machine' | 'balance' | 'quests';

export const LiteralWorkspace: React.FC<LiteralWorkspaceProps> = ({ theme }) => {
  const [activeSubTab, setActiveSubTab] = useState<WorkspaceSubTab>('machine');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('linear-slope');
  const [targetVar, setTargetVar] = useState<string>('x');
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [showHowToGuide, setShowHowToGuide] = useState<boolean>(true);
  const [activeQuestId, setActiveQuestId] = useState<string>('lq1');

  // Interactive Balance state for custom/free transformation
  const [balanceHistory, setBalanceHistory] = useState<{
    lhs: string;
    rhs: string;
    operation: string;
    explanation: string;
  }[]>([]);
  const [customOpType, setCustomOpType] = useState<'+' | '-' | '*' | '/' | 'sqrt'>('-');
  const [customOpTerm, setCustomOpTerm] = useState<string>('c');

  const currentPreset = FORMULA_PRESETS.find((p) => p.id === selectedPresetId) || FORMULA_PRESETS[0];

  useEffect(() => {
    setTargetVar(currentPreset.defaultTarget);
    setCurrentStepIndex(0);
    setBalanceHistory([
      {
        lhs: currentPreset.defaultLhs,
        rhs: currentPreset.defaultRhs,
        operation: 'Initial Formula Setup',
        explanation: `Ready to isolate ${currentPreset.defaultTarget} from ${currentPreset.name}`,
      },
    ]);
  }, [selectedPresetId]);

  const totalSteps = currentPreset.inverseSteps.length;
  const isSolved = currentStepIndex >= totalSteps;

  const currentLhs =
    currentStepIndex === 0
      ? currentPreset.defaultLhs
      : currentPreset.inverseSteps[currentStepIndex - 1].resultingLhsLatex;
  const currentRhs =
    currentStepIndex === 0
      ? currentPreset.defaultRhs
      : currentPreset.inverseSteps[currentStepIndex - 1].resultingRhsLatex;

  const nextStep = !isSolved ? currentPreset.inverseSteps[currentStepIndex] : null;

  // Step Forward handler
  const handleExecuteNextStep = () => {
    if (isSolved || !nextStep) return;

    playZeroPairSparkle();
    const nextIdx = currentStepIndex + 1;
    setCurrentStepIndex(nextIdx);

    // Also push to balance history
    setBalanceHistory((prev) => [
      ...prev,
      {
        lhs: nextStep.resultingLhsLatex,
        rhs: nextStep.resultingRhsLatex,
        operation: nextStep.actionLabel,
        explanation: nextStep.description,
      },
    ]);

    if (nextIdx >= totalSteps) {
      playSuccess();
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#10b981', '#f59e0b'],
      });
    }
  };

  const handleStepBack = () => {
    if (currentStepIndex > 0) {
      playButtonClick();
      setCurrentStepIndex((prev) => prev - 1);
      setBalanceHistory((prev) => prev.slice(0, prev.length - 1));
    }
  };

  const handleReset = () => {
    playButtonClick();
    setCurrentStepIndex(0);
    setBalanceHistory([
      {
        lhs: currentPreset.defaultLhs,
        rhs: currentPreset.defaultRhs,
        operation: 'Initial Formula Setup',
        explanation: `Reset formula: ${currentPreset.defaultLhs} = ${currentPreset.defaultRhs}`,
      },
    ]);
  };

  return (
    <div id="literal-workspace-container" className="flex flex-col gap-4 w-full max-w-7xl mx-auto">
      {/* Top Header & In-Tab Learner Guide Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 shadow-2xs">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  Change of Subject <span className="text-slate-400 font-light">& Literal Formulas</span>
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-200">
                  Reverse BODMAS / Inverse Machine
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Rearrange algebraic formulas and isolate any variable by applying reverse operations to both sides
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Sub-tab view switchers */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
              <button
                id="subtab-machine"
                onClick={() => {
                  playButtonClick();
                  setActiveSubTab('machine');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  activeSubTab === 'machine'
                    ? 'bg-white text-indigo-700 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Workflow className="w-3.5 h-3.5" />
                <span>Function Machine</span>
              </button>

              <button
                id="subtab-balance"
                onClick={() => {
                  playButtonClick();
                  setActiveSubTab('balance');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  activeSubTab === 'balance'
                    ? 'bg-white text-indigo-700 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Two-Sided Balance Scale</span>
              </button>

              <button
                id="subtab-quests"
                onClick={() => {
                  playButtonClick();
                  setActiveSubTab('quests');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  activeSubTab === 'quests'
                    ? 'bg-white text-indigo-700 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                <span>Practice Quests</span>
              </button>
            </div>

            <button
              onClick={() => setShowHowToGuide((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold transition-all shadow-2xs"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
              <span>{showHowToGuide ? 'Hide Guide' : '📖 How It Works'}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Learner's Guide */}
        <AnimatePresence>
          {showHowToGuide && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-slate-100 pt-3"
            >
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 flex flex-col gap-2.5">
                <div className="flex items-center justify-between font-bold text-amber-900">
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>The 4 Golden Rules of Changing the Subject:</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-wider bg-amber-200/70 text-amber-900 px-2 py-0.5 rounded-md font-mono">
                    SADMEP / SAMDUB Rule
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[11px] leading-relaxed">
                  <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200/80 flex flex-col gap-1">
                    <span className="font-bold text-amber-900">1. Identify the Target</span>
                    <p className="text-amber-800">
                      Find the variable you want to isolate (e.g. <span className="font-mono font-bold">x</span> in <MathView math="y = mx + c" inline={true} />).
                    </p>
                  </div>
                  <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200/80 flex flex-col gap-1">
                    <span className="font-bold text-amber-900">2. Reverse BODMAS (Onion)</span>
                    <p className="text-amber-800">
                      Undo outer addition/subtraction first (e.g. <span className="font-bold">−c</span>), then undo multiplication/division (e.g. <span className="font-bold">÷m</span>).
                    </p>
                  </div>
                  <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200/80 flex flex-col gap-1">
                    <span className="font-bold text-amber-900">3. Clear Fractions First</span>
                    <p className="text-amber-800">
                      If there are denominators (e.g. <MathView math="\frac{1}{2}" inline={true} /> or <MathView math="\frac{9}{5}" inline={true} />), multiply both sides by the denominator.
                    </p>
                  </div>
                  <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200/80 flex flex-col gap-1">
                    <span className="font-bold text-amber-900">4. Powers & Square Roots</span>
                    <p className="text-amber-800">
                      If the target is squared (<MathView math="r^2" inline={true} />), take the square root (<MathView math="\sqrt{}" inline={true} />) as the final unpacking step!
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
        {/* Left Column: Preset Formula Selector & Target Variable Chooser */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
          {/* Preset Formula Cards */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <div className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Curriculum Formulas
                </h3>
                <p className="text-[11px] text-slate-400">Select a formula to rearrange</p>
              </div>
            </div>

            <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-1">
              {FORMULA_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => {
                    playButtonClick();
                    setSelectedPresetId(preset.id);
                  }}
                  className={`text-left p-3 rounded-xl border transition-all flex flex-col gap-1.5 ${
                    selectedPresetId === preset.id
                      ? 'bg-indigo-50/90 border-indigo-400 text-indigo-950 shadow-xs ring-1 ring-indigo-200'
                      : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{preset.name}</span>
                    <span className="text-[11px] font-mono bg-white px-2 py-0.5 rounded-md border border-slate-200 font-semibold text-slate-800">
                      <MathView math={preset.formulaLatex} inline={true} />
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 line-clamp-1">{preset.category}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Target Variable Chooser */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col gap-2.5">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center justify-between">
              <span>Make Variable the Subject</span>
              <span className="text-[10px] text-indigo-600 font-normal">Select target</span>
            </span>
            <div className="grid grid-cols-3 gap-2">
              {currentPreset.targetOptions.map((v) => (
                <button
                  key={v}
                  onClick={() => {
                    playButtonClick();
                    setTargetVar(v);
                    setCurrentStepIndex(0);
                  }}
                  className={`py-2 px-3 rounded-xl text-sm font-mono font-bold transition-all border ${
                    targetVar === v
                      ? 'bg-amber-500 text-slate-950 border-amber-400 ring-2 ring-amber-300/60 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 italic mt-1 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              💡 {currentPreset.description}
            </p>
          </div>

          {/* AI Socratic Hint Card */}
          <SocraticHintCard
            context={{
              mode: 'change_of_subject',
              equation: `${currentLhs} = ${currentRhs}`,
              targetVariable: targetVar,
              currentState: `Formula: ${currentPreset.name}. Current Step: ${currentStepIndex}/${totalSteps}. Isolating target '${targetVar}'.`,
            }}
          />
        </div>

        {/* Right Main Column: Workspace Sub-Tabs (Machine, Balance, Quests) */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4">
          {/* Active Equation Status Banner */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                Target Variable: <span className="font-mono text-amber-600 font-bold text-xs">{targetVar}</span> ({currentPreset.name})
              </span>
              <div className="text-2xl font-extrabold text-slate-900 flex items-center gap-3 mt-1">
                <div className="bg-slate-50 border border-slate-200 px-4 py-1.5 rounded-xl font-serif italic shadow-2xs">
                  <MathView math={currentLhs} inline={true} className="text-2xl font-bold text-indigo-700" />
                </div>
                <span className="text-slate-400 font-bold text-xl">=</span>
                <div className="bg-slate-50 border border-slate-200 px-4 py-1.5 rounded-xl font-serif italic shadow-2xs">
                  <MathView math={currentRhs} inline={true} className="text-2xl font-bold text-amber-700" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleStepBack}
                disabled={currentStepIndex === 0}
                className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 transition-colors"
                title="Step back"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              {isSolved ? (
                <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-2 rounded-xl flex items-center gap-2 font-bold text-xs shadow-sm animate-bounce">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Subject Isolated: {targetVar} = {currentLhs}</span>
                </div>
              ) : (
                <button
                  onClick={handleExecuteNextStep}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all hover:shadow-md cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>{nextStep?.actionLabel || 'Unpack Next Step'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* VIEW MODE 1: The Function Machine & Reverse Machine (Onion Peeler) */}
          {activeSubTab === 'machine' && (
            <div className="flex flex-col gap-4">
              {/* Function Machine Visual Canvas */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white flex flex-col gap-6 relative overflow-hidden shadow-lg min-h-[380px]">
                <div className="absolute inset-0 bg-radial from-indigo-950/40 via-transparent to-transparent pointer-events-none" />

                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 z-10">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-indigo-300">
                      <Workflow className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                        Function Machine & Inverse Flowchart
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Forward flow shows how the formula is constructed; Reverse flow unpacks it layer by layer
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
                    Step {Math.min(currentStepIndex + 1, totalSteps)} of {totalSteps}
                  </span>
                </div>

                {/* Section A: Forward Construction Machine */}
                <div className="flex flex-col gap-2 z-10">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                    <span>1. Forward Machine: How {targetVar} is Built</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-2 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
                    {currentPreset.forwardSteps.map((step, idx) => (
                      <React.Fragment key={idx}>
                        <div className="flex flex-col items-center bg-slate-800/80 border border-slate-700 px-3 py-2 rounded-lg text-center min-w-[90px]">
                          <span className="text-[10px] text-slate-400">{step.stage}</span>
                          <span className="text-xs font-mono font-bold text-amber-300 mt-0.5">
                            <MathView math={step.operation} inline={true} />
                          </span>
                        </div>
                        {idx < currentPreset.forwardSteps.length - 1 && (
                          <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Section B: Reverse Machine (Inverse Operations Flow) */}
                <div className="flex flex-col gap-2 z-10">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>2. Reverse Machine (Inverse Operations to Isolate {targetVar})</span>
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {currentPreset.inverseSteps.map((invStep, idx) => {
                      const isPast = idx < currentStepIndex;
                      const isCurrent = idx === currentStepIndex;
                      return (
                        <div
                          key={idx}
                          className={`p-4 rounded-xl border transition-all flex flex-col gap-2 ${
                            isPast
                              ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-200'
                              : isCurrent
                              ? 'bg-amber-500/10 border-amber-400 text-amber-100 shadow-md ring-1 ring-amber-400/40 animate-pulse'
                              : 'bg-slate-800/40 border-slate-700 text-slate-400 opacity-60'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                              Unpacking Stage {idx + 1}
                            </span>
                            {isPast && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                          </div>
                          <span className="text-xs font-bold">{invStep.actionLabel}</span>
                          <p className="text-[11px] text-slate-300 leading-snug">{invStep.description}</p>
                          <div className="mt-1 bg-slate-900/80 p-2 rounded-lg border border-slate-700/60 font-mono text-center text-xs">
                            <MathView math={`${invStep.resultingLhsLatex} = ${invStep.resultingRhsLatex}`} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Trigger Button */}
                {!isSolved && nextStep && (
                  <div className="z-10 mt-2 flex items-center justify-between bg-slate-800/80 border border-slate-700 p-3.5 rounded-xl">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-amber-400 font-bold">Next Action:</span>
                      <span className="text-slate-200">{nextStep.description}</span>
                    </div>
                    <button
                      onClick={handleExecuteNextStep}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Execute {nextStep.actionLabel}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW MODE 2: Two-Sided Balance Scale for Formulas */}
          {activeSubTab === 'balance' && (
            <div className="flex flex-col gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700">
                      <Scale className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Two-Sided Formula Balance Scale
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Whatever operation you apply, it is applied equally to both left and right sides
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Balanced Equation</span>
                  </span>
                </div>

                {/* Dual Chamber Scale Visualizer */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
                  {/* Left Pan */}
                  <div className="bg-indigo-50/50 border-2 border-indigo-300 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 min-h-[140px] text-center shadow-xs">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-700">
                      Left Hand Side (LHS)
                    </span>
                    <div className="text-2xl font-serif font-extrabold text-indigo-950">
                      <MathView math={currentLhs} inline={true} />
                    </div>
                  </div>

                  {/* Right Pan */}
                  <div className="bg-amber-50/50 border-2 border-amber-300 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 min-h-[140px] text-center shadow-xs">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700">
                      Right Hand Side (RHS)
                    </span>
                    <div className="text-2xl font-serif font-extrabold text-amber-950">
                      <MathView math={currentRhs} inline={true} />
                    </div>
                  </div>
                </div>

                {/* Smart Suggested Move Quick Pills */}
                {!isSolved && nextStep && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                      <span>Recommended Next Balance Operation:</span>
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={handleExecuteNextStep}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>Apply to Both Sides: {nextStep.actionLabel}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW MODE 3: Guided Practice Quests */}
          {activeSubTab === 'quests' && (
            <div className="flex flex-col gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700">
                      <Trophy className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Change of Subject Practice Missions
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Master rearranging standard formulas across physics, geometry, and algebra
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quest Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {LITERAL_QUESTS.map((quest) => {
                    const isSelected = activeQuestId === quest.id;
                    return (
                      <div
                        key={quest.id}
                        onClick={() => {
                          playButtonClick();
                          setActiveQuestId(quest.id);
                          // Match preset if possible
                          if (quest.id === 'lq1') setSelectedPresetId('linear-slope');
                          else if (quest.id === 'lq2') setSelectedPresetId('kinematics-speed');
                          else if (quest.id === 'lq3') setSelectedPresetId('perimeter-rect');
                          else if (quest.id === 'lq4') setSelectedPresetId('triangle-area');
                          else if (quest.id === 'lq5') setSelectedPresetId('temp-celsius');
                          else if (quest.id === 'lq6') setSelectedPresetId('circle-area');
                        }}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${
                          isSelected
                            ? 'bg-indigo-50/90 border-indigo-400 ring-2 ring-indigo-200 shadow-xs'
                            : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">{quest.title}</span>
                          <span className="text-xs font-mono font-bold bg-white px-2 py-0.5 rounded border border-slate-200 text-indigo-700">
                            <MathView math={quest.formula} inline={true} />
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600">{quest.description}</p>
                        <div className="flex items-center justify-between text-[11px] mt-1 pt-2 border-t border-slate-200/60 font-semibold text-slate-500">
                          <span>Target: <span className="font-mono text-amber-600 font-bold">{quest.target}</span></span>
                          <span className="text-indigo-600 font-bold flex items-center gap-1">
                            <span>Solve with Reverse Machine</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Transformation Step History Timeline */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                <span>Step-by-Step Algebraic Transformation Trail</span>
              </span>
              <span className="text-xs text-slate-400">
                {currentStepIndex}/{totalSteps} Steps Complete
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {currentPreset.inverseSteps.map((step, idx) => {
                const isStepDone = idx < currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border transition-all flex items-start gap-3 text-xs ${
                      isStepDone
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : isCurrent
                        ? 'bg-amber-50/70 border-amber-300 text-amber-950 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                        isStepDone
                          ? 'bg-emerald-600 text-white'
                          : isCurrent
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div className="flex-1 flex flex-col gap-0.5">
                      <span className="font-bold">{step.description}</span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200">
                          <MathView math={`${step.resultingLhsLatex} = ${step.resultingRhsLatex}`} />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
