'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useDesignStore } from '@/store/design';
import { api, authApi, getApiError } from '@/lib/api';
import type { DesignConfig } from '@/store/design';

interface Option {
  value: string;
  label: string;
  desc?: string;
  colorHex?: string;
  swatches?: string[];
}

interface Question {
  id: string;
  question: string;
  subtext: string;
  options: Option[];
  type: 'cards' | 'swatches' | 'slider';
}

const QUESTIONS: Question[] = [
  {
    id: 'occasion',
    question: 'What is the occasion?',
    subtext: 'The context shapes everything — from fabric weight to embroidery density.',
    type: 'cards',
    options: [
      { value: 'Wedding', label: 'Wedding', desc: 'Grand, elaborate, unforgettable', colorHex: '#C9A84C' },
      { value: 'Festival', label: 'Festival', desc: 'Bold, vibrant, celebratory', colorHex: '#C4622A' },
      { value: 'Work Event', label: 'Work Event', desc: 'Sharp, refined, commanding', colorHex: '#2A4A6A' },
      { value: 'Casual', label: 'Casual', desc: 'Relaxed, stylish, effortless', colorHex: '#3A3A4A' },
      { value: 'Religious', label: 'Religious', desc: 'Reverent, dignified, traditional', colorHex: '#2A4A2A' },
      { value: 'Custom', label: 'Custom Event', desc: 'Tell the AI your story', colorHex: '#4A2A4A' },
    ],
  },
  {
    id: 'vibe',
    question: 'What is your style vibe?',
    subtext: 'Choose the aesthetic that resonates with your inner royalty.',
    type: 'cards',
    options: [
      { value: 'Royal & Dramatic', label: 'Royal & Dramatic', desc: 'Maximum presence. You walk in, rooms go quiet.', colorHex: '#1A2A5A' },
      { value: 'Clean & Modern', label: 'Clean & Modern', desc: 'Minimal lines, precise cuts, quiet confidence.', colorHex: '#1A1A2A' },
      { value: 'Bold & Colourful', label: 'Bold & Colourful', desc: 'Ankara energy. Rich patterns. Zero apology.', colorHex: '#8B1A1A' },
      { value: 'Simple & Elegant', label: 'Simple & Elegant', desc: 'Understated luxury. Every stitch counts.', colorHex: '#2A2A1A' },
    ],
  },
  {
    id: 'colorFamily',
    question: 'Your colour palette?',
    subtext: 'Choose the family of tones that feel like you.',
    type: 'swatches',
    options: [
      { value: 'Warm & Rich', label: 'Warm & Rich', swatches: ['#8B4A2F', '#C4622A', '#C9A84C', '#6B4423'] },
      { value: 'Cool & Regal', label: 'Cool & Regal', swatches: ['#1A2A5A', '#2A4A6A', '#4B2D6B', '#1A1A4E'] },
      { value: 'Neutral & Refined', label: 'Neutral & Refined', swatches: ['#1A1A1A', '#F5F0E8', '#888888', '#EDE5D0'] },
      { value: 'Earth & Nature', label: 'Earth & Nature', swatches: ['#1A4A2A', '#3A3A2A', '#6B4423', '#C4A882'] },
      { value: 'Jewel Tones', label: 'Jewel Tones', swatches: ['#6B1F2A', '#4B2D6B', '#1A6B4A', '#1A3A7A'] },
      { value: 'Pure & White', label: 'Pure & White', swatches: ['#F5F0E8', '#EDE5D0', '#C4A882', '#8B6914'] },
    ],
  },
  {
    id: 'embroideryBoldness',
    question: 'How bold should the embroidery be?',
    subtext: 'The thread is the storyteller. How loud should it speak?',
    type: 'slider',
    options: [
      { value: '1', label: 'Barely There', desc: 'Subtle neck trim only' },
      { value: '2', label: 'Understated', desc: 'Delicate patterns at collar and cuffs' },
      { value: '3', label: 'Balanced', desc: 'Defined chest and collar work' },
      { value: '4', label: 'Statement', desc: 'Bold chest panel with detail' },
      { value: '5', label: 'Full Regalia', desc: 'Elaborate full-front embroidery' },
    ],
  },
  {
    id: 'garmentType',
    question: 'Which garment shall we create?',
    subtext: 'Each silhouette tells a different story.',
    type: 'cards',
    options: [
      { value: 'Agbada', label: 'Agbada', desc: 'The grand three-piece. Ultimate presence.', colorHex: '#1A2A5A' },
      { value: 'Kaftan', label: 'Kaftan', desc: 'Flowing elegance. Timeless silhouette.', colorHex: '#2A4A2A' },
      { value: 'Senator', label: 'Senator', desc: 'Two-piece power. Refined authority.', colorHex: '#2A1A1A' },
      { value: 'Dashiki', label: 'Dashiki', desc: 'Pan-African vibrancy. Bold identity.', colorHex: '#8B1A1A' },
      { value: 'Babariga', label: 'Babariga', desc: 'Full regalia. The statement piece.', colorHex: '#4A2A1A' },
      { value: 'Jallabiya', label: 'Jallabiya', desc: 'North African grace. Flowing purity.', colorHex: '#1A1A2A' },
    ],
  },
];

