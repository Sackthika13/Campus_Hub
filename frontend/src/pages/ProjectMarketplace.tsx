import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { ExternalLink, ThumbsUp, MessageSquare, Plus, FolderGit } from 'lucide-react';

interface Comment {
  id: string;
  userName: string;
  text: string;
  createdAt: string;
}

interface Project {
  id: string;
  title: string;
  description: string;
  studentId: string;
  studentName: string;
  category: string;
  githubUrl: string;
  liveUrl: string;
  likes: string[]; // list of user ids
  comments: Comment[];
  createdAt: string;
}

export const ProjectMarketplace: React.FC = () => {
  const { token, user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  
  // New Project Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Full Stack Development');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [formError, setFormError] = useState('');

  // Comment fields keyed by projectId
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});

  const fetchProjects = useCallback(() => {
    if (!token) return;
    fetch(`${API_BASE}/projects`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setProjects(data);
        }
      })
      .catch(console.error);
  }, [token]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFormError('');

    if (!title || !description || !category) {
      setFormError('Please fill out all required fields.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title, description, category, githubUrl, liveUrl
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to share project.');

      setProjects(prev => [data, ...prev]);
      setShowAddForm(false);
      // Reset Form
      setTitle('');
      setDescription('');
      setGithubUrl('');
      setLiveUrl('');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const handleLike = async (projectId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/projects/${projectId}/like`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setProjects(prev => prev.map(p => p.id === projectId ? data : p));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e: React.FormEvent, projectId: string) => {
    e.preventDefault();
    const commentText = commentInputs[projectId];
    if (!commentText || !token) return;

    try {
      const res = await fetch(`${API_BASE}/projects/${projectId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text: commentText })
      });
      const data = await res.json();
      if (res.ok) {
        setProjects(prev => prev.map(p => p.id === projectId ? data : p));
        setCommentInputs(prev => ({ ...prev, [projectId]: '' }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentChange = (projectId: string, text: string) => {
    setCommentInputs(prev => ({ ...prev, [projectId]: text }));
  };

  const filteredProjects = categoryFilter
    ? projects.filter(p => p.category === categoryFilter)
    : projects;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Project Marketplace
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Showcase your open source work, capstone systems, or research papers and get feedback.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 rounded-xl transition duration-200 shadow-md shadow-indigo-600/20 text-sm self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? 'Close Editor' : 'Publish Project'}
        </button>
      </div>

      {/* Add Project Form */}
      {showAddForm && (
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-xl max-w-2xl animate-slideDown">
          <h3 className="text-base font-bold text-white mb-4">Showcase New Project</h3>
          {formError && <p className="text-rose-400 text-xs mb-3">{formError}</p>}
          <form onSubmit={handleSubmitProject} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Project Title *</label>
                <input
                  type="text"
                  placeholder="e.g. UniSphere System"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Full Stack Development">Full Stack Development</option>
                  <option value="Machine Learning / AI">Machine Learning / AI</option>
                  <option value="IoT & Hardware">IoT & Hardware</option>
                  <option value="Android/iOS Apps">Android/iOS Apps</option>
                  <option value="Research Papers">Research Papers</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">GitHub Repo URL</label>
                <input
                  type="url"
                  placeholder="e.g. https://github.com/profile/repo"
                  value={githubUrl}
                  onChange={e => setGithubUrl(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Live Demo / Paper Link</label>
                <input
                  type="url"
                  placeholder="e.g. https://unisphere.vercel.app"
                  value={liveUrl}
                  onChange={e => setLiveUrl(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Project Summary *</label>
              <textarea
                rows={4}
                placeholder="Give a summary of tech stacks used, key capabilities, and collaboration goals..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            <button type="submit" className="bg-indigo-600 text-white font-bold text-xs px-6 py-2.5 rounded-xl">
              Publish Project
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
              : 'bg-slate-800 text-slate-450 hover:bg-slate-750'
          }`}
        >
          All Projects
        </button>
        {['Full Stack Development', 'Machine Learning / AI', 'IoT & Hardware', 'Android/iOS Apps', 'Research Papers'].map(cat => (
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

      {/* Projects Display Feed */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-20 bg-slate-800 border border-slate-700/60 border-dashed rounded-3xl text-slate-500 text-sm">
          No projects listed for this category yet.
        </div>
      ) : (
        <div className="space-y-6">
          {filteredProjects.map(proj => {
            const hasLiked = proj.likes.includes(user?.id || '');

            return (
              <div key={proj.id} className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl shadow-sm space-y-6">
                
                {/* Creator Header */}
                <div className="flex items-center justify-between border-b border-slate-700/50 pb-4">
                  <div className="space-y-1">
                    <span className="bg-indigo-500/10 text-indigo-400 text-[10px] font-bold px-2 py-0.5 rounded border border-indigo-500/20 uppercase">
                      {proj.category}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1.5">{proj.title}</h3>
                    <p className="text-xs text-slate-400">Published by {proj.studentName}</p>
                  </div>
                  
                  {/* Links */}
                  <div className="flex items-center gap-3">
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 bg-slate-900 border border-slate-700/80 rounded-xl hover:bg-indigo-600 transition text-slate-450 hover:text-white"
                        title="GitHub Repository"
                      >
                        <FolderGit className="h-4 w-4" />
                      </a>
                    )}
                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 bg-slate-900 border border-slate-700/80 rounded-xl hover:bg-indigo-600 transition text-slate-450 hover:text-white"
                        title="Live Demo"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-350 leading-relaxed font-normal">{proj.description}</p>

                {/* Interactions Row */}
                <div className="flex items-center gap-6 text-xs text-slate-400 border-y border-slate-700/50 py-3">
                  <button 
                    onClick={() => handleLike(proj.id)}
                    className={`flex items-center gap-1.5 transition ${
                      hasLiked ? 'text-indigo-400 font-bold' : 'hover:text-slate-200'
                    }`}
                  >
                    <ThumbsUp className={`h-4 w-4 ${hasLiked ? 'fill-indigo-400' : ''}`} />
                    <span>{proj.likes.length} Likes</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <MessageSquare className="h-4 w-4" />
                    <span>{proj.comments.length} Comments</span>
                  </div>
                </div>

                {/* Comments Section */}
                <div className="space-y-4">
                  {proj.comments.length > 0 && (
                    <div className="space-y-3 bg-slate-900/40 p-4 rounded-xl max-h-[220px] overflow-y-auto">
                      {proj.comments.map(c => (
                        <div key={c.id} className="text-xs space-y-1">
                          <div className="flex items-center justify-between text-slate-500">
                            <span className="font-semibold text-slate-350">{c.userName}</span>
                            <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-slate-400 leading-relaxed">{c.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Comment Form */}
                  <form onSubmit={(e) => handleAddComment(e, proj.id)} className="flex items-center gap-3">
                    <input
                      type="text"
                      placeholder="Ask a question or offer cooperation..."
                      value={commentInputs[proj.id] || ''}
                      onChange={e => handleCommentChange(proj.id, e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition"
                    >
                      Comment
                    </button>
                  </form>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
