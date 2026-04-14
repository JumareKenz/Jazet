'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useDesignStore } from '@/store/design';
import { GarmentSilhouette } from '@/components/design/GarmentSilhouette';
import { api, authApi, getApiError } from '@/lib/api';
import type { DesignConfig } from '@/store/design';

const INITIAL_MESSAGE = "Welcome to Jazet ✨ I'm here to bring your perfect traditional outfit to life. Tell me — what's the occasion?";

interface ApiChatResponse {
  data: {
    message: string;
    designUpdate: Partial<DesignConfig> | null;
  };
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex items-end gap-3"
    >
      <div className="w-7 h-7 rounded-full bg-gold-pure/20 border border-gold-pure/30 flex items-center justify-center flex-shrink-0">
        <svg viewBox="0 0 16 16" className="w-4 h-4 text-gold-pure" fill="currentColor">
          <path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM0 8a8 8 0 1116 0A8 8 0 010 8z" />
          <path d="M6.5 5.5a1 1 0 100-2 1 1 0 000 2zM10 5.5a1 1 0 100-2 1 1 0 000 2zM8 11a3 3 0 01-2.5-1.3.5.5 0 01.83-.54A2 2 0 0010 9.17a.5.5 0 01.83.54A3 3 0 018 11z" />
        </svg>
      </div>
      <div className="glass-card rounded-2xl rounded-bl-sm px-4 py-3 border border-white/5">
        <div className="flex gap-1 items-center h-4">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-gold-pure"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function ChatBubble({ role, content }: { role: 'user' | 'assistant'; content: string }) {
  const isAi = role === 'assistant';
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`flex items-end gap-3 ${isAi ? '' : 'flex-row-reverse'}`}
    >
      {isAi && (
        <div className="w-7 h-7 rounded-full bg-gold-pure/20 border border-gold-pure/30 flex items-center justify-center flex-shrink-0 mb-0.5">
          <span className="text-gold-pure text-[10px] font-cinzel">J</span>
        </div>
      )}
      <div
        className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isAi
            ? 'glass-card border border-white/5 rounded-bl-sm text-ivory/90'
            : 'bg-gold-pure/15 border border-gold-pure/20 rounded-br-sm text-ivory'
        }`}
      >
        {content}
      </div>
    </motion.div>
  );
}

export default function ChatPage() {
  const router = useRouter();
  const {
    currentConfig,
    chatHistory,
    currentGarmentId,
    updateConfig,
    addChatMessage,
    setDesignSource,
    saveDesign,
  } = useDesignStore();

  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Init with AI greeting if no history
  const messages = chatHistory.length === 0
    ? [{ role: 'assistant' as const, content: INITIAL_MESSAGE }]
    : chatHistory;

  useEffect(() => {
    setDesignSource('CHAT');
  }, [setDesignSource]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isThinking) return;

    setInput('');
    setError('');

    // Add user message
    const userMsg = { role: 'user' as const, content: text };
    addChatMessage(userMsg);
    setIsThinking(true);

    try {
      const res = await api.post<ApiChatResponse>('/designs/ai/chat', {
        message: text,
        chatHistory: messages.filter((m) => m.role !== undefined),
        currentConfig,
      });

      const { message: aiMessage, designUpdate } = res.data.data;

      // Add AI response
      addChatMessage({ role: 'assistant', content: aiMessage });

      // Apply design update if present
      if (designUpdate) {
        updateConfig(designUpdate);
      }
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setIsThinking(false);
      inputRef.current?.focus();
    }
  }, [input, isThinking, messages, currentConfig, addChatMessage, updateConfig]);

  async function handleSaveAndPreview() {
    setIsSaving(true);
    try {
      // Find a default garment ID if not set
      let garmentId = currentGarmentId;
      if (!garmentId) {
        const garmentsRes = await api.get<{ data: Array<{ id: string }> }>('/designs/garments');
        garmentId = garmentsRes.data.data[0]?.id ?? null;
      }
      if (!garmentId) throw new Error('No garments available');

      // Ensure garment is set
      useDesignStore.getState().setGarment(garmentId);
      const design = await saveDesign();
      router.push(`/design/preview?id=${design.id}`);
    } catch (err) {
      setError(getApiError(err));
      setIsSaving(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  const designIsComplete = currentConfig.designComplete === true;
  const configFieldCount = Object.keys(currentConfig).filter(
    (k) => currentConfig[k as keyof DesignConfig] !== undefined,
  ).length;

  return (
    <div className="h-screen bg-obsidian flex flex-col md:flex-row overflow-hidden pt-16">

      {/* ─── Left: Chat panel (60%) ─────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 md:w-[60%] border-r border-white/5">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-white/5">
          <div className="w-8 h-8 rounded-full bg-gold-pure/20 border border-gold-pure/40 flex items-center justify-center">
            <span className="text-gold-pure text-sm font-cinzel">J</span>
          </div>
          <div>
            <p className="text-ivory text-sm font-medium">Jazet AI Stylist</p>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <p className="text-ivory/40 text-xs">Online</p>
            </div>
          </div>

          <button
            onClick={() => router.push('/design')}
            className="ml-auto text-ivory/30 hover:text-ivory/60 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
              <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 scrollbar-thin">
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <ChatBubble key={i} role={msg.role} content={msg.content} />
            ))}
            {isThinking && <TypingIndicator key="typing" />}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Error */}
        {error && (
          <div className="mx-6 mb-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
            {error}
          </div>
        )}

        {/* Input */}
        <div className="px-6 pb-6 pt-3 border-t border-white/5">
          <div className="flex gap-3 items-end">
            <div className="flex-1 glass-card rounded-2xl border border-white/8 focus-within:border-gold-pure/30 transition-all">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Tell me about the occasion, your style preferences..."
                rows={2}
                className="w-full bg-transparent text-ivory placeholder-ivory/25 text-sm px-4 pt-3 pb-2 resize-none focus:outline-none leading-relaxed"
              />
            </div>
            <motion.button
              onClick={sendMessage}
              disabled={!input.trim() || isThinking}
              whileTap={{ scale: 0.95 }}
              className="w-11 h-11 rounded-xl bg-gold-pure disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center flex-shrink-0 transition-opacity"
            >
              <svg className="w-5 h-5 text-obsidian" viewBox="0 0 20 20" fill="none">
                <path d="M4 10h12M10 4l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </motion.button>
          </div>
          <p className="text-ivory/20 text-xs mt-2 text-center">
            Press Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>

      {/* ─── Right: Live design preview (40%) ──────────────────────────────── */}
      <div className="md:w-[40%] flex flex-col border-t md:border-t-0 border-white/5 bg-midnight/30">
        <div className="px-6 py-4 border-b border-white/5">
          <p className="text-ivory/40 text-xs font-cinzel tracking-widest uppercase">Live Preview</p>
          <p className="text-ivory text-sm mt-0.5">
            {currentConfig.garmentType ?? 'Your Design'}
          </p>
        </div>

        {/* Silhouette */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-[200px]">
            <GarmentSilhouette config={currentConfig} className="h-[260px]" />
          </div>
        </div>

        {/* Design attribute chips */}
        <div className="px-6 pb-4 space-y-2">
          {[
            { key: 'garmentType', label: 'Garment' },
            { key: 'primaryFabric', label: 'Fabric' },
            { key: 'primaryColor', label: 'Colour' },
            { key: 'embroideryStyle', label: 'Embroidery' },
            { key: 'neckline', label: 'Neckline' },
            { key: 'sleeveStyle', label: 'Sleeve' },
          ].map(({ key, label }) => {
            const value = currentConfig[key as keyof DesignConfig];
            return (
              <div key={key} className="flex items-center justify-between">
                <span className="text-ivory/30 text-xs">{label}</span>
                <span className={`text-xs font-medium ${value ? 'text-gold-pure' : 'text-ivory/15'}`}>
                  {value ? String(value) : '—'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Progress */}
        <div className="px-6 pb-3">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-ivory/30">Design progress</span>
            <span className="text-gold-pure">{Math.min(100, configFieldCount * 10)}%</span>
          </div>
          <div className="h-0.5 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gold-pure rounded-full"
              animate={{ width: `${Math.min(100, configFieldCount * 10)}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Save & Preview CTA */}
        <div className="px-6 pb-6">
          <motion.button
            onClick={handleSaveAndPreview}
            disabled={configFieldCount < 3 || isSaving}
            animate={designIsComplete ? { boxShadow: ['0 0 0 0 rgba(201,168,76,0)', '0 0 20px 4px rgba(201,168,76,0.3)', '0 0 0 0 rgba(201,168,76,0)'] } : {}}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-full py-3 rounded-xl bg-gold-pure disabled:opacity-25 disabled:cursor-not-allowed text-obsidian font-cinzel text-xs tracking-widest uppercase transition-all"
          >
            {isSaving ? 'Saving…' : designIsComplete ? 'Preview & Try On →' : 'Save & Preview'}
          </motion.button>
          {configFieldCount < 3 && (
            <p className="text-ivory/20 text-xs text-center mt-2">
              Chat more to unlock preview
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
