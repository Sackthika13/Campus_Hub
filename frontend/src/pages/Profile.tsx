import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import {
  User,
  Mail,
  Building,
  GraduationCap,
  Award,
  Briefcase,
  Plus,
  X,
  CheckCircle,
  Edit3,
  Save,
  Star,
  BookOpen,
  UserCheck
} from 'lucide-react';

export const Profile: React.FC = () => {
  const { user, token, updateUserLocal } = useAuth();
  const [newSkill, setNewSkill] = useState('');
  const [skillInput, setSkillInput] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [editName, setEditName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || '');

  if (!user) return null;

  const roleColors: Record<string, string> = {
    'Student': 'from-indigo-500 to-purple-600',
    'Faculty': 'from-emerald-500 to-teal-600',
    'Club Coordinator': 'from-amber-500 to-orange-600',
    'Admin': 'from-rose-500 to-pink-600'
  };

  const roleGradient = roleColors[user.role] || 'from-indigo-500 to-purple-600';

  const handleAddSkill = async () => {
    const trimmed = newSkill.trim();
    if (!trimmed || !token) return;
    if (user.skills.includes(trimmed)) {
      setNewSkill('');
      setSkillInput(false);
      return;
    }

    const updatedSkills = [...user.skills, trimmed];
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ skills: updatedSkills })
      });
      if (res.ok) {
        updateUserLocal({ skills: updatedSkills });
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
      }
    } catch (err) {
      console.error('Failed to save skill', err);
    } finally {
      setSaving(false);
      setNewSkill('');
      setSkillInput(false);
    }
  };

  const handleRemoveSkill = async (skill: string) => {
    if (!token) return;
    const updatedSkills = user.skills.filter(s => s !== skill);
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ skills: updatedSkills })
      });
      if (res.ok) {
        updateUserLocal({ skills: updatedSkills });
      }
    } catch (err) {
      console.error('Failed to remove skill', err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveName = async () => {
    if (!nameInput.trim() || !token) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: nameInput.trim() })
      });
      if (res.ok) {
        updateUserLocal({ name: nameInput.trim() });
        setEditName(false);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
      }
    } catch (err) {
      console.error('Failed to save name', err);
    } finally {
      setSaving(false);
    }
  };

  const initials = user.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const attendancePercent = user.attendance ?? 85;
  const assignmentsPercent = user.completedAssignments && user.totalAssignments
    ? Math.round((user.completedAssignments / user.totalAssignments) * 100)
    : 83;

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          My UniSphere Profile
        </span>
        {saveSuccess && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 animate-fadeIn">
            <CheckCircle className="h-3.5 w-3.5" /> Saved!
          </span>
        )}
      </div>

      {/* Profile Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-2xl">
        {/* Gradient accent top bar */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${roleGradient}`} />

        {/* Background glow blob */}
        <div className={`absolute top-0 right-0 h-64 w-64 bg-gradient-to-bl ${roleGradient} opacity-5 blur-3xl rounded-full -mr-16 -mt-16 pointer-events-none`} />

        <div className="p-8 flex flex-col md:flex-row gap-8 items-start md:items-center relative z-10">
          {/* Avatar */}
          <div className={`flex-shrink-0 h-24 w-24 rounded-3xl bg-gradient-to-br ${roleGradient} flex items-center justify-center shadow-xl`}>
            <span className="text-3xl font-black text-white tracking-tight">{initials}</span>
          </div>

          {/* Identity */}
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              {editName ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={e => setNameInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSaveName()}
                    className="bg-slate-800 border border-indigo-500/50 rounded-xl px-4 py-2 text-lg font-bold text-white focus:outline-none focus:border-indigo-400"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveName}
                    disabled={saving}
                    className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition"
                  >
                    <Save className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => { setEditName(false); setNameInput(user.name); }}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">{user.name}</h2>
                  <button
                    onClick={() => { setEditName(true); setNameInput(user.name); }}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition"
                    title="Edit name"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                </div>
              )}
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${roleGradient} text-white shadow-md`}>
                {user.role}
              </span>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
              <span className="flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-indigo-400" />
                {user.email}
              </span>
              <span className="flex items-center gap-1.5">
                <Building className="h-4 w-4 text-purple-400" />
                {user.department}
              </span>
              {user.year && (
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-sky-400" />
                  {user.year}
                </span>
              )}
              {user.clubName && (
                <span className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 text-amber-400" />
                  {user.clubName}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid (for Students) */}
      {user.role === 'Student' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Attendance */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-widest">
                <UserCheck className="h-4 w-4 text-emerald-400" />
                Attendance
              </div>
              <span className={`text-lg font-black ${attendancePercent >= 75 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {attendancePercent}%
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${attendancePercent >= 75 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : 'bg-gradient-to-r from-rose-500 to-pink-400'}`}
                style={{ width: `${attendancePercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">{attendancePercent >= 75 ? 'Above mandatory 75% limit ✓' : 'Below mandatory threshold!'}</p>
          </div>

          {/* Assignments */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-widest">
                <BookOpen className="h-4 w-4 text-indigo-400" />
                Assignments
              </div>
              <span className="text-lg font-black text-white">
                {user.completedAssignments ?? 10}<span className="text-sm font-normal text-slate-500">/{user.totalAssignments ?? 12}</span>
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                style={{ width: `${assignmentsPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">{assignmentsPercent}% submission rate this semester</p>
          </div>

          {/* Skills Count */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-widest">
                <Briefcase className="h-4 w-4 text-purple-400" />
                Endorsed Skills
              </div>
              <span className="text-lg font-black text-purple-400">{user.skills.length}</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all"
                style={{ width: `${Math.min(100, user.skills.length * 10)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">Add more skills to improve team finder matches</p>
          </div>
        </div>
      )}

      {/* Two-column layout: Skills + Certificates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Skills Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-purple-400" />
              <h3 className="text-base font-bold text-white">Technical Skills</h3>
            </div>
            <button
              onClick={() => setSkillInput(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 px-3 py-1.5 rounded-xl hover:bg-indigo-500/10 border border-indigo-500/20 transition"
            >
              <Plus className="h-3.5 w-3.5" /> Add Skill
            </button>
          </div>

          {/* Skill chips */}
          <div className="flex flex-wrap gap-2">
            {user.skills.map(skill => (
              <div
                key={skill}
                className="group flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold"
              >
                {skill}
                <button
                  onClick={() => handleRemoveSkill(skill)}
                  className="opacity-0 group-hover:opacity-100 transition text-indigo-400 hover:text-rose-400 ml-0.5"
                  title="Remove skill"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {user.skills.length === 0 && (
              <p className="text-xs text-slate-500">No skills listed yet. Add your first skill above!</p>
            )}
          </div>

          {/* Add Skill Input */}
          {skillInput && (
            <div className="flex items-center gap-2 animate-slideDown">
              <input
                type="text"
                placeholder="e.g. Python, Figma, IoT..."
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddSkill()}
                className="flex-1 bg-slate-950 border border-indigo-500/40 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-indigo-400 placeholder-slate-500"
                autoFocus
              />
              <button
                onClick={handleAddSkill}
                disabled={saving || !newSkill.trim()}
                className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition disabled:opacity-50"
              >
                {saving ? '...' : 'Add'}
              </button>
              <button
                onClick={() => { setSkillInput(false); setNewSkill(''); }}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 transition"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Certificates Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">Certificates & Awards</h3>
          </div>

          <div className="space-y-3">
            {(user.certificates && user.certificates.length > 0) ? (
              user.certificates.map((cert, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3 bg-slate-950/80 rounded-2xl border border-slate-800"
                >
                  <div className="h-8 w-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                    <Award className="h-4 w-4 text-amber-400" />
                  </div>
                  <span className="text-xs font-semibold text-slate-200">{cert}</span>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Award className="h-10 w-10 text-slate-700 mx-auto mb-2" />
                <p className="text-xs text-slate-500">No certificates yet. Participate in hackathons<br />and competitions to earn them!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Account Info Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <User className="h-5 w-5 text-slate-400" />
          <h3 className="text-base font-bold text-white">Account Information</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Email Address</p>
            <p className="text-white font-medium">{user.email}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Platform Role</p>
            <p className={`font-bold bg-gradient-to-r ${roleGradient} bg-clip-text text-transparent`}>{user.role}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Department</p>
            <p className="text-white font-medium">{user.department}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
