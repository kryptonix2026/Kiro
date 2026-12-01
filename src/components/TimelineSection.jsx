import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CalendarClock, Flame, Skull } from 'lucide-react';
import { ASSETS } from '../config/assets';
import { TIMELINE_PHASES } from '../config/hackathonData';

gsap.registerPlugin(ScrollTrigger);

function createSwarmData(count = 44) {
  return Array.from({ length: count }, (_, i) => {
    const fromLeft = i % 2 === 0;
    const seedA = Math.sin(i * 12.9898) * 43758.5453;
    const r1 = seedA - Math.floor(seedA);
    const seedB = Math.sin((i + 17) * 78.233) * 19341.123;
    const r2 = seedB - Math.floor(seedB);

    const startX = fromLeft ? -18 + r1 * 45 : 73 + r1 * 45; // vw
    const startY = -28 + r2 * 22; // vh (emerging from #about above)
    const endX = fromLeft ? 58 + r2 * 60 : -18 - r2 * 20;
    const endY = 60 + r1 * 55;
    const scale = 0.55 + r1 * 1.15;
    const tilt = fromLeft ? 18 + r2 * 22 : -18 - r2 * 22;
    const delayRatio = (i / count) * 0.35;

    return {
      id: i,
      startX,
      startY,
      endX,
      endY,
      scale,
      tilt,
      delayRatio,
      isAmber: i % 5 === 0,
    };
  });
}

function BatSvg({ isAmber }) {
  const fill = isAmber ? '#ff6b00' : '#19171b';
  const stroke = isAmber ? '#ff9e2c' : '#8B0D1A';
  return (
    <svg viewBox="0 0 64 40" className="w-14 h-9 overflow-visible drop-shadow-[0_4px_12px_rgba(139,13,26,0.65)]" aria-hidden="true">
      {/* Left Articulated Wing */}
      <path
        className="bat-wing-l"
        d="M32 22 C24 10, 12 8, 2 14 C8 19, 10 25, 16 24 C20 29, 25 27, 29 24 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.2"
      />
      {/* Right Articulated Wing */}
      <path
        className="bat-wing-r"
        d="M32 22 C40 10, 52 8, 62 14 C56 19, 54 25, 48 24 C44 29, 39 27, 35 24 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.2"
      />
      {/* Body & Ears */}
      <path
        d="M29 18 L27 11 L30.5 15 L33.5 15 L37 11 L35 18 C36 23, 34 29, 32 32 C30 29, 28 23, 29 18 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.1"
      />
      {/* Glowing Eyes */}
      <circle cx="30.8" cy="18.5" r="0.9" fill="#ff9e2c" />
      <circle cx="33.2" cy="18.5" r="0.9" fill="#ff9e2c" />
    </svg>
  );
}

