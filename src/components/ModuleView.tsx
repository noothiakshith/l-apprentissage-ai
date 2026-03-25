import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, BookOpen, CheckCircle2, PlayCircle, PenTool, Headphones, MessageSquare, GraduationCap } from 'lucide-react';
import { ModuleContent, Lesson, Exercise } from '../types';
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const ModuleView = ({ module, onBack, onStartQuiz }: { module: ModuleContent, onBack: () => void, onStartQuiz: () => void }) => {
  const [currentStep, setCurrentStep] = useState(0); // 0 to lessons.length + exercises.length - 1
  const totalSteps = module.lessons.length + module.exercises.length;
  
  const isLesson = currentStep < module.lessons.length;
  const currentItem = isLesson 
    ? module.lessons[currentStep] 
    : module.exercises[currentStep - module.lessons.length];

  const progress = ((currentStep + 1) / totalSteps) * 100;

  const getIcon = (type: string) => {
    switch (type) {
      case 'vocabulary': return <BookOpen size={20} />;
      case 'grammar': return <GraduationCap size={20} />;
      case 'listening': return <Headphones size={20} />;
      case 'speaking': return <MessageSquare size={20} />;
      case 'writing': return <PenTool size={20} />;
      default: return <PlayCircle size={20} />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <nav className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors">
          <ChevronLeft size={20} />
          <span className="font-medium">Back to modules</span>
        </button>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Module {module.id}</p>
            <p className="text-sm font-bold text-slate-900">{module.title}</p>
          </div>
        </div>
      </nav>

      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Progress</span>
          <span className="text-xs font-bold text-blue-600">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
        <div className="p-8 md:p-12">
          {isLesson ? (
            <div className="space-y-6">
              <div className="flex items-center gap-3 text-blue-600">
                <div className="p-2 bg-blue-50 rounded-lg">{getIcon((currentItem as Lesson).type)}</div>
                <span className="font-bold uppercase tracking-widest text-sm">Lesson {(currentItem as Lesson).type}</span>
              </div>
              <h2 className="text-3xl font-bold text-slate-900">{(currentItem as Lesson).title}</h2>
              <div className="prose prose-slate max-w-none">
                <ReactMarkdown>{(currentItem as Lesson).content}</ReactMarkdown>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-3 text-emerald-600">
                <div className="p-2 bg-emerald-50 rounded-lg"><PenTool size={20} /></div>
                <span className="font-bold uppercase tracking-widest text-sm">Exercise</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900">{(currentItem as Exercise).question}</h2>
              
              <div className="space-y-3 mt-8">
                {(currentItem as Exercise).options?.map((opt, i) => (
                  <button 
                    key={i}
                    className="w-full p-4 text-left border border-slate-200 rounded-2xl hover:border-blue-600 hover:bg-blue-50 transition-all font-medium flex items-center justify-between group"
                  >
                    <span>{opt}</span>
                    <div className="w-6 h-6 rounded-full border border-slate-200 group-hover:border-blue-600 flex items-center justify-center text-transparent group-hover:text-blue-600">
                      <CheckCircle2 size={14} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-slate-50 p-6 border-t border-slate-200 flex items-center justify-between">
          <button 
            disabled={currentStep === 0}
            onClick={() => setCurrentStep(s => s - 1)}
            className="px-6 py-2 text-slate-500 font-bold hover:text-slate-900 disabled:opacity-30"
          >
            Previous
          </button>
          
          {currentStep < totalSteps - 1 ? (
            <button 
              onClick={() => setCurrentStep(s => s + 1)}
              className="bg-slate-900 text-white px-8 py-3 rounded-full font-bold hover:bg-slate-800 transition-all flex items-center gap-2"
            >
              <span>Next</span>
              <ChevronRight size={18} />
            </button>
          ) : (
            <button 
              onClick={onStartQuiz}
              className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-200"
            >
              <span>Take the Quiz</span>
              <GraduationCap size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
