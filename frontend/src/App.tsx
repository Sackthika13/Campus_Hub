import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Auth } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { GradePulse } from './pages/GradePulse';
import { UniMarket } from './pages/UniMarket';
import { BiteTrack } from './pages/BiteTrack';
import { Opportunities } from './pages/Opportunities';
import { TeamFinder } from './pages/TeamFinder';
import { Clubs } from './pages/Clubs';
import { ProjectMarketplace } from './pages/ProjectMarketplace';
import { ResourceSharing } from './pages/ResourceSharing';
import { DiscussionForum } from './pages/DiscussionForum';
import { Achievements } from './pages/Achievements';
import { LostFound } from './pages/LostFound';
import { CampusNavigation } from './pages/CampusNavigation';
import { StudyHub } from './pages/StudyHub';
import { Leaderboard } from './pages/Leaderboard';
import { NexusAIModal } from './components/NexusAIModal';
import { Bot } from 'lucide-react';

const AppContent: React.FC = () => {
  const { user, loading, logout } = useAuth();
  const [isAiOpen, setIsAiOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center">
        <span className="h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-slate-400 text-xs font-semibold mt-4 tracking-widest uppercase">Loading UniSphere...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans relative">
      {/* Sidebar Navbar */}
      <Navbar onLogout={logout} />

      {/* Main Content Area */}
      <main className="flex-1 pl-64 min-h-screen flex flex-col">
        {/* Top Header Bar */}
        <header className="h-16 border-b border-slate-800 bg-slate-950/60 backdrop-blur px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-indigo-500" /> UniSphere Workspace
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsAiOpen(!isAiOpen)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600/30 to-purple-600/30 border border-indigo-500/30 text-indigo-300 text-xs font-bold hover:bg-indigo-600/40 transition"
            >
              <Bot className="h-4 w-4" /> Ask UniSphere AI
            </button>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-xs font-semibold text-emerald-400">Live API</span>
            </div>
          </div>
        </header>

        {/* Dynamic Route Content */}
        <div className="p-8 max-w-7xl w-full mx-auto flex-1">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/study-hub" element={<StudyHub />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/gradepulse" element={<GradePulse />} />
            <Route path="/unimarket" element={<UniMarket />} />
            <Route path="/bitetrack" element={<BiteTrack />} />
            <Route path="/opportunities" element={<Opportunities />} />
            <Route path="/teams" element={<TeamFinder />} />
            <Route path="/clubs" element={<Clubs />} />
            <Route path="/projects" element={<ProjectMarketplace />} />
            <Route path="/resources" element={<ResourceSharing />} />
            <Route path="/forum" element={<DiscussionForum />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/lost-found" element={<LostFound />} />
            <Route path="/navigation" element={<CampusNavigation />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

      {/* Global Nexus AI Assistant Drawer */}
      <NexusAIModal isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
};

export default App;
