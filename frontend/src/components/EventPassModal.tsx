import React, { useState } from 'react';
import { API_BASE } from '../config';
import { 
  Ticket, 
  Calendar, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Download, 
  Sparkles, 
  X,
  ScanLine
} from 'lucide-react';

export interface EventPass {
  id: string;
  eventId: string;
  clubId: string;
  userId: string;
  userName: string;
  userEmail: string;
  eventTitle: string;
  date: string;
  time: string;
  venue: string;
  seatNumber: string;
  passCode: string;
  status: string;
  checkedIn: boolean;
}

interface EventPassModalProps {
  pass: EventPass | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EventPassModal: React.FC<EventPassModalProps> = ({ pass, isOpen, onClose }) => {
  const [validatorCode, setValidatorCode] = useState('');
  const [validationResult, setValidationResult] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  if (!isOpen || !pass) return null;

  // Download .ics Calendar File
  const handleDownloadCalendar = () => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//UniSphere Smart Campus//EN
BEGIN:VEVENT
SUMMARY:${pass.eventTitle}
DESCRIPTION:Event Ticket Pass Code: ${pass.passCode}. Seat: ${pass.seatNumber}
LOCATION:${pass.venue}
DTSTART:20260815T100000Z
DTEND:20260815T130000Z
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${pass.eventTitle.replace(/\s+/g, '_')}_Ticket.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Simulate Pass Validator for Coordinators
  const handleValidatePass = async () => {
    if (!validatorCode) return;
    setIsValidating(true);
    setValidationResult(null);

    try {
      const res = await fetch(`${API_BASE}/eventpasses/validate-pass`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passCode: validatorCode })
      });
      const data = await res.json();
      if (res.ok) {
        setValidationResult(`✅ ${data.message}`);
      } else {
        setValidationResult(`❌ ${data.error || 'Validation failed'}`);
      }
    } catch (err) {
      setValidationResult('❌ Error contacting validation API server.');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl space-y-6 animate-scaleUp relative overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Ticket className="h-6 w-6 text-indigo-400" />
            <h3 className="text-lg font-extrabold text-white">Smart Event Pass Wallet</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* High-Tech Digital Ticket Card */}
        <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 border-2 border-indigo-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden space-y-6">
          
          {/* Top Pass Banner */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> OFFICIAL CAMPUS PASS
            </span>
            <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
              pass.checkedIn ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
            }`}>
              {pass.checkedIn ? 'CHECKED-IN' : pass.status}
            </span>
          </div>

          {/* Event Info */}
          <div>
            <h2 className="text-xl font-black text-white">{pass.eventTitle}</h2>
            <div className="text-xs text-indigo-300 font-semibold mt-1">
              Attendee: {pass.userName} ({pass.userEmail})
            </div>
          </div>

          {/* Grid Details */}
          <div className="grid grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-2xl border border-slate-800 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Calendar className="h-4 w-4 text-indigo-400 shrink-0" />
              <span>{pass.date}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Clock className="h-4 w-4 text-indigo-400 shrink-0" />
              <span>{pass.time}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <MapPin className="h-4 w-4 text-indigo-400 shrink-0" />
              <span>{pass.venue}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Seat: <strong className="text-white">{pass.seatNumber}</strong></span>
            </div>
          </div>

          {/* QR Code & Code Badge */}
          <div className="flex flex-col items-center justify-center p-6 bg-slate-950 rounded-2xl border border-indigo-500/30 relative">
            {/* Visual Simulated QR Code SVG */}
            <div className="relative group">
              <svg className="w-36 h-36 bg-white p-2 rounded-xl" viewBox="0 0 100 100">
                <path fill="#0f172a" d="M10,10 h30 v30 h-30 z M15,15 h20 v20 h-20 z M22,22 h6 v6 h-6 z" />
                <path fill="#0f172a" d="M60,10 h30 v30 h-30 z M65,15 h20 v20 h-20 z M72,22 h6 v6 h-6 z" />
                <path fill="#0f172a" d="M10,60 h30 v30 h-30 z M15,65 h20 v20 h-20 z M22,72 h6 v6 h-6 z" />
                <rect fill="#0f172a" x="48" y="10" width="8" height="20" />
                <rect fill="#0f172a" x="48" y="48" width="16" height="16" />
                <rect fill="#0f172a" x="70" y="60" width="20" height="8" />
                <rect fill="#0f172a" x="60" y="75" width="30" height="15" />
              </svg>
              <div className="absolute inset-0 bg-indigo-500/10 pointer-events-none rounded-xl animate-pulse" />
            </div>

            <div className="mt-3 font-mono font-bold text-indigo-400 tracking-wider text-sm bg-indigo-950/80 px-4 py-1.5 rounded-xl border border-indigo-500/30">
              {pass.passCode}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleDownloadCalendar}
              className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-lg"
            >
              <Download className="h-4 w-4" /> Save .ics Calendar
            </button>
          </div>
        </div>

        {/* Coordinator Scanner / Pass Validator Tool */}
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-3">
          <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <ScanLine className="h-4 w-4 text-purple-400" /> Host & Coordinator Ticket Validator
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter Pass Code (e.g. UNIPASS-ROBO-...)"
              value={validatorCode}
              onChange={e => setValidatorCode(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
            <button
              onClick={handleValidatePass}
              disabled={isValidating}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition"
            >
              {isValidating ? 'Checking...' : 'Verify Pass'}
            </button>
          </div>

          {validationResult && (
            <div className="text-xs font-semibold p-2.5 rounded-xl bg-slate-900 border border-slate-800">
              {validationResult}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventPassModal;
