import React, { useState, useEffect } from 'react';
import { BookOpen, ChevronRight, Lock, CheckCircle2, Sparkles } from 'lucide-react';
import { UserProfile, ModuleContent } from '../types';
import { getModule } from '../services/db';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const ModuleList = ({ profile, onSelectModule }: { profile: UserProfile, onSelectModule: (m: number) => void }) => {
  const modules = Array.from({ length: 10 }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-slate-900">Learning Path</h2>
        <p className="text-slate-500">Follow the modules in order to progress.</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((m) => {
          const isCompleted = profile.completedModules.includes(m);
          const isCurrent = profile.currentModule === m;
          const isAdmin = profile.email === 'coldermoth@gmail.com';
          const isLocked = m > profile.currentModule && !isAdmin;
          const isAI = m > 5;

          return (
            <button
              key={m}
              disabled={isLocked}
              onClick={() => onSelectModule(m)}
              className={cn(
                "p-6 rounded-2xl border text-left transition-all relative overflow-hidden group",
                isLocked ? "bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed" : 
                isCurrent ? "bg-white border-blue-200 shadow-md ring-2 ring-blue-600/5" :
                isAI ? "bg-slate-900 border-slate-800 text-white" :
                "bg-white border-slate-200 hover:border-blue-300 hover:shadow-sm"
              )}
            >
              <div className="flex items-center justify-between mb-4">
                <span className={cn(
                  "text-xs font-bold uppercase tracking-widest",
                  isAI ? "text-blue-400" :
                  isLocked ? "text-slate-400" : (isCurrent || (isAdmin && m > profile.currentModule)) ? "text-blue-600" : "text-emerald-600"
                )}>
                  {isAI ? "AI Personalized" : `Module ${m}`}
                </span>
                {isCompleted ? <CheckCircle2 className="text-emerald-500" size={20} /> :
                 isLocked ? <Lock className="text-slate-300" size={18} /> :
                 isAI ? <Sparkles className="text-blue-400" size={18} /> :
                 <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>}
              </div>
              
              <h3 className={cn("font-bold mb-2", isAI ? "text-white" : "text-slate-900")}>
                {m === 1 ? "Les Salutations" : 
                 m === 2 ? "Les Nombres" : 
                 m === 3 ? "Les Couleurs" :
                 m === 4 ? "La Famille" :
                 m === 5 ? "Les Jours de la semaine" :
                 isAI ? `Personalized Module ${m}` :
                 `Module ${m} Content`}
              </h3>
              
              <div className={cn("flex items-center gap-1 text-sm", isAI ? "text-slate-400" : "text-slate-500")}>
                <span>{isLocked ? "Locked" : isCompleted ? "Completed" : isAI ? "AI Generated" : "In Progress"}</span>
                {!isLocked && <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />}
              </div>

              {isCurrent && !isAI && (
                <div className="absolute bottom-0 left-0 h-1 bg-blue-600 w-full"></div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
