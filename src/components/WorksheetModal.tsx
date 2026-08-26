import React, { useState } from 'react';
import { PlacedTile, WorkspaceMode, ColorTheme } from '../types';
import { MathView } from './MathView';
import { getCounts, formatPolynomialLatex, findZeroPairs } from '../utils/mathUtils';
import {
  Printer,
  Download,
  Copy,
  Check,
  X,
  FileText,
  Sparkles,
  BookOpen,
  Scale,
  Grid3X3,
  Layers,
  Scissors,
} from 'lucide-react';
import { playButtonClick } from '../utils/audio';

interface WorksheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: WorkspaceMode;
  tiles: PlacedTile[];
  theme: ColorTheme;
}

export const WorksheetModal: React.FC<WorksheetModalProps> = ({
  isOpen,
  onClose,
  mode,
  tiles,
  theme,
}) => {
  const [copied, setCopied] = useState(false);
  const [studentName, setStudentName] = useState('Student');
  const [worksheetDate, setWorksheetDate] = useState(
    new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  );

  if (!isOpen) return null;

  // Filter tiles by zone
  const exploreTiles = tiles.filter((t) => t.zone === 'explore_canvas');
  const leftTiles = tiles.filter((t) => t.zone === 'eq_left');
  const rightTiles = tiles.filter((t) => t.zone === 'eq_right');
  const factorTiles = tiles.filter((t) => t.zone === 'factoring_canvas');

  const exploreCounts = getCounts(exploreTiles);
  const exploreLatex = formatPolynomialLatex(exploreCounts);
  const exploreZeroPairs = findZeroPairs(exploreTiles);

  const leftCounts = getCounts(leftTiles);
  const leftLatex = formatPolynomialLatex(leftCounts);
  const rightCounts = getCounts(rightTiles);
  const rightLatex = formatPolynomialLatex(rightCounts);

  const handlePrint = () => {
    playButtonClick();
    window.print();
  };

  const handleCopyMarkdown = () => {
    playButtonClick();
    let text = `# Algebra Tiles Lab - Learning Worksheet\n`;
    text += `Student: ${studentName} | Date: ${worksheetDate}\n`;
    text += `Mode: ${mode.toUpperCase()}\n\n`;

    if (mode === 'explore') {
      text += `## Polynomial Expression\n`;
      text += `- Raw Representation: $${exploreLatex.expandedLatex}$\n`;
      text += `- Simplified Standard Form: $${exploreLatex.simplifiedLatex}$\n`;
      text += `- Total Tiles: ${exploreTiles.length} (Zero Pairs: ${exploreZeroPairs.length})\n`;
    } else if (mode === 'equation') {
      text += `## Linear Equation Balance\n`;
      text += `- Left Side: $${leftLatex.simplifiedLatex}$\n`;
      text += `- Right Side: $${rightLatex.simplifiedLatex}$\n`;
      text += `- Full Equation: $${leftLatex.simplifiedLatex} = ${rightLatex.simplifiedLatex}$\n`;
    } else if (mode === 'factoring') {
      text += `## Quadratic Factoring Area Model\n`;
      text += `- Interior Area Product: $${exploreLatex.simplifiedLatex}$\n`;
      text += `- Factor Dimension 1: Top Edge\n`;
      text += `- Factor Dimension 2: Left Edge\n`;
    } else if (mode === 'literal') {
      text += `## Change of Subject / Literal Equations\n`;
      text += `- Rearranging formulas using reverse BODMAS layers.\n`;
    }

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      id="worksheet-modal-backdrop"
      className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
      onClick={onClose}
    >
      <div
        id="worksheet-modal-card"
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Algebra Learning Worksheet & Summary</h2>
              <p className="text-xs text-slate-500">Export or print your algebraic workspace proof</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Worksheet Body */}
        <div className="p-6 flex flex-col gap-5 text-slate-800 printable-area">
          {/* Metadata bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
            <div>
              <label className="font-bold text-slate-400 uppercase text-[10px] block">Student Name</label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="font-semibold text-slate-800 bg-transparent border-b border-slate-300 focus:outline-none focus:border-indigo-600 w-full"
              />
            </div>
            <div>
              <label className="font-bold text-slate-400 uppercase text-[10px] block">Date</label>
              <input
                type="text"
                value={worksheetDate}
                onChange={(e) => setWorksheetDate(e.target.value)}
                className="font-semibold text-slate-800 bg-transparent border-b border-slate-300 focus:outline-none focus:border-indigo-600 w-full"
              />
            </div>
            <div>
              <label className="font-bold text-slate-400 uppercase text-[10px] block">Workspace Mode</label>
              <span className="font-bold text-indigo-700 capitalize">{mode} Mode</span>
            </div>
          </div>

          {/* Mode-specific content */}
          {mode === 'explore' && (
            <div className="flex flex-col gap-4">
              <div className="bg-indigo-50/50 border border-indigo-200 p-4 rounded-xl flex flex-col gap-2">
                <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider">
                  Polynomial Analysis
                </span>
                <div className="flex items-center gap-4 mt-1">
                  <div className="text-xl font-bold font-serif text-slate-900">
                    <MathView math={exploreLatex.simplifiedLatex} inline={true} className="text-xl" />
                  </div>
                </div>
                <div className="text-xs text-slate-600 mt-2 grid grid-cols-2 gap-2">
                  <div className="bg-white p-2 rounded border border-slate-200">
                    <span className="font-bold">Raw Terms:</span> <MathView math={exploreLatex.expandedLatex} inline={true} />
                  </div>
                  <div className="bg-white p-2 rounded border border-slate-200">
                    <span className="font-bold">Zero Pairs:</span> {exploreZeroPairs.length} pairs formed
                  </div>
                </div>
              </div>

              {/* Tile Counts Grid */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 flex flex-col">
                  <span className="text-slate-400 text-[10px] font-bold uppercase">x² Tiles</span>
                  <span className="text-sm font-bold text-slate-800">
                    +{exploreCounts.x2Pos} / -{exploreCounts.x2Neg} (Net: {exploreCounts.x2Pos - exploreCounts.x2Neg})
                  </span>
                </div>
                <div className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 flex flex-col">
                  <span className="text-slate-400 text-[10px] font-bold uppercase">x Tiles</span>
                  <span className="text-sm font-bold text-slate-800">
                    +{exploreCounts.xPos} / -{exploreCounts.xNeg} (Net: {exploreCounts.xPos - exploreCounts.xNeg})
                  </span>
                </div>
                <div className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 flex flex-col">
                  <span className="text-slate-400 text-[10px] font-bold uppercase">Unit 1s</span>
                  <span className="text-sm font-bold text-slate-800">
                    +{exploreCounts.unitPos} / -{exploreCounts.unitNeg} (Net: {exploreCounts.unitPos - exploreCounts.unitNeg})
                  </span>
                </div>
              </div>
            </div>
          )}

          {mode === 'equation' && (
            <div className="flex flex-col gap-4">
              <div className="bg-emerald-50/60 border border-emerald-200 p-4 rounded-xl flex flex-col gap-2">
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-emerald-600" />
                  <span>Equation Balance State</span>
                </span>
                <div className="text-2xl font-bold font-serif text-slate-900 mt-1 flex items-center gap-3">
                  <div className="bg-white px-3 py-1 rounded border border-slate-200">
                    <MathView math={leftLatex.simplifiedLatex} inline={true} />
                  </div>
                  <span className="text-indigo-600">=</span>
                  <div className="bg-white px-3 py-1 rounded border border-slate-200">
                    <MathView math={rightLatex.simplifiedLatex} inline={true} />
                  </div>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50 text-xs flex flex-col gap-2">
                <span className="font-bold text-slate-700">Algebraic Invariant Rule:</span>
                <p className="text-slate-600 leading-relaxed">
                  Whatever operation is performed on the left balance pan must simultaneously be applied to the right balance pan to preserve mathematical equality.
                </p>
              </div>
            </div>
          )}

          {mode === 'factoring' && (
            <div className="flex flex-col gap-4">
              <div className="bg-amber-50/60 border border-amber-200 p-4 rounded-xl flex flex-col gap-2">
                <span className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Grid3X3 className="w-4 h-4 text-amber-600" />
                  <span>Area Model & Geometric Multiplication</span>
                </span>
                <p className="text-xs text-slate-700">
                  Total polynomial represented as a geometric area: Top factor multiplied by side factor equals the interior product.
                </p>
              </div>
            </div>
          )}

          {mode === 'literal' && (
            <div className="flex flex-col gap-4">
              <div className="bg-indigo-50/60 border border-indigo-200 p-4 rounded-xl flex flex-col gap-2">
                <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Scissors className="w-4 h-4 text-indigo-600" />
                  <span>Literal Formula & Subject Isolation Proof</span>
                </span>
                <p className="text-xs text-slate-700">
                  Formulas are rearranged from the outside in using reverse BODMAS / inverse algebraic operations.
                </p>
              </div>
            </div>
          )}

          {/* Student Notes / Reflection Section */}
          <div className="border-t border-slate-200 pt-3 flex flex-col gap-1.5">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Student Reflection / Reasoning Note:
            </span>
            <div className="border border-slate-200 rounded-lg p-3 min-h-[60px] text-xs text-slate-600 italic bg-slate-50/50">
              "When solving equations or manipulating tiles, canceling zero pairs simplifies each side while maintaining exact numerical equilibrium."
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <button
            onClick={handleCopyMarkdown}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors shadow-2xs"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Markdown' : 'Copy Text'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
