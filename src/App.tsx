import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, signInWithGoogle, logout } from './firebase';
import { getUserProfile, createUserProfile, getModule, updateProgress, saveQuizAttempt, savePersonalizedModule } from './services/db';
import { UserProfile, ModuleContent, QuizAttempt } from './types';
import { LogIn, LogOut, BookOpen, Trophy, MessageSquare, LayoutDashboard, ChevronRight, CheckCircle2, Star, BrainCircuit, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { ModuleList } from './components/ModuleList';
import { ModuleView } from './components/ModuleView';
import { QuizView } from './components/QuizView';
import { AITutor } from './components/AITutor';
import { seedModules } from './seed';
import { generatePersonalizedModule } from './services/gemini';

// --- Utils ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const Navbar = ({ user, onLogin, onLogout, onToggleTutor }: { user: User | null, onLogin: () => void, onLogout: () => void, onToggleTutor: () => void }) => (
  <nav className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 z-50 flex items-center justify-between px-6">
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">F</div>
      <span className="font-bold text-xl tracking-tight text-slate-900">French Learning</span>
    </div>
    <div className="flex items-center gap-4">
      {user ? (
        <div className="flex items-center gap-3">
          <button 
            onClick={onToggleTutor}
            className="p-2 text-slate-500 hover:text-blue-600 transition-colors relative group"
          >
            <Sparkles size={20} />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-blue-600 rounded-full"></span>
          </button>
          <div className="h-6 w-px bg-slate-200 mx-2"></div>
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-slate-900">{user.displayName}</p>
            <p className="text-xs text-slate-500">Level A2</p>
          </div>
          <img src={user.photoURL || ''} alt="" className="w-8 h-8 rounded-full border border-slate-200" referrerPolicy="no-referrer" />
          <button onClick={onLogout} className="p-2 text-slate-500 hover:text-red-600 transition-colors">
            <LogOut size={20} />
          </button>
        </div>
      ) : (
        <button 
          onClick={onLogin}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-full font-medium hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
        >
          <LogIn size={18} />
          <span>Get Started</span>
        </button>
      )}
    </div>
  </nav>
);

const Sidebar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const tabs = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'modules', icon: BookOpen, label: 'Modules' },
    { id: 'progress', icon: Trophy, label: 'Progress' },
  ];

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-slate-50 border-r border-slate-200 p-4 hidden md:block">
      <div className="space-y-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium",
              activeTab === tab.id 
                ? "bg-white text-blue-600 shadow-sm border border-slate-200" 
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            <tab.icon size={20} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </aside>
  );
};

