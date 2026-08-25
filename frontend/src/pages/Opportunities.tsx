import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { Search, Plus, Filter, ExternalLink, Calendar, BookOpen } from 'lucide-react';

interface Opportunity {
  id: string;
  title: string;
  type: string;
  company: string;
  department: string;
  yearRequirement: string;
  description: string;
  link: string;
  createdAt: string;
}

export const Opportunities: React.FC = () => {
  const { token, user } = useAuth();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Internship');
  const [company, setCompany] = useState('');
  const [department, setDepartment] = useState('All Departments');
  const [yearRequirement, setYearRequirement] = useState('All Years');
  const [description, setDescription] = useState('');
  const [link, setLink] = useState('');
  const [formError, setFormError] = useState('');

  const fetchOpportunities = useCallback(() => {
    if (!token) return;
    const url = new URL(`${API_BASE}/opportunities`);
    if (typeFilter) url.searchParams.append('type', typeFilter);
    if (searchQuery) url.searchParams.append('search', searchQuery);

    fetch(url.toString(), {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          // Sort newest first
          data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setOpportunities(data);
        }
      })
      .catch(console.error);
  }, [token, typeFilter, searchQuery]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFormError('');

    if (!title || !company || !description) {
      setFormError('Please fill out all required fields.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/opportunities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title, type, company, department, yearRequirement, description, link
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit opportunity.');

      setOpportunities(prev => [data, ...prev]);
      setShowAddForm(false);
      // Reset form
      setTitle('');
      setCompany('');
      setDescription('');
      setLink('');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const isManagement = user?.role === 'Admin' || user?.role === 'Faculty' || user?.role === 'Club Coordinator';

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Opportunity Board
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Discover internships, hackathons, research positions, and college workshops.
          </p>
        </div>
        {isManagement && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 rounded-xl transition duration-200 shadow-md shadow-indigo-600/20 text-sm self-start md:self-auto"
          >
            <Plus className="h-4 w-4" />
            {showAddForm ? 'Close Editor' : 'Post Opportunity'}
          </button>
        )}
      </div>

      {/* Add Opportunity Form */}
      {showAddForm && (
        <div className="bg-slate-800 border border-indigo-500/10 p-6 rounded-2xl shadow-xl animate-slideDown">
          <h3 className="text-lg font-bold text-white mb-4">Post New Opportunity</h3>
          {formError && <p className="text-rose-400 text-sm mb-4">{formError}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Opportunity Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Associate Front-End Intern"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Company / Organization *</label>
                <input
                  type="text"
                  placeholder="e.g. Microsoft India"
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Opportunity Type *</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Internship">Internship</option>
                  <option value="Hackathon">Hackathon</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Competitions">Competition</option>
                  <option value="Scholarships">Scholarship</option>
                  <option value="Research opportunity">Research Opportunity</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Department Scope</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science / IT"
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Year Scope</label>
                <input
                  type="text"
                  placeholder="e.g. 3rd & 4th Year"
                  value={yearRequirement}
                  onChange={e => setYearRequirement(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Apply URL / Portal Link</label>
                <input
                  type="url"
                  placeholder="e.g. https://careers.microsoft.com/jobs"
                  value={link}
                  onChange={e => setLink(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Description *</label>
                <textarea
                  rows={4}
                  placeholder="Explain roles, requirements, timeline, stipends..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-6 py-3 rounded-xl transition duration-200 shadow-md"
            >
              Publish Board Item
            </button>
          </form>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-slate-800 border border-slate-700/60 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-4 top-3 h-5 w-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search keywords, companies, or titles..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-12 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Filter Dropdown */}
        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-initial">
            <Filter className="absolute left-3.5 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="w-full md:w-48 bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 appearance-none"
            >
              <option value="">All Categories</option>
              <option value="Internship">Internship</option>
              <option value="Hackathon">Hackathon</option>
              <option value="Workshop">Workshop</option>
              <option value="Competitions">Competition</option>
              <option value="Scholarships">Scholarship</option>
              <option value="Research opportunity">Research Opportunity</option>
            </select>
          </div>
        </div>
      </div>

      {/* Opportunity Grid */}
      {opportunities.length === 0 ? (
        <div className="text-center py-20 bg-slate-800 border border-dashed border-slate-700 rounded-3xl text-slate-500 text-sm">
          No matching opportunities found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
          {opportunities.map(op => (
            <div 
              key={op.id} 
              className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl flex flex-col justify-between hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/5 transition duration-200 group"
            >
              <div className="space-y-4">
                {/* Upper tags */}
                <div className="flex items-center justify-between">
                  <span className="inline-flex px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wide">
                    {op.type}
                  </span>
                  <span className="text-[10px] text-slate-500 font-semibold">
                    {new Date(op.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-bold text-white leading-snug group-hover:text-indigo-300 transition">
                    {op.title}
                  </h4>
                  <p className="text-xs text-slate-400 font-medium mt-1">{op.company}</p>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                  {op.description}
                </p>

                <div className="space-y-2 pt-2 border-t border-slate-700/50">
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <BookOpen className="h-3.5 w-3.5 text-slate-500" />
                    <span>{op.department}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    <span>{op.yearRequirement}</span>
                  </div>
                </div>
              </div>

              <div className="pt-5 mt-auto">
                {op.link ? (
                  <a
                    href={op.link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 w-full bg-slate-900 border border-slate-700/80 hover:bg-indigo-600 hover:border-transparent text-xs text-slate-300 hover:text-white font-bold py-2.5 rounded-xl transition duration-200"
                  >
                    <span>Apply / Details</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <button
                    disabled
                    className="w-full bg-slate-900/50 text-slate-500 text-xs font-semibold py-2.5 rounded-xl border border-slate-800 cursor-not-allowed"
                  >
                    On-Campus Apply
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
