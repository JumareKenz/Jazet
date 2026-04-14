'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export type CameraFacing = 'user' | 'environment';

export interface CameraStreamState {
  stream: MediaStream | null;
  error: string | null;
  isLoading: boolean;
  hasPermission: boolean | null;
}

export function useCameraStream(facing: CameraFacing = 'user') {
  const [state, setState] = useState<CameraStreamState>({
    stream: null,
    error: null,
    isLoading: false,
    hasPermission: null,
  });
  const streamRef = useRef<MediaStream | null>(null);

  const startStream = useCallback(async () => {
    setState((s) => ({ ...s, isLoading: true, error: null }));

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setState({ stream, error: null, isLoading: false, hasPermission: true });
    } catch (err: unknown) {
      const error = err as Error;
      let message = 'Camera access failed.';
      if (error.name === 'NotAllowedError') {
        message = 'Camera permission denied. Please allow camera access and try again.';
      } else if (error.name === 'NotFoundError') {
        message = 'No camera found on this device.';
      } else if (error.name === 'NotReadableError') {
        message = 'Camera is in use by another application.';
      }
      setState({ stream: null, error: message, isLoading: false, hasPermission: false });
    }
  }, [facing]);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setState({ stream: null, error: null, isLoading: false, hasPermission: null });
    }
  }, []);

  // Auto-start
  useEffect(() => {
    startStream();
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [startStream]);

  return { ...state, startStream, stopStream };
}
