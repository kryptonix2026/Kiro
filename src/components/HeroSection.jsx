import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flame, ScrollText } from 'lucide-react';
import { ASSETS } from '../config/assets';
import { HACKATHON_TARGET_DATE } from '../config/hackathonData';
import SpookyButton from './SpookyButton';

function getTimeRemaining(targetIso) {
  const target = new Date(targetIso).getTime();
  const now = Date.now();
  const diff = Math.max(0, target - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export default function HeroSection({ introReady }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const handRef = useRef(null);
  const contentRef = useRef(null);

  const [zoomEnded, setZoomEnded] = useState(false);
  const [countdown, setCountdown] = useState(() => getTimeRemaining(HACKATHON_TARGET_DATE));

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getTimeRemaining(HACKATHON_TARGET_DATE));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Crossfade out of zoom out.mp4 cleanly before its outro title card at 8.5s
  useEffect(() => {
    if (!introReady) return;
    const crossfadeTimer = setTimeout(() => {
      setZoomEnded(true);
    }, 8200);
    return () => clearTimeout(crossfadeTimer);
  }, [introReady]);

  useEffect(() => {
    if (!introReady) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Pull-back scale choreography: Frankenstein hand pulls hero from 1.35 -> 1.0
      gsap.fromTo(
        stageRef.current,
        { scale: 1.35 },
        { scale: 1, duration: 1.5, ease: 'power3.out' }
      );

      // Frankenstein stitched hand sweeps in from top edge, then sways organically
      gsap.fromTo(
        handRef.current,
        { y: -110, opacity: 0, scale: 1.15 },
        {
          y: 0,
          opacity: 0.78,
          scale: 1,
          duration: 1.35,
          ease: 'power3.out',
          onComplete: () => {
            gsap.to(handRef.current, {
              y: '+=8',
              rotation: 1.5,
              duration: 3.1,
              yoyo: true,
              repeat: -1,
              ease: 'sine.inOut',
            });
          },
        }
      );

      // Stagger foreground hero content reveal
      gsap.fromTo(
        '.hero-stagger',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.11,
          delay: 0.25,
          ease: 'power3.out',
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [introReady]);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0B0B0B] pt-24 pb-16"
    >
      {/* Background Pull-Back Stage (z-0) */}
      <div ref={stageRef} className="absolute inset-0 z-0 will-change-transform">
        {/* Base Zoom-Out Video */}
        <video
          src={ASSETS.vidZoomOut}
          autoPlay
          muted
          playsInline
          preload="auto"
          width={1280}
          height={720}
          onEnded={() => setZoomEnded(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            zoomEnded ? 'opacity-20' : 'opacity-65'
          }`}
        />

        {/* Looping POV Atmospheric Overlay */}
        <video
          src={ASSETS.vidPov}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          width={540}
          height={960}
          className={`absolute inset-0 h-full w-full object-cover mix-blend-screen blur-[2px] transition-opacity duration-1000 ${
            zoomEnded ? 'opacity-35' : 'opacity-20'
          }`}
        />

        {/* Secondary Zoom Depth Pulse Layer */}
        <video
          src={ASSETS.vidZoomAnim}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          width={512}
          height={912}
          className={`absolute inset-0 h-full w-full object-cover mix-blend-screen transition-opacity duration-1000 ${
            zoomEnded ? 'opacity-25' : 'opacity-10'
          }`}
        />

        {/* Deep Obsidian & Crimson Vignette Scrims */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(139,13,26,0.28)_0%,rgba(25,23,27,0.78)_52%,#0B0B0B_92%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0B0B0B]/80 via-transparent to-[#0B0B0B]"
        />
      </div>

      {/* Frankenstein Hand Pull-Out Frame (z-10) */}
      <div
        ref={handRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center overflow-hidden"
      >
        <img
          src={ASSETS.hand}
          alt=""
          className="h-[54vh] sm:h-[64vh] w-auto max-w-none object-cover object-top opacity-80 mix-blend-lighten select-none"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 68% 72% at 50% 28%, #000 38%, rgba(0,0,0,0.45) 68%, transparent 100%)',
            maskImage:
              'radial-gradient(ellipse 68% 72% at 50% 28%, #000 38%, rgba(0,0,0,0.45) 68%, transparent 100%)',
          }}
        />
      </div>

      {/* Atmospheric Fog Drift */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 inset-x-0 h-64 z-10 bg-gradient-to-t from-[#0B0B0B] via-[#19171b]/75 to-transparent blur-2xl"
      />

      {/* Foreground Hero Content (z-20) */}
      <div
        ref={contentRef}
        className="relative z-20 mx-auto flex max-w-5xl flex-col items-center px-4 sm:px-6 text-center mt-14 sm:mt-20"
      >
        {/* Event Date Pill */}
        <div className="hero-stagger inline-flex items-center gap-2.5 rounded-full border border-crimson/70 bg-[#19171b]/85 px-4 py-2 backdrop-blur-md shadow-[0_0_24px_rgba(139,13,26,0.45)]">
          <span className="h-2.5 w-2.5 rounded-full bg-pumpkin animate-pulse shadow-[0_0_10px_#ff6b00]" aria-hidden="true" />
          <span className="font-mono text-[11px] sm:text-xs font-semibold tracking-[0.2em] text-bone">
            OCTOBER 31 – NOVEMBER 2 • 36-HOUR HAUNTED BUILDATHON
          </span>
        </div>

        {/* Massive Gothic Display Headline */}
        <h1
          className="hero-stagger mt-6 font-display font-black uppercase tracking-[0.08em] text-bone leading-[0.95] select-none"
          style={{
            fontSize: 'clamp(3.5rem, 10vw, 8.5rem)',
            textShadow:
              '0 0 36px rgba(139, 13, 26, 0.85), 0 0 70px rgba(255, 107, 0, 0.35), 0 8px 24px rgba(0,0,0,0.95)',
          }}
        >
          KIRO<span className="text-transparent bg-clip-text bg-gradient-to-b from-[#ff9e2c] via-[#ff6b00] to-[#8B0D1A]">WEEN</span>
        </h1>

        {/* High-Impact Subtitle */}
        <p className="hero-stagger mt-5 max-w-2xl text-base sm:text-lg md:text-xl leading-relaxed text-bone/85 font-sans">
          Enter the Haunted Lab for 36 relentless hours of overnight software sorcery, cursed hardware rigs,
          and live 3D demos. Build something that refuses to stay buried.
        </p>

        {/* Live Countdown Timer */}
        <div
          aria-label="Countdown to Opening Witching Hour"
          className="hero-stagger mt-8 grid grid-cols-4 gap-2.5 sm:gap-4"
        >
          {[
            { label: 'DAYS', value: countdown.days },
            { label: 'HRS', value: countdown.hours },
            { label: 'MIN', value: countdown.minutes },
            { label: 'SEC', value: countdown.seconds },
          ].map((unit) => (
            <div
              key={unit.label}
              className="flex min-w-[70px] sm:min-w-[92px] flex-col items-center rounded-2xl border border-white/15 bg-[#19171b]/80 px-3 py-3 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_24px_rgba(0,0,0,0.6)]"
            >
              <span className="font-mono text-2xl sm:text-4xl font-bold tabular-nums text-pumpkin-glow drop-shadow-[0_0_12px_rgba(255,107,0,0.55)]">
                {unit.value}
              </span>
              <span className="mt-1 font-mono text-[10px] sm:text-xs tracking-[0.24em] text-bone/65">
                {unit.label}
              </span>
            </div>
          ))}
        </div>

        {/* Primary & Secondary CTAs */}
        <div className="hero-stagger mt-9 flex flex-wrap items-center justify-center gap-4">
          <SpookyButton variant="pumpkin" onClick={() => scrollTo('register')}>
            <Flame className="h-4 w-4 text-amber-200" aria-hidden="true" />
            <span>Register Now</span>
          </SpookyButton>

          <button
            type="button"
            onClick={() => scrollTo('rules')}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 bg-[#19171b]/70 px-6 py-3 font-sans text-sm sm:text-base font-semibold uppercase tracking-wider text-bone backdrop-blur-md transition hover:border-pumpkin/70 hover:bg-[#2b0307]/70 hover:text-pumpkin-glow active:scale-95"
          >
            <ScrollText className="h-4 w-4 text-crimson-bright" aria-hidden="true" />
            <span>Read the Rules</span>
          </button>
        </div>
      </div>
    </section>
  );
}
