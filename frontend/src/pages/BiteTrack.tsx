import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { Clock, Users, Zap, CheckCircle2 } from 'lucide-react';

interface CafeQueue {
  id: string;
  cafeName: string;
  queueLength: number;
  avgWaitMinutes: number;
  status: 'Fast' | 'Moderate' | 'Busy';
  popularItems: string[];
}

export const BiteTrack: React.FC = () => {
  const { token } = useAuth();
  const [queues, setQueues] = useState<CafeQueue[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCafe, setSelectedCafe] = useState<CafeQueue | null>(null);
  const [selectedItem, setSelectedItem] = useState('');
  const [orderTicket, setOrderTicket] = useState<{ message: string; tokenNumber: string; counter: string; estimatedWait: string } | null>(null);

  const fetchQueues = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/bitetrack`);
      if (res.ok) {
        const data = await res.json();
        setQueues(data);
      }
    } catch (err) {
      console.error("Failed to fetch cafeteria queues", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/bitetrack`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && active) setQueues(data);
      })
      .catch(err => console.error("Failed to fetch cafeteria queues", err))
      .finally(() => {
        if (active) setLoading(false);
      });

    const interval = setInterval(() => {
      fetch(`${API_BASE}/bitetrack`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data && active) setQueues(data);
        })
        .catch(err => console.error("Failed to fetch cafeteria queues", err));
    }, 10000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const handlePlaceExpressOrder = async () => {
    if (!selectedCafe || !selectedItem) return;

    try {
      const res = await fetch(`${API_BASE}/bitetrack/express-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          cafeId: selectedCafe.id,
          itemOrdered: selectedItem
        })
      });

      if (res.ok) {
        const ticketData = await res.json();
        setOrderTicket(ticketData);
        fetchQueues();
      }
    } catch (err) {
      console.error("Failed to place express food order", err);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <div className="h-8 w-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-widest">
            Live Cafeteria Intelligence
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mt-1">
            BiteTrack Live Queue & Express Food Order
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Check real-time counter rush, wait minutes, and pre-order to skip long lunch queues.
          </p>
        </div>
      </div>

      {/* Live Counters Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {queues.map((cafe) => (
          <div key={cafe.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between hover:border-slate-700 transition">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold border ${
                  cafe.status === 'Fast' 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : cafe.status === 'Moderate'
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                }`}>
                  ● {cafe.status} Queue
                </span>
                <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-amber-400" /> ~{cafe.avgWaitMinutes} mins wait
                </span>
              </div>

              <h3 className="text-lg font-bold text-white leading-snug">{cafe.cafeName}</h3>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
                  <Users className="h-4 w-4 text-indigo-400" /> Waiting in line
                </div>
                <div className="text-lg font-black text-white">{cafe.queueLength} students</div>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-400 mb-2">Popular Menu Specials:</div>
                <div className="flex flex-wrap gap-1.5">
                  {cafe.popularItems.map((item, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-xl bg-slate-800 text-slate-300 text-xs font-medium">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedCafe(cafe);
                setSelectedItem(cafe.popularItems[0]);
              }}
              className="mt-6 w-full py-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-semibold text-xs border border-amber-500/25 transition flex items-center justify-center gap-2"
            >
              <Zap className="h-4 w-4" /> Express Skip-Queue Order
            </button>
          </div>
        ))}
      </div>

      {/* Express Order Ticket Modal */}
      {selectedCafe && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-2">Express Pre-order Checkout</h3>
            <p className="text-xs text-slate-400 mb-4">{selectedCafe.cafeName}</p>

            {orderTicket ? (
              <div className="py-6 text-center space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h4 className="text-2xl font-black text-white">{orderTicket.tokenNumber}</h4>
                  <p className="text-xs text-emerald-400 font-semibold mt-1">{orderTicket.message}</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-1">
                  <div>Estimated Counter Pickup: <strong>{orderTicket.estimatedWait}</strong></div>
                  <div className="text-[11px] text-slate-500">Show this digital token at the counter express pickup window.</div>
                </div>

                <button
                  onClick={() => {
                    setSelectedCafe(null);
                    setOrderTicket(null);
                  }}
                  className="w-full py-3 rounded-xl bg-slate-800 text-white font-semibold text-xs hover:bg-slate-750"
                >
                  Close Ticket
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Select Item to Pre-order</label>
                  <select
                    value={selectedItem}
                    onChange={e => setSelectedItem(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                  >
                    {selectedCafe.popularItems.map((item, i) => (
                      <option key={i} value={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    onClick={() => setSelectedCafe(null)}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-semibold hover:bg-slate-750"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePlaceExpressOrder}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm hover:bg-amber-400"
                  >
                    Confirm Express Token
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
