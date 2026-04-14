'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useCameraStream } from '@/hooks/useCameraStream';
import { usePoseDetection } from '@/hooks/usePoseDetection';
import { computePixelPerCm, extractMeasurements } from '@/services/measurement';
import { useMeasurementStore } from '@/store/measurement';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

type ScanStep = 'height' | 'position' | 'scanning' | 'done';

export default function ScanPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [step, setStep] = useState<ScanStep>('height');
  const [height, setHeight] = useState('');
  const [heightError, setHeightError] = useState('');
  const [heightCm, setHeightCm] = useState(0);
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [isActive, setIsActive] = useState(false);

  const { stream, error: cameraError, isLoading: cameraLoading } = useCameraStream('user');
  const { keypoints, confidence, isLoading: modelLoading, readyToCapture, resetCapture } =
    usePoseDetection(videoRef as React.RefObject<HTMLVideoElement>, canvasRef as React.RefObject<HTMLCanvasElement>, isActive);

  const { setPending } = useMeasurementStore();

  // Attach stream to video element
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  // Auto-capture when confidence is sustained
  useEffect(() => {
    if (readyToCapture && step === 'scanning') {
      handleCapture();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readyToCapture]);

  function validateHeight() {
    const val = parseFloat(height);
    if (isNaN(val) || val <= 0) {
      setHeightError('Please enter a valid height.');
      return false;
    }
    const cm = unit === 'cm' ? val : val * 2.54;
    if (cm < 100 || cm > 250) {
      setHeightError('Height must be between 100 cm and 250 cm.');
      return false;
    }
    setHeightCm(cm);
    setHeightError('');
    return true;
  }

  function goToPosition() {
    if (!validateHeight()) return;
    setIsActive(true);
    setStep('position');
  }

  function startScan() {
    resetCapture();
    setStep('scanning');
  }

  const handleCapture = useCallback(() => {
    const video = videoRef.current;
    if (!video || keypoints.length === 0 || heightCm <= 0) return;

    const pixelPerCm = computePixelPerCm(
      keypoints,
      heightCm,
      video.videoWidth,
      video.videoHeight,
    );

    const measurements = extractMeasurements(
      keypoints,
      pixelPerCm,
      video.videoWidth,
      video.videoHeight,
    );

    if (!measurements) {
      resetCapture();
      return;
    }

    setPending({ ...measurements, height: Math.round(heightCm * 10) / 10 }, 'LIVE_SCAN');
    setStep('done');
  }, [keypoints, heightCm, setPending, resetCapture]);

  function goToReview() {
    router.push('/measure/review');
  }

  const confidencePct = Math.round(confidence * 100);
  const confidenceColor =
    confidence >= 0.65
      ? 'bg-gold-pure'
      : confidence >= 0.4
        ? 'bg-amber-400'
        : 'bg-white/20';

  return (
    <div className="min-h-screen bg-obsidian pt-20 pb-10 px-4">
      <div className="max-w-xl mx-auto">
        <AnimatePresence mode="wait">
          {/* ─── Step 1: Height ─────────────────────────────────────────────── */}
          {step === 'height' && (
            <motion.div
              key="height"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="pt-10"
            >
              <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-3 text-center">
                Step 1 of 3
              </p>
              <h1 className="font-cinzel text-3xl text-ivory text-center mb-2">Your Height</h1>
              <p className="text-ivory/50 text-center mb-10 font-cormorant text-lg">
                We need your height to calibrate the AI measurements accurately.
              </p>

              <div className="glass-card rounded-2xl p-8 border border-white/5">
                <div className="flex gap-3 mb-6">
                  <button
                    onClick={() => setUnit('cm')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${unit === 'cm' ? 'bg-gold-pure text-obsidian' : 'bg-white/5 text-ivory/60 hover:bg-white/10'}`}
                  >
                    Centimetres
                  </button>
                  <button
                    onClick={() => setUnit('in')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${unit === 'in' ? 'bg-gold-pure text-obsidian' : 'bg-white/5 text-ivory/60 hover:bg-white/10'}`}
                  >
                    Inches
                  </button>
                </div>

                <Input
                  label={`Height (${unit === 'cm' ? 'cm' : 'inches'})`}
                  type="number"
                  value={height}
                  onChange={(e) => { setHeight(e.target.value); setHeightError(''); }}
                  placeholder={unit === 'cm' ? '175' : '69'}
                  error={heightError}
                />

                <Button className="w-full mt-6" onClick={goToPosition}>
                  Continue
                </Button>
              </div>
            </motion.div>
          )}

          {/* ─── Step 2: Position ───────────────────────────────────────────── */}
          {step === 'position' && (
            <motion.div
              key="position"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-3 text-center">
                Step 2 of 3
              </p>
              <h1 className="font-cinzel text-3xl text-ivory text-center mb-2">Get in Position</h1>
              <p className="text-ivory/50 text-center mb-8 font-cormorant text-lg">
                Stand 2–3 metres from the camera, arms slightly away from body.
              </p>

              {/* Preview */}
              <div className="relative rounded-2xl overflow-hidden bg-midnight aspect-[3/4] mb-6">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full"
                  width={640}
                  height={480}
                />

                {(cameraLoading || modelLoading) && (
                  <div className="absolute inset-0 flex items-center justify-center bg-obsidian/70">
                    <div className="text-center">
                      <div className="w-8 h-8 border-2 border-gold-pure border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                      <p className="text-ivory/60 text-sm">
                        {cameraLoading ? 'Starting camera…' : 'Loading AI model…'}
                      </p>
                    </div>
                  </div>
                )}

                {cameraError && (
                  <div className="absolute inset-0 flex items-center justify-center bg-obsidian/90 p-6">
                    <p className="text-red-400 text-center text-sm">{cameraError}</p>
                  </div>
                )}

                {/* Position guide overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="border-2 border-dashed border-gold-pure/20 rounded-full w-1/2 h-4/5" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-6 text-center">
                {['Stand upright', 'Arms slightly out', 'Full body visible'].map((tip) => (
                  <div key={tip} className="glass-card rounded-xl p-3 border border-white/5">
                    <p className="text-ivory/60 text-xs">{tip}</p>
                  </div>
                ))}
              </div>

              <Button
                className="w-full"
                onClick={startScan}
                disabled={cameraLoading || modelLoading || !!cameraError}
              >
                Start Scanning
              </Button>
            </motion.div>
          )}

          {/* ─── Step 3: Scanning ───────────────────────────────────────────── */}
          {step === 'scanning' && (
            <motion.div
              key="scanning"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-3 text-center">
                Step 3 of 3
              </p>
              <h1 className="font-cinzel text-3xl text-ivory text-center mb-2">Scanning…</h1>
              <p className="text-ivory/50 text-center mb-6 font-cormorant text-lg">
                Hold still. The scan will complete automatically.
              </p>

              <div className="relative rounded-2xl overflow-hidden bg-midnight aspect-[3/4] mb-6">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full"
                  width={640}
                  height={480}
                />

                {/* Scanning animation */}
                <motion.div
                  className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-gold-pure to-transparent"
                  animate={{ top: ['10%', '90%', '10%'] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                />
              </div>

              {/* Confidence bar */}
              <div className="glass-card rounded-xl p-4 border border-white/5 mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-ivory/60">Detection confidence</span>
                  <span className={confidence >= 0.65 ? 'text-gold-pure font-medium' : 'text-ivory/60'}>
                    {confidencePct}%
                  </span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full transition-colors duration-300 ${confidenceColor}`}
                    animate={{ width: `${confidencePct}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <p className="text-ivory/40 text-xs mt-2">
                  {confidence < 0.4
                    ? 'Move into frame — full body must be visible'
                    : confidence < 0.65
                      ? 'Almost there — hold still'
                      : 'Excellent — capturing measurements…'}
                </p>
              </div>

              <Button variant="ghost" className="w-full" onClick={() => setStep('position')}>
                Back to preview
              </Button>
            </motion.div>
          )}

          {/* ─── Done ───────────────────────────────────────────────────────── */}
          {step === 'done' && (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="pt-10 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 12 }}
                className="w-20 h-20 rounded-full bg-gold-pure/20 border border-gold-pure/40 flex items-center justify-center mx-auto mb-6"
              >
                <svg className="w-10 h-10 text-gold-pure" viewBox="0 0 24 24" fill="none">
                  <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </motion.div>

              <h1 className="font-cinzel text-3xl text-ivory mb-3">Scan Complete</h1>
              <p className="text-ivory/50 font-cormorant text-lg mb-10">
                Your measurements have been extracted. Review them before saving.
              </p>

              <Button className="w-full mb-3" onClick={goToReview}>
                Review Measurements
              </Button>
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => { resetCapture(); setStep('scanning'); }}
              >
                Rescan
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
