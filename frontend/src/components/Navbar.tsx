import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  Calendar, 
  ShoppingBag, 
  BookOpen, 
  MessageSquare, 
  Award, 
  Search, 
  MapPin, 
  LogOut,
  GraduationCap,
  Sparkles,
  ShoppingCart,
  Utensils,
  Headphones,
  Trophy
} from 'lucide-react';

interface NavbarProps {
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onLogout }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'Study Hub (Focus)', path: '/study-hub', icon: Headphones, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'Campus Karma (XP)', path: '/leaderboard', icon: Trophy, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'GradePulse (CGPA)', path: '/gradepulse', icon: GraduationCap, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'UniMarket', path: '/unimarket', icon: ShoppingCart, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'BiteTrack (Food)', path: '/bitetrack', icon: Utensils, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'Opportunities', path: '/opportunities', icon: Briefcase, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'Team Finder', path: '/teams', icon: Users, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'Clubs & Events', path: '/clubs', icon: Calendar, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'Projects', path: '/projects', icon: ShoppingBag, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'Resources', path: '/resources', icon: BookOpen, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'Forum', path: '/forum', icon: MessageSquare, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'Achievements', path: '/achievements', icon: Award, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'Lost & Found', path: '/lost-found', icon: Search, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
    { name: 'Navigation', path: '/navigation', icon: MapPin, roles: ['Student', 'Faculty', 'Club Coordinator', 'Admin'] },
  ];

  const allowedItems = navItems.filter(item => item.roles.includes(user.role));

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 text-slate-100 z-30">
      {/* Brand Logo */}
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <Sparkles className="h-8 w-8 text-indigo-400 animate-pulse" />
        <div>
          <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            UniSphere
          </h1>
          <span className="text-[10px] text-slate-400 font-semibold tracking-widest uppercase">Smart Campus Platform</span>
        </div>
      </div>

      {/* User Info Quick View */}
      <div className="p-4 mx-4 my-4 bg-slate-800/50 rounded-xl border border-slate-700/50 flex flex-col gap-1">
        <div className="text-sm font-semibold truncate text-white">{user.name}</div>
        <div className="text-xs text-indigo-400 font-medium">{user.role}</div>
        <div className="text-[10px] text-slate-400 truncate">{user.department}</div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
        {allowedItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
              }`}
            >
              <Icon className={`h-5 w-5 transition-transform duration-200 group-hover:scale-110 ${
                isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
              }`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Logout Footer */}
      <div className="p-4 border-t border-slate-800">
        <button
          onClick={onLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all duration-200"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};
