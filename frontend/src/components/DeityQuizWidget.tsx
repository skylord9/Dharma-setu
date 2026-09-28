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
    <section className="w-full py-10 px-4 bg-[#FAF5ED] text-[#3B0F0F]">
      <div className="container mx-auto max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="text-xl">🪷</span>
            <div>
              <h3 className="text-xl md:text-2xl font-serif font-bold text-[#3B0F0F]">
                Deity Knowledge & Trivia Quiz
              </h3>
              <p className="text-xs text-[#5C3A21] font-serif">Test your wisdom on sacred Indian deities & shrines</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-[#FFFDF9] border border-[#E8DFC9] px-3.5 py-1.5 rounded-full text-xs font-serif font-bold text-[#6B1717] shadow-sm">
            <span>✨ Score: {score} Punya</span>
          </div>
        </div>

        {/* Question Card */}
        <div className="p-6 md:p-8 rounded-3xl bg-[#FFFDF9] border border-[#E8DFC9] shadow-md relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-[#6B1717] font-serif mb-4">
            <span className="uppercase tracking-wider font-bold">
              Question {currentIdx + 1} of {DEITY_QUIZ_QUESTIONS.length}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#FAF5ED] text-[#6B1717] border border-[#E8DFC9] font-serif font-semibold">
              {currentQ.deity}
            </span>
          </div>

          <h4 className="text-lg md:text-xl font-serif font-bold text-[#3B0F0F] mb-6 leading-relaxed">
            {currentQ.question}
          </h4>

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {currentQ.options.map((opt, i) => {
              const isCorrect = i === currentQ.correctIndex;
              const isChosen = i === selectedOpt;
              let btnStyle = 'bg-[#FAF5ED] border-[#E8DFC9] text-[#3B0F0F] hover:border-[#D4AF37] hover:bg-white';

              if (showAnswer) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold';
                } else if (isChosen) {
                  btnStyle = 'bg-red-50 border-red-400 text-red-950 font-bold';
                } else {
                  btnStyle = 'bg-[#FAF5ED]/50 border-[#E8DFC9] text-[#7A5B43] opacity-60';
                }
              }

              return (
                <button
                  key={i}
                  onClick={() => handleSelectOption(i)}
                  disabled={showAnswer}
                  className={`p-4 rounded-2xl border text-left text-sm font-serif font-medium transition-all duration-300 flex items-center justify-between cursor-pointer ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {showAnswer && isCorrect && <span className="text-emerald-700 font-bold text-base">✓</span>}
                  {showAnswer && isChosen && !isCorrect && <span className="text-red-700 font-bold text-base">✕</span>}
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
                className="p-4 rounded-2xl bg-[#FAF5ED] border border-[#E8DFC9] text-xs text-[#5C3A21] font-serif leading-relaxed mb-4"
              >
                <p className="font-bold text-[#6B1717] mb-1 font-serif">💡 Sacred Knowledge:</p>
                <p>{currentQ.explanation}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Next Button */}
          {showAnswer && (
            <button
              onClick={handleNext}
              className="w-full py-3 rounded-full bg-[#6B1717] hover:bg-[#851D1D] text-white font-serif font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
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
