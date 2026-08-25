import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { CheckCircle, AlertTriangle, Plus, Search, ArrowDown } from 'lucide-react';

interface Resource {
  id: string;
  title: string;
  category: string;
  department: string;
  fileName: string;
  fileUrl: string;
  uploadedBy: string;
  uploaderName: string;
  verified: boolean;
  verifiedBy: string;
  createdAt: string;
}

export const ResourceSharing: React.FC = () => {
  const { token, user } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Notes');
  const [department, setDepartment] = useState('Computer Science');
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [formError, setFormError] = useState('');

  const fetchResources = useCallback(() => {
    if (!token) return;
    fetch(`${API_BASE}/resources`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setResources(data);
        }
      })
      .catch(console.error);
  }, [token]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFormError('');

    if (!title || !category || !department || !fileName) {
      setFormError('Please fill out all required fields.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/resources`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title, category, department, fileName, fileUrl
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to share resource.');

      setResources(prev => [data, ...prev]);
      setShowAddForm(false);
      // Reset Form
      setTitle('');
      setFileName('');
      setFileUrl('');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const handleVerify = async (resourceId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/resources/${resourceId}/verify`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setResources(prev => prev.map(r => r.id === resourceId ? data : r));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const isFaculty = user?.role === 'Faculty' || user?.role === 'Admin';

  const filteredResources = resources.filter(res => {
    const matchesCategory = categoryFilter ? res.category === categoryFilter : true;
    const matchesSearch = searchQuery
      ? res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.department.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Academic Resources
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Access lecture notes, past exam papers, laboratory manuals, and digital textbooks verified by faculty.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 rounded-xl transition duration-200 shadow-md shadow-indigo-600/20 text-sm self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? 'Close Editor' : 'Upload Study Material'}
        </button>
      </div>

      {/* Upload Form */}
      {showAddForm && (
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-xl max-w-2xl animate-slideDown">
          <h3 className="text-base font-bold text-white mb-4">Share Academic Resource</h3>
          {formError && <p className="text-rose-400 text-xs mb-3">{formError}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Resource Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Unit 3 Compiler Design Slides"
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
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                >
                  <option value="Notes">Lecture Notes</option>
                  <option value="Previous question papers">Previous Question Papers</option>
                  <option value="Lab manuals">Lab Manuals</option>
                  <option value="E-books">E-Books / Reference Textbooks</option>
                  <option value="Video lectures">Video Lecture Links</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Department Relevance *</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science or Mechanical"
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">File Name (with extension) *</label>
                <input
                  type="text"
                  placeholder="e.g. CompilerDesign_Unit3.pdf"
                  value={fileName}
                  onChange={e => setFileName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Cloud / Shared File URL (Google Drive, Dropbox, etc.)</label>
              <input
                type="text"
                placeholder="e.g. https://drive.google.com/file/d/..."
                value={fileUrl}
                onChange={e => setFileUrl(e.target.value)}
                className="w-full bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            <button type="submit" className="bg-indigo-600 text-white font-bold text-xs px-6 py-2.5 rounded-xl">
              Publish Resource
            </button>
          </form>
        </div>
      )}

      {/* Filters & Search */}
      <div className="bg-slate-800 border border-slate-700/60 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-4 top-3 h-5 w-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search notes, textbooks, departments..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-12 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none"
          />
        </div>

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="w-full md:w-56 bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
        >
          <option value="">All Resource Categories</option>
          <option value="Notes">Lecture Notes</option>
          <option value="Previous question papers">Previous Question Papers</option>
          <option value="Lab manuals">Lab Manuals</option>
          <option value="E-books">E-Books</option>
          <option value="Video lectures">Video Lectures</option>
        </select>
      </div>

      {/* Grid List */}
      {filteredResources.length === 0 ? (
        <div className="text-center py-20 bg-slate-800 border border-dashed border-slate-700 rounded-3xl text-slate-500 text-sm">
          No resources found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map(res => (
            <div 
              key={res.id} 
              className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl flex flex-col justify-between hover:border-slate-600 transition"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="bg-indigo-500/10 text-indigo-400 text-[10px] font-bold px-2 py-0.5 rounded border border-indigo-500/20 uppercase tracking-wide">
                    {res.category}
                  </span>
                  <span className="text-[10px] text-slate-550 font-semibold">{res.department}</span>
                </div>

                <div className="space-y-1">
                  <h4 className="font-bold text-white text-base leading-snug truncate" title={res.title}>
                    {res.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-medium truncate italic">{res.fileName}</p>
                </div>

                {/* Verification Box */}
                {res.verified ? (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 shrink-0" />
                    <div className="text-[10px]">
                      <span className="font-bold block">Verified Resource</span>
                      <span className="text-slate-450 block">By: {res.verifiedBy}</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 p-3 rounded-xl flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <div className="text-[10px]">
                        <span className="font-bold block">Unverified upload</span>
                        <span className="text-slate-450 block">Pending faculty check</span>
                      </div>
                    </div>
                    {isFaculty && (
                      <button
                        onClick={() => handleVerify(res.id)}
                        className="bg-amber-500 text-slate-900 text-[10px] font-extrabold px-2.5 py-1 rounded transition hover:bg-amber-400"
                      >
                        Verify
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Action footer */}
              <div className="pt-5 border-t border-slate-700/50 mt-5 flex items-center justify-between">
                <span className="text-[9px] text-slate-500">
                  Uploaded by: {res.uploaderName}
                </span>
                <a
                  href={res.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 bg-slate-900 hover:bg-indigo-600 text-xs text-slate-350 hover:text-white font-bold px-3 py-2 rounded-xl border border-slate-700/80 hover:border-transparent transition"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                  <span>Download</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
