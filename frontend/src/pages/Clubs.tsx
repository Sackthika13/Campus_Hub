import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { Calendar, Users, Plus, MapPin, CheckCircle, Info, Ticket } from 'lucide-react';
import { EventPassModal } from '../components/EventPassModal';
import type { EventPass } from '../components/EventPassModal';

interface ClubEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  attendees: string[];
}

interface Club {
  id: string;
  name: string;
  coordinatorId: string;
  description: string;
  members: string[];
  events: ClubEvent[];
}

export const Clubs: React.FC = () => {
  const { token, user } = useAuth();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);

  // Form State (New Event)
  const [showEventForm, setShowEventForm] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventVenue, setEventVenue] = useState('');
  const [eventError, setEventError] = useState('');

  // Form State (New Club - Admin/Coordinator only)
  const [showClubForm, setShowClubForm] = useState(false);
  const [clubName, setClubName] = useState('');
  const [clubDesc, setClubDesc] = useState('');
  const [clubError, setClubError] = useState('');

  // Event Pass Modal State
  const [activePass, setActivePass] = useState<EventPass | null>(null);
  const [isPassModalOpen, setIsPassModalOpen] = useState(false);

  const handleOpenPass = async (event: ClubEvent, clubId: string) => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/eventpasses/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          clubId,
          userId: user.id,
          eventTitle: event.title,
          date: event.date,
          time: event.time,
          venue: event.venue
        })
      });
      if (res.ok) {
        const pass = await res.json();
        setActivePass(pass);
        setIsPassModalOpen(true);
      }
    } catch (err) {
      console.error('Error fetching event pass:', err);
    }
  };

  const fetchClubs = useCallback(() => {
    if (!token) return;
    fetch(`${API_BASE}/clubs`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setClubs(data);
          // Sync selected club if active
          if (selectedClub) {
            const updated = data.find(c => c.id === selectedClub.id);
            if (updated) setSelectedClub(updated);
          }
        }
      })
      .catch(console.error);
  }, [token, selectedClub]);

  useEffect(() => {
    fetchClubs();
  }, [fetchClubs]);

  const handleJoinClub = async (clubId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/clubs/${clubId}/join`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to join club.');

      // Update locally
      setClubs(prev => prev.map(c => c.id === clubId ? data : c));
      if (selectedClub && selectedClub.id === clubId) {
        setSelectedClub(data);
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const handleCreateClub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !clubName || !clubDesc) return;
    setClubError('');

    try {
      const res = await fetch(`${API_BASE}/clubs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: clubName, description: clubDesc })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create club.');

      setClubs(prev => [...prev, data]);
      setShowClubForm(false);
      setClubName('');
      setClubDesc('');
    } catch (err: unknown) {
      setClubError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedClub) return;
    setEventError('');

    if (!eventTitle || !eventDesc || !eventDate || !eventTime || !eventVenue) {
      setEventError('Please fill out all fields.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/clubs/${selectedClub.id}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: eventTitle,
          description: eventDesc,
          date: eventDate,
          time: eventTime,
          venue: eventVenue
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create event.');

      // Sync local lists
      setClubs(prev => prev.map(c => c.id === selectedClub.id ? data : c));
      setSelectedClub(data);
      setShowEventForm(false);
      // Reset form
      setEventTitle('');
      setEventDesc('');
      setEventDate('');
      setEventTime('');
      setEventVenue('');
    } catch (err: unknown) {
      setEventError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const handleRegisterEvent = async (clubId: string, eventId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/clubs/${clubId}/events/${eventId}/register`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to register.');

      // Sync
      setClubs(prev => prev.map(c => c.id === clubId ? data : c));
      setSelectedClub(data);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const isClubCoordinator = selectedClub?.coordinatorId === user?.id || user?.role === 'Admin';
  const isAdmin = user?.role === 'Admin' || user?.role === 'Club Coordinator';

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Club Management
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Browse active student clubs, register for events, and manage certificates.
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowClubForm(!showClubForm)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 rounded-xl transition duration-200 shadow-md shadow-indigo-600/20 text-sm self-start md:self-auto"
          >
            <Plus className="h-4 w-4" />
            {showClubForm ? 'Cancel Creation' : 'Create New Club'}
          </button>
        )}
      </div>

      {/* Admin Club Creation Form */}
      {showClubForm && (
        <form onSubmit={handleCreateClub} className="bg-slate-800 border border-slate-700 p-6 rounded-2xl space-y-4 max-w-xl shadow-lg">
          <h3 className="text-base font-bold text-white">Create New Club</h3>
          {clubError && <p className="text-rose-400 text-xs">{clubError}</p>}
          <div>
            <label className="block text-xs font-medium text-slate-450 mb-1">Club Name</label>
            <input
              type="text"
              placeholder="e.g. Google Developer Student Clubs (GDSC)"
              value={clubName}
              onChange={e => setClubName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-450 mb-1">Club Description</label>
            <textarea
              placeholder="Explain the mission, projects, and activities of the club..."
              value={clubDesc}
              onChange={e => setClubDesc(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition">
            Save Club
          </button>
        </form>
      )}

      {/* Layout Split: Left Clubs List, Right Club Details & Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Clubs Directory */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white">Clubs Directory</h3>
          <div className="space-y-4">
            {clubs.map(club => {
              const isSelected = selectedClub?.id === club.id;
              const isMember = club.members.includes(user?.id || '');

              return (
                <div
                  key={club.id}
                  onClick={() => setSelectedClub(club)}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'bg-indigo-600/10 border-indigo-500 shadow-md shadow-indigo-600/5'
                      : 'bg-slate-800 border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <h4 className="font-bold text-white">{club.name}</h4>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">{club.description}</p>
                  
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1">
                      <Users className="h-3 w-3" /> {club.members.length} Members
                    </span>
                    {!isMember && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleJoinClub(club.id);
                        }}
                        className="bg-indigo-600/20 hover:bg-indigo-600 text-indigo-400 hover:text-white text-[10px] font-bold px-2.5 py-1 rounded-md transition"
                      >
                        Join Club
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Selected Club Information & Events */}
        <div className="lg:col-span-2 space-y-6">
          {selectedClub ? (
            <div className="bg-slate-800 border border-slate-700/60 p-6 rounded-2xl shadow-md space-y-6">
              
              {/* Club Header Info */}
              <div className="border-b border-slate-700/60 pb-6 space-y-3">
                <h3 className="text-2xl font-extrabold text-white">{selectedClub.name}</h3>
                <p className="text-sm text-slate-350 leading-relaxed">{selectedClub.description}</p>
                <div className="flex items-center gap-4 text-xs text-indigo-400 font-medium pt-1">
                  <span>{selectedClub.members.length} Members Enrolled</span>
                  {selectedClub.members.includes(user?.id || '') && (
                    <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold text-[10px]">
                      Member status: Active
                    </span>
                  )}
                </div>
              </div>

              {/* Event Creation Button (Coordinators) */}
              <div className="flex items-center justify-between">
                <h4 className="text-lg font-bold text-white flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-indigo-400" />
                  Upcoming Events & Workshops
                </h4>
                {isClubCoordinator && (
                  <button
                    onClick={() => setShowEventForm(!showEventForm)}
                    className="flex items-center gap-1.5 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-400 hover:text-white text-xs font-semibold px-3 py-2 rounded-xl transition"
                  >
                    <Plus className="h-4 w-4" />
                    {showEventForm ? 'Cancel Event' : 'Schedule Event'}
                  </button>
                )}
              </div>

              {/* Coordinator Add Event Form */}
              {showEventForm && (
                <form onSubmit={handleCreateEvent} className="bg-slate-900 border border-slate-750 p-5 rounded-xl space-y-4 animate-slideDown">
                  <h5 className="text-sm font-semibold text-white">Add Club Event</h5>
                  {eventError && <p className="text-rose-400 text-xs">{eventError}</p>}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Event Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Hands-on Intro to Arduino"
                        value={eventTitle}
                        onChange={e => setEventTitle(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Venue</label>
                      <input
                        type="text"
                        placeholder="e.g. Lab 4 or Seminar Hall"
                        value={eventVenue}
                        onChange={e => setEventVenue(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Date</label>
                      <input
                        type="date"
                        value={eventDate}
                        onChange={e => setEventDate(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Time</label>
                      <input
                        type="time"
                        value={eventTime}
                        onChange={e => setEventTime(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Description</label>
                    <textarea
                      rows={3}
                      placeholder="Specify session pre-requisites, schedule, syllabus..."
                      value={eventDesc}
                      onChange={e => setEventDesc(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <button type="submit" className="bg-indigo-600 text-white text-xs font-semibold px-4 py-2 rounded-xl">
                    Save and Broadcast Event
                  </button>
                </form>
              )}

              {/* Event Listings */}
              {(!selectedClub.events || selectedClub.events.length === 0) ? (
                <div className="text-center py-10 bg-slate-900/40 rounded-xl text-slate-500 text-xs">
                  No active events listed for this club currently.
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedClub.events.map(event => {
                    const isRegistered = event.attendees.includes(user?.id || '');
                    return (
                      <div key={event.id} className="bg-slate-900 border border-slate-850 p-5 rounded-xl flex flex-col md:flex-row justify-between gap-4">
                        <div className="space-y-2">
                          <h5 className="font-bold text-white text-sm">{event.title}</h5>
                          <p className="text-xs text-slate-400 leading-relaxed max-w-xl">{event.description}</p>
                          <div className="flex flex-wrap items-center gap-4 text-[10px] text-slate-500 font-semibold pt-1">
                            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {event.venue}</span>
                            <span>Date: {event.date}</span>
                            <span>Time: {event.time}</span>
                          </div>
                        </div>

                        <div className="flex flex-col justify-center items-start md:items-end min-w-[140px] space-y-2">
                          {isRegistered ? (
                            <div className="flex flex-col items-end gap-1.5">
                              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                                <CheckCircle className="h-3.5 w-3.5" /> Registered
                              </div>
                              <button
                                onClick={() => handleOpenPass(event, selectedClub.id)}
                                className="bg-indigo-600/30 hover:bg-indigo-600 border border-indigo-500/30 text-indigo-200 hover:text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition flex items-center gap-1 shadow"
                              >
                                <Ticket className="h-3.5 w-3.5" /> View Ticket Pass
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleRegisterEvent(selectedClub.id, event.id)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold px-4 py-2 rounded-xl transition shadow-md"
                            >
                              Register Now
                            </button>
                          )}
                          <span className="text-[9px] text-slate-500 font-medium">
                            {event.attendees.length} attending
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          ) : (
            <div className="h-64 flex flex-col justify-center items-center bg-slate-800 border border-slate-700/60 rounded-2xl text-slate-500 text-sm">
              <Info className="h-8 w-8 text-slate-600 mb-2" />
              <span>Select a club from the directory list to view events & register.</span>
            </div>
          )}
        </div>

      </div>

      {/* Global Event Ticket Pass Modal */}
      <EventPassModal
        pass={activePass}
        isOpen={isPassModalOpen}
        onClose={() => setIsPassModalOpen(false)}
      />
    </div>
  );
};
