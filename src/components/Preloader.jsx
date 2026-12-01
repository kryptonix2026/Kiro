import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ASSETS } from '../config/assets';

export default function Preloader({ onComplete }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const hasExitedRef = useRef(false);
  const [progressText, setProgressText] = useState('SUMMONING THE LAB...');

  const handleExit = useCallback(() => {
    if (hasExitedRef.current) return;
    hasExitedRef.current = true;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const node = containerRef.current;

    if (!node || prefersReducedMotion) {
      document.body.style.overflow = '';
      onComplete?.();
      return;
    }

    const ctx = gsap.context(() => {
      gsap.to(node, {
        scale: 1.08,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.inOut',
        onComplete: () => {
          document.body.style.overflow = '';
          onComplete?.();
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [onComplete]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const statusTimer = setTimeout(() => {
      setProgressText('CALIBRATING JACK-O-LANTERNS...');
    }, 1800);

    // 6-second safety fallback in case video stalls or completes one loop
    const safetyTimer = setTimeout(() => {
      handleExit();
    }, 6000);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Attempt programmatic play if browser delayed autoplay
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Fallback timer handles environments blocking video playback
      });
    }

    return () => {
      clearTimeout(statusTimer);
      clearTimeout(safetyTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow || '';
    };
  }, [handleExit]);

  return (
    <div
      ref={containerRef}
      role="status"
      aria-label="Kiroween introductory sequence"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black overflow-hidden"
    >
      {/* Atmospheric radial crimson & pumpkin aura behind the portrait video */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(139,13,26,0.28)_0%,rgba(255,107,0,0.08)_38%,rgba(0,0,0,1)_75%)]"
      />

      {/* Stage 0 loading animation video */}
      <video
        ref={videoRef}
        src={ASSETS.vidLoading}
        autoPlay
        muted
        playsInline
        preload="auto"
        width={540}
        height={960}
        onEnded={handleExit}
        onError={handleExit}
        style={{
          WebkitMaskImage: 'radial-gradient(ellipse 75% 80% at center, #000 62%, transparent 100%)',
          maskImage: 'radial-gradient(ellipse 75% 80% at center, #000 62%, transparent 100%)',
        }}
        className="relative z-10 h-[min(90vh,860px)] w-auto max-w-[94vw] object-contain pointer-events-none select-none"
      />

      {/* Concurrent preloading buffers for Hero, 3D Pumpkin Card & FNAF Monitor */}
      <div className="sr-only" aria-hidden="true">
        <video src={ASSETS.vidZoomOut} preload="auto" muted playsInline width={1} height={1} />
        <video src={ASSETS.vidPumpkin} preload="auto" muted playsInline width={1} height={1} />
        <video src={ASSETS.vidFnaf} preload="auto" muted playsInline width={1} height={1} />
      </div>

      {/* Top status HUD */}
      <div className="pointer-events-none absolute top-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 rounded-full border border-white/15 bg-black/70 px-4 py-1.5 backdrop-blur-md">
        <span className="h-2 w-2 rounded-full bg-pumpkin animate-pulse" aria-hidden="true" />
        <span className="font-mono text-xs tracking-[0.2em] text-bone/90">{progressText}</span>
      </div>

      {/* Subtle Skip Intro [ESC] button */}
      <button
        type="button"
        onClick={handleExit}
        className="absolute bottom-6 right-6 z-30 min-h-[44px] rounded-full border border-white/20 bg-[#19171b]/85 px-4 py-2 font-mono text-xs uppercase tracking-widest text-bone/85 backdrop-blur-md transition hover:border-pumpkin hover:text-pumpkin-glow active:scale-95"
      >
        Skip Intro [ESC]
      </button>
    </div>
  );
}
