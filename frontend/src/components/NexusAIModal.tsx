import React, { useState } from 'react';
import { Bot, Send, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  sender: 'user' | 'ai';
  text: string;
}

export const NexusAIModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { sender: 'ai', text: "Hello! I am your UniSphere AI Companion. Ask me about study strategies, exam prep formulas, club events, or campus navigation!" }
  ]);

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setInput('');

    // Quick AI simulation response for smart campus assistance
    setTimeout(() => {
      let reply = "I am analyzing your query with UniSphere AI. ";
      const lower = userMsg.toLowerCase();

      if (lower.includes('attendance') || lower.includes('grade') || lower.includes('cgpa')) {
        reply = "Tip: You can use the GradePulse tab to calculate your target GPA and check how many classes you can skip while maintaining the mandatory 75% attendance rule!";
      } else if (lower.includes('food') || lower.includes('canteen') || lower.includes('cafe') || lower.includes('lunch')) {
        reply = "Tip: Use the BiteTrack tab to inspect live cafeteria queues and generate an express token to skip long food lines!";
      } else if (lower.includes('book') || lower.includes('buy') || lower.includes('sell') || lower.includes('swap')) {
        reply = "Tip: Visit UniMarket to browse second-hand textbooks, electronics, and skill swaps from fellow campus peers.";
      } else if (lower.includes('event') || lower.includes('club')) {
        reply = "Tip: Check the Clubs & Societies tab for upcoming workshops, Robo-Soccer championships, and coding challenges.";
      } else {
        reply = `Great question regarding "${userMsg}"! UniSphere AI recommends connecting with your department faculty in the Central Library or posting in the Discussion Forum.`;
      }

      setMessages(prev => [...prev, { sender: 'ai', text: reply }]);
    }, 600);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-slideUp flex flex-col h-[500px]">
      {/* Drawer Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-white/10 backdrop-blur">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold tracking-tight">UniSphere AI</h4>
            <span className="text-[10px] text-indigo-200">Smart Campus Helper</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 transition">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950/60">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-indigo-600 text-white font-medium'
                  : 'bg-slate-800 border border-slate-700 text-slate-200'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Prompts */}
      <div className="px-3 py-2 bg-slate-900 border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto text-[11px]">
        <button
          onClick={() => setInput("How does GradePulse work?")}
          className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 text-indigo-300 font-medium"
        >
          🎓 GradePulse Tips
        </button>
        <button
          onClick={() => setInput("How to skip food queues?")}
          className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 text-amber-300 font-medium"
        >
          🍔 BiteTrack Queues
        </button>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2">
        <input
          type="text"
          placeholder="Ask UniSphere AI..."
          value={input}
          onChange={e => setInput(e.target.value)}
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
