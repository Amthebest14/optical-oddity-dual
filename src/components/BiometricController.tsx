import React, { useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { createManagedRppgSession } from '@elata-biosciences/rppg-web';
import { useGameStore } from '../store/useGameStore';

// ─── EAR Constants ──────────────────────────────────────────────────────────

// Eye landmark indices for MediaPipe Face Mesh (468 landmarks)
// Format: [outerCorner, upper1, upper2, innerCorner, lower1, lower2]
const RIGHT_EYE_INDICES = [33, 160, 158, 133, 153, 144];
const LEFT_EYE_INDICES  = [362, 385, 387, 263, 373, 380];

const EAR_BLINK_THRESHOLD = 0.21;
const BLINK_DEBOUNCE_MS   = 250; // approved: 250ms

// ─── MediaPipe CDN paths ─────────────────────────────────────────────────────

const MP_VISION_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const FACE_LANDMARKER_MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

// ─── Helpers ─────────────────────────────────────────────────────────────────

type Landmark = { x: number; y: number; z: number };

function euclidean(a: Landmark, b: Landmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function computeEAR(landmarks: Landmark[], indices: number[]): number {
  const [i1, i2, i3, i4, i5, i6] = indices;
  const A = euclidean(landmarks[i2], landmarks[i6]);
  const B = euclidean(landmarks[i3], landmarks[i5]);
  const C = euclidean(landmarks[i1], landmarks[i4]);
  if (C < 1e-6) return 1; // avoid division by zero
  return (A + B) / (2.0 * C);
}

// ─── Component ───────────────────────────────────────────────────────────────

type CameraStatus = 'initializing' | 'active' | 'error';

export const BiometricController: React.FC = () => {
  const handleAction = useGameStore((s) => s.handleAction);
  const selectMode   = useGameStore((s) => s.selectMode);

  const videoRef         = useRef<HTMLVideoElement>(null);
  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
  const rppgSessionRef   = useRef<ReturnType<typeof createManagedRppgSession> extends Promise<infer T> ? T : never | null>(null);
  const animFrameRef     = useRef<number>(0);
  const lastBlinkTimeRef = useRef<number>(0);
  const activeRef        = useRef(true);

  const [status, setStatus] = useState<CameraStatus>('initializing');

  useEffect(() => {
    activeRef.current = true;

    const init = async () => {
      try {
        // ── Step 1: getUserMedia ─────────────────────────────────────────────
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        });

        if (!activeRef.current || !videoRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        // ── Step 2: Bind stream to <video> ───────────────────────────────────
        videoRef.current.srcObject = stream;

        // ── Step 3: await video.play() ───────────────────────────────────────
        await videoRef.current.play();

        if (!activeRef.current) return;

        // ── Step 4: Initialize rPPG session (managed, memory-safe) ──────────
        const session = await createManagedRppgSession({
          video: videoRef.current,
          maxRetries: 3,
        } as Parameters<typeof createManagedRppgSession>[0]);
        rppgSessionRef.current = session as typeof rppgSessionRef.current;
        await (session as any).start();

        if (!activeRef.current) return;

        // ── Step 5: Initialize MediaPipe FaceLandmarker ──────────────────────
        const filesetResolver = await FilesetResolver.forVisionTasks(MP_VISION_WASM);
        const faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: FACE_LANDMARKER_MODEL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numFaces: 1,
          outputFaceBlendshapes: false,
          outputFacialTransformationMatrixes: false,
        });
        faceLandmarkerRef.current = faceLandmarker;

        if (!activeRef.current) return;

        setStatus('active');

        // ── Step 6: rAF blink detection loop ────────────────────────────────
        const detectLoop = () => {
          if (!activeRef.current) return;

          const video = videoRef.current;
          const fl = faceLandmarkerRef.current;
          if (fl && video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
            const results = fl.detectForVideo(video, performance.now());
            if (results.faceLandmarks && results.faceLandmarks.length > 0) {
              const lm = results.faceLandmarks[0];
              const leftEAR  = computeEAR(lm as Landmark[], LEFT_EYE_INDICES);
              const rightEAR = computeEAR(lm as Landmark[], RIGHT_EYE_INDICES);
              const avgEAR   = (leftEAR + rightEAR) / 2;

              const now = performance.now();
              if (
                avgEAR < EAR_BLINK_THRESHOLD &&
                now - lastBlinkTimeRef.current > BLINK_DEBOUNCE_MS
              ) {
                lastBlinkTimeRef.current = now;
                handleAction();
              }
            }
          }

          animFrameRef.current = requestAnimationFrame(detectLoop);
        };

        animFrameRef.current = requestAnimationFrame(detectLoop);
      } catch (err) {
        console.error('[BiometricController] Init failed:', err);
        setStatus('error');
        if (activeRef.current) {
          alert('Camera access was denied or an error occurred. Switching to Guest Mode.');
          selectMode('TOUCH');
        }
      }
    };

    init();

    // ── Cleanup: no memory leaks ──────────────────────────────────────────────
    return () => {
      activeRef.current = false;

      cancelAnimationFrame(animFrameRef.current);

      if (faceLandmarkerRef.current) {
        try { faceLandmarkerRef.current.close(); } catch (_) {}
        faceLandmarkerRef.current = null;
      }

      if (rppgSessionRef.current) {
        try {
          (rppgSessionRef.current as any).stop?.();
          (rppgSessionRef.current as any).dispose?.();
        } catch (_) {}
        rppgSessionRef.current = null;
      }

      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((t) => t.stop());
        videoRef.current.srcObject = null;
      }
    };
  }, [handleAction, selectMode]);

  return (
    <>
      {/* Hidden video element — required by rPPG and MediaPipe */}
      <video
        ref={videoRef}
        id="biometric-video"
        playsInline
        autoPlay
        muted
        style={{ display: 'none' }}
      />

      {/* Status indicator */}
      <div className="camera-status" role="status" aria-live="polite">
        <div className={`camera-status__dot ${status === 'active' ? 'camera-status__dot--active' : ''}`} />
        {status === 'initializing' && <span>Initializing camera…</span>}
        {status === 'active' && <span>Bio-Sniper · Blink to fire</span>}
        {status === 'error' && <span>Camera error</span>}
      </div>
    </>
  );
};
