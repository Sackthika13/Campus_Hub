import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { 
  Headphones, 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Users, 
  Sparkles, 
  Plus, 
  Search, 
  BookOpen, 
  Flame, 
  CheckCircle2
} from 'lucide-react';

interface StudyRoom {
  id: string;
  title: string;
  topic: string;
  hostName: string;
  hostId: string;
  maxMembers: number;
  members: string[];
  soundscape: string;
  status: string;
}

export const StudyHub: React.FC = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<StudyRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Pomodoro State
  const [timerMode, setTimerMode] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);

  // Audio Ambient State
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  // Create Room Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newMax, setNewMax] = useState(6);
  const [newSoundscape, setNewSoundscape] = useState('Library Rain');

  const fetchRooms = async () => {
    try {
      const res = await fetch(`${API_BASE}/studyrooms`);
      if (res.ok) {
        const data = await res.json();
        setRooms(data);
      }
    } catch (err) {
      console.error('Error fetching study rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // Timer Effect
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      if (timerMode === 'focus') {
        setCompletedSessions(prev => prev + 1);
        alert('🎉 Focus session completed! Great job! Take a short break.');
      } else {
        alert('⏰ Break is over! Ready to lock back in?');
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, timerMode]);

  const setMode = (mode: 'focus' | 'shortBreak' | 'longBreak') => {
    setTimerMode(mode);
    setIsRunning(false);
    if (mode === 'focus') setTimeLeft(25 * 60);
    if (mode === 'shortBreak') setTimeLeft(5 * 60);
    if (mode === 'longBreak') setTimeLeft(15 * 60);
  };

  const toggleTimer = () => setIsRunning(!isRunning);
  const resetTimer = () => {
    setIsRunning(false);
    setMode(timerMode);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Ambient Web Audio Synthesizer
  const toggleSoundscape = (name: string) => {
    if (activeSound === name) {
      stopAmbientSound();
      setActiveSound(null);
    } else {
      stopAmbientSound();
      startAmbientSound(name);
      setActiveSound(name);
    }
  };

  const startAmbientSound = (type: string) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);

      // Synthesize custom white/pink noise for ambient atmosphere
      for (let i = 0; i < bufferSize; i++) {
        if (type.includes('Rain')) {
          output[i] = (Math.random() * 2 - 1) * 0.15;
        } else if (type.includes('Lofi') || type.includes('Cyber')) {
          output[i] = Math.sin(i * 0.01) * 0.1 + (Math.random() * 0.05);
        } else {
          output[i] = (Math.random() * 2 - 1) * 0.08;
        }
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = type.includes('Rain') ? 'lowpass' : 'bandpass';
      filter.frequency.value = type.includes('Rain') ? 800 : 400;

      const gain = ctx.createGain();
      gain.gain.value = 0.2;

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      whiteNoise.start();
      noiseNodeRef.current = whiteNoise;
    } catch (err) {
      console.error("Audio Synthesis unsupported or blocked:", err);
    }
  };

  const stopAmbientSound = () => {
    if (noiseNodeRef.current) {
      try {
        (noiseNodeRef.current as AudioBufferSourceNode).stop();
      } catch (e) {
        console.warn(e);
      }
      noiseNodeRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
  };

  // Toggle Join Room
  const handleToggleJoin = async (roomId: string) => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/studyrooms/${roomId}/toggle-join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (res.ok) {
        const updated = await res.json();
        setRooms(prev => prev.map(r => r.id === updated.id ? updated : r));
      }
    } catch (err) {
      console.error('Error toggling join room:', err);
    }
  };

  // Create Room
  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTitle || !newTopic) return;

    try {
      const res = await fetch(`${API_BASE}/studyrooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          topic: newTopic,
          hostName: user.name,
          hostId: user.id,
          maxMembers: newMax,
          soundscape: newSoundscape
        })
      });
      if (res.ok) {
        const created = await res.json();
        setRooms(prev => [created, ...prev]);
        setIsModalOpen(false);
        setNewTitle('');
        setNewTopic('');
      }
    } catch (err) {
      console.error('Error creating study room:', err);
    }
  };

  const filteredRooms = rooms.filter(r => 
    r.title.toLowerCase().includes(search.toLowerCase()) || 
    r.topic.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 p-8 rounded-3xl border border-indigo-500/20 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold border border-indigo-500/30">
            <Headphones className="h-3.5 w-3.5 animate-pulse" /> Virtual Co-Working & Deep Work
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Study Hub & Ambient Focus Lounge
          </h1>
          <p className="text-slate-300 text-sm max-w-xl">
            Join virtual study rooms, lock into customizable Pomodoro sessions, and listen to synthesized ambient soundscapes with fellow campus peers.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-sm hover:from-indigo-600 hover:to-purple-700 transition shadow-lg shadow-indigo-600/30 shrink-0 z-10"
        >
          <Plus className="h-5 w-5" /> Host Study Room
        </button>
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Grid: Pomodoro + Soundscapes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Interactive Pomodoro Timer (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-3xl p-8 backdrop-blur flex flex-col items-center justify-center relative overflow-hidden shadow-xl">
          <div className="flex items-center gap-2 mb-6 bg-slate-800/80 p-1.5 rounded-2xl border border-slate-700">
            <button
              onClick={() => setMode('focus')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                timerMode === 'focus' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🎯 Focus (25m)
            </button>
            <button
              onClick={() => setMode('shortBreak')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                timerMode === 'shortBreak' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ☕ Short Break (5m)
            </button>
            <button
              onClick={() => setMode('longBreak')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                timerMode === 'longBreak' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🌿 Long Break (15m)
            </button>
          </div>

          {/* Clock Display */}
          <div className="relative my-4 flex flex-col items-center">
            <div className="w-56 h-56 rounded-full border-4 border-indigo-500/20 flex flex-col items-center justify-center relative bg-slate-950/60 shadow-inner">
              <span className="text-5xl font-mono font-black text-white tracking-widest">
                {formatTime(timeLeft)}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 mt-2">
                {timerMode === 'focus' ? 'Deep Work Mode' : 'Rest & Refresh'}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4 mt-6">
            <button
              onClick={toggleTimer}
              className={`inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl font-bold text-sm transition shadow-lg ${
                isRunning
                  ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-amber-500/20'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/30'
              }`}
            >
              {isRunning ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
              {isRunning ? 'Pause' : 'Start Timer'}
            </button>

            <button
              onClick={resetTimer}
              className="p-3.5 rounded-2xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition"
              title="Reset Timer"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-6 flex items-center gap-2 text-xs text-slate-400 font-semibold">
            <Flame className="h-4 w-4 text-amber-500" />
            Completed Sessions Today: <span className="text-amber-400 font-bold">{completedSessions}</span>
          </div>
        </div>

        {/* Ambient Synthesizer (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 backdrop-blur flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Volume2 className="h-5 w-5 text-indigo-400" /> Audio Soundscapes
              </h2>
              <span className="text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                Web Audio Synth
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-6">
              Synthesize soothing background noise directly in your browser while studying.
            </p>

            <div className="space-y-3">
              {[
                { name: 'Library Rain', desc: 'Gentle raindrops on glass', color: 'from-blue-600/30 to-indigo-600/30' },
                { name: 'Cyber Lofi', desc: 'Futuristic warm synth hum', color: 'from-purple-600/30 to-pink-600/30' },
                { name: 'Coffee Shop', desc: 'Soft ambient cafe buzz', color: 'from-amber-600/30 to-orange-600/30' },
                { name: 'White Noise', desc: 'Constant deep focus frequency', color: 'from-emerald-600/30 to-teal-600/30' }
              ].map(snd => {
                const isActive = activeSound === snd.name;
                return (
                  <div
                    key={snd.name}
                    onClick={() => toggleSoundscape(snd.name)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between bg-gradient-to-r ${snd.color} ${
                      isActive ? 'border-indigo-400 ring-2 ring-indigo-500/30' : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-white flex items-center gap-2">
                        {snd.name}
                        {isActive && <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />}
                      </div>
                      <div className="text-xs text-slate-400">{snd.desc}</div>
                    </div>
                    <button className={`p-2.5 rounded-xl transition ${isActive ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                      {isActive ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Active Virtual Study Rooms Section */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-400" /> Active Virtual Co-Working Rooms
            </h2>
            <p className="text-xs text-slate-400">Join campus peers working in real-time study rooms.</p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search topic or room..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm">Loading study rooms...</div>
        ) : filteredRooms.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-sm">
            No study rooms found. Click <strong className="text-indigo-400">Host Study Room</strong> to start one!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map(room => {
              const isMember = user ? room.members.includes(user.id) : false;
              const isFull = room.members.length >= room.maxMembers;
              return (
                <div
                  key={room.id}
                  className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition rounded-3xl p-6 flex flex-col justify-between space-y-4 shadow-lg group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-widest font-bold px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300">
                        {room.soundscape}
                      </span>
                      <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-indigo-400" />
                        {room.members.length} / {room.maxMembers}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition">
                      {room.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2">
                      <BookOpen className="h-3.5 w-3.5 inline mr-1 text-slate-500" />
                      {room.topic}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                    <div className="text-xs text-slate-400">
                      Host: <span className="text-slate-200 font-semibold">{room.hostName}</span>
                    </div>

                    <button
                      onClick={() => handleToggleJoin(room.id)}
                      disabled={!isMember && isFull}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                        isMember
                          ? 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30'
                          : isFull
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md'
                      }`}
                    >
                      {isMember ? (
                        <>Leave Room</>
                      ) : isFull ? (
                        'Room Full'
                      ) : (
                        <><CheckCircle2 className="h-3.5 w-3.5" /> Join Room</>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Host Room Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-lg w-full shadow-2xl space-y-6 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-400" /> Host Virtual Study Room
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-500 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Room Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS301 Exam Crunch Room"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Subject / Goal Topic</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dynamic Programming & Graph Algorithms"
                  value={newTopic}
                  onChange={e => setNewTopic(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Max Capacity</label>
                  <input
                    type="number"
                    min={2}
                    max={20}
                    value={newMax}
                    onChange={e => setNewMax(parseInt(e.target.value) || 6)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Soundscape Theme</label>
                  <select
                    value={newSoundscape}
                    onChange={e => setNewSoundscape(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Library Rain">Library Rain</option>
                    <option value="Cyber Lofi">Cyber Lofi</option>
                    <option value="Coffee Shop">Coffee Shop</option>
                    <option value="White Noise">White Noise</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 shadow-md"
                >
                  Create & Launch Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudyHub;
