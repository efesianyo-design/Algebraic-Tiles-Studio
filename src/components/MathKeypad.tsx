import React from 'react';
import { Delete, RotateCcw, CornerDownLeft } from 'lucide-react';
import { playButtonClick } from '../utils/audio';

interface MathKeypadProps {
  onInsert: (text: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onEnter?: () => void;
  showEquals?: boolean;
  showVariableButtons?: boolean;
  variableSymbol?: string;
  className?: string;
}

export const MathKeypad: React.FC<MathKeypadProps> = ({
  onInsert,
  onBackspace,
  onClear,
  onEnter,
  showEquals = true,
  showVariableButtons = true,
  variableSymbol = 'x',
  className = '',
}) => {
  const handleKeyClick = (str: string) => {
    playButtonClick();
    onInsert(str);
  };

  const handleBackspace = () => {
    playButtonClick();
    onBackspace();
  };

  const handleClear = () => {
    playButtonClick();
    onClear();
  };

  const handleEnter = () => {
    if (onEnter) {
      playButtonClick();
      onEnter();
    }
  };

  return (
    <div
      id="brainingcamp-math-keypad"
      className={`bg-slate-900 text-white p-3 rounded-2xl shadow-xl border border-slate-800 flex flex-col gap-2 select-none select-none max-w-sm ${className}`}
    >
      {/* Top Row: Quick Algebraic Term Buttons */}
      {showVariableButtons && (
        <div className="grid grid-cols-5 gap-1.5 pb-1 border-b border-slate-800">
          <button
            type="button"
            onClick={() => handleKeyClick(`${variableSymbol}^2`)}
            className="bg-indigo-700/80 hover:bg-indigo-600 active:scale-95 text-white font-bold py-2 rounded-xl text-xs font-mono transition-transform shadow-xs cursor-pointer"
            title="Square variable"
          >
            {variableSymbol}²
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick(variableSymbol)}
            className="bg-indigo-700/80 hover:bg-indigo-600 active:scale-95 text-white font-bold py-2 rounded-xl text-xs font-mono transition-transform shadow-xs cursor-pointer"
            title="Variable x"
          >
            {variableSymbol}
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick('(')}
            className="bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold py-2 rounded-xl text-xs font-mono transition-transform cursor-pointer"
          >
            (
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick(')')}
            className="bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold py-2 rounded-xl text-xs font-mono transition-transform cursor-pointer"
          >
            )
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="bg-rose-900/60 hover:bg-rose-800 active:scale-95 text-rose-300 font-bold py-2 rounded-xl text-xs transition-transform flex items-center justify-center cursor-pointer"
            title="Clear text"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Grid: Numbers & Basic Operators */}
      <div className="grid grid-cols-4 gap-1.5">
        {/* Row 1 */}
        {['7', '8', '9'].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => handleKeyClick(num)}
            className="bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-semibold py-2 rounded-xl text-sm font-mono transition-transform cursor-pointer"
          >
            {num}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleKeyClick(' + ')}
          className="bg-amber-600/90 hover:bg-amber-500 active:scale-95 text-white font-bold py-2 rounded-xl text-sm transition-transform cursor-pointer"
          title="Add"
        >
          +
        </button>

        {/* Row 2 */}
        {['4', '5', '6'].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => handleKeyClick(num)}
            className="bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-semibold py-2 rounded-xl text-sm font-mono transition-transform cursor-pointer"
          >
            {num}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleKeyClick(' - ')}
          className="bg-amber-600/90 hover:bg-amber-500 active:scale-95 text-white font-bold py-2 rounded-xl text-sm transition-transform cursor-pointer"
          title="Subtract"
        >
          −
        </button>

        {/* Row 3 */}
        {['1', '2', '3'].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => handleKeyClick(num)}
            className="bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-semibold py-2 rounded-xl text-sm font-mono transition-transform cursor-pointer"
          >
            {num}
          </button>
        ))}
        {showEquals ? (
          <button
            type="button"
            onClick={() => handleKeyClick(' = ')}
            className="bg-emerald-600/90 hover:bg-emerald-500 active:scale-95 text-white font-bold py-2 rounded-xl text-sm transition-transform cursor-pointer"
            title="Equals"
          >
            =
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleKeyClick('*')}
            className="bg-amber-600/90 hover:bg-amber-500 active:scale-95 text-white font-bold py-2 rounded-xl text-sm transition-transform cursor-pointer"
            title="Multiply"
          >
            ×
          </button>
        )}

        {/* Row 4 */}
        <button
          type="button"
          onClick={() => handleKeyClick('0')}
          className="bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-semibold py-2 rounded-xl text-sm font-mono transition-transform cursor-pointer"
        >
          0
        </button>
        <button
          type="button"
          onClick={() => handleKeyClick(' ')}
          className="bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 font-semibold py-2 rounded-xl text-xs transition-transform cursor-pointer"
          title="Space"
        >
          Space
        </button>
        <button
          type="button"
          onClick={handleBackspace}
          className="bg-slate-800 hover:bg-slate-700 active:scale-95 text-amber-300 font-semibold py-2 rounded-xl text-sm transition-transform flex items-center justify-center cursor-pointer"
          title="Backspace"
        >
          <Delete className="w-4 h-4" />
        </button>
        {onEnter && (
          <button
            type="button"
            onClick={handleEnter}
            className="bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold py-2 rounded-xl text-sm transition-transform flex items-center justify-center shadow-sm cursor-pointer"
            title="Load Equation / Expression"
          >
            <CornerDownLeft className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
