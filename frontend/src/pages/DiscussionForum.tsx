import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { MessageSquare, Plus, Send, Info } from 'lucide-react';
import io from 'socket.io-client';

interface Reply {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
}

interface Discussion {
  id: string;
  title: string;
  category: string;
  authorId: string;
  authorName: string;
  content: string;
  replies: Reply[];
  createdAt: string;
}

export const DiscussionForum: React.FC = () => {
  const { token } = useAuth();
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedThread, setSelectedThread] = useState<Discussion | null>(null);

  // Form State (New Thread)
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Coding');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState('');

  // Form State (New Reply)
  const [replyText, setReplyText] = useState('');

  const fetchDiscussions = useCallback(() => {
    if (!token) return;
    fetch(`${API_BASE}/discussions`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setDiscussions(data);
          if (selectedThread) {
            const updated = data.find(d => d.id === selectedThread.id);
            if (updated) setSelectedThread(updated);
          }
        }
      })
      .catch(console.error);
  }, [token, selectedThread]);

  useEffect(() => {
    fetchDiscussions();
  }, [fetchDiscussions]);

  // Set up socket listener for live discussion replies
  useEffect(() => {
    const socket = io('http://localhost:5000');
    
    socket.on('receive_discussion_message', () => {
      // Whenever a reply is added, sync discussion lists
      fetchDiscussions();
    });

    return () => {
      socket.disconnect();
    };
  }, [fetchDiscussions]);

  const handleSubmitThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFormError('');

    if (!title || !content || !category) {
      setFormError('Please fill out all fields.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/discussions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, category, content })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish thread.');

      setDiscussions(prev => [data, ...prev]);
      setShowAddForm(false);
      setTitle('');
      setContent('');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedThread || !replyText.trim()) return;

    try {
      const res = await fetch(`${API_BASE}/discussions/${selectedThread.id}/replies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: replyText })
      });
      const data = await res.json();
      if (res.ok) {
        setDiscussions(prev => prev.map(d => d.id === selectedThread.id ? data : d));
        setSelectedThread(data);
        setReplyText('');
        
        // Emit event to notify other sockets
        const socket = io('http://localhost:5000');
        socket.emit('send_discussion_message', { threadId: selectedThread.id });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const categories = ['Coding', 'Placement', 'Academics', 'Hostel', 'Events', 'General'];

  const filteredThreads = selectedCategory
    ? discussions.filter(d => d.category === selectedCategory)
    : discussions;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Discussion Forum
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Exchange coding questions, share placement tips, discuss hostel facilities, or chat about events.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 rounded-xl transition duration-200 shadow-md shadow-indigo-600/20 text-sm self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? 'Close Editor' : 'Start Discussion'}
        </button>
      </div>

      {/* Add Thread Form */}
      {showAddForm && (
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-xl max-w-2xl animate-slideDown">
          <h3 className="text-base font-bold text-white mb-4">Start New Topic</h3>
          {formError && <p className="text-rose-400 text-xs mb-3">{formError}</p>}
          <form onSubmit={handleSubmitThread} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Topic Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Tips for dynamic programming problems"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Discussion Details *</label>
              <textarea
                rows={4}
                placeholder="Elaborate your query or announcement..."
                value={content}
                onChange={e => setContent(e.target.value)}
                className="w-full bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            <button type="submit" className="bg-indigo-600 text-white font-bold text-xs px-6 py-2.5 rounded-xl">
              Post Topic
            </button>
          </form>
        </div>
      )}

      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory('')}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
            selectedCategory === ''
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
          }`}
        >
          All Topics
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Forum Split: Left Topics List, Right Selected Thread Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Threads list */}
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
          {filteredThreads.length === 0 ? (
            <div className="text-center py-10 bg-slate-800 border border-slate-700/60 rounded-2xl text-slate-500 text-xs">
              No topics created in this category.
            </div>
          ) : (
            filteredThreads.map(thread => {
              const isSelected = selectedThread?.id === thread.id;
              return (
                <div
                  key={thread.id}
                  onClick={() => setSelectedThread(thread)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'bg-indigo-600/10 border-indigo-500 shadow-md'
                      : 'bg-slate-800 border-slate-700/60 hover:border-slate-650'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold mb-2">
                    <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded">
                      {thread.category}
                    </span>
                    <span>{new Date(thread.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h4 className="font-bold text-white text-sm line-clamp-1 leading-snug">
                    {thread.title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                    {thread.content}
                  </p>
                  
                  <div className="flex items-center justify-between text-[10px] text-slate-450 mt-4 font-semibold border-t border-slate-750 pt-2">
                    <span>By {thread.authorName}</span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5" /> {thread.replies.length} replies
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Side: Selected Thread replies */}
        <div className="lg:col-span-2 space-y-4">
          {selectedThread ? (
            <div className="bg-slate-800 border border-slate-700/60 rounded-2xl p-6 shadow-md space-y-6">
              
              {/* Thread Info */}
              <div className="border-b border-slate-700/60 pb-6 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 px-2.5 py-1 rounded font-bold">
                    {selectedThread.category}
                  </span>
                  <span>Posted on: {new Date(selectedThread.createdAt).toLocaleString()}</span>
                </div>
                <h3 className="text-xl font-extrabold text-white leading-tight">{selectedThread.title}</h3>
                <p className="text-sm text-slate-350 leading-relaxed font-normal whitespace-pre-wrap">
                  {selectedThread.content}
                </p>
                <div className="text-xs text-indigo-400 font-semibold">
                  Author: {selectedThread.authorName}
                </div>
              </div>

              {/* Replies Container */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-white">Replies ({selectedThread.replies.length})</h4>
                
                {selectedThread.replies.length === 0 ? (
                  <div className="text-center py-6 bg-slate-900/30 rounded-xl text-slate-500 text-xs">
                    No replies yet. Be the first to answer!
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                    {selectedThread.replies.map(reply => (
                      <div key={reply.id} className="bg-slate-900/60 border border-slate-850 p-4 rounded-xl space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] text-slate-500">
                          <span className="font-semibold text-slate-350">{reply.authorName}</span>
                          <span>{new Date(reply.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed font-normal">
                          {reply.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Write Reply Form */}
              <form onSubmit={handleSubmitReply} className="flex gap-3 border-t border-slate-700/60 pt-4">
                <input
                  type="text"
                  placeholder="Write a constructive reply..."
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-750 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-1 text-xs"
                >
                  <span>Send</span>
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>

            </div>
          ) : (
            <div className="h-64 flex flex-col justify-center items-center bg-slate-800 border border-slate-700/60 rounded-2xl text-slate-500 text-sm">
              <Info className="h-8 w-8 text-slate-600 mb-2" />
              <span>Select a topic thread from the left menu to view discussions & replies.</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
