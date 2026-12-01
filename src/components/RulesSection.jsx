import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Radio, ShieldCheck, Volume2, VolumeX, Zap } from 'lucide-react';
import { ASSETS } from '../config/assets';
import { FNAF_CAMERAS, HACKATHON_RULES } from '../config/hackathonData';

gsap.registerPlugin(ScrollTrigger);

export default function RulesSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  const [activeCamIdx, setActiveCamIdx] = useState(2); // Default CAM 04 [LIVE]
  const [isMuted, setIsMuted] = useState(true);
  const [staticBurst, setStaticBurst] = useState(false);
  const [clockText, setClockText] = useState(() => new Date().toLocaleTimeString('en-GB'));

  useEffect(() => {
    const timer = setInterval(() => {
      setClockText(new Date().toLocaleTimeString('en-GB'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const ruleCards = gsap.utils.toArray('.rule-card-item');
      ruleCards.forEach((card) => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 82%',
            once: true,
          },
        });

        tl.fromTo(
          card,
          { opacity: 0, y: 40, filter: 'blur(8px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power2.out' }
        )
          .to(card, { opacity: 0.72, x: -2, duration: 0.08 })
          .to(card, { opacity: 1, x: 0, duration: 0.14 });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const triggerStaticGlitch = () => {
    setStaticBurst(true);
    setTimeout(() => setStaticBurst(false), 300);
  };

  const handleCameraSwitch = (index) => {
    setActiveCamIdx(index);
    triggerStaticGlitch();
  };

  const toggleSound = () => {
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    if (!nextMuted) {
      videoRef.current.play().catch(() => {});
    }
    setIsMuted(nextMuted);
  };

  const activeCamera = FNAF_CAMERAS[activeCamIdx];

  return (
    <section
      ref={sectionRef}
      id="rules"
      className="relative bg-gradient-to-b from-[#0B0B0B] via-[#120b12] to-[#0B0B0B] py-24 md:py-32 border-t border-crimson/25"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-crimson/60 bg-[#19171b]/90 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.22em] text-pumpkin-glow">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>// SECTION 04 • LAB PROTOCOLS &amp; WATCHTOWER</span>
          </div>
          <h2 className="mt-4 font-display text-3xl sm:text-5xl font-black text-bone">
            Rules of the{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-crimson-bright via-pumpkin to-pumpkin-glow">
              Haunted Crypt
            </span>
          </h2>
          <p className="mt-4 text-base text-bone/75">
            Abide by every decree below—and keep one eye on the Night Watchman security feed.
          </p>
        </div>

        {/* Centered Rules Column + Right-Corner FNAF Surveillance Monitor */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Center-Left 8 Cols: Crisp Scroll-Triggered Rules */}
          <div className="lg:col-span-8">
            <div className="max-w-3xl mx-auto space-y-5">
              {HACKATHON_RULES.map((rule) => (
                <article
                  key={rule.rune}
                  className="rule-card-item group relative overflow-hidden rounded-2xl border border-white/10 bg-[#141216]/90 p-5 sm:p-6 backdrop-blur-md transition-colors hover:border-pumpkin/60 shadow-[0_12px_36px_rgba(0,0,0,0.55)]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
                    {/* Glowing Numbered Rune */}
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-pumpkin/55 bg-gradient-to-br from-[#2b0307] to-[#19171b] font-mono text-lg font-bold text-pumpkin-glow shadow-[0_0_20px_rgba(255,107,0,0.35)]">
                      {rule.rune}
                    </div>

                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-lg sm:text-xl font-bold text-bone">
                          {rule.title}
                        </h3>
                        <span className="rounded-full border border-crimson/55 bg-crimson/20 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.2em] text-bone/85">
                          {rule.tag}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-bone/75">{rule.summary}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Right Corner 4 Cols: Sticky FNAF CRT Surveillance Monitor */}
          <aside
            aria-label="Night Security Camera Terminal"
            className="lg:col-span-4 lg:sticky lg:bottom-8 lg:top-28 flex justify-center lg:justify-end"
          >
            <div className="w-[320px] sm:w-[360px] rounded-[24px] border-4 border-[#27242c] bg-gradient-to-b from-[#1e1c22] to-[#100f13] p-3.5 shadow-[0_24px_65px_rgba(0,0,0,0.85),inset_0_2px_2px_rgba(255,255,255,0.12)]">
              {/* Hardware Top Bezel Plate */}
              <div className="mb-2.5 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <Radio className="h-3.5 w-3.5 text-red-500 animate-pulse" aria-hidden="true" />
                  <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-bone/80">
                    FAZ-CRT // SEC-TERM 09
                  </span>
                </div>
                <span className="font-mono text-[10px] text-pumpkin-glow">{activeCamera.status}</span>
              </div>

              {/* CRT Recessed Screen */}
              <div className="relative overflow-hidden rounded-xl border-2 border-black bg-black aspect-[4/4] shadow-[inset_0_0_24px_rgba(0,0,0,0.95)] animate-crt-flicker">
                <video
                  ref={videoRef}
                  src={ASSETS.vidFnaf}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  preload="auto"
                  width={720}
                  height={1220}
                  className={`h-full w-full object-cover object-[50%_76%] transition duration-200 ${activeCamera.filterClass}`}
                />

                {/* CRT Scanlines & Vignette */}
                <div aria-hidden="true" className="crt-scanlines pointer-events-none absolute inset-0" />
                <div aria-hidden="true" className="crt-vignette pointer-events-none absolute inset-0" />

                {/* 0.3s Static Glitch Noise Burst */}
                {staticBurst && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 opacity-85 mix-blend-screen"
                    style={{
                      backgroundImage:
                        'repeating-radial-gradient(circle at 17% 32%, rgba(255,255,255,0.85) 0, rgba(0,0,0,0.9) 2px, rgba(255,107,0,0.4) 4px)',
                    }}
                  />
                )}

                {/* Top-Left REC Badge */}
                <div className="pointer-events-none absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5 rounded bg-black/75 px-2 py-0.5 font-mono text-[11px] font-bold text-red-400">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" aria-hidden="true" />
                  <span>REC</span>
                </div>

                {/* Top-Right Ticking Timestamp + Monitor Code */}
                <div className="pointer-events-none absolute top-2.5 right-2.5 z-20 text-right font-mono text-[10px] leading-tight text-bone/90 bg-black/70 px-2 py-1 rounded">
                  <div className="tabular-nums text-pumpkin-glow">{clockText}</div>
                  <div className="text-[9px] tracking-wider text-bone/75">
                    {activeCamera.label}
                  </div>
                </div>

                {/* Bottom Cam Reticle */}
                <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 z-20 flex items-center justify-between font-mono text-[10px] text-bone/75">
                  <span>[ {activeCamera.id} ]</span>
                  <span>DO NOT LOOK AWAY</span>
                </div>
              </div>

              {/* Physical Camera Switcher Buttons */}
              <div className="mt-3 grid grid-cols-3 gap-1.5" role="group" aria-label="Security camera feed selector">
                {FNAF_CAMERAS.map((cam, idx) => {
                  const isActive = idx === activeCamIdx;
                  return (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => handleCameraSwitch(idx)}
                      aria-pressed={isActive}
                      className={`min-h-[38px] rounded-lg border px-1.5 py-1 font-mono text-[10px] font-bold tracking-wider transition cursor-pointer ${
                        isActive
                          ? 'border-pumpkin bg-pumpkin/25 text-bone shadow-[0_0_12px_rgba(255,107,0,0.4)]'
                          : 'border-white/15 bg-[#0B0B0B] text-bone/65 hover:border-white/35 hover:text-bone'
                      }`}
                    >
                      {cam.id}
                    </button>
                  );
                })}
              </div>

              {/* Interactive Monitor Frame Controls: Sound Toggle + Static Glitch */}
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-pressed={!isMuted}
                  className="flex flex-1 min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-1.5 font-mono text-[11px] font-semibold text-bone/85 transition hover:border-pumpkin hover:text-pumpkin-glow"
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5 text-crimson-bright" aria-hidden="true" />
                      <span>Unmute Feed</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-ectoplasm-frank" aria-hidden="true" />
                      <span>Audio Live</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={triggerStaticGlitch}
                  className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-crimson/60 bg-[#2b0307]/75 px-3 py-1.5 font-mono text-[11px] font-semibold text-bone transition hover:border-pumpkin hover:bg-crimson/60 active:scale-95"
                >
                  <Zap className="h-3.5 w-3.5 text-pumpkin-glow" aria-hidden="true" />
                  <span>Glitch</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
