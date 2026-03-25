import React, { useState } from 'react';
import { ChevronRight, CheckCircle2, XCircle, Trophy, RefreshCw } from 'lucide-react';
import { ModuleContent, QuizQuestion, QuizAttempt } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const QuizView = ({ module, onComplete }: { module: ModuleContent, onComplete: (attempt: Partial<QuizAttempt>) => void }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const questions = module.quiz.questions;
  const question = questions[currentQuestion];

  const handleAnswer = (ans: string) => {
    setAnswers(prev => ({ ...prev, [question.id]: ans }));
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(s => s + 1);
    } else {
      setIsFinished(true);
    }
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) correct++;
    });
    return (correct / questions.length) * 100;
  };

  if (isFinished && !showResult) {
    const score = calculateScore();
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-8">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-blue-600 rounded-full mx-auto flex items-center justify-center text-white"
        >
          <Trophy size={48} />
        </motion.div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Quiz Completed!</h2>
          <p className="text-slate-500 mt-2">You scored</p>
          <p className="text-6xl font-black text-blue-600 mt-4">{Math.round(score)}%</p>
        </div>
        <button 
          onClick={() => onComplete({ score, timestamp: new Date().toISOString(), moduleId: module.id })}
          className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
        >
          Complete module
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Question {currentQuestion + 1} of {questions.length}</span>
          <span className="text-xs font-bold text-blue-600">{Math.round(((currentQuestion + 1) / questions.length) * 100)}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}></div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion}
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -20, opacity: 0 }}
          className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50"
        >
          <h2 className="text-2xl font-bold text-slate-900 mb-8">{question.question}</h2>
          
          <div className="space-y-3">
            {question.options?.map((opt, i) => (
              <button 
                key={i}
                onClick={() => handleAnswer(opt)}
                className="w-full p-5 text-left border border-slate-200 rounded-2xl hover:border-blue-600 hover:bg-blue-50 transition-all font-medium flex items-center justify-between group"
              >
                <span>{opt}</span>
                <div className="w-6 h-6 rounded-full border border-slate-200 group-hover:border-blue-600 flex items-center justify-center text-transparent group-hover:text-blue-600">
                  <CheckCircle2 size={14} />
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
