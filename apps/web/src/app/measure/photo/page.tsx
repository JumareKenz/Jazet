'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useMeasurementStore } from '@/store/measurement';
import { computePixelPerCm, extractMeasurements } from '@/services/measurement';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

type PhotoStep = 'height' | 'upload' | 'processing' | 'done';

interface PhotoSlot {
  label: string;
  hint: string;
  file: File | null;
  preview: string | null;
}

async function loadDetector() {
  const tf = await import('@tensorflow/tfjs');
  await import('@tensorflow/tfjs-backend-webgl');
  await tf.setBackend('webgl');
  await tf.ready();
  const poseDetection = await import('@tensorflow-models/pose-detection');
  return poseDetection.createDetector(poseDetection.SupportedModels.MoveNet, {
    modelType: poseDetection.movenet.modelType.SINGLEPOSE_THUNDER,
  });
}

async function detectFromImage(
  detector: Awaited<ReturnType<typeof loadDetector>>,
  imageEl: HTMLImageElement,
) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const poses = await (detector as any).estimatePoses(imageEl);
  if (!poses.length) return null;
  return poses[0].keypoints.map((kp: { name: string; y: number; x: number; score: number }) => ({
    name: kp.name,
    y: kp.y / imageEl.naturalHeight,
    x: kp.x / imageEl.naturalWidth,
    score: kp.score ?? 0,
  }));
}

