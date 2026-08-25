import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { 
  Trophy, 
  Award, 
  Flame, 
  Zap, 
  Sparkles, 
  CheckCircle, 
  Medal, 
  Crown,
  Users,
  Target
} from 'lucide-react';

interface LeaderboardUser {
  userId: string;
  name: string;
  department: string;
  xp: number;
  level: number;
  title: string;
  badges: string[];
  streakDays: number;
}

interface Quest {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  category: string;
  completedBy: string[];
}

export const Leaderboard: React.FC = () => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [userStats, setUserStats] = useState<LeaderboardUser | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [lbRes, questRes] = await Promise.all([
        fetch(`${API_BASE}/gamification/leaderboard`),
        user ? fetch(`${API_BASE}/gamification/user-stats/${user.id}`) : Promise.resolve(null)
      ]);

      if (lbRes.ok) {
        const lbData = await lbRes.json();
        setLeaderboard(lbData);
      }

      if (questRes && questRes.ok) {
        const qData = await questRes.json();
        setUserStats(qData.stats);
        setQuests(qData.quests);
      }
    } catch (err) {
      console.error('Error loading leaderboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleClaimQuest = async (questId: string) => {
    if (!user) return;
    setClaimingId(questId);
    try {
      const res = await fetch(`${API_BASE}/gamification/claim-quest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, questId })
      });
      if (res.ok) {
        await fetchData(); // refresh stats & quests
        alert('✨ Reward claimed successfully! XP updated!');
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to claim reward');
      }
    } catch (err) {
      console.error('Error claiming quest:', err);
    } finally {
      setClaimingId(null);
    }
  };

  const topThree = leaderboard.slice(0, 3);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900/60 via-purple-900/60 to-slate-900 p-8 rounded-3xl border border-amber-500/30 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold border border-amber-500/30">
            <Trophy className="h-3.5 w-3.5 text-amber-400" /> Campus Gamification & Rewards
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Campus Karma & Leaderboard
          </h1>
          <p className="text-slate-300 text-sm max-w-xl">
            Earn XP, unlock prestigious titles, level up your profile, and climb the campus leaderboard by helping peers and engaging in activities.
          </p>
        </div>
        
        {/* Personal Quick Stats Pill */}
        {userStats && (
          <div className="bg-slate-950/80 border border-amber-500/30 p-4 rounded-2xl flex items-center gap-6 z-10 shrink-0 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-amber-500 to-amber-700 text-slate-950 rounded-xl font-black text-lg shadow-md">
                L{userStats.level}
              </div>
              <div>
                <div className="text-xs font-bold text-amber-400">{userStats.title}</div>
                <div className="text-lg font-extrabold text-white flex items-center gap-1">
                  <Zap className="h-4 w-4 text-amber-400 fill-current" /> {userStats.xp} XP
                </div>
              </div>
            </div>
            <div className="border-l border-slate-800 pl-6 flex flex-col items-center">
              <div className="flex items-center gap-1 text-rose-400 font-extrabold text-lg">
                <Flame className="h-5 w-5 fill-current" /> {userStats.streakDays}
              </div>
              <div className="text-[10px] uppercase font-bold text-slate-400">Day Streak</div>
            </div>
          </div>
        )}

        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Top 3 Podium Cards */}
      {!loading && topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {/* Rank 2 */}
          {topThree[1] && (
            <div className="bg-slate-900/90 border border-slate-700/60 rounded-3xl p-6 flex flex-col items-center justify-between text-center relative overflow-hidden shadow-xl hover:border-slate-500 transition">
              <div className="absolute top-4 right-4 text-slate-400 font-black text-2xl">#2</div>
              <div className="p-4 rounded-full bg-slate-800 border-2 border-slate-400 text-slate-300 mb-3 shadow-md">
                <Medal className="h-8 w-8" />
              </div>
              <div>
                <div className="text-lg font-extrabold text-white">{topThree[1].name}</div>
                <div className="text-xs text-slate-400 font-medium">{topThree[1].department}</div>
                <div className="inline-block mt-2 px-3 py-1 rounded-full bg-slate-800 text-xs font-semibold text-slate-300">
                  {topThree[1].title}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-800 w-full flex items-center justify-around text-xs font-bold">
                <span className="text-amber-400 flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5 fill-current" /> {topThree[1].xp} XP
                </span>
                <span className="text-indigo-400">Level {topThree[1].level}</span>
              </div>
            </div>
          )}

          {/* Rank 1 (Featured Center) */}
          {topThree[0] && (
            <div className="bg-gradient-to-b from-amber-950/40 via-slate-900 to-slate-900 border-2 border-amber-500/60 rounded-3xl p-8 flex flex-col items-center justify-between text-center relative overflow-hidden shadow-2xl transform md:-translate-y-4">
              <div className="absolute top-4 right-4 text-amber-400 font-black text-3xl flex items-center gap-1">
                <Crown className="h-6 w-6 text-amber-400 animate-bounce" /> #1
              </div>
              <div className="p-5 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 mb-3 shadow-lg shadow-amber-500/30">
                <Trophy className="h-10 w-10 fill-current" />
              </div>
              <div>
                <div className="text-xl font-black text-white">{topThree[0].name}</div>
                <div className="text-xs text-amber-300 font-semibold">{topThree[0].department}</div>
                <div className="inline-block mt-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-xs font-bold text-amber-300">
                  👑 {topThree[0].title}
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-amber-500/20 w-full flex items-center justify-around text-sm font-black">
                <span className="text-amber-400 flex items-center gap-1">
                  <Zap className="h-4 w-4 fill-current" /> {topThree[0].xp} XP
                </span>
                <span className="text-amber-300">Level {topThree[0].level}</span>
              </div>
            </div>
          )}

          {/* Rank 3 */}
          {topThree[2] && (
            <div className="bg-slate-900/90 border border-amber-900/40 rounded-3xl p-6 flex flex-col items-center justify-between text-center relative overflow-hidden shadow-xl hover:border-amber-800 transition">
              <div className="absolute top-4 right-4 text-amber-700 font-black text-2xl">#3</div>
              <div className="p-4 rounded-full bg-slate-800 border-2 border-amber-700 text-amber-600 mb-3 shadow-md">
                <Award className="h-8 w-8" />
              </div>
              <div>
                <div className="text-lg font-extrabold text-white">{topThree[2].name}</div>
                <div className="text-xs text-slate-400 font-medium">{topThree[2].department}</div>
                <div className="inline-block mt-2 px-3 py-1 rounded-full bg-slate-800 text-xs font-semibold text-amber-400">
                  {topThree[2].title}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-800 w-full flex items-center justify-around text-xs font-bold">
                <span className="text-amber-400 flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5 fill-current" /> {topThree[2].xp} XP
                </span>
                <span className="text-indigo-400">Level {topThree[2].level}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Grid: Quests + Full Leaderboard Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Daily Quests & XP Missions (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Target className="h-5 w-5 text-amber-400" /> Campus Quests & XP Missions
            </h2>
            <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
              Live Rewards
            </span>
          </div>

          <div className="space-y-4">
            {quests.map(quest => {
              const isDone = user ? quest.completedBy.includes(user.id) : false;
              const isClaiming = claimingId === quest.id;
              return (
                <div
                  key={quest.id}
                  className={`p-5 rounded-2xl border transition flex items-center justify-between gap-4 ${
                    isDone
                      ? 'bg-slate-900/40 border-slate-800/80 opacity-75'
                      : 'bg-slate-900 border-slate-800 hover:border-amber-500/40 shadow-lg'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                        {quest.category}
                      </span>
                      <span className="text-xs font-bold text-amber-400 flex items-center gap-0.5">
                        +{quest.xpReward} XP
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white">{quest.title}</h3>
                    <p className="text-xs text-slate-400">{quest.description}</p>
                  </div>

                  <button
                    onClick={() => handleClaimQuest(quest.id)}
                    disabled={isDone || isClaiming}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 flex items-center gap-1 ${
                      isDone
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                        : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 shadow-md shadow-amber-500/20'
                    }`}
                  >
                    {isDone ? (
                      <><CheckCircle className="h-4 w-4" /> Claimed</>
                    ) : isClaiming ? (
                      'Claiming...'
                    ) : (
                      <><Sparkles className="h-4 w-4" /> Claim XP</>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Full Leaderboard Table (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 backdrop-blur shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-400" /> Full Campus Leaderboard
            </h2>
            <span className="text-xs text-slate-400">Updated Real-Time</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3.5 rounded-l-xl">Rank</th>
                  <th className="p-3.5">Student / Faculty</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5">Title</th>
                  <th className="p-3.5 text-right rounded-r-xl">Karma XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {leaderboard.map((item, idx) => {
                  const isCurrentUser = user && item.userId === user.id;
                  return (
                    <tr
                      key={item.userId}
                      className={`hover:bg-slate-800/50 transition ${
                        isCurrentUser ? 'bg-indigo-950/40 border-l-4 border-indigo-500 font-semibold' : ''
                      }`}
                    >
                      <td className="p-3.5 font-black text-slate-400">
                        #{idx + 1}
                      </td>
                      <td className="p-3.5 font-bold text-white flex items-center gap-2">
                        {item.name}
                        {isCurrentUser && (
                          <span className="text-[10px] bg-indigo-600 text-white px-1.5 py-0.5 rounded font-bold">You</span>
                        )}
                      </td>
                      <td className="p-3.5 text-slate-400">{item.department}</td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-full bg-slate-800 text-[10px] font-bold text-indigo-300 border border-slate-700">
                          {item.title}
                        </span>
                      </td>
                      <td className="p-3.5 text-right font-black text-amber-400">
                        {item.xp} XP
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