export default function TimelineSection() {
  const sectionRef = useRef(null);
  const swarmLayerRef = useRef(null);
  const scheduleRef = useRef(null);
  const videoOverlayRef = useRef(null);
  const batRefs = useRef([]);

  const bats = useMemo(() => createSwarmData(44), []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Uncover schedule container via ScrollTrigger clip-path as bats swoop across
      gsap.fromTo(
        scheduleRef.current,
        { clipPath: 'inset(0% 0% 92% 0%)', opacity: 0.25 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            end: 'top 25%',
            scrub: 1,
          },
        }
      );

      // Subtle motion video texture layer pulsing during transition
      if (videoOverlayRef.current) {
        gsap.fromTo(
          videoOverlayRef.current,
          { opacity: 0 },
          {
            opacity: 0.32,
            ease: 'power1.inOut',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 85%',
              end: 'top 25%',
              scrub: 1,
            },
          }
        );
      }

      // Animate 44 SVG bats emerging from #about and sweeping diagonally across viewport
      batRefs.current.forEach((batEl, idx) => {
        const cfg = bats[idx];
        if (!batEl || !cfg) return;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 88%',
            end: 'top 15%',
            scrub: 1,
          },
        });

        tl.fromTo(
          batEl,
          {
            x: `${cfg.startX}vw`,
            y: `${cfg.startY}vh`,
            scale: cfg.scale * 0.65,
            rotation: cfg.tilt,
            opacity: 0,
          },
          {
            x: `${cfg.endX}vw`,
            y: `${cfg.endY}vh`,
            scale: cfg.scale * 1.25,
            rotation: cfg.tilt * -0.6,
            opacity: 0.95,
            duration: 0.55,
            delay: cfg.delayRatio,
            ease: 'power1.out',
          }
        ).to(batEl, {
          opacity: 0,
          duration: 0.25,
          ease: 'power1.in',
        });
      });

      // Stagger milestone cards nicely as user continues down timeline
      gsap.from('.timeline-card', {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: scheduleRef.current,
          start: 'top 70%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [bats]);

  return (
    <section
      ref={sectionRef}
      id="timeline"
      className="relative overflow-hidden bg-gradient-to-b from-[#0B0B0B] via-[#130c14] to-[#0B0B0B] py-24 md:py-32 border-t border-crimson/25"
    >
      {/* Blended Transition Motion Layer */}
      <video
        ref={videoOverlayRef}
        src={ASSETS.vidTransition}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        width={720}
        height={540}
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] w-full object-cover mix-blend-screen blur-[3px] opacity-0"
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 35%, transparent 100%)',
          maskImage: 'linear-gradient(to bottom, transparent 0%, #000 35%, transparent 100%)',
        }}
      />

      {/* Bat Swarm Overlay Layer spanning #about -> #timeline boundary */}
      <div
        ref={swarmLayerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      >
        {bats.map((bat, idx) => (
          <div
            key={bat.id}
            ref={(el) => {
              batRefs.current[idx] = el;
            }}
            className="absolute top-0 left-0 will-change-transform opacity-0"
          >
            <BatSvg isAmber={bat.isAmber} />
          </div>
        ))}
      </div>

      <div className="relative z-20 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-pumpkin/50 bg-[#19171b]/90 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.22em] text-pumpkin-glow">
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>// SECTION 02 • THE WITCHING SCHEDULE</span>
          </div>
          <h2 className="mt-4 font-display text-3xl sm:text-5xl font-black tracking-wide text-bone">
            Dates &amp;{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pumpkin-glow via-crimson-bright to-ectoplasm-glow">
              Cursed Timeline
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-bone/75">
            As the bats scatter into the night, track every ritual from registration summoning to
            the Dawn of Reckoning.
          </p>
        </div>

        {/* Clip-path Revealed Schedule Container */}
        <div ref={scheduleRef} className="relative">
          {/* Central Glowing Vertical Spine */}
          <div
            aria-hidden="true"
            className="absolute left-5 md:left-1/2 top-0 bottom-0 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-b from-pumpkin via-crimson-bright to-ectoplasm shadow-[0_0_18px_rgba(255,107,0,0.65)]"
          />

          <ol className="space-y-10 md:space-y-12">
            {TIMELINE_PHASES.map((item, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <li
                  key={item.phase}
                  className="timeline-card relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-14 items-center"
                >
                  {/* Pulsing Center Node */}
                  <div
                    aria-hidden="true"
                    className="absolute left-5 md:left-1/2 top-7 md:top-1/2 -translate-x-1/2 md:-translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 border-pumpkin bg-[#19171b] shadow-[0_0_20px_rgba(255,107,0,0.7)]"
                  >
                    {idx % 2 === 0 ? (
                      <Flame className="h-4 w-4 text-pumpkin-glow animate-pulse" />
                    ) : (
                      <Skull className="h-4 w-4 text-crimson-bright animate-pulse" />
                    )}
                  </div>

                  {/* Alternating Left / Right Placement */}
                  <div
                    className={`pl-14 md:pl-0 ${
                      isLeft ? 'md:col-start-1 md:text-right md:pr-8' : 'md:col-start-2 md:pl-8'
                    }`}
                  >
                    <article className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#19171b]/85 p-6 backdrop-blur-md transition duration-300 hover:border-pumpkin/65 hover:shadow-[0_14px_38px_rgba(139,13,26,0.35)]">
                      <div
                        className={`flex flex-wrap items-center gap-2 mb-3 ${
                          isLeft ? 'md:justify-end' : 'justify-start'
                        }`}
                      >
                        <span className="rounded-full bg-crimson/35 border border-crimson-bright/60 px-3 py-0.5 font-mono text-[11px] font-bold tracking-widest text-bone">
                          {item.phase}
                        </span>
                        <span className="rounded-full bg-pumpkin/15 border border-pumpkin/45 px-3 py-0.5 font-mono text-[11px] tracking-widest text-pumpkin-glow">
                          {item.badge}
                        </span>
                      </div>

                      <p className="font-mono text-xs uppercase tracking-[0.18em] text-ectoplasm-glow mb-1.5">
                        {item.time}
                      </p>

                      <h3 className="font-display text-xl sm:text-2xl font-bold text-bone">
                        {item.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-bone/75">
                        {item.description}
                      </p>
                    </article>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