export default function QuizPage() {
  const router = useRouter();
  const { updateConfig, setDesignSource, setGarment } = useDesignStore();

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [sliderValue, setSliderValue] = useState(3);
  const [direction, setDirection] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  const question = QUESTIONS[step];
  const progress = ((step) / QUESTIONS.length) * 100;

  function selectOption(value: string) {
    const newAnswers = { ...answers, [question.id]: value };
    setAnswers(newAnswers);

    if (step < QUESTIONS.length - 1) {
      setDirection(1);
      setStep((s) => s + 1);
    } else {
      submitQuiz(newAnswers);
    }
  }

  function goBack() {
    if (step === 0) { router.push('/design'); return; }
    setDirection(-1);
    setStep((s) => s - 1);
  }

  async function submitQuiz(finalAnswers: Record<string, string>) {
    setIsGenerating(true);
    setError('');

    const payload = {
      occasion: finalAnswers.occasion ?? 'Wedding',
      vibe: finalAnswers.vibe ?? 'Royal & Dramatic',
      colorFamily: finalAnswers.colorFamily ?? 'Warm & Rich',
      embroideryBoldness: parseInt(finalAnswers.embroideryBoldness ?? String(sliderValue)),
      garmentType: finalAnswers.garmentType ?? 'Agbada',
    };

    try {
      const res = await api.post<{ data: { config: Partial<DesignConfig> } }>('/designs/ai/quiz', payload);
      const config = res.data.data.config;
      updateConfig(config);
      setDesignSource('QUIZ');

      const garmentsRes = await api.get<{ data: Array<{ id: string; name: string }> }>('/designs/garments');
      const match = garmentsRes.data.data.find(
        (g) => g.name.toLowerCase() === payload.garmentType.toLowerCase(),
      ) ?? garmentsRes.data.data[0];
      if (match) setGarment(match.id);

      router.push('/design/preview');
    } catch (err) {
      setError(getApiError(err));
      setIsGenerating(false);
    }
  }

  const slideVariants = {
    enter: (d: number) => ({ x: d > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? '-100%' : '100%', opacity: 0 }),
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center gap-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-2 border-gold-pure/20 border-t-gold-pure rounded-full"
        />
        <div className="text-center">
          <p className="font-cinzel text-2xl text-ivory mb-2">Crafting your style…</p>
          <p className="text-ivory/40 font-cormorant text-lg">The AI is composing your design</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian flex flex-col pt-16 overflow-hidden">
      {/* Gold progress bar */}
      <div className="fixed top-16 inset-x-0 z-20 h-0.5 bg-white/5">
        <motion.div
          className="h-full bg-gold-pure"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Nav */}
      <div className="flex items-center justify-between px-6 py-4">
        <button onClick={goBack} className="text-ivory/40 hover:text-ivory/70 transition-colors flex items-center gap-2 text-sm">
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
            <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>
        <p className="text-ivory/30 text-xs font-cinzel">{step + 1} / {QUESTIONS.length}</p>
        <div className="w-12" />
      </div>

      {/* Question area */}
      <div className="flex-1 flex flex-col items-center justify-start px-4 pt-6 pb-20 max-w-3xl mx-auto w-full">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="w-full"
          >
            <div className="text-center mb-10">
              <h2 className="font-cinzel text-3xl md:text-4xl text-ivory mb-3">
                {question.question}
              </h2>
              <p className="text-ivory/50 font-cormorant text-lg">{question.subtext}</p>
            </div>

            {/* Options */}
            {question.type === 'cards' && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {question.options.map((opt) => (
                  <motion.button
                    key={opt.value}
                    onClick={() => selectOption(opt.value)}
                    whileTap={{ scale: 0.97 }}
                    className={`relative glass-card rounded-2xl p-5 text-left border transition-all duration-300 group ${answers[question.id] === opt.value ? 'border-gold-pure/60 bg-gold-pure/10' : 'border-white/5 hover:border-gold-pure/20'}`}
                  >
                    {/* Colour accent */}
                    <div className="w-full h-1.5 rounded-full mb-4 opacity-60"
                      style={{ background: opt.colorHex ?? '#C9A84C' }} />
                    <p className="font-cinzel text-ivory text-sm mb-1 group-hover:text-gold-pure transition-colors">
                      {opt.label}
                    </p>
                    {opt.desc && (
                      <p className="text-ivory/40 text-xs leading-relaxed">{opt.desc}</p>
                    )}
                    {answers[question.id] === opt.value && (
                      <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-gold-pure flex items-center justify-center">
                        <svg className="w-3 h-3 text-obsidian" viewBox="0 0 12 12" fill="none">
                          <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>
            )}

            {question.type === 'swatches' && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {question.options.map((opt) => (
                  <motion.button
                    key={opt.value}
                    onClick={() => selectOption(opt.value)}
                    whileTap={{ scale: 0.97 }}
                    className={`glass-card rounded-2xl p-4 border transition-all duration-300 ${answers[question.id] === opt.value ? 'border-gold-pure/60' : 'border-white/5 hover:border-white/15'}`}
                  >
                    <div className="flex gap-1.5 mb-3">
                      {opt.swatches?.map((hex, i) => (
                        <div key={i} className="flex-1 h-8 rounded-lg" style={{ background: hex }} />
                      ))}
                    </div>
                    <p className="text-ivory/70 text-xs font-medium text-center">{opt.label}</p>
                  </motion.button>
                ))}
              </div>
            )}

            {question.type === 'slider' && (
              <div className="glass-card rounded-2xl p-8 border border-white/5">
                <div className="mb-8">
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={sliderValue}
                    onChange={(e) => setSliderValue(parseInt(e.target.value))}
                    className="w-full h-0.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-gold-pure"
                  />
                  <div className="flex justify-between mt-2">
                    {question.options.map((opt) => (
                      <div key={opt.value} className={`text-xs text-center transition-colors ${parseInt(opt.value) === sliderValue ? 'text-gold-pure' : 'text-ivory/30'}`}>
                        {parseInt(opt.value) === sliderValue ? '▲' : '·'}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Current selection display */}
                <div className="text-center">
                  <p className="font-cinzel text-ivory text-xl mb-1">
                    {question.options[sliderValue - 1].label}
                  </p>
                  <p className="text-ivory/50 text-sm">
                    {question.options[sliderValue - 1].desc}
                  </p>
                </div>

                <div className="flex justify-center mt-2 gap-1">
                  {[1,2,3,4,5].map((n) => (
                    <div key={n} className={`w-8 h-0.5 rounded-full transition-colors ${n <= sliderValue ? 'bg-gold-pure' : 'bg-white/10'}`} />
                  ))}
                </div>

                <button
                  onClick={() => selectOption(String(sliderValue))}
                  className="w-full mt-8 py-3 bg-gold-pure text-obsidian font-cinzel text-xs tracking-widest uppercase rounded-xl"
                >
                  Continue
                </button>
              </div>
            )}

            {error && (
              <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                {error}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
