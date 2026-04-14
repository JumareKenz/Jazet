'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { RefObject } from 'react';
import type { Keypoint } from '@/services/measurement';
import { computeConfidence } from '@/services/measurement';

export interface PoseDetectionState {
  keypoints: Keypoint[];
  confidence: number;
  isLoading: boolean;
  error: string | null;
}

const CONFIDENCE_THRESHOLD = 0.65; // auto-capture threshold
const STABLE_FRAMES = 20;          // frames at threshold before auto-capture fires

export function usePoseDetection(
  videoRef: RefObject<HTMLVideoElement>,
  canvasRef: RefObject<HTMLCanvasElement>,
  active: boolean,
) {
  const [state, setState] = useState<PoseDetectionState>({
    keypoints: [],
    confidence: 0,
    isLoading: true,
    error: null,
  });
  const [readyToCapture, setReadyToCapture] = useState(false);

  const detectorRef = useRef<unknown>(null);
  const rafRef = useRef<number>(0);
  const stableCountRef = useRef(0);
  const capturedRef = useRef(false);

  // Load TF.js and detector lazily — never at module level
  useEffect(() => {
    if (!active) return;

    let cancelled = false;

    async function loadDetector() {
      try {
        const tf = await import('@tensorflow/tfjs');
        await import('@tensorflow/tfjs-backend-webgl');
        await tf.setBackend('webgl');
        await tf.ready();

        const poseDetection = await import('@tensorflow-models/pose-detection');
        const detector = await poseDetection.createDetector(
          poseDetection.SupportedModels.MoveNet,
          {
            modelType: poseDetection.movenet.modelType.SINGLEPOSE_THUNDER,
          },
        );

        if (!cancelled) {
          detectorRef.current = detector;
          setState((s) => ({ ...s, isLoading: false }));
        }
      } catch (err) {
        if (!cancelled) {
          setState((s) => ({
            ...s,
            isLoading: false,
            error: 'Failed to load AI model. Please refresh and try again.',
          }));
        }
      }
    }

    loadDetector();
    return () => {
      cancelled = true;
    };
  }, [active]);

  // Detection loop
  useEffect(() => {
    if (!active || !detectorRef.current) return;
    if (state.isLoading || state.error) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    async function detectFrame() {
      if (!video || !canvas || !detectorRef.current || capturedRef.current) return;
      if (video.readyState < 2) {
        rafRef.current = requestAnimationFrame(detectFrame);
        return;
      }

      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const poses = await (detectorRef.current as any).estimatePoses(video);

        if (poses.length > 0) {
          // Convert to our Keypoint format
          const kps: Keypoint[] = poses[0].keypoints.map((kp: {
            name: string;
            y: number;
            x: number;
            score: number;
          }) => ({
            name: kp.name,
            // MoveNet returns absolute pixel coords — normalize here
            y: kp.y / video.videoHeight,
            x: kp.x / video.videoWidth,
            score: kp.score ?? 0,
          }));

          const conf = computeConfidence(kps);

          setState((s) => ({ ...s, keypoints: kps, confidence: conf }));
          drawSkeleton(canvas, kps, video.videoWidth, video.videoHeight, conf);

          if (conf >= CONFIDENCE_THRESHOLD) {
            stableCountRef.current += 1;
            if (stableCountRef.current >= STABLE_FRAMES && !capturedRef.current) {
              capturedRef.current = true;
              setReadyToCapture(true);
            }
          } else {
            stableCountRef.current = 0;
          }
        }
      } catch {
        // Detection errors are transient — skip frame
      }

      rafRef.current = requestAnimationFrame(detectFrame);
    }

    rafRef.current = requestAnimationFrame(detectFrame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, state.isLoading, state.error, videoRef, canvasRef]);

  const resetCapture = useCallback(() => {
    capturedRef.current = false;
    stableCountRef.current = 0;
    setReadyToCapture(false);
  }, []);

  return { ...state, readyToCapture, resetCapture };
}

// ─── Skeleton renderer ──────────────────────────────────────────────────────
const CONNECTIONS: [number, number][] = [
  [5, 6],   // shoulders
  [5, 7], [7, 9],   // left arm
  [6, 8], [8, 10],  // right arm
  [5, 11], [6, 12], // torso sides
  [11, 12], // hips
  [11, 13], [13, 15], // left leg
  [12, 14], [14, 16], // right leg
];

function drawSkeleton(
  canvas: HTMLCanvasElement,
  keypoints: Keypoint[],
  srcW: number,
  srcH: number,
  confidence: number,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const scaleX = canvas.width / srcW;
  const scaleY = canvas.height / srcH;

  const color = confidence >= 0.65 ? '#C9A84C' : confidence >= 0.4 ? '#F0D080' : '#888888';

  // Connections
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.75;

  for (const [a, b] of CONNECTIONS) {
    const kpA = keypoints[a];
    const kpB = keypoints[b];
    if (!kpA || !kpB || kpA.score < 0.3 || kpB.score < 0.3) continue;

    ctx.beginPath();
    ctx.moveTo(kpA.x * srcW * scaleX, kpA.y * srcH * scaleY);
    ctx.lineTo(kpB.x * srcW * scaleX, kpB.y * srcH * scaleY);
    ctx.stroke();
  }

  // Keypoints
  ctx.globalAlpha = 1;
  for (const kp of keypoints) {
    if (kp.score < 0.3) continue;
    ctx.beginPath();
    ctx.arc(kp.x * srcW * scaleX, kp.y * srcH * scaleY, 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}