export default function PhotoPage() {
  const router = useRouter();
  const { setPending } = useMeasurementStore();

  const [step, setStep] = useState<PhotoStep>('height');
  const [height, setHeight] = useState('');
  const [heightError, setHeightError] = useState('');
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [heightCm, setHeightCm] = useState(0);
  const [error, setError] = useState('');

  const [photos, setPhotos] = useState<PhotoSlot[]>([
    { label: 'Front view', hint: 'Stand facing the camera, arms slightly out', file: null, preview: null },
    { label: 'Side view', hint: 'Stand sideways, arms by your side', file: null, preview: null },
  ]);

  const frontRef = useRef<HTMLInputElement>(null);
  const sideRef = useRef<HTMLInputElement>(null);

  function validateHeight() {
    const val = parseFloat(height);
    if (isNaN(val) || val <= 0) { setHeightError('Please enter a valid height.'); return false; }
    const cm = unit === 'cm' ? val : val * 2.54;
    if (cm < 100 || cm > 250) { setHeightError('Height must be between 100 cm and 250 cm.'); return false; }
    setHeightCm(cm);
    setHeightError('');
    return true;
  }

  function handleFileSelect(index: number, file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhotos((prev) =>
        prev.map((p, i) => (i === index ? { ...p, file, preview: e.target?.result as string } : p)),
      );
    };
    reader.readAsDataURL(file);
  }

  const handleDrop = useCallback(
    (index: number, e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        handleFileSelect(index, file);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  async function processPhotos() {
    const frontFile = photos[0].file;
    if (!frontFile) { setError('Please upload at least a front-view photo.'); return; }

    setStep('processing');
    setError('');

    try {
      const detector = await loadDetector();

      function fileToImage(file: File): Promise<HTMLImageElement> {
        return new Promise((resolve, reject) => {
          const img = new window.Image() as HTMLImageElement;
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = URL.createObjectURL(file);
        });
      }

      const frontImg = await fileToImage(frontFile);
      const frontKps = await detectFromImage(detector, frontImg);
      if (!frontKps) {
        setError('Could not detect a person in the front photo. Please try a clearer image.');
        setStep('upload');
        return;
      }

      const pixelPerCm = computePixelPerCm(frontKps, heightCm, frontImg.naturalWidth, frontImg.naturalHeight);
      const measurements = extractMeasurements(frontKps, pixelPerCm, frontImg.naturalWidth, frontImg.naturalHeight);

      if (!measurements) {
        setError('Could not extract measurements. Please ensure your full body is visible.');
        setStep('upload');
        return;
      }

      setPending({ ...measurements, height: Math.round(heightCm * 10) / 10 }, 'PHOTO');
      setStep('done');
    } catch (err) {
      setError('Processing failed. Please try again.');
      setStep('upload');
    }
  }

  return (
    <div className="min-h-screen bg-obsidian pt-20 pb-10 px-4">
      <div className="max-w-xl mx-auto">
        <AnimatePresence mode="wait">
          {/* ─── Height ──────────────────────────────────────────────────────── */}
          {step === 'height' && (
            <motion.div key="height" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="pt-10">
              <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-3 text-center">Photo Upload</p>
              <h1 className="font-cinzel text-3xl text-ivory text-center mb-2">Your Height</h1>
              <p className="text-ivory/50 text-center mb-10 font-cormorant text-lg">Required to calibrate measurements from your photo.</p>

              <div className="glass-card rounded-2xl p-8 border border-white/5">
                <div className="flex gap-3 mb-6">
                  {(['cm', 'in'] as const).map((u) => (
                    <button key={u} onClick={() => setUnit(u)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${unit === u ? 'bg-gold-pure text-obsidian' : 'bg-white/5 text-ivory/60 hover:bg-white/10'}`}>
                      {u === 'cm' ? 'Centimetres' : 'Inches'}
                    </button>
                  ))}
                </div>
                <Input label={`Height (${unit})`} type="number" value={height}
                  onChange={(e) => { setHeight(e.target.value); setHeightError(''); }}
                  placeholder={unit === 'cm' ? '175' : '69'} error={heightError} />
                <Button className="w-full mt-6" onClick={() => { if (validateHeight()) setStep('upload'); }}>Continue</Button>
              </div>
            </motion.div>
          )}

          {/* ─── Upload ──────────────────────────────────────────────────────── */}
          {step === 'upload' && (
            <motion.div key="upload" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-3 text-center">Photo Upload</p>
              <h1 className="font-cinzel text-3xl text-ivory text-center mb-2">Upload Photos</h1>
              <p className="text-ivory/50 text-center mb-8 font-cormorant text-lg">
                A front-view photo is required. Side view improves accuracy.
              </p>

              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <div className="grid gap-4 mb-6">
                {photos.map((photo, i) => (
                  <div
                    key={photo.label}
                    onDrop={(e) => handleDrop(i, e)}
                    onDragOver={(e) => e.preventDefault()}
                    onClick={() => [frontRef, sideRef][i].current?.click()}
                    className="relative rounded-2xl border-2 border-dashed border-white/10 hover:border-gold-pure/30 transition-all cursor-pointer overflow-hidden aspect-[4/3] bg-midnight/50"
                  >
                    {photo.preview ? (
                      <Image src={photo.preview} alt={photo.label} fill className="object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
                        <svg className="w-10 h-10 text-gold-pure/40" viewBox="0 0 48 48" fill="none">
                          <path d="M24 8v24M12 20l12-12 12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M8 36h32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        <p className="font-cinzel text-ivory/60 text-sm">{photo.label}</p>
                        <p className="text-ivory/30 text-xs text-center">{photo.hint}</p>
                      </div>
                    )}

                    {photo.preview && (
                      <div className="absolute top-3 right-3 bg-gold-pure/90 text-obsidian text-xs font-bold px-2 py-1 rounded-full">
                        ✓ {photo.label}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <input ref={frontRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileSelect(0, e.target.files?.[0] ?? null)} />
              <input ref={sideRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileSelect(1, e.target.files?.[0] ?? null)} />

              <Button className="w-full" onClick={processPhotos} disabled={!photos[0].file}>
                Analyse Photos
              </Button>
            </motion.div>
          )}

          {/* ─── Processing ──────────────────────────────────────────────────── */}
          {step === 'processing' && (
            <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-20 text-center">
              <div className="w-20 h-20 border-2 border-gold-pure border-t-transparent rounded-full animate-spin mx-auto mb-6" />
              <h1 className="font-cinzel text-2xl text-ivory mb-3">Analysing…</h1>
              <p className="text-ivory/50 font-cormorant text-lg">AI is extracting your measurements from the photo.</p>
            </motion.div>
          )}

          {/* ─── Done ────────────────────────────────────────────────────────── */}
          {step === 'done' && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="pt-10 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 12 }}
                className="w-20 h-20 rounded-full bg-gold-pure/20 border border-gold-pure/40 flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-gold-pure" viewBox="0 0 24 24" fill="none">
                  <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </motion.div>
              <h1 className="font-cinzel text-3xl text-ivory mb-3">Analysis Complete</h1>
              <p className="text-ivory/50 font-cormorant text-lg mb-10">Review your measurements before saving.</p>
              <Button className="w-full mb-3" onClick={() => router.push('/measure/review')}>Review Measurements</Button>
              <Button variant="ghost" className="w-full" onClick={() => setStep('upload')}>Try Different Photos</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
