import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, Sparkles } from 'lucide-react';

export const Auth: React.FC = () => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'Student' | 'Faculty' | 'Club Coordinator' | 'Admin'>('Student');
  const [department, setDepartment] = useState('Computer Science');
  const [year, setYear] = useState('3rd Year');
  const [clubName, setClubName] = useState('');
  const [skills, setSkills] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        if (!email || !password) {
          throw new Error('Please fill in all fields.');
        }
        await login(email, password);
      } else {
        if (!email || !password || !name || !department) {
          throw new Error('Please fill in all required fields.');
        }
        const skillsArray = skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : [];
        await register({
          name,
          email,
          password,
          role,
          department,
          year: role === 'Student' ? year : undefined,
          clubName: role === 'Club Coordinator' ? clubName : undefined,
          skills: skillsArray
        });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      {/* Background Decorative Blobs */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-indigo-650/15 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-purple-650/10 blur-[120px] pointer-events-none" />

      {/* Auth Container */}
      <div className="w-full max-w-lg bg-slate-900/60 border border-slate-800 backdrop-blur-md rounded-3xl p-8 shadow-2xl relative z-10 space-y-6">
        
        {/* Brand Logo Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/10 text-indigo-400 border border-indigo-500/20">
            <Sparkles className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent tracking-tight">
            UniSphere
          </h1>
          <p className="text-slate-400 text-xs tracking-wide uppercase font-semibold">
            {isLogin ? 'Sign In to Your Campus' : 'Create UniSphere Profile'}
          </p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs px-4 py-3 rounded-xl font-medium text-center">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {!isLogin && (
            <>
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Sanjay Kumar"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Role Selection Tabs */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Registering As</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-850">
                  {(['Student', 'Faculty', 'Club Coordinator', 'Admin'] as const).map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`py-1.5 rounded-lg text-xs font-medium transition ${
                        role === r 
                          ? 'bg-indigo-600 text-white' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {r === 'Club Coordinator' ? 'Club Lead' : r}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Email & Password */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Campus Email Address *</label>
              <input
                type="email"
                placeholder="e.g. sanjay@campus.edu"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Password *</label>
              <input
                type="password"
                placeholder="Enter password..."
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {!isLogin && (
            <>
              {/* Conditional Fields based on Role */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Department *</label>
                  <input
                    type="text"
                    placeholder="e.g. Computer Science"
                    value={department}
                    onChange={e => setDepartment(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>

                {role === 'Student' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Year of Study</label>
                    <select
                      value={year}
                      onChange={e => setYear(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                    >
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year">4th Year</option>
                    </select>
                  </div>
                )}

                {role === 'Club Coordinator' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Club Name Associated *</label>
                    <input
                      type="text"
                      placeholder="e.g. Coding Club"
                      value={clubName}
                      onChange={e => setClubName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Skills */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Skills (comma-separated, e.g. React, C++, Figma)</label>
                <input
                  type="text"
                  placeholder="React, TypeScript, Embedded C++"
                  value={skills}
                  onChange={e => setSkills(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>
            </>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition duration-200 shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 mt-6 text-sm"
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isLogin ? (
              <>
                <LogIn className="h-4 w-4" /> Sign In
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" /> Create Profile
              </>
            )}
          </button>
        </form>

        {/* Toggle link */}
        <div className="text-center pt-2">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            {isLogin 
              ? "New to UniSphere? Create a student or faculty profile" 
              : "Already have a profile? Sign in here"
            }
          </button>
        </div>

      </div>
    </div>
  );
};
