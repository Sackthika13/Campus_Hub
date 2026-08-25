import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { Users, Plus, Target } from 'lucide-react';

interface Team {
  id: string;
  title: string;
  creatorId: string;
  creatorName: string;
  projectDescription: string;
  skillsNeeded: string[];
  members: string[]; // array of user IDs
  status: 'Open' | 'Closed';
  createdAt: string;
}

export const TeamFinder: React.FC = () => {
  const { token, user } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [skillsNeeded, setSkillsNeeded] = useState('');
  const [formError, setFormError] = useState('');

  const fetchTeams = useCallback(() => {
    if (!token) return;
    fetch(`${API_BASE}/teams`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setTeams(data);
        }
      })
      .catch(console.error);
  }, [token]);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFormError('');

    if (!title || !projectDescription || !skillsNeeded) {
      setFormError('Please fill out all required fields.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/teams`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          projectDescription,
          skillsNeeded
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to post teammate search.');

      setTeams(prev => [data, ...prev]);
      setShowAddForm(false);
      setTitle('');
      setProjectDescription('');
      setSkillsNeeded('');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const handleJoin = async (teamId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/teams/${teamId}/join`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to join team.');

      setTeams(prev => prev.map(t => t.id === teamId ? data : t));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const handleLeave = async (teamId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/teams/${teamId}/leave`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to leave team.');

      setTeams(prev => prev.map(t => t.id === teamId ? data : t));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Team Finder
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Build your hackathon squads, capstone project partnerships, or startup launch teams.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 rounded-xl transition duration-200 shadow-md shadow-indigo-600/20 text-sm self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? 'Close Editor' : 'Post Project Idea'}
        </button>
      </div>

      {/* Add Team Finder Form */}
      {showAddForm && (
        <div className="bg-slate-800 border border-indigo-500/10 p-6 rounded-2xl shadow-xl animate-slideDown">
          <h3 className="text-lg font-bold text-white mb-4">Post Project Idea & Look for Teammates</h3>
          {formError && <p className="text-rose-400 text-sm mb-4">{formError}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Project Idea Title / Hackathon Name *</label>
              <input
                type="text"
                placeholder="e.g. Smart India Hackathon - Drone Traffic Management"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Teammate Skills Needed (comma-separated) *</label>
              <input
                type="text"
                placeholder="e.g. React, Python, Embedded C++, Figma"
                value={skillsNeeded}
                onChange={e => setSkillsNeeded(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Project Concept & Description *</label>
              <textarea
                rows={4}
                placeholder="Detail what you plan to build, current progress, and how teammates can contribute..."
                value={projectDescription}
                onChange={e => setProjectDescription(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-6 py-3 rounded-xl transition duration-200 shadow-md"
            >
              Broadcast Idea
            </button>
          </form>
        </div>
      )}

      {/* Teams Grid */}
      {teams.length === 0 ? (
        <div className="text-center py-20 bg-slate-800 border border-dashed border-slate-700 rounded-3xl text-slate-500 text-sm">
          No teammate requests posted yet. Be the first to share an idea!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {teams.map(team => {
            const isCreator = team.creatorId === user?.id;
            const isMember = team.members.includes(user?.id || '');

            return (
              <div 
                key={team.id} 
                className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl flex flex-col justify-between hover:border-indigo-500/30 transition duration-200"
              >
                <div className="space-y-4">
                  {/* Status & Creator bar */}
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold text-indigo-400">
                      Idea by: {team.creatorName} {isCreator && '(You)'}
                    </span>
                    <span className="inline-flex px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold uppercase tracking-wider">
                      {team.status}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-white leading-snug">{team.title}</h3>

                  {/* Description */}
                  <p className="text-xs text-slate-400 leading-relaxed">{team.projectDescription}</p>

                  {/* Skills needed */}
                  <div className="space-y-2">
                    <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
                      Looking For Skills
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {team.skillsNeeded.map((skill, index) => (
                        <span 
                          key={index}
                          className="bg-slate-900 border border-slate-700 px-2 py-1 rounded text-[10px] text-slate-350"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Members count */}
                  <div className="flex items-center gap-2 text-xs text-slate-400 pt-3 border-t border-slate-700/50">
                    <Users className="h-4 w-4 text-indigo-400" />
                    <span>
                      {team.members.length} member{team.members.length > 1 ? 's' : ''} locked-in
                    </span>
                  </div>
                </div>

                <div className="pt-6 mt-auto">
                  {isCreator ? (
                    <div className="bg-slate-900 text-indigo-400 text-xs font-semibold py-2.5 rounded-xl border border-slate-750 flex items-center justify-center gap-2">
                      <Target className="h-4 w-4" />
                      <span>Project Creator Mode</span>
                    </div>
                  ) : isMember ? (
                    <button
                      onClick={() => handleLeave(team.id)}
                      className="w-full bg-rose-500/15 border border-rose-500/30 hover:bg-rose-500/25 hover:border-rose-500/50 text-xs font-bold py-2.5 rounded-xl transition duration-200 text-rose-350"
                    >
                      Leave Project Team
                    </button>
                  ) : (
                    <button
                      onClick={() => handleJoin(team.id)}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-xs font-bold py-2.5 rounded-xl text-white transition duration-200 shadow-md shadow-indigo-600/10"
                    >
                      Request to Join Team
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
