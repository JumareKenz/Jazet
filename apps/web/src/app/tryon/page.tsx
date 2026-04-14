'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { useAuthStore } from '@/store/auth';
import { useMeasurementStore } from '@/store/measurement';
import { useDesignStore } from '@/store/design';
import { api, authApi, getApiError } from '@/lib/api';
import { TryOnLoader } from '@/components/design/TryOnLoader';
import { TryOnReveal } from '@/components/design/TryOnReveal';

type TryOnStep = 'photo-check' | 'photo-upload' | 'generating' | 'result' | 'error';

const POLL_INTERVAL = 3000; // ms
const MAX_POLLS = 40;       // 2 minutes max

function TryOnContent() {
  const router = useRouter();
  const params = useSearchParams();
  const designId = params.get('designId');

  const { user } = useAuthStore();
  const { passport, fetchPassport } = useMeasurementStore();
  const { currentConfig } = useDesignStore();

  const [step, setStep] = useState<TryOnStep>('photo-check');
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [uploadedPhotoFile, setUploadedPhotoFile] = useState<File | null>(null);
  const [predictionId, setPredictionId] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [revealDone, setRevealDone] = useState(false);
  const [error, setError] = useState('');
  const [previousRenders, setPreviousRenders] = useState<Array<{ id: string; imageUrl: string; createdAt: string }>>([]);

  const pollCountRef = useRef(0);
  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch passport and previous renders on mount
  useEffect(() => {
    if (!user) return;
    fetchPassport();
    if (designId) {
      api.get<{ data: typeof previousRenders }>(`/tryon/renders/${designId}`)
        .then((res) => setPreviousRenders(res.data.data))
        .catch(() => {});
    }
  }, [user, designId, fetchPassport]);

  // Once passport is loaded, decide first step
  useEffect(() => {
    if (!passport) return;
    if (step === 'photo-check') {
      if (passport.photoUrl) {
        setUserPhoto(passport.photoUrl);
        // Has photo — ask if they want to use it or upload another
      }
      // Step stays at photo-check — the UI handles both branches
    }
  }, [passport, step]);

  // ─── Polling ─────────────────────────────────────────────────────────────────
  const poll = useCallback(async (pid: string) => {
    if (pollCountRef.current >= MAX_POLLS) {
      setStep('error');
      setError('The try-on is taking longer than expected. Please try again.');
      return;
    }
    pollCountRef.current += 1;

    try {
      const res = await api.get<{ data: { status: string; imageUrl: string | null } }>(
        `/tryon/status/${pid}?designId=${designId}`,
      );
      const { status, imageUrl } = res.data.data;

      if (status === 'succeeded' && imageUrl) {
        setResultUrl(imageUrl);
        setStep('result');
        return;
      }
      if (status === 'failed') {
        setStep('error');
        setError('The AI could not generate a try-on. Please try a different photo.');
        return;
      }
      // Still processing — schedule next poll
      pollTimerRef.current = setTimeout(() => poll(pid), POLL_INTERVAL);
    } catch (err) {
      setStep('error');
      setError(getApiError(err));
    }
  }, [designId]);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
  }, []);

  // ─── Start generation ─────────────────────────────────────────────────────────
  async function startGeneration(photoUrl?: string) {
    if (!designId) { setError('No design selected.'); return; }
    setStep('generating');
    pollCountRef.current = 0;

    try {
      const body: Record<string, string> = { designId };
      if (photoUrl) body.userPhotoUrl = photoUrl;

      const res = await api.post<{ data: { predictionId: string } }>('/tryon/generate', body);
      const { predictionId: pid } = res.data.data;
      setPredictionId(pid);
      // Start polling after a brief initial wait
      pollTimerRef.current = setTimeout(() => poll(pid), 5000);
    } catch (err) {
      setStep('error');
      setError(getApiError(err));
    }
  }

  // ─── Photo upload handling ────────────────────────────────────────────────────
  function handleFileSelect(file: File) {
    setUploadedPhotoFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setUserPhoto(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  // In a real app you'd upload to Vercel Blob / S3 first.
  // Here we pass the data URL directly for demo purposes.
  async function handleUploadAndGenerate() {
    if (!uploadedPhotoFile) return;
    // For demo: use data URL directly. In prod: upload to storage first.
    await startGeneration(userPhoto ?? undefined);
  }

  // ─── Download ─────────────────────────────────────────────────────────────────
  function handleDownload() {
    if (!resultUrl) return;
    const a = document.createElement('a');
    a.href = resultUrl;
    a.download = `jazet-tryon-${Date.now()}.jpg`;
    a.click();
  }

  // ─── Share ────────────────────────────────────────────────────────────────────
  function handleShare() {
    if (navigator.share && resultUrl) {
      navigator.share({
        title: 'My Jazet Custom Look',
        text: 'Check out my custom traditional outfit from Jazet 🎩',
        url: resultUrl,
      }).catch(() => {});
    } else if (resultUrl) {
      navigator.clipboard.writeText(resultUrl);
    }
  }

  if (!designId) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-ivory/40 mb-6">No design selected for try-on.</p>
          <button onClick={() => router.push('/design')}
            className="px-6 py-3 bg-gold-pure text-obsidian font-cinzel text-xs tracking-widest uppercase rounded-xl">
            Go to Design Studio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian">
      <AnimatePresence mode="wait">

        {/* ─── Photo Check ─────────────────────────────────────────────────── */}
        {step === 'photo-check' && (
          <motion.div
            key="photo-check"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex flex-col items-center justify-center px-4 pt-20 pb-16"
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-center mb-10 max-w-lg"
            >
              <div className="w-16 h-16 rounded-2xl bg-gold-pure/10 border border-gold-pure/20 flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-gold-pure" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="12" r="5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M6 26c0-5.523 4.477-10 10-10s10 4.477 10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M22 6l2 2-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-3">
                Virtual Try-On
              </p>
              <h1 className="font-cinzel text-4xl text-ivory mb-4">See Yourself in Your Design</h1>
              <p className="text-ivory/50 font-cormorant text-xl leading-relaxed">
                Our AI places your custom design on a photo of you — so you can see exactly how it will look before ordering.
              </p>
            </motion.div>

            {passport?.photoUrl ? (
              // Has existing photo
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="w-full max-w-sm"
              >
                <div className="glass-card rounded-2xl border border-white/5 p-5 mb-5">
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                      <Image src={passport.photoUrl} alt="Your photo" fill className="object-cover" />
                    </div>
                    <div>
                      <p className="text-ivory text-sm font-medium">Your saved photo</p>
                      <p className="text-ivory/40 text-xs mt-0.5">From your measurement passport</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => startGeneration()}
                  className="w-full py-4 bg-gold-pure text-obsidian font-cinzel text-xs tracking-widest uppercase rounded-2xl mb-3"
                >
                  Use This Photo
                </button>
                <button
                  onClick={() => setStep('photo-upload')}
                  className="w-full py-3 border border-white/10 hover:border-gold-pure/30 text-ivory/50 hover:text-ivory font-cinzel text-xs tracking-widest uppercase rounded-2xl transition-all"
                >
                  Use a Different Photo
                </button>
              </motion.div>
            ) : (
              // No photo on file
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="w-full max-w-sm"
              >
                <button
                  onClick={() => setStep('photo-upload')}
                  className="w-full py-4 bg-gold-pure text-obsidian font-cinzel text-xs tracking-widest uppercase rounded-2xl mb-4"
                >
                  Upload Your Photo
                </button>

                <div className="glass-card rounded-xl p-4 border border-white/5">
                  <p className="text-ivory/40 text-xs leading-relaxed text-center">
                    Your photo is used only for this try-on. It is not stored without your permission and is never shared.
                  </p>
                </div>
              </motion.div>
            )}

            {/* Previous renders */}
            {previousRenders.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-10 w-full max-w-sm"
              >
                <p className="text-ivory/30 text-xs font-cinzel uppercase tracking-widest mb-4">Previous renders</p>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {previousRenders.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => { setResultUrl(r.imageUrl); setStep('result'); setRevealDone(true); }}
                      className="relative w-20 h-24 rounded-xl overflow-hidden flex-shrink-0 border border-white/5 hover:border-gold-pure/30 transition-all"
                    >
                      <Image src={r.imageUrl} alt="Previous render" fill className="object-cover" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ─── Photo Upload ─────────────────────────────────────────────────── */}
        {step === 'photo-upload' && (
          <motion.div
            key="photo-upload"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="min-h-screen flex flex-col items-center justify-center px-4 pt-20 pb-16"
          >
            <div className="w-full max-w-md">
              <button
                onClick={() => setStep('photo-check')}
                className="flex items-center gap-2 text-ivory/40 hover:text-ivory/70 text-sm mb-8 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                  <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Back
              </button>

              <h2 className="font-cinzel text-3xl text-ivory mb-3">Upload Your Photo</h2>
              <p className="text-ivory/50 font-cormorant text-lg mb-8">
                Stand against a plain background, full body visible, facing forward.
              </p>

              {/* Drop zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f?.type.startsWith('image/')) handleFileSelect(f); }}
                onDragOver={(e) => e.preventDefault()}
                className="relative rounded-2xl border-2 border-dashed border-white/10 hover:border-gold-pure/30 transition-all cursor-pointer overflow-hidden bg-midnight/30"
                style={{ aspectRatio: '3/4' }}
              >
                {userPhoto ? (
                  <Image src={userPhoto} alt="Upload preview" fill className="object-cover" />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-gold-pure/10 flex items-center justify-center">
                      <svg className="w-7 h-7 text-gold-pure/60" viewBox="0 0 28 28" fill="none">
                        <path d="M14 4v16M6 12l8-8 8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M4 22h20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </div>
                    <p className="text-ivory/50 text-sm">Tap to select or drop your photo</p>
                    <p className="text-ivory/25 text-xs">JPG, PNG, WebP</p>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileSelect(f); }}
              />

              {/* Tips */}
              <div className="grid grid-cols-3 gap-2 my-5">
                {['Plain background', 'Good lighting', 'Full body visible'].map((tip) => (
                  <div key={tip} className="glass-card rounded-xl p-2.5 border border-white/5 text-center">
                    <p className="text-ivory/50 text-xs">{tip}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={handleUploadAndGenerate}
                disabled={!userPhoto}
                className="w-full py-4 bg-gold-pure disabled:opacity-30 disabled:cursor-not-allowed text-obsidian font-cinzel text-xs tracking-widest uppercase rounded-2xl transition-opacity"
              >
                Generate Try-On
              </button>
            </div>
          </motion.div>
        )}

        {/* ─── Generating ───────────────────────────────────────────────────── */}
        {step === 'generating' && (
          <TryOnLoader
            key="generating"
            garmentType={currentConfig.garmentType}
            primaryColor={currentConfig.primaryColor}
          />
        )}

        {/* ─── Result ───────────────────────────────────────────────────────── */}
        {step === 'result' && resultUrl && (
          <motion.div
            key="result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen flex flex-col"
          >
            {/* Full-screen image with curtain reveal */}
            <div className="flex-1 relative bg-midnight overflow-hidden" style={{ minHeight: '65vh' }}>
              <TryOnReveal
                imageUrl={resultUrl}
                onAnimationComplete={() => setRevealDone(true)}
              />

              {/* Top fade */}
              <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-obsidian/60 to-transparent pointer-events-none z-10" />

              {/* Back button */}
              <button
                onClick={() => router.back()}
                className="absolute top-6 left-6 w-9 h-9 rounded-full bg-obsidian/60 backdrop-blur-sm flex items-center justify-center text-ivory/60 hover:text-ivory z-20 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                  <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* Controls panel */}
            <AnimatePresence>
              {revealDone && (
                <motion.div
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                  className="bg-obsidian border-t border-white/5 px-6 pt-6 pb-10"
                >
                  {/* Design summary */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="flex-1">
                      <p className="font-cinzel text-ivory text-lg">
                        {currentConfig.garmentType ?? 'Your Design'}
                      </p>
                      <p className="text-ivory/40 text-sm font-cormorant">
                        {[currentConfig.primaryColor, currentConfig.primaryFabric].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-gold-pure/10 border border-gold-pure/20 flex items-center justify-center">
                      <svg className="w-6 h-6 text-gold-pure/70" viewBox="0 0 24 24" fill="none">
                        <path d="M12 2L7 7H3v4l-1 1 1 1v4h4l5 5 5-5h4v-4l1-1-1-1V7h-4L12 2z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <button
                      onClick={handleDownload}
                      className="flex items-center justify-center gap-2 py-3 glass-card border border-white/8 hover:border-gold-pure/20 rounded-xl text-ivory/70 hover:text-ivory text-sm transition-all"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                        <path d="M8 2v9M4 8l4 4 4-4M2 13h12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Download
                    </button>
                    <button
                      onClick={handleShare}
                      className="flex items-center justify-center gap-2 py-3 glass-card border border-white/8 hover:border-gold-pure/20 rounded-xl text-ivory/70 hover:text-ivory text-sm transition-all"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                        <circle cx="12" cy="3" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                        <circle cx="12" cy="13" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                        <circle cx="4" cy="8" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                        <path d="M10.5 3.7L5.5 7.3M10.5 12.3L5.5 8.7" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                      Share
                    </button>
                  </div>

                  <button
                    onClick={() => router.push(`/design/preview?id=${designId}`)}
                    className="w-full py-3 border border-white/8 hover:border-gold-pure/20 text-ivory/60 hover:text-ivory rounded-xl text-sm transition-all mb-3"
                  >
                    Adjust Design
                  </button>

                  <motion.button
                    onClick={() => router.push(`/checkout/summary?designId=${designId}`)}
                    animate={{
                      boxShadow: [
                        '0 0 0 0 rgba(201,168,76,0)',
                        '0 0 25px 6px rgba(201,168,76,0.25)',
                        '0 0 0 0 rgba(201,168,76,0)',
                      ],
                    }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                    className="w-full py-4 bg-gold-pure text-obsidian font-cinzel text-sm tracking-widest uppercase rounded-2xl"
                  >
                    Order This →
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ─── Error ────────────────────────────────────────────────────────── */}
        {step === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen flex flex-col items-center justify-center px-4 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-red-400" viewBox="0 0 24 24" fill="none">
                <path d="M12 9v4M12 17h.01M12 3a9 9 0 100 18A9 9 0 0012 3z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <h2 className="font-cinzel text-2xl text-ivory mb-3">Try-On Failed</h2>
            <p className="text-ivory/50 font-cormorant text-lg mb-8 max-w-sm">{error}</p>
            <button
              onClick={() => { setStep('photo-check'); setError(''); setPredictionId(null); }}
              className="px-8 py-3 bg-gold-pure text-obsidian font-cinzel text-xs tracking-widest uppercase rounded-xl"
            >
              Try Again
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function TryOnPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-obsidian flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gold-pure border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <TryOnContent />
    </Suspense>
  );
}
