import React from 'react';
import { MathView } from './MathView';
import { Sparkles, ArrowRight, Grid2X2 } from 'lucide-react';

interface BoxMethodCardProps {
  topFactor: { netX: number; netUnit: number; latex: string };
  leftFactor: { netX: number; netUnit: number; latex: string };
  areaInfo: { netX2: number; netX: number; netUnit: number; simplifiedLatex: string };
  onApplyPreset?: (top: string, left: string) => void;
}

export const BoxMethodCard: React.FC<BoxMethodCardProps> = ({
  topFactor,
  leftFactor,
  areaInfo,
}) => {
  const a = topFactor.netX;
  const b = topFactor.netUnit;
  const c = leftFactor.netX;
  const d = leftFactor.netUnit;

  // Box cells:
  // Cell 1,1 (top-left): (a*c)x^2
  const x2Coeff = a * c;
  // Cell 1,2 (top-right): (b*c)x
  const topRightXCoeff = b * c;
  // Cell 2,1 (bottom-left): (a*d)x
  const bottomLeftXCoeff = a * d;
  // Cell 2,2 (bottom-right): b*d
  const unitVal = b * d;

  const totalXCoeff = topRightXCoeff + bottomLeftXCoeff;

  const formatTerm = (coeff: number, varPart: string = ''): string => {
    if (coeff === 0) return '0';
    if (varPart === 'x^2') {
      if (coeff === 1) return 'x^2';
      if (coeff === -1) return '-x^2';
      return `${coeff}x^2`;
    }
    if (varPart === 'x') {
      if (coeff === 1) return 'x';
      if (coeff === -1) return '-x';
      return `${coeff}x`;
    }
    return `${coeff}`;
  };

  const topTerm1 = a !== 0 ? (a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`) : '';
  const topTerm2 = b !== 0 ? (b > 0 && a !== 0 ? `+${b}` : `${b}`) : '';
  const leftTerm1 = c !== 0 ? (c === 1 ? 'x' : c === -1 ? '-x' : `${c}x`) : '';
  const leftTerm2 = d !== 0 ? (d > 0 && c !== 0 ? `+${d}` : `${d}`) : '';

  const cell11 = formatTerm(x2Coeff, 'x^2');
  const cell12 = formatTerm(topRightXCoeff, 'x');
  const cell21 = formatTerm(bottomLeftXCoeff, 'x');
  const cell22 = `${unitVal}`;

  const hasContent = (a !== 0 || b !== 0) && (c !== 0 || d !== 0);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
            <Grid2X2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">2×2 Algebraic Box Method</h3>
            <p className="text-xs text-slate-500">
              Direct connection between physical algebra tiles and classroom algebraic notation
            </p>
          </div>
        </div>
      </div>

      {hasContent ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* 2x2 Box Visualizer */}
          <div className="md:col-span-6 flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-200 rounded-xl">
            {/* Top Factor Row */}
            <div className="grid grid-cols-[80px_110px_110px] gap-2 items-center text-center mb-2">
              <div className="text-xs font-bold text-slate-400 font-mono">×</div>
              <div className="bg-blue-100 text-blue-900 border border-blue-300 py-1.5 px-3 rounded-lg font-bold text-sm font-mono shadow-2xs">
                {topTerm1 || '0'}
              </div>
              <div className="bg-amber-100 text-amber-900 border border-amber-300 py-1.5 px-3 rounded-lg font-bold text-sm font-mono shadow-2xs">
                {topTerm2 || '0'}
              </div>
            </div>

            {/* Row 1: Left Term 1 */}
            <div className="grid grid-cols-[80px_110px_110px] gap-2 items-center mb-2">
              <div className="bg-blue-100 text-blue-900 border border-blue-300 py-2 px-2 rounded-lg font-bold text-sm font-mono text-center shadow-2xs">
                {leftTerm1 || '0'}
              </div>
              {/* Quadrant 1,1 */}
              <div className="bg-blue-500/10 border-2 border-blue-400 p-3 rounded-xl flex flex-col items-center justify-center min-h-[70px] shadow-2xs">
                <span className="text-[10px] text-blue-600 font-semibold uppercase tracking-wider">
                  ({topTerm1}) × ({leftTerm1})
                </span>
                <span className="text-lg font-extrabold text-blue-700 font-mono mt-0.5">{cell11}</span>
              </div>
              {/* Quadrant 1,2 */}
              <div className="bg-emerald-500/10 border-2 border-emerald-400 p-3 rounded-xl flex flex-col items-center justify-center min-h-[70px] shadow-2xs">
                <span className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider">
                  ({topTerm2}) × ({leftTerm1})
                </span>
                <span className="text-lg font-extrabold text-emerald-700 font-mono mt-0.5">{cell12}</span>
              </div>
            </div>

            {/* Row 2: Left Term 2 */}
            <div className="grid grid-cols-[80px_110px_110px] gap-2 items-center">
              <div className="bg-amber-100 text-amber-900 border border-amber-300 py-2 px-2 rounded-lg font-bold text-sm font-mono text-center shadow-2xs">
                {leftTerm2 || '0'}
              </div>
              {/* Quadrant 2,1 */}
              <div className="bg-emerald-500/10 border-2 border-emerald-400 p-3 rounded-xl flex flex-col items-center justify-center min-h-[70px] shadow-2xs">
                <span className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider">
                  ({topTerm1}) × ({leftTerm2})
                </span>
                <span className="text-lg font-extrabold text-emerald-700 font-mono mt-0.5">{cell21}</span>
              </div>
              {/* Quadrant 2,2 */}
              <div className="bg-amber-500/10 border-2 border-amber-400 p-3 rounded-xl flex flex-col items-center justify-center min-h-[70px] shadow-2xs">
                <span className="text-[10px] text-amber-600 font-semibold uppercase tracking-wider">
                  ({topTerm2}) × ({leftTerm2})
                </span>
                <span className="text-lg font-extrabold text-amber-700 font-mono mt-0.5">{cell22}</span>
              </div>
            </div>
          </div>

          {/* Mathematical Step-by-Step FOIL Breakdown */}
          <div className="md:col-span-6 flex flex-col gap-3">
            <div className="bg-indigo-50/60 border border-indigo-200/70 rounded-xl p-3.5">
              <span className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Combining 4 Area Regions (FOIL)</span>
              </span>

              <div className="mt-2.5 space-y-1.5 text-xs text-indigo-950 font-mono">
                <div className="flex items-center justify-between bg-white/80 p-1.5 px-2.5 rounded border border-indigo-100">
                  <span className="text-slate-500 font-sans text-[11px]">1. First Terms:</span>
                  <span className="font-bold text-blue-700">({topTerm1})({leftTerm1}) = {cell11}</span>
                </div>
                <div className="flex items-center justify-between bg-white/80 p-1.5 px-2.5 rounded border border-indigo-100">
                  <span className="text-slate-500 font-sans text-[11px]">2. Outer + Inner (Diagonal):</span>
                  <span className="font-bold text-emerald-700">{cell12} + {cell21} = {formatTerm(totalXCoeff, 'x')}</span>
                </div>
                <div className="flex items-center justify-between bg-white/80 p-1.5 px-2.5 rounded border border-indigo-100">
                  <span className="text-slate-500 font-sans text-[11px]">3. Last Terms:</span>
                  <span className="font-bold text-amber-700">({topTerm2})({leftTerm2}) = {cell22}</span>
                </div>
              </div>
            </div>

            {/* Standard Polynomial Output */}
            <div className="bg-slate-900 text-white p-3.5 rounded-xl flex flex-col gap-1 shadow-sm">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
                Expanded Quadratic Expression
              </span>
              <div className="flex items-center gap-2 text-base font-bold font-mono">
                <span className="text-indigo-300">({topFactor.latex || '0'})({leftFactor.latex || '0'})</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <span className="text-amber-300">
                  <MathView
                    math={
                      x2Coeff !== 0
                        ? `${formatTerm(x2Coeff, 'x^2')} ${totalXCoeff >= 0 ? `+ ${totalXCoeff}x` : `- ${Math.abs(totalXCoeff)}x`} ${unitVal >= 0 ? `+ ${unitVal}` : `- ${Math.abs(unitVal)}`}`
                        : areaInfo.simplifiedLatex
                    }
                    inline={true}
                  />
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300 text-slate-400 text-xs">
          Place factor tiles along the Top and Left axes to generate the 2×2 Box Method breakdown.
        </div>
      )}
    </div>
  );
};
