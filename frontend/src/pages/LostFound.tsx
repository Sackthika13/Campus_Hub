import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { Plus, MapPin, Phone, HelpCircle, CheckCircle } from 'lucide-react';

interface Report {
  id: string;
  title: string;
  type: 'Lost' | 'Found';
  location: string;
  date: string;
  photo: string;
  contactInfo: string;
  reportedBy: string;
  reportedByName: string;
  resolved: boolean;
}

export const LostFound: React.FC = () => {
  const { token, user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [filterType, setFilterType] = useState('');
  
  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'Lost' | 'Found'>('Lost');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [photo, setPhoto] = useState('');
  const [formError, setFormError] = useState('');

  const fetchReports = useCallback(() => {
    if (!token) return;
    fetch(`${API_BASE}/lostfound`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setReports(data);
        }
      })
      .catch(console.error);
  }, [token]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFormError('');

    if (!title || !type || !location || !date || !contactInfo) {
      setFormError('Please fill out all required fields.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/lostfound`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title, type, location, date, contactInfo, photo
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit report.');

      setReports(prev => [data, ...prev]);
      setShowAddForm(false);
      setTitle('');
      setLocation('');
      setDate('');
      setContactInfo('');
      setPhoto('');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const handleResolve = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/lostfound/${id}/resolve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setReports(prev => prev.map(r => r.id === id ? data : r));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredReports = filterType
    ? reports.filter(r => r.type === filterType)
    : reports;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Lost & Found Board
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Report lost devices, bags, chargers, or wallets, and claim items found by other campus peers.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 rounded-xl transition duration-200 shadow-md shadow-indigo-600/20 text-sm self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? 'Close Editor' : 'Submit Notice'}
        </button>
      </div>

      {/* Add Report Form */}
      {showAddForm && (
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-xl max-w-2xl animate-slideDown">
          <h3 className="text-base font-bold text-white mb-4">Post Lost & Found Notice</h3>
          {formError && <p className="text-rose-400 text-xs mb-3">{formError}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Item Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Red HP Laptop Charger"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-755 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Notice Type *</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as 'Lost' | 'Found')}
                  className="w-full bg-slate-900 border border-slate-755 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                >
                  <option value="Lost">Lost</option>
                  <option value="Found">Found</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Location (Labs/Library/etc.) *</label>
                <input
                  type="text"
                  placeholder="e.g. Central Library, 2nd Floor desk"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-755 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Date *</label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-755 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Contact Info / Phone Number *</label>
                <input
                  type="text"
                  placeholder="e.g. 9876543210 or Library front office"
                  value={contactInfo}
                  onChange={e => setContactInfo(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-755 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Photo Reference URL (Optional)</label>
                <input
                  type="url"
                  placeholder="e.g. https://imagehost.com/myphoto.jpg"
                  value={photo}
                  onChange={e => setPhoto(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-755 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>
            </div>

            <button type="submit" className="bg-indigo-600 text-white font-bold text-xs px-6 py-2.5 rounded-xl">
              Post Notice
            </button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2">
        <button
          onClick={() => setFilterType('')}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
            filterType === ''
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-800 text-slate-450 hover:bg-slate-750'
          }`}
        >
          All Postings
        </button>
        <button
          onClick={() => setFilterType('Lost')}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
            filterType === 'Lost'
              ? 'bg-rose-600 text-white'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
          }`}
        >
          Lost Items
        </button>
        <button
          onClick={() => setFilterType('Found')}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
            filterType === 'Found'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
          }`}
        >
          Found Items
        </button>
      </div>

      {/* Grid listing */}
      {filteredReports.length === 0 ? (
        <div className="text-center py-20 bg-slate-800 border border-slate-700/60 border-dashed rounded-3xl text-slate-500 text-sm">
          No notices found on the lost & found board.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map(rep => {
            const isReporter = rep.reportedBy === user?.id || user?.role === 'Admin';
            
            return (
              <div 
                key={rep.id} 
                className={`bg-slate-800 border p-6 rounded-2xl flex flex-col justify-between hover:shadow-lg transition duration-200 ${
                  rep.resolved ? 'border-slate-800 opacity-60' : 'border-slate-700/60 hover:border-indigo-500/30'
                }`}
              >
                <div className="space-y-4">
                  {/* Status header */}
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex px-2.5 py-1 rounded-lg text-[10px] font-bold border uppercase tracking-wider ${
                      rep.type === 'Lost' 
                        ? 'bg-rose-500/10 text-rose-450 border-rose-500/20' 
                        : 'bg-emerald-500/10 text-emerald-450 border-emerald-500/20'
                    }`}>
                      {rep.type}
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold">{rep.date}</span>
                  </div>

                  {/* Title & Reporter */}
                  <div>
                    <h4 className="font-extrabold text-white text-base leading-snug">{rep.title}</h4>
                    <p className="text-[10px] text-slate-500 font-semibold mt-1">Reported by: {rep.reportedByName}</p>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 pt-3 border-t border-slate-700/40 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-slate-500 shrink-0" />
                      <span>{rep.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-slate-500 shrink-0" />
                      <span>{rep.contactInfo}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Resolution Toggle */}
                <div className="pt-6 border-t border-slate-700/40 mt-6 flex items-center justify-between">
                  {rep.resolved ? (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
                      <CheckCircle className="h-4 w-4" /> Resolved / Reclaimed
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium">
                      <HelpCircle className="h-4 w-4" /> Active Notice
                    </div>
                  )}

                  {isReporter && !rep.resolved && (
                    <button
                      onClick={() => handleResolve(rep.id)}
                      className="bg-indigo-600/20 hover:bg-indigo-600 text-indigo-400 hover:text-white text-[10px] font-bold px-3 py-1.5 rounded-lg border border-indigo-500/20 hover:border-transparent transition"
                    >
                      Mark Resolved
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
