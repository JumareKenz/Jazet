'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { api, authApi, getApiError } from '@/lib/api';

interface Occasion {
  id: string;
  name: string;
  date: string;
  notifyDaysBefore: number;
  notified: boolean;
}

const PRESETS = ['Wedding', 'Eid al-Fitr', 'Eid al-Adha', 'Christmas', 'Birthday', 'Anniversary', 'Naming Ceremony', 'Graduation', 'Custom'];

function daysUntil(dateStr: string): number {
  const d = new Date(dateStr);
  const now = new Date();
  return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export default function OccasionsPage() {
  const router = useRouter();
  const { user, loading } = useAuthStore();
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', date: '', notifyDaysBefore: 21 });
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) { router.replace('/auth/login'); return; }
    if (user) {
      api.get<{ data: Occasion[] }>('/occasions')
        .then((res) => setOccasions(res.data.data))
        .catch(() => {})
        .finally(() => setIsLoading(false));
    }
  }, [user, loading, router]);

  async function handleSave() {
    if (!form.name || !form.date) { setError('Name and date are required.'); return; }
    setIsSaving(true); setError('');
    try {
      const res = await api.post<{ data: Occasion }>('/occasions', {
        ...form, date: new Date(form.date).toISOString(),
      });
      setOccasions((prev) => [...prev, res.data.data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
      setShowForm(false);
      setForm({ name: '', date: '', notifyDaysBefore: 21 });
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await api.delete(`/occasions/${id}`);
    setOccasions((prev) => prev.filter((o) => o.id !== id));
  }

  if (loading || isLoading) return <div className="min-h-screen bg-obsidian flex items-center justify-center"><div className="w-8 h-8 border-2 border-gold-pure border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-obsidian pt-20 pb-20 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <div>
            <button onClick={() => router.push('/profile')} className="flex items-center gap-2 text-ivory/40 hover:text-ivory/60 text-sm mb-3 transition-colors">
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none"><path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Profile
            </button>
            <h1 className="font-cinzel text-3xl text-ivory">My Occasions</h1>
            <p className="text-ivory/40 text-sm mt-1">We'll remind you to order in time for every celebration.</p>
          </div>
          <button onClick={() => setShowForm(true)}
            className="w-10 h-10 rounded-full bg-gold-pure flex items-center justify-center text-obsidian hover:bg-gold-light transition-colors">
            <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
              <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Occasion list */}
        <div className="space-y-3">
          <AnimatePresence>
            {occasions.map((occ) => {
              const days = daysUntil(occ.date);
              const isPast = days < 0;
              const isSoon = days >= 0 && days <= occ.notifyDaysBefore;

              return (
                <motion.div key={occ.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
                  className={`glass-card rounded-2xl border p-5 flex items-center gap-4 ${isSoon && !isPast ? 'border-gold-pure/25' : 'border-white/5'}`}>
                  {/* Date ring */}
                  <div className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center flex-shrink-0 ${isSoon && !isPast ? 'bg-gold-pure/15 border border-gold-pure/30' : 'bg-white/5 border border-white/8'}`}>
                    <p className={`font-cinzel text-lg leading-none ${isSoon && !isPast ? 'text-gold-pure' : 'text-ivory/60'}`}>
                      {new Date(occ.date).getDate()}
                    </p>
                    <p className="text-ivory/30 text-[9px] uppercase">
                      {new Date(occ.date).toLocaleDateString('en-NG', { month: 'short' })}
                    </p>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className={`font-cinzel text-sm ${isSoon && !isPast ? 'text-ivory' : 'text-ivory/70'}`}>{occ.name}</p>
                    <p className="text-ivory/30 text-xs mt-0.5">
                      {new Date(occ.date).toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    {!isPast && (
                      <p className={`text-xs mt-1 font-medium ${isSoon ? 'text-gold-pure' : 'text-ivory/30'}`}>
                        {days === 0 ? 'Today!' : `${days} day${days !== 1 ? 's' : ''} away`}
                        {isSoon && ' · Order soon'}
                      </p>
                    )}
                    {isPast && <p className="text-ivory/20 text-xs mt-1">Passed</p>}
                  </div>

                  {/* Reminder badge */}
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <span className="text-ivory/20 text-xs">Notify {occ.notifyDaysBefore}d before</span>
                    <div className="flex gap-2">
                      {isSoon && !isPast && (
                        <button onClick={() => router.push('/design')}
                          className="text-xs text-gold-pure/70 hover:text-gold-pure transition-colors font-cinzel">
                          Design
                        </button>
                      )}
                      <button onClick={() => handleDelete(occ.id)} className="text-ivory/20 hover:text-red-400 transition-colors">
                        <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                          <path d="M3 4h10M6 4V3h4v1M5 4v8a1 1 0 001 1h4a1 1 0 001-1V4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {occasions.length === 0 && (
            <div className="text-center py-16">
              <p className="text-4xl mb-4">📅</p>
              <p className="font-cinzel text-xl text-ivory mb-2">No occasions yet</p>
              <p className="text-ivory/40 text-sm">Add your upcoming celebrations and we'll remind you to order on time.</p>
            </div>
          )}
        </div>

        {/* Add form modal */}
        <AnimatePresence>
          {showForm && (
            <>
              <motion.div className="fixed inset-0 bg-obsidian/80 backdrop-blur-sm z-40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowForm(false)} />
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 40 }}
                className="fixed bottom-0 inset-x-0 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[480px] bg-midnight border-t md:border border-gold-pure/15 rounded-t-2xl md:rounded-2xl p-6 z-50"
              >
                <div className="flex items-center justify-between mb-6">
                  <p className="font-cinzel text-ivory text-lg">New Occasion</p>
                  <button onClick={() => setShowForm(false)} className="text-ivory/30 hover:text-ivory/60">
                    <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none"><path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Preset chips */}
                  <div className="flex flex-wrap gap-2">
                    {PRESETS.map((p) => (
                      <button key={p} onClick={() => setForm((f) => ({ ...f, name: p === 'Custom' ? '' : p }))}
                        className={`px-3 py-1.5 rounded-full text-xs transition-all ${form.name === p ? 'bg-gold-pure text-obsidian' : 'bg-white/5 text-ivory/50 hover:bg-white/10'}`}>
                        {p}
                      </button>
                    ))}
                  </div>

                  <input
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Occasion name"
                    className="w-full bg-transparent border-b border-white/15 focus:border-gold-pure/50 text-ivory placeholder-ivory/25 py-3 text-sm focus:outline-none transition-colors"
                  />

                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                    className="w-full bg-transparent border-b border-white/15 focus:border-gold-pure/50 text-ivory py-3 text-sm focus:outline-none transition-colors"
                  />

                  <div>
                    <div className="flex justify-between text-xs text-ivory/40 mb-2">
                      <span>Notify me before</span>
                      <span className="text-gold-pure">{form.notifyDaysBefore} days</span>
                    </div>
                    <input type="range" min={7} max={90} step={7} value={form.notifyDaysBefore}
                      onChange={(e) => setForm((f) => ({ ...f, notifyDaysBefore: parseInt(e.target.value) }))}
                      className="w-full accent-gold-pure cursor-pointer" />
                    <div className="flex justify-between text-[10px] text-ivory/20 mt-1">
                      <span>1 week</span><span>3 months</span>
                    </div>
                  </div>

                  {error && <p className="text-red-400 text-sm">{error}</p>}

                  <button onClick={handleSave} disabled={isSaving}
                    className="w-full py-3 bg-gold-pure disabled:opacity-50 text-obsidian font-cinzel text-xs tracking-widest uppercase rounded-xl mt-2">
                    {isSaving ? 'Saving…' : 'Save Occasion'}
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
