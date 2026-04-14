'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useMeasurementStore } from '@/store/measurement';
import { cmToInch } from '@/services/measurement';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

interface DisplayField {
  key: string;
  label: string;
  group: string;
}

const displayFields: DisplayField[] = [
  { key: 'height', label: 'Height', group: 'Body' },
  { key: 'chest', label: 'Chest / Bust', group: 'Upper Body' },
  { key: 'waist', label: 'Waist', group: 'Upper Body' },
  { key: 'hips', label: 'Hips', group: 'Upper Body' },
  { key: 'shoulderWidth', label: 'Shoulder Width', group: 'Upper Body' },
  { key: 'neck', label: 'Neck', group: 'Upper Body' },
  { key: 'armHole', label: 'Arm Hole', group: 'Arm' },
  { key: 'sleeveLength', label: 'Sleeve Length', group: 'Arm' },
  { key: 'wrist', label: 'Wrist', group: 'Arm' },
  { key: 'garmentLength', label: 'Garment Length', group: 'Lower Body' },
  { key: 'thigh', label: 'Thigh', group: 'Lower Body' },
  { key: 'weight', label: 'Weight', group: 'Body' },
];

const groups = ['Body', 'Upper Body', 'Arm', 'Lower Body'];

const methodLabels: Record<string, string> = {
  LIVE_SCAN: 'AI Body Scan',
  PHOTO: 'Photo Analysis',
  MANUAL: 'Manual Entry',
};

export default function ReviewPage() {
  const router = useRouter();
  const { toast } = useToast();

  const {
    pendingMeasurements,
    pendingMethod,
    unit,
    setUnit,
    savePassport,
    isLoading,
    error,
    clearPending,
  } = useMeasurementStore();

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!pendingMeasurements) {
      router.replace('/measure');
    }
  }, [pendingMeasurements, router]);

  if (!pendingMeasurements || !pendingMethod) return null;

  function displayVal(key: string): string {
    const raw = (pendingMeasurements as Record<string, number | undefined>)[key];
    if (raw === undefined || raw === null) return '—';
    const val = unit === 'in' ? cmToInch(raw) : raw;
    return `${val} ${key === 'weight' ? 'kg' : unit}`;
  }

  async function handleSave() {
    if (!pendingMeasurements || !pendingMethod) return;
    try {
      await savePassport(pendingMeasurements, pendingMethod);
      setSaved(true);
    } catch {
      // error is in store
    }
  }

  function handleDone() {
    clearPending();
    router.push('/');
  }

  return (
    <div className="min-h-screen bg-obsidian pt-20 pb-20 px-4">
      <div className="max-w-xl mx-auto">
        <AnimatePresence mode="wait">
          {!saved ? (
            <motion.div key="review" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className="text-center mb-10">
                <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-3">
                  Review
                </p>
                <h1 className="font-cinzel text-3xl text-ivory mb-2">Your Measurements</h1>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <span className="text-ivory/40 text-sm">Captured via</span>
                  <span className="text-gold-pure text-sm font-medium">
                    {methodLabels[pendingMethod]}
                  </span>
                </div>
              </div>

              {/* Unit toggle */}
              <div className="flex gap-3 mb-8">
                {(['cm', 'in'] as const).map((u) => (
                  <button
                    key={u}
                    onClick={() => setUnit(u)}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${u === unit ? 'bg-gold-pure text-obsidian' : 'bg-white/5 text-ivory/60 hover:bg-white/10'}`}
                  >
                    {u === 'cm' ? 'cm' : 'inches'}
                  </button>
                ))}
              </div>

              {/* Measurement groups */}
              <div className="space-y-6 mb-8">
                {groups.map((group) => {
                  const groupFields = displayFields.filter((f) => f.group === group);
                  return (
                    <div key={group} className="glass-card rounded-2xl border border-white/5 overflow-hidden">
                      <div className="px-5 py-3 bg-white/3 border-b border-white/5">
                        <p className="font-cinzel text-xs text-ivory/40 uppercase tracking-widest">{group}</p>
                      </div>
                      <div className="divide-y divide-white/5">
                        {groupFields.map((field) => (
                          <div key={field.key} className="flex items-center justify-between px-5 py-3.5">
                            <span className="text-ivory/60 text-sm">{field.label}</span>
                            <span className="text-ivory font-medium text-sm tabular-nums">
                              {displayVal(field.key)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* AI disclaimer for scan/photo */}
              {pendingMethod !== 'MANUAL' && (
                <div className="glass-card rounded-xl p-4 border border-gold-pure/10 mb-6 flex gap-3">
                  <span className="text-gold-pure text-lg flex-shrink-0">ℹ</span>
                  <p className="text-ivory/40 text-sm leading-relaxed">
                    AI-extracted measurements are estimates based on pose landmarks and anthropometric
                    ratios. For best results, you may adjust individual values after saving.
                  </p>
                </div>
              )}

              {error && (
                <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <Button className="w-full mb-3" onClick={handleSave} disabled={isLoading}>
                {isLoading ? 'Saving…' : 'Save to My Passport'}
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => router.back()}>
                Go Back &amp; Adjust
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="saved"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="pt-10 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 10 }}
                className="w-24 h-24 rounded-full bg-gold-pure/20 border border-gold-pure/50 flex items-center justify-center mx-auto mb-6"
              >
                <svg className="w-12 h-12 text-gold-pure" viewBox="0 0 24 24" fill="none">
                  <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </motion.div>

              <h1 className="font-cinzel text-4xl text-ivory mb-3">Passport Saved</h1>
              <p className="text-ivory/50 font-cormorant text-xl mb-4">
                Your measurements are now on file and will be applied to all future orders.
              </p>

              {/* Decorative divider */}
              <div className="flex items-center gap-3 max-w-xs mx-auto mb-10">
                <div className="flex-1 h-px bg-gold-pure/20" />
                <div className="w-1.5 h-1.5 rounded-full bg-gold-pure/40" />
                <div className="flex-1 h-px bg-gold-pure/20" />
              </div>

              <Button className="w-full mb-3" onClick={handleDone}>
                Return to Home
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => router.push('/measure')}>
                Update Measurements
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
