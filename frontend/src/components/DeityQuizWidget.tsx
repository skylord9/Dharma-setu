import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DEITY_QUIZ_QUESTIONS, DeityQuizQuestion } from '../data/deityData';
import { Icon } from './Icon';

export const DeityQuizWidget: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const currentQ: DeityQuizQuestion = DEITY_QUIZ_QUESTIONS[currentIdx];

  const handleSelectOption = (idx: number) => {
    if (showAnswer) return;
    setSelectedOpt(idx);
    setShowAnswer(true);
    if (idx === currentQ.correctIndex) {
      setScore((s) => s + 10);
    }
  };

  const handleNext = () => {
    setSelectedOpt(null);
    setShowAnswer(false);
    setCurrentIdx((prev) => (prev + 1) % DEITY_QUIZ_QUESTIONS.length);
  };

  return (
    <section className="w-full py-10 px-4 bg-[#0a0806] text-white">
      <div className="container mx-auto max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="text-xl">🪷</span>
            <div>
              <h3 className="text-xl md:text-2xl font-serif font-bold text-amber-200">
                Deity Knowledge & Trivia Quiz
              </h3>
              <p className="text-xs text-stone-400">Test your wisdom on sacred Indian deities & shrines</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-full text-xs font-bold text-amber-300">
            <span>✨ Score: {score} Punya</span>
          </div>
        </div>

        {/* Question Card */}
        <div className="p-6 md:p-8 rounded-3xl bg-stone-900/80 border border-amber-500/30 shadow-2xl relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between text-xs text-amber-400/80 font-mono mb-4">
            <span className="uppercase tracking-wider font-bold">
              Question {currentIdx + 1} of {DEITY_QUIZ_QUESTIONS.length}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-serif">
              {currentQ.deity}
            </span>
          </div>

          <h4 className="text-lg md:text-xl font-serif font-bold text-stone-100 mb-6 leading-relaxed">
            {currentQ.question}
          </h4>

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {currentQ.options.map((opt, i) => {
              const isCorrect = i === currentQ.correctIndex;
              const isChosen = i === selectedOpt;
              let btnStyle = 'bg-stone-800/80 border-stone-700/80 text-stone-200 hover:border-amber-500/50 hover:bg-stone-800';

              if (showAnswer) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-bold';
                } else if (isChosen) {
                  btnStyle = 'bg-red-500/20 border-red-500 text-red-200 font-bold';
                } else {
                  btnStyle = 'bg-stone-900/40 border-stone-800 text-stone-500 opacity-50';
                }
              }

              return (
                <button
                  key={i}
                  onClick={() => handleSelectOption(i)}
                  disabled={showAnswer}
                  className={`p-4 rounded-2xl border text-left text-sm font-medium transition-all duration-300 flex items-center justify-between cursor-pointer ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {showAnswer && isCorrect && <span className="text-emerald-400 font-bold text-base">✓</span>}
                  {showAnswer && isChosen && !isCorrect && <span className="text-red-400 font-bold text-base">✕</span>}
                </button>
              );
            })}
          </div>

          {/* Explanation Box */}
          <AnimatePresence>
            {showAnswer && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200/90 leading-relaxed mb-4"
              >
                <p className="font-bold text-amber-300 mb-1">💡 Sacred Knowledge:</p>
                <p>{currentQ.explanation}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Next Button */}
          {showAnswer && (
            <button
              onClick={handleNext}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-stone-950 font-bold text-sm hover:from-amber-400 hover:to-amber-500 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <span>Next Question</span>
              <Icon name="chevron-right" className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
