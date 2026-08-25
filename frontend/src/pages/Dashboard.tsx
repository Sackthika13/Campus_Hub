import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { 
  Bell, 
  Calendar, 
  BookOpen, 
  Award, 
  CheckCircle,
  Clock,
  UserCheck,
  PlusCircle
} from 'lucide-react';
import io from 'socket.io-client';

interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface Event {
  id: string;
  clubName: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
}

export const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [broadcastRole, setBroadcastRole] = useState('');
  const [bcSuccess, setBcSuccess] = useState('');

  // Connect sockets & fetch initial dashboard details
  useEffect(() => {
    if (!token || !user) return;

    // Fetch Notifications
    fetch(`${API_BASE}/notifications`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setNotifications(data);
      })
      .catch(console.error);

    // Fetch Clubs and extract events
    fetch(`${API_BASE}/clubs`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(clubs => {
        if (Array.isArray(clubs)) {
          const allEvents: Event[] = [];
          clubs.forEach(c => {
            if (Array.isArray(c.events)) {
              c.events.forEach((e: Event) => {
                allEvents.push({ ...e, clubName: c.name });
              });
            }
          });
          // Sort events by date
          allEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
          setUpcomingEvents(allEvents.slice(0, 3)); // show top 3
        }
      })
      .catch(console.error);

    // Socket.IO Integration
    const socket = io('http://localhost:5000');
    socket.emit('join_user', user.id);

    socket.on('new_notification', (newNotif: Notification) => {
      setNotifications(prev => [newNotif, ...prev]);
    });

    return () => {
      socket.disconnect();
    };
  }, [token, user]);

  const markAsRead = (id: string) => {
    if (!token) return;
    fetch(`${API_BASE}/notifications/${id}/read`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(() => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      })
      .catch(console.error);
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMsg || !token) return;

    try {
      const res = await fetch(`${API_BASE}/notifications/send-broadcast`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: broadcastTitle,
          message: broadcastMsg,
          targetRole: broadcastRole || undefined
        })
      });
      if (res.ok) {
        setBcSuccess('Broadcast sent successfully to matching rooms!');
        setBroadcastTitle('');
        setBroadcastMsg('');
        setTimeout(() => setBcSuccess(''), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-purple-950 to-slate-900 p-8 md:p-12 border border-indigo-500/20 shadow-2xl">
        <div className="relative z-10 space-y-3 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Clock className="h-3 w-3" /> UniSphere Engine Active
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
            Welcome back to UniSphere, {user.name}!
          </h2>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            Your next-gen smart platform for CGPA tracking (GradePulse), peer commerce (UniMarket), express food queues (BiteTrack), and UniSphere AI assistance.
          </p>
        </div>
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-12 translate-y-12">
          <BookOpen className="h-96 w-96 text-indigo-400" />
        </div>
      </div>

      {/* Metrics Grid */}
      {user.role === 'Student' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Attendance Card */}
          <div className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl flex items-center justify-between shadow-md">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Attendance Rate</p>
              <h3 className="text-3xl font-extrabold text-white mt-2">{user.attendance ?? 85}%</h3>
              <div className="w-full bg-slate-700 h-1.5 rounded-full mt-3 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${(user.attendance ?? 85) >= 75 ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                  style={{ width: `${user.attendance ?? 85}%` }} 
                />
              </div>
            </div>
            <div className="h-12 w-12 rounded-xl bg-indigo-600/20 flex items-center justify-center text-indigo-400">
              <UserCheck className="h-6 w-6" />
            </div>
          </div>

          {/* Assignments Card */}
          <div className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl flex items-center justify-between shadow-md">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Assignments Submitted</p>
              <h3 className="text-3xl font-extrabold text-white mt-2">
                {user.completedAssignments ?? 10} <span className="text-sm font-normal text-slate-400">/ {user.totalAssignments ?? 12}</span>
              </h3>
              <div className="w-full bg-slate-700 h-1.5 rounded-full mt-3 overflow-hidden">
                <div 
                  className="h-full bg-indigo-500 rounded-full" 
                  style={{ width: `${((user.completedAssignments ?? 10) / (user.totalAssignments ?? 12)) * 100}%` }} 
                />
              </div>
            </div>
            <div className="h-12 w-12 rounded-xl bg-indigo-600/20 flex items-center justify-center text-indigo-400">
              <CheckCircle className="h-6 w-6" />
            </div>
          </div>

          {/* Department Card */}
          <div className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl flex items-center justify-between shadow-md">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Department</p>
              <h3 className="text-lg font-bold text-white mt-2 truncate w-40">{user.department}</h3>
              <p className="text-xs text-slate-400 mt-2">{user.year || '3rd Year'}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-indigo-600/20 flex items-center justify-center text-indigo-400">
              <BookOpen className="h-6 w-6" />
            </div>
          </div>

          {/* Portfolio Score / Skill Counter */}
          <div className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl flex items-center justify-between shadow-md">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">My Endorsed Skills</p>
              <h3 className="text-3xl font-extrabold text-white mt-2">{user.skills.length}</h3>
              <p className="text-[10px] text-indigo-400 mt-2 truncate max-w-[160px] font-semibold">{user.skills.join(', ')}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-indigo-600/20 flex items-center justify-center text-indigo-400">
              <Award className="h-6 w-6" />
            </div>
          </div>
        </div>
      ) : (
        /* Faculty/Admin view */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl shadow-md">
            <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider">System Role</h4>
            <div className="text-2xl font-bold text-indigo-400 mt-2">{user.role} Dashboard</div>
            <p className="text-sm text-slate-350 mt-1">Management options enabled.</p>
          </div>
          <div className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl shadow-md">
            <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider">Department Association</h4>
            <div className="text-2xl font-bold text-white mt-2">{user.department}</div>
            <p className="text-sm text-slate-350 mt-1">Faculty validation access enabled.</p>
          </div>
          <div className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl shadow-md">
            <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider">Current Local Workspace</h4>
            <div className="text-2xl font-bold text-indigo-400 mt-2">Active</div>
            <p className="text-sm text-slate-350 mt-1">Listening on local DB</p>
          </div>
        </div>
      )}

      {/* Main Content Dashboard Splitting */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Middle side: Notifications and Admin controls */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Admin Broadcast controls */}
          {(user.role === 'Admin' || user.role === 'Faculty' || user.role === 'Club Coordinator') && (
            <div className="bg-slate-800 border border-indigo-500/10 p-6 rounded-2xl shadow-xl">
              <div className="flex items-center gap-2 mb-4">
                <PlusCircle className="h-5 w-5 text-indigo-400" />
                <h3 className="text-lg font-bold text-white">Broadcast New Notice</h3>
              </div>
              <form onSubmit={handleBroadcast} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Notice Title</label>
                    <input 
                      type="text" 
                      placeholder="e.g. End Semester Exam Timetable" 
                      value={broadcastTitle} 
                      onChange={e => setBroadcastTitle(e.target.value)} 
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Target Audience (Optional)</label>
                    <select
                      value={broadcastRole}
                      onChange={e => setBroadcastRole(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">All Users</option>
                      <option value="Student">Students Only</option>
                      <option value="Faculty">Faculty Only</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Details / Body Message</label>
                  <textarea 
                    rows={3}
                    placeholder="Provide full description..." 
                    value={broadcastMsg} 
                    onChange={e => setBroadcastMsg(e.target.value)} 
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <button 
                  type="submit" 
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition duration-200 shadow-md shadow-indigo-600/20"
                >
                  Publish Notice
                </button>
                {bcSuccess && <p className="text-emerald-400 text-xs mt-2">{bcSuccess}</p>}
              </form>
            </div>
          )}

          {/* Notifications Board */}
          <div className="bg-slate-800 border border-slate-700/60 rounded-2xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-indigo-400" />
                <h3 className="text-lg font-bold text-white">Campus Notifications</h3>
              </div>
              {unreadCount > 0 && (
                <span className="bg-rose-500/10 text-rose-400 text-xs px-2.5 py-1 rounded-full font-semibold border border-rose-500/20">
                  {unreadCount} Unread
                </span>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-sm">
                No notifications to display.
              </div>
            ) : (
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {notifications.map(n => (
                  <div 
                    key={n.id} 
                    className={`p-4 rounded-xl border transition duration-200 flex items-start justify-between gap-4 ${
                      n.read 
                        ? 'bg-slate-800/40 border-slate-700/30' 
                        : 'bg-indigo-600/5 border-indigo-500/20 shadow-sm'
                    }`}
                  >
                    <div className="space-y-1">
                      <h4 className={`text-sm font-semibold ${n.read ? 'text-slate-350' : 'text-white'}`}>
                        {n.title}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed">{n.message}</p>
                      <span className="text-[10px] text-slate-500 block pt-1">
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                    {!n.read && (
                      <button 
                        onClick={() => markAsRead(n.id)}
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-medium px-2 py-1 rounded hover:bg-indigo-500/10 transition"
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right side: Upcoming events calendar */}
        <div className="bg-slate-800 border border-slate-700/60 rounded-2xl p-6 shadow-md h-fit">
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="h-5 w-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-white">Upcoming Events</h3>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              No registered club events currently scheduled.
            </div>
          ) : (
            <div className="space-y-5">
              {upcomingEvents.map(e => (
                <div key={e.id} className="border-l-2 border-indigo-500 pl-4 py-1 space-y-1.5">
                  <h4 className="text-sm font-semibold text-white truncate">{e.title}</h4>
                  <p className="text-xs text-slate-400 truncate">Organized by {e.clubName}</p>
                  <div className="flex items-center gap-3 text-[10px] text-slate-500">
                    <span>{e.date}</span>
                    <span>•</span>
                    <span>{e.venue}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
