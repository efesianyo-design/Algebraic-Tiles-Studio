import React, { useState } from 'react';
import { Challenge, PlacedTile, ColorTheme, WorkspaceMode, TileType, TileSign, TileOrientation, WorkspaceZone } from '../types';
import { CHALLENGES } from '../data/challenges';
import { MathView } from './MathView';
import { SocraticHintCard } from './SocraticHintCard';
import { ExploreWorkspace } from './ExploreWorkspace';
import { EquationWorkspace } from './EquationWorkspace';
import { FactoringWorkspace } from './FactoringWorkspace';
import { getCounts, formatPolynomialLatex } from '../utils/mathUtils';
import {
  Trophy,
  CheckCircle,
  Lightbulb,
  ArrowRight,
  Sparkles,
  Award,
  ChevronRight,
  RefreshCw,
  BookOpen,
} from 'lucide-react';
import { playSuccess, playButtonClick } from '../utils/audio';
import confetti from 'canvas-confetti';

interface ChallengeArenaProps {
  theme: ColorTheme;
  isGridSnap: boolean;
  onAddTile: (type: TileType, sign: TileSign, orientation: TileOrientation, zone?: WorkspaceZone) => void;
  onAddZeroPair: (type: TileType, zone?: WorkspaceZone) => void;
  onUpdateTile: (id: string, updates: Partial<PlacedTile>) => void;
  onDeleteTile: (id: string) => void;
  onDuplicateTile: (tile: PlacedTile) => void;
  tiles: PlacedTile[];
  onSetTiles: React.Dispatch<React.SetStateAction<PlacedTile[]>>;
  onLoadPolynomial: (counts: { x2Pos: number; x2Neg: number; xPos: number; xNeg: number; unitPos: number; unitNeg: number }) => void;
}

