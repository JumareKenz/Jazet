'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDesignStore } from '@/store/design';
import { GarmentSilhouette } from '@/components/design/GarmentSilhouette';
import { api, authApi, getApiError } from '@/lib/api';
import type { DesignConfig } from '@/store/design';

const FIELD_LABELS: Record<string, string> = {
  garmentType: 'Garment',
  primaryFabric: 'Primary Fabric',
  primaryColor: 'Primary Colour',
  secondaryFabric: 'Secondary Fabric',
  secondaryColor: 'Secondary Colour',
  embroideryStyle: 'Embroidery Style',
  embroideryPlacement: 'Embroidery Placement',
  embroideryColor: 'Embroidery Colour',
  neckline: 'Neckline',
  sleeveStyle: 'Sleeve Style',
  garmentLength: 'Length',
  liningColor: 'Lining',
  monogram: 'Monogram',
  specialInstructions: 'Special Notes',
};

function EditableField({
  label,
  value,
  onSave,
}: {
  label: string;
  value: string;
  onSave: (v: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function commit() {
    setEditing(false);
    if (draft !== value) onSave(draft);
  }

  return (
    <div className="flex items-start justify-between py-3 border-b border-white/5 last:border-0 group">
      <span className="text-ivory/40 text-xs w-32 flex-shrink-0 pt-0.5">{label}</span>
      {editing ? (
        <div className="flex-1 flex gap-2">
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }}
            className="flex-1 bg-transparent border-b border-gold-pure/50 text-ivory text-sm focus:outline-none pb-0.5"
          />
          <button onClick={commit} className="text-gold-pure text-xs">Save</button>
        </div>
      ) : (
        <div className="flex-1 flex items-start justify-between gap-2">
          <span className="text-ivory text-sm">{value || '—'}</span>
          <button
            onClick={() => { setDraft(value); setEditing(true); }}
            className="text-ivory/20 hover:text-gold-pure/70 transition-colors opacity-0 group-hover:opacity-100"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 14 14" fill="none">
              <path d="M9 2l3 3-7 7H2v-3l7-7z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

function RefineChatPanel({
  onClose,
  onUpdate,
}: {
  onClose: () => void;
  onUpdate: (config: Partial<DesignConfig>) => void;
}) {
  const { currentConfig, chatHistory, addChatMessage } = useDesignStore();
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  async function send() {
    if (!input.trim() || isThinking) return;
    const text = input.trim();
    setInput('');
    addChatMessage({ role: 'user', content: text });
    setIsThinking(true);
    try {
      const res = await api.post<{ data: { message: string; designUpdate: Partial<DesignConfig> | null } }>(
        '/designs/ai/chat',
        { message: text, chatHistory, currentConfig },
      );
      const { message, designUpdate } = res.data.data;
      addChatMessage({ role: 'assistant', content: message });
      if (designUpdate) onUpdate(designUpdate);
    } catch {
      // silent
    } finally {
      setIsThinking(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-0 inset-x-0 md:right-0 md:left-auto md:w-96 bg-midnight border-t md:border border-gold-pure/20 rounded-t-2xl md:rounded-2xl md:m-6 z-40 shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <p className="font-cinzel text-ivory text-sm">Refine with AI</p>
        <button onClick={onClose} className="text-ivory/40 hover:text-ivory/70">
          <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="max-h-56 overflow-y-auto px-5 py-4 space-y-3">
        {chatHistory.slice(-6).map((m, i) => (
          <div key={i} className={`text-xs ${m.role === 'assistant' ? 'text-ivory/70' : 'text-gold-pure/80 text-right'}`}>
            {m.content}
          </div>
        ))}
        {isThinking && <div className="text-xs text-ivory/30 italic">Thinking…</div>}
      </div>

      <div className="px-5 py-4 border-t border-white/5 flex gap-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Make the embroidery more minimal…"
          className="flex-1 bg-transparent border-b border-white/10 focus:border-gold-pure/40 text-ivory text-sm pb-1 focus:outline-none placeholder-ivory/20 transition-colors"
        />
        <button onClick={send} disabled={!input.trim() || isThinking}
          className="text-gold-pure disabled:opacity-30 transition-opacity">
          <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
            <path d="M4 10h12M10 4l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}

function PreviewContent() {
  const router = useRouter();
  const params = useSearchParams();
  const designId = params.get('id');

  const {
    currentConfig,
    currentGarmentId,
    designSource,
    savedDesign,
    updateConfig,
    saveDesign,
    updateSavedDesign,
    setSavedDesign,
  } = useDesignStore();

  const [showRefine, setShowRefine] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(!!designId && !savedDesign);
  const [error, setError] = useState('');

  // Load existing design if id param
  useEffect(() => {
    if (!designId || savedDesign?.id === designId) { setIsLoading(false); return; }
    api.get<{ data: { config: DesignConfig; garment: { id: string } } }>(`/designs/${designId}`)
      .then((res) => {
        updateConfig(res.data.data.config);
        useDesignStore.getState().setGarment(res.data.data.garment.id);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [designId, savedDesign, updateConfig]);

  const handleFieldSave = useCallback(
    async (key: string, value: string) => {
      updateConfig({ [key]: value });
      if (savedDesign || designId) {
        const id = designId ?? savedDesign?.id;
        if (id) {
          await updateSavedDesign(id, { config: { [key]: value } });
        }
      }
    },
    [updateConfig, updateSavedDesign, savedDesign, designId],
  );

  const handleRefineUpdate = useCallback(
    (patch: Partial<DesignConfig>) => {
      updateConfig(patch);
    },
    [updateConfig],
  );

  async function handleSaveAndOrder() {
    setIsSaving(true);
    setError('');
    try {
      if (!savedDesign && !designId) {
        const design = await saveDesign();
        setSavedDesign(design);
        router.push(`/design/preview?id=${design.id}`);
      } else {
        router.push('/checkout/summary');
      }
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleTryOn() {
    let id = designId ?? savedDesign?.id;
    if (!id) {
      try {
        setIsSaving(true);
        const design = await saveDesign();
        setSavedDesign(design);
        id = design.id;
      } catch (err) {
        setError(getApiError(err));
        setIsSaving(false);
        return;
      } finally {
        setIsSaving(false);
      }
    }
    router.push(`/tryon?designId=${id}`);
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gold-pure border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const displayFields = Object.entries(FIELD_LABELS)
    .filter(([key]) => key in currentConfig || currentConfig[key as keyof DesignConfig] !== undefined)
    .map(([key, label]) => ({
      key,
      label,
      value: (() => {
        const v = currentConfig[key as keyof DesignConfig];
        if (v === null || v === undefined) return '';
        if (Array.isArray(v)) return v.join(', ');
        return String(v);
      })(),
    }))
    .filter((f) => f.value && f.value !== 'false');

  const sourceLabel: Record<string, string> = {
    CHAT: 'AI Stylist Chat',
    QUIZ: 'Style Quiz',
    INSPIRATION: 'Inspiration',
    MIXED: 'Refined Design',
  };

  return (
    <div className="min-h-screen bg-obsidian pt-16 pb-32">
      <div className="max-w-5xl mx-auto px-4 pt-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-center gap-3 mb-1">
            <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase">
              {sourceLabel[designSource]}
            </p>
            <div className="flex-1 h-px bg-gold-pure/10" />
          </div>
          <h1 className="font-cinzel text-4xl text-ivory">
            {currentConfig.garmentType ?? 'Your Design'}
          </h1>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Left: Silhouette */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <div className="glass-card rounded-2xl border border-white/5 p-8 flex items-center justify-center">
              <GarmentSilhouette
                config={currentConfig}
                className="h-[360px] w-full max-w-[240px]"
                animated
              />
            </div>

            {/* Quick action buttons */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <button
                onClick={() => setShowRefine((v) => !v)}
                className="py-2.5 px-4 rounded-xl glass-card border border-white/8 hover:border-gold-pure/20 text-ivory/60 hover:text-ivory text-sm transition-all flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
                Refine with AI
              </button>
              <button
                onClick={() => router.push('/design/chat')}
                className="py-2.5 px-4 rounded-xl glass-card border border-white/8 hover:border-gold-pure/20 text-ivory/60 hover:text-ivory text-sm transition-all flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                  <path d="M2 12V4l5-2 5 2v8l-5 2-5-2z" stroke="currentColor" strokeWidth="1.2" />
                </svg>
                Redesign
              </button>
            </div>
          </motion.div>

          {/* Right: Design specs */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <div className="glass-card rounded-2xl border border-white/5 p-6">
              <p className="font-cinzel text-xs text-ivory/30 uppercase tracking-widest mb-4">Design Specifications</p>
              <p className="text-ivory/40 text-xs mb-5">Click any value to edit it</p>

              {displayFields.length > 0 ? (
                displayFields.map((f) => (
                  <EditableField
                    key={f.key}
                    label={f.label}
                    value={f.value}
                    onSave={(v) => handleFieldSave(f.key, v)}
                  />
                ))
              ) : (
                <p className="text-ivory/20 text-sm italic">
                  No design specs yet. Chat or take the quiz to get started.
                </p>
              )}
            </div>

            {error && (
              <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* Try On CTA */}
            <motion.button
              onClick={handleTryOn}
              disabled={isSaving}
              animate={{
                boxShadow: [
                  '0 0 0 0 rgba(201,168,76,0)',
                  '0 0 25px 6px rgba(201,168,76,0.2)',
                  '0 0 0 0 rgba(201,168,76,0)',
                ],
              }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-full mt-5 py-4 bg-gold-pure text-obsidian font-cinzel text-sm tracking-widest uppercase rounded-2xl disabled:opacity-60 transition-all"
            >
              {isSaving ? 'Saving…' : 'Try It On →'}
            </motion.button>

            <button
              onClick={handleSaveAndOrder}
              disabled={isSaving}
              className="w-full mt-3 py-3 border border-gold-pure/30 hover:border-gold-pure/60 text-ivory/70 hover:text-ivory font-cinzel text-xs tracking-widest uppercase rounded-2xl transition-all"
            >
              Skip Try-On & Order
            </button>
          </motion.div>
        </div>
      </div>

      {/* Refine AI panel */}
      <AnimatePresence>
        {showRefine && (
          <RefineChatPanel
            onClose={() => setShowRefine(false)}
            onUpdate={handleRefineUpdate}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function PreviewPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-obsidian flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gold-pure border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <PreviewContent />
    </Suspense>
  );
}
