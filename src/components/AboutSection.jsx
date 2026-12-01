import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cpu, ShieldAlert, Skull, Sparkles } from 'lucide-react';
import { ASSETS } from '../config/assets';
import { CURSED_METRICS, TRACKS } from '../config/hackathonData';

gsap.registerPlugin(ScrollTrigger);

const TRACK_ICONS = [Sparkles, Cpu, ShieldAlert, Skull];

export default function AboutSection() {
  const sectionRef = useRef(null);
  const counterRefs = useRef([]);
  const [pointer, setPointer] = useState({ x: 50, y: 40 });

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.about-reveal', {
        y: 38,
        skewY: 1.5,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          once: true,
        },
      });

      CURSED_METRICS.forEach((metric, index) => {
        const el = counterRefs.current[index];
        if (!el) return;
        const counterObj = { val: 0 };
        gsap.to(counterObj, {
          val: metric.value,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
          onUpdate: () => {
            const rounded = Math.round(counterObj.val).toLocaleString();
            el.textContent = `${metric.prefix || ''}${rounded}${metric.suffix || ''}`;
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handlePointerMove = (e) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPointer({ x, y });
  };

  return (
    <section
      ref={sectionRef}
      id="about"
      onPointerMove={handlePointerMove}
      className="relative overflow-hidden bg-[#0B0B0B] py-24 md:py-32 border-t border-white/5"
    >
      {/* Ambient Volumetric Light Sweep Video */}
      <video
        src={ASSETS.vidSpotlight}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        width={720}
        height={1280}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-20 mix-blend-screen blur-[1px]"
      />

      {/* Interactive Pointer Spotlight Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(520px circle at ${pointer.x}% ${pointer.y}%, rgba(255, 107, 0, 0.14), rgba(139, 13, 26, 0.1) 40%, rgba(11, 11, 11, 0.92) 78%)`,
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 7 Columns: Enter the Haunted Lab */}
          <div className="lg:col-span-7 space-y-6">
            <div className="about-reveal inline-flex items-center gap-2 rounded-full border border-crimson/60 bg-[#19171b]/85 px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.22em] text-pumpkin-glow">
              <span>// SECTION 01 • THE LORE</span>
            </div>

            <h2 className="about-reveal font-display text-3xl sm:text-5xl font-black tracking-wide text-bone leading-tight">
              Enter the{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pumpkin-glow via-pumpkin to-crimson-bright">
                Haunted Lab
              </span>
            </h2>

            <p className="about-reveal text-base sm:text-lg leading-relaxed text-bone/80 max-w-2xl">
              Kiroween isn&apos;t a sterile corporate sprint—it&apos;s an all-night sanctuary for nocturnal
              coders, hardware conjurers, and adversarial security minds. For 36 hours across All
              Hallows&apos; Eve, teams build audacious prototypes that fuse eerie craft with real
              engineering rigor.
            </p>

            {/* Atmospheric Card with 2.jpg Reference Backdrop */}
            <div className="about-reveal relative overflow-hidden rounded-3xl border border-white/10 bg-black/75 p-6 sm:p-7 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
              <img
                src={ASSETS.img2}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0B0B]/95 via-[#19171b]/85 to-[#2b0307]/80"
              />

              <div className="relative z-10">
                <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-pumpkin-glow mb-4">
                  Who Gets Summoned &amp; What Awaits
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {TRACKS.map((track, idx) => {
                    const Icon = TRACK_ICONS[idx % TRACK_ICONS.length];
                    return (
                      <div
                        key={track.id}
                        className="rounded-2xl border border-white/10 bg-[#0B0B0B]/70 p-4 transition hover:border-pumpkin/50"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono text-[11px] tracking-widest text-crimson-bright font-semibold">
                            {track.code}
                          </span>
                          <Icon className="h-4 w-4 text-pumpkin-glow" aria-hidden="true" />
                        </div>
                        <p className="font-sans text-sm font-bold text-bone">{track.name}</p>
                        <p className="mt-1 text-xs leading-relaxed text-bone/65">{track.tagline}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 Columns: 2x2 Cursed Metrics Grid */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 lg:mt-12">
            {CURSED_METRICS.map((metric, idx) => (
              <article
                key={metric.id}
                className="about-reveal group relative overflow-hidden rounded-3xl border border-crimson/40 bg-black/75 p-6 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-pumpkin/70 shadow-[0_14px_38px_rgba(0,0,0,0.65)]"
              >
                {/* Reference Texture 1.jpg */}
                <img
                  src={ASSETS.img1}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 transition-opacity group-hover:opacity-25"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#19171b]/90 via-[#0B0B0B]/88 to-[#51080d]/65"
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <span className="h-2.5 w-2.5 rounded-full bg-pumpkin shadow-[0_0_12px_#ff6b00]" aria-hidden="true" />
                    <span className="font-mono text-[10px] tracking-[0.22em] text-bone/50">
                      METRIC // 0{idx + 1}
                    </span>
                  </div>

                  <p
                    ref={(el) => {
                      counterRefs.current[idx] = el;
                    }}
                    className="font-display text-3xl sm:text-4xl font-black tracking-tight text-bone tabular-nums drop-shadow-[0_0_16px_rgba(255,107,0,0.4)]"
                  >
                    {metric.prefix || ''}
                    {metric.value.toLocaleString()}
                    {metric.suffix || ''}
                  </p>

                  <h3 className="mt-2 font-sans text-sm font-bold uppercase tracking-wider text-pumpkin-glow">
                    {metric.label}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-bone/70">{metric.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