export const ChallengeArena: React.FC<ChallengeArenaProps> = ({
  theme,
  isGridSnap,
  onAddTile,
  onAddZeroPair,
  onUpdateTile,
  onDeleteTile,
  onDuplicateTile,
  tiles,
  onSetTiles,
  onLoadPolynomial,
}) => {
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>(CHALLENGES[0].id);
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('algebra_tiles_completed_challenges');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });
  const [showHint, setShowHint] = useState(false);
  const [showStepGuide, setShowStepGuide] = useState(false);
  const [validationResult, setValidationResult] = useState<{ isCorrect: boolean; feedback: string } | null>(null);

  const currentChallenge = CHALLENGES.find((c) => c.id === selectedChallengeId) || CHALLENGES[0];

  // Categories
  const categories: { id: Challenge['category']; label: string }[] = [
    { id: 'representation', label: '1. Model Expressions' },
    { id: 'zero_pairs', label: '2. Zero Pairs' },
    { id: 'equations', label: '3. Solve Equations' },
    { id: 'multiplication', label: '4. Binomial Multiply' },
    { id: 'factoring', label: '5. Factor Quadratics' },
  ];

  const handleSelectChallenge = (c: Challenge) => {
    playButtonClick();
    setSelectedChallengeId(c.id);
    setShowHint(false);
    setShowStepGuide(false);
    setValidationResult(null);

    // Initialize challenge tiles if specified
    if (c.initialTiles) {
      const newTiles: PlacedTile[] = c.initialTiles.map((t, idx) => ({
        id: `c_init_${idx}_` + Math.random(),
        type: t.type || 'unit_1',
        sign: t.sign || 1,
        orientation: t.orientation || 'horizontal',
        rotation: t.orientation === 'vertical' ? 90 : 0,
        x: t.x || 60,
        y: t.y || 60,
        zone: t.zone || 'explore_canvas',
        createdAt: Date.now() + idx,
      }));
      onSetTiles(newTiles);
    } else {
      onSetTiles([]);
    }
  };

  const handleCheckSolution = () => {
    playButtonClick();
    let isCorrect = false;
    let feedback = '';

    if (currentChallenge.category === 'representation' || currentChallenge.category === 'zero_pairs') {
      const exploreTiles = tiles.filter((t) => t.zone === 'explore_canvas');
      const counts = getCounts(exploreTiles);
      const target = currentChallenge.targetCounts;

      if (target) {
        const netX2 = counts.x2Pos - counts.x2Neg;
        const targetNetX2 = (target.x2Pos || 0) - (target.x2Neg || 0);

        const netX = counts.xPos - counts.xNeg;
        const targetNetX = (target.xPos || 0) - (target.xNeg || 0);

        const netU = counts.unitPos - counts.unitNeg;
        const targetNetU = (target.unitPos || 0) - (target.unitNeg || 0);

        if (netX2 === targetNetX2 && netX === targetNetX && netU === targetNetU) {
          isCorrect = true;
          feedback = 'Awesome work! Your tile configuration matches the target expression perfectly!';
        } else {
          feedback = `Current: ${netX2 !== 0 ? `${netX2}x² ` : ''}${netX !== 0 ? `${netX}x ` : ''}${netU}. Keep adjusting to match the goal!`;
        }
      }
    } else if (currentChallenge.category === 'equations') {
      const leftTiles = tiles.filter((t) => t.zone === 'eq_left');
      const rightTiles = tiles.filter((t) => t.zone === 'eq_right');
      const leftCounts = getCounts(leftTiles);
      const rightCounts = getCounts(rightTiles);

      const leftInfo = formatPolynomialLatex(leftCounts);
      const rightInfo = formatPolynomialLatex(rightCounts);

      const targetX = currentChallenge.targetEquation?.targetXValue;

      if (
        (leftInfo.netX === 1 && leftInfo.netUnit === 0 && rightInfo.netX === 0 && rightInfo.netUnit === targetX) ||
        (rightInfo.netX === 1 && rightInfo.netUnit === 0 && leftInfo.netX === 0 && leftInfo.netUnit === targetX)
      ) {
        isCorrect = true;
        feedback = `Congratulations! You successfully isolated x = ${targetX}!`;
      } else {
        feedback = `Not quite there yet. Continue isolating x by balancing both sides!`;
      }
    } else if (currentChallenge.category === 'multiplication' || currentChallenge.category === 'factoring') {
      const areaTiles = tiles.filter((t) => t.zone === 'factor_area');
      const areaCounts = getCounts(areaTiles);
      const areaInfo = formatPolynomialLatex(areaCounts);

      if (currentChallenge.targetFactors) {
        // e.g. expanded 'x^2 + 5x + 6'
        const cleanTarget = currentChallenge.targetFactors.expanded.replace(/\s+/g, '');
        const cleanActual = areaInfo.simplifiedLatex.replace(/\s+/g, '');

        if (cleanActual === cleanTarget && areaTiles.length > 0) {
          isCorrect = true;
          feedback = `Superb! The area product and factors are completely verified!`;
        } else {
          feedback = `Current area is ${areaInfo.simplifiedLatex}. Aim for ${currentChallenge.targetFactors.expanded}!`;
        }
      }
    }

    setValidationResult({ isCorrect, feedback });

    if (isCorrect) {
      playSuccess();
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      const nextCompleted = new Set(completedIds).add(currentChallenge.id);
      setCompletedIds(nextCompleted);
      try {
        localStorage.setItem('algebra_tiles_completed_challenges', JSON.stringify(Array.from(nextCompleted)));
      } catch {
        // ignore
      }
    }
  };

  const handleNextChallenge = () => {
    const currentIndex = CHALLENGES.findIndex((c) => c.id === currentChallenge.id);
    if (currentIndex < CHALLENGES.length - 1) {
      handleSelectChallenge(CHALLENGES[currentIndex + 1]);
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Challenge Header & Level Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-2xs">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base text-slate-900">Interactive Guided Challenges</h2>
              <p className="text-xs text-slate-500 font-medium">
                Completed {completedIds.size} of {CHALLENGES.length} challenges
              </p>
            </div>
          </div>

          {/* Quick Progress Badges */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {CHALLENGES.map((c, i) => {
              const isDone = completedIds.has(c.id);
              const isCurrent = c.id === currentChallenge.id;
              return (
                <button
                  key={c.id}
                  onClick={() => handleSelectChallenge(c)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-all flex items-center justify-center border ${
                    isCurrent
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : isDone
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                  title={`${c.title} (${c.difficulty})`}
                >
                  {isDone ? '✓' : i + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Current Active Challenge Card */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                {currentChallenge.category.replace('_', ' ')}
              </span>
              <span
                className={`text-[11px] px-2.5 py-0.5 rounded font-semibold border ${
                  currentChallenge.difficulty === 'Beginner'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : currentChallenge.difficulty === 'Intermediate'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {currentChallenge.difficulty}
              </span>
              <h3 className="font-bold text-slate-900 text-sm">{currentChallenge.title}</h3>
            </div>

            {/* Target Goal Latex */}
            <div className="bg-white px-3 py-1 rounded-lg border border-slate-200 text-indigo-700 font-bold flex items-center gap-2 shadow-2xs">
              <span className="text-xs text-slate-400">Target Goal:</span>
              <MathView math={currentChallenge.targetMathLatex} inline={true} className="text-sm" />
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">{currentChallenge.description}</p>

          {/* Action Row: Check Answer, Hint, Step Guide */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                id="check-challenge-btn"
                type="button"
                onClick={handleCheckSolution}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition-all hover:scale-105 active:scale-95"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Check My Answer</span>
              </button>

              <button
                id="toggle-hint-btn"
                type="button"
                onClick={() => {
                  playButtonClick();
                  setShowHint(!showHint);
                }}
                className="flex items-center gap-1.5 bg-white hover:bg-amber-50 text-amber-700 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 transition-colors shadow-2xs"
              >
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                <span>{showHint ? 'Hide Hint' : 'Static Hint'}</span>
              </button>

              <SocraticHintCard
                context={{
                  mode: currentChallenge.mode === 'equation' ? 'linear' : currentChallenge.mode === 'factoring' ? 'quadratic' : 'change_of_subject',
                  equation: currentChallenge.targetMathLatex,
                  targetVariable: 'x',
                  currentState: `Challenge: ${currentChallenge.title}. Current total tiles: ${tiles.length}. Mode: ${currentChallenge.mode}`,
                }}
              />

              {currentChallenge.stepGuide && (
                <button
                  type="button"
                  onClick={() => {
                    playButtonClick();
                    setShowStepGuide(!showStepGuide);
                  }}
                  className="flex items-center gap-1.5 bg-white hover:bg-indigo-50 text-indigo-700 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 transition-colors shadow-2xs"
                >
                  <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Step Guide</span>
                </button>
              )}
            </div>

            {/* Next challenge button if validated */}
            {validationResult?.isCorrect && (
              <button
                id="next-challenge-btn"
                type="button"
                onClick={handleNextChallenge}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold animate-pulse shadow-sm transition-all"
              >
                <span>Next Challenge</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Hint Card */}
          {showHint && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900 flex items-start gap-2 animate-fadeIn">
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{currentChallenge.hint}</span>
            </div>
          )}

          {/* Step Guide Card */}
          {showStepGuide && currentChallenge.stepGuide && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3.5 text-xs text-indigo-900 flex flex-col gap-1.5 animate-fadeIn">
              <span className="font-bold text-indigo-900">Recommended Steps:</span>
              <ol className="list-decimal list-inside space-y-1 text-indigo-950 font-medium">
                {currentChallenge.stepGuide.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
          )}

          {/* Validation Result Banner */}
          {validationResult && (
            <div
              className={`p-3 rounded-lg text-xs font-semibold flex items-center gap-2 border ${
                validationResult.isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-rose-50 border-rose-300 text-rose-800'
              }`}
            >
              {validationResult.isCorrect ? (
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <RefreshCw className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{validationResult.feedback}</span>
            </div>
          )}
        </div>
      </div>

      {/* Embedded Workspace for the current challenge mode */}
      <div className="mt-2">
        {currentChallenge.mode === 'explore' && (
          <ExploreWorkspace
            tiles={tiles}
            theme={theme}
            isGridSnap={isGridSnap}
            onAddTile={onAddTile}
            onAddZeroPair={onAddZeroPair}
            onUpdateTile={onUpdateTile}
            onDeleteTile={onDeleteTile}
            onDuplicateTile={onDuplicateTile}
            onSetTiles={onSetTiles}
            onLoadPolynomial={onLoadPolynomial}
          />
        )}

        {currentChallenge.mode === 'equation' && (
          <EquationWorkspace
            tiles={tiles}
            theme={theme}
            isGridSnap={isGridSnap}
            onAddTile={onAddTile}
            onAddZeroPair={onAddZeroPair}
            onUpdateTile={onUpdateTile}
            onDeleteTile={onDeleteTile}
            onDuplicateTile={onDuplicateTile}
            onSetTiles={onSetTiles}
          />
        )}

        {currentChallenge.mode === 'factoring' && (
          <FactoringWorkspace
            tiles={tiles}
            theme={theme}
            isGridSnap={isGridSnap}
            onAddTile={onAddTile}
            onAddZeroPair={onAddZeroPair}
            onUpdateTile={onUpdateTile}
            onDeleteTile={onDeleteTile}
            onDuplicateTile={onDuplicateTile}
            onSetTiles={onSetTiles}
          />
        )}
      </div>
    </div>
  );
};
