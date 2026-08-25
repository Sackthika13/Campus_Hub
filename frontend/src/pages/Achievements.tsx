import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { Plus, Calendar, Trophy, Sparkles } from 'lucide-react';

interface Achievement {
  id: string;
  title: string;
  studentName: string;
  description: string;
  category: string;
  date: string;
}

export const Achievements: React.FC = () => {
  const { token } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  
  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [studentName, setStudentName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Hackathon winners');
  const [date, setDate] = useState('');
  const [formError, setFormError] = useState('');

  const fetchAchievements = useCallback(() => {
    if (!token) return;
    fetch(`${API_BASE}/achievements`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setAchievements(data);
        }
      })
      .catch(console.error);
  }, [token]);

  useEffect(() => {
    fetchAchievements();
  }, [fetchAchievements]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFormError('');

    if (!title || !studentName || !description || !category) {
      setFormError('Please fill out all required fields.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/achievements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title, studentName, description, category, date
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish achievement.');

      setAchievements(prev => [data, ...prev]);
      setShowAddForm(false);
      setTitle('');
      setStudentName('');
      setDescription('');
      setDate('');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const categories = ['Hackathon winners', 'Sports achievements', 'Publications', 'Certifications', 'Club awards'];

  const filteredAchievements = categoryFilter
    ? achievements.filter(ac => ac.category === categoryFilter)
    : achievements;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-amber-400 animate-pulse" />
            Student Achievement Wall
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Celebrating outstanding research papers, competitive coding trophies, sports tournaments, and club achievements.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 rounded-xl transition duration-200 shadow-md shadow-indigo-600/20 text-sm self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? 'Close Editor' : 'Publish Achievement'}
        </button>
      </div>

      {/* Add Achievement Form */}
      {showAddForm && (
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-xl max-w-2xl animate-slideDown">
          <h3 className="text-base font-bold text-white mb-4">Post Achievement Spotlight</h3>
          {formError && <p className="text-rose-400 text-xs mb-3">{formError}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Spotlight Title *</label>
                <input
                  type="text"
                  placeholder="e.g. 1st Place at ACM ICPC Regionals"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-755 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Student / Team Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Sanjay Kumar, Aditya Mohan"
                  value={studentName}
                  onChange={e => setStudentName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-755 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-755 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Award Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-755 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Award Summary / Description *</label>
              <textarea
                rows={4}
                placeholder="Give details about the award, organizing body, competitor counts, and details..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full bg-slate-900 border border-slate-755 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            <button type="submit" className="bg-indigo-600 text-white font-bold text-xs px-6 py-2.5 rounded-xl">
              Publish on Wall
            </button>
          </form>
        </div>
      )}

      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setCategoryFilter('')}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
            categoryFilter === ''
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
          }`}
        >
          All Achievements
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
              categoryFilter === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Display Wall Grid */}
      {filteredAchievements.length === 0 ? (
        <div className="text-center py-20 bg-slate-800 border border-slate-750 border-dashed rounded-3xl text-slate-500 text-sm">
          No achievements spotlighted in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAchievements.map(ac => (
            <div 
              key={ac.id} 
              className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between hover:border-amber-500/35 transition group"
            >
              {/* Decorative Corner Glow */}
              <div className="absolute top-0 right-0 h-16 w-16 bg-amber-500/10 rounded-bl-full pointer-events-none group-hover:bg-amber-500/20 transition duration-300" />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="bg-amber-500/10 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-500/20 uppercase tracking-wide">
                    {ac.category}
                  </span>
                  <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {ac.date}</span>
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-extrabold text-white text-base leading-snug group-hover:text-amber-300 transition">
                    {ac.title}
                  </h4>
                  <p className="text-xs text-indigo-400 font-semibold">{ac.studentName}</p>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed font-normal">
                  {ac.description}
                </p>
              </div>

              <div className="pt-6 border-t border-slate-700/40 mt-6 flex justify-end">
                <Trophy className="h-6 w-6 text-amber-500 animate-bounce" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
