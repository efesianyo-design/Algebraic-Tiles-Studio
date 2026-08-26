import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Bot, Loader2, Lightbulb, RefreshCw, X } from 'lucide-react';
import { fetchSocraticHint, SocraticHintContext } from '../services/geminiService';
import { playButtonClick } from '../utils/audio';

interface SocraticHintCardProps {
  context: SocraticHintContext;
  className?: string;
}

export const SocraticHintCard: React.FC<SocraticHintCardProps> = ({ context, className = '' }) => {
  const [hint, setHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleGetHint = async () => {
    playButtonClick();
    setLoading(true);
    setIsOpen(true);
    try {
      const result = await fetchSocraticHint(context);
      setHint(result);
    } catch (err) {
      console.error(err);
      setHint('Tip: Use zero pairs (+1 and -1) to simplify both sides of your work.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`flex flex-col ${className}`}>
      {!isOpen ? (
        <button
          id="get-socratic-hint-btn"
          type="button"
          onClick={handleGetHint}
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition-all hover:shadow-md cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Consulting Socratic Tutor...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>Ask Socratic Tutor for a Hint</span>
            </>
          )}
        </button>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="bg-linear-to-br from-indigo-50 via-purple-50 to-white border border-indigo-200/80 rounded-xl p-3.5 shadow-sm flex flex-col gap-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-900">
                <div className="p-1 rounded-lg bg-indigo-600 text-white shadow-2xs">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <span>Socratic Math Tutor</span>
                <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-100 px-1.5 py-0.5 rounded-full">
                  Gemini AI
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleGetHint}
                  disabled={loading}
                  title="Ask for another hint"
                  className="p-1 text-slate-400 hover:text-indigo-600 rounded-md hover:bg-indigo-100/50 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close hint"
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center gap-2.5 py-3 text-xs text-indigo-700 font-medium">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                <span>Thinking about next step in your tile setup...</span>
              </div>
            ) : (
              <div className="flex items-start gap-2 text-xs text-slate-800 leading-relaxed bg-white/80 border border-indigo-100/60 p-2.5 rounded-lg">
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <p className="font-medium">{hint}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};