const Dashboard = ({ profile, onStartModule }: { profile: UserProfile, onStartModule: (m: number) => void }) => {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Hello, {profile.displayName}!</h1>
        <p className="text-slate-500 mt-1">Continue your journey to master French.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><BookOpen size={20} /></div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Module</span>
          </div>
          <h3 className="text-2xl font-bold text-slate-900">Module {profile.currentModule}</h3>
          <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${(profile.currentModule / 15) * 100}%` }}></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Star size={20} /></div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average Score</span>
          </div>
          <h3 className="text-2xl font-bold text-slate-900">84%</h3>
          <p className="text-sm text-slate-500 mt-2">+5% since last week</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><CheckCircle2 size={20} /></div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed Modules</span>
          </div>
          <h3 className="text-2xl font-bold text-slate-900">{profile.completedModules.length} / 15</h3>
          <p className="text-sm text-slate-500 mt-2">Fixed path</p>
        </div>
      </div>

      <section className="bg-slate-900 text-white p-8 rounded-3xl overflow-hidden relative">
        <div className="relative z-10 max-w-lg">
          <div className="flex items-center gap-2 mb-4">
            <BrainCircuit className="text-blue-400" size={24} />
            <span className="text-sm font-bold uppercase tracking-widest text-blue-400">AI Personalization</span>
          </div>
          <h2 className="text-3xl font-bold mb-4">Your path adapts to you.</h2>
          <p className="text-slate-400 mb-6">After module 5, our AI will generate custom lessons based on your weak areas.</p>
          <button 
            onClick={() => onStartModule(profile.currentModule)}
            className="bg-white text-slate-900 px-6 py-3 rounded-full font-bold hover:bg-slate-100 transition-colors flex items-center gap-2"
          >
            <span>Continue Module {profile.currentModule}</span>
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-blue-600/20 to-transparent pointer-events-none"></div>
      </section>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [viewMode, setViewMode] = useState<'tabs' | 'module' | 'quiz'>('tabs');
  const [selectedModule, setSelectedModule] = useState<ModuleContent | null>(null);
  const [isTutorOpen, setIsTutorOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Seed modules if user is admin
        if (u.email === 'coldermoth@gmail.com') {
          seedModules();
        }
        
        let p = await getUserProfile(u.uid);
        if (!p) {
          p = await createUserProfile({
            uid: u.uid,
            email: u.email || '',
            displayName: u.displayName || '',
            photoURL: u.photoURL || '',
          });
        }
        setProfile(p);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSelectModule = async (mId: number) => {
    setLoading(true);
    let m = await getModule(mId, user?.uid);
    
    if (!m && mId > 5 && profile) {
      // Generate personalized module
      try {
        m = await generatePersonalizedModule(profile, mId);
        if (user?.uid) {
          await savePersonalizedModule(user.uid, m);
        }
      } catch (error) {
        console.error("Failed to generate personalized module:", error);
        alert("Error generating personalized module.");
      }
    }

    if (m) {
      setSelectedModule(m);
      setViewMode('module');
    } else {
      alert("Module not found. It will be available soon!");
    }
    setLoading(false);
  };

  const handleQuizComplete = async (attempt: Partial<QuizAttempt>) => {
    if (!profile || !selectedModule) return;

    const fullAttempt: QuizAttempt = {
      uid: profile.uid,
      moduleId: selectedModule.id,
      score: attempt.score || 0,
      categoryScores: { grammar: 80, vocabulary: 85, listening: 70, speaking: 60, writing: 50 }, // Mock for now
      mistakes: [],
      timestamp: new Date().toISOString()
    };

    await saveQuizAttempt(fullAttempt);

    const nextModule = profile.currentModule === selectedModule.id ? profile.currentModule + 1 : profile.currentModule;
    const completed = [...new Set([...profile.completedModules, selectedModule.id])];
    
    const updatedProfile = {
      ...profile,
      currentModule: nextModule,
      completedModules: completed
    };

    await updateProgress(profile.uid, { currentModule: nextModule, completedModules: completed });
    setProfile(updatedProfile);
    setViewMode('tabs');
    setActiveTab('dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium animate-pulse">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-8">
          <div className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white text-4xl font-bold shadow-2xl shadow-blue-200">F</div>
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Learn French with AI</h1>
            <p className="text-slate-500 text-lg">A structured path, intelligent adaptation, total mastery.</p>
          </div>
          
          <button 
            onClick={signInWithGoogle}
            className="w-full bg-white border border-slate-200 text-slate-900 px-6 py-4 rounded-2xl font-bold hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center gap-3 group"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="" />
            <span>Continue with Google</span>
            <ChevronRight size={18} className="text-slate-400 group-hover:translate-x-1 transition-transform" />
          </button>

          <div className="grid grid-cols-3 gap-4 pt-8">
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900">15</p>
              <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Fixed Modules</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900">∞</p>
              <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">AI Modules</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900">24/7</p>
              <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">AI Tutor</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar 
        user={user} 
        onLogin={signInWithGoogle} 
        onLogout={logout} 
        onToggleTutor={() => setIsTutorOpen(!isTutorOpen)} 
      />
      
      {viewMode === 'tabs' && <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />}
      
      <main className={cn("p-6 max-w-6xl mx-auto pt-24", viewMode === 'tabs' && "md:ml-64")}>
        <AnimatePresence mode="wait">
          <motion.div
            key={viewMode === 'tabs' ? activeTab : viewMode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {viewMode === 'tabs' && (
              <>
                {activeTab === 'dashboard' && profile && <Dashboard profile={profile} onStartModule={handleSelectModule} />}
                {activeTab === 'modules' && profile && <ModuleList profile={profile} onSelectModule={handleSelectModule} />}
                {activeTab === 'progress' && (
                  <div className="text-center py-20">
                    <Trophy size={48} className="mx-auto text-slate-300 mb-4" />
                    <h2 className="text-2xl font-bold text-slate-900">Your Progress</h2>
                    <p className="text-slate-500">Coming soon: Detailed stats and badges.</p>
                  </div>
                )}
              </>
            )}

            {viewMode === 'module' && selectedModule && (
              <ModuleView 
                module={selectedModule} 
                onBack={() => setViewMode('tabs')} 
                onStartQuiz={() => setViewMode('quiz')} 
              />
            )}

            {viewMode === 'quiz' && selectedModule && (
              <QuizView 
                module={selectedModule} 
                onComplete={handleQuizComplete} 
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {profile && <AITutor profile={profile} isOpen={isTutorOpen} onClose={() => setIsTutorOpen(false)} />}
    </div>
  );
}
