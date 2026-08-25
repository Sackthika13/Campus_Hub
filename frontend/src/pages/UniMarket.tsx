import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { Plus, Search, Tag, Trash2, Mail } from 'lucide-react';

interface MarketItem {
  id: string;
  title: string;
  category: string;
  price: number;
  sellerId: string;
  sellerName: string;
  sellerContact: string;
  condition: string;
  description: string;
  type: 'Sale' | 'Swap';
  createdAt: string;
}

export const UniMarket: React.FC = () => {
  const { token, user } = useAuth();
  const [items, setItems] = useState<MarketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Textbook');
  const [price, setPrice] = useState('0');
  const [condition, setCondition] = useState('Like New');
  const [type, setType] = useState<'Sale' | 'Swap'>('Sale');
  const [description, setDescription] = useState('');

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/unimarket`);
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      }
    } catch (err) {
      console.error("Failed to load market items", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/unimarket`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && active) setItems(data);
      })
      .catch(err => console.error("Failed to load market items", err))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    try {
      const res = await fetch(`${API_BASE}/unimarket`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          category,
          price: Number(price),
          condition,
          type,
          description
        })
      });

      if (res.ok) {
        setShowModal(false);
        setTitle('');
        setDescription('');
        fetchItems();
      }
    } catch (err) {
      console.error("Failed to post market item", err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/unimarket/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchItems();
      }
    } catch (err) {
      console.error("Failed to delete market item", err);
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCat === '' || item.category === selectedCat;
    return matchesSearch && matchesCat;
  });

  if (loading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <div className="h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase tracking-widest">
            Peer-to-Peer Campus Commerce
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mt-1">
            UniMarket & Skill Exchange
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Buy, sell used textbooks & lab kits, or swap skills with fellow campus peers.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm px-5 py-3 rounded-2xl shadow-lg shadow-purple-600/30 transition duration-200"
        >
          <Plus className="h-5 w-5" /> Post Listing or Skill Swap
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-900 border border-slate-800 p-4 rounded-3xl">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search textbooks, electronics, skills..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {['', 'Textbook', 'Electronics', 'Lab Equipment', 'Skill Swap'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                selectedCat === cat ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
              }`}
            >
              {cat || 'All Items'}
            </button>
          ))}
        </div>
      </div>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map(item => (
          <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between hover:border-slate-700 transition">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold border ${
                  item.type === 'Swap' ? 'bg-sky-500/10 text-sky-400 border-sky-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                }`}>
                  {item.type === 'Swap' ? '🔄 Skill Exchange' : `₹${item.price}`}
                </span>

                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                  <Tag className="h-3 w-3 text-purple-400" /> {item.category}
                </span>
              </div>

              <h3 className="text-lg font-bold text-white leading-snug">{item.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{item.description}</p>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="text-slate-300 font-semibold">{item.sellerName}</div>
                <div className="text-[11px] text-slate-500">{item.condition}</div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${item.sellerContact}?subject=Inquiry regarding UniMarket listing: ${encodeURIComponent(item.title)}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-indigo-300 font-semibold text-xs transition"
                >
                  <Mail className="h-3.5 w-3.5" /> Contact Student
                </a>

                {user && (user.id === item.sellerId || user.role === 'Admin') && (
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition"
                    title="Delete listing"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-4">Post Item / Skill Swap Listing</h3>
            <form onSubmit={handleCreateItem} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Organic Chemistry Notes / React Tutoring"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Listing Type</label>
                  <select
                    value={type}
                    onChange={e => setType(e.target.value as 'Sale' | 'Swap')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                  >
                    <option value="Sale">Item Sale (₹)</option>
                    <option value="Swap">Skill Swap / Barter</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                  >
                    <option value="Textbook">Textbook</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Lab Equipment">Lab Equipment</option>
                    <option value="Skill Swap">Skill Swap</option>
                    <option value="General">General Hostel Item</option>
                  </select>
                </div>
              </div>

              {type === 'Sale' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Price (₹ INR)</label>
                    <input
                      type="number"
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Item Condition</label>
                    <select
                      value={condition}
                      onChange={e => setCondition(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                    >
                      <option value="Brand New">Brand New</option>
                      <option value="Like New">Like New</option>
                      <option value="Good">Good</option>
                      <option value="Fair">Fair</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Description & Condition</label>
                <textarea
                  rows={3}
                  placeholder="Describe the item condition or the skills you offer/want in return..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-semibold hover:bg-slate-750"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-500"
                >
                  Publish Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
