import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowLeft, Skull } from 'lucide-react';
import { ASSETS } from '../config/assets';
import SpookyButton from '../components/SpookyButton';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const handWrapperRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999 });

  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [jawOpen, setJawOpen] = useState(false);
  const [skullTip, setSkullTip] = useState('CLICK ME');
  const [handState, setHandState] = useState('ROAMING');

  // Cursor-tracking Skull Eye Pupils
  useEffect(() => {
    const handleMouseMove = (e) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };

      const cx = window.innerWidth / 2;
      const cy = window.innerHeight * 0.42;
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
      const dist = Math.min(1, Math.hypot(e.clientX - cx, e.clientY - cy) / 280);
      setPupilOffset({
        x: Math.cos(angle) * 6.5 * dist,
        y: Math.sin(angle) * 5.2 * dist,
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Autonomous + Cursor-Fleeing Two-Finger Frankenstein Hand Physics Loop
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const handEl = handWrapperRef.current;
    if (!handEl) return;

    const handStateRef = {
      x: Math.max(80, window.innerWidth * 0.25),
      y: Math.max(240, window.innerHeight * 0.72),
      targetX: Math.min(window.innerWidth - 130, window.innerWidth * 0.75),
      targetY: Math.max(240, window.innerHeight * 0.72),
      pauseUntil: 0,
      facing: 1,
      stridePhase: 0,
      fleeing: false,
      lastTime: performance.now(),
    };

    if (prefersReducedMotion) {
      handEl.style.transform = `translate3d(${handStateRef.x}px, ${handStateRef.y}px, 0)`;
      return;
    }

    const pickWaypoint = () => {
      const marginX = 95;
      const minY = Math.max(220, window.innerHeight * 0.56);
      const maxY = Math.max(minY + 40, window.innerHeight - 115);
      handStateRef.targetX = marginX + Math.random() * Math.max(120, window.innerWidth - marginX * 2);
      handStateRef.targetY = minY + Math.random() * (maxY - minY);
    };

    let rafId;
    const ctx = gsap.context(() => {
      const leftLeg = handEl.querySelector('.thing-leg-left');
      const rightLeg = handEl.querySelector('.thing-leg-right');
      const bodyGroup = handEl.querySelector('.thing-body');

      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - handStateRef.lastTime) / 1000));
        handStateRef.lastTime = now;

        const ptr = pointerRef.current;
        const handCenterX = handStateRef.x + 48;
        const handCenterY = handStateRef.y + 44;
        const distToCursor = Math.hypot(ptr.x - handCenterX, ptr.y - handCenterY);

        let speed = 175;
        let isMoving = true;

        if (distToCursor < 120) {
          // Dart away at 2x speed when cursor approaches within 120px
          speed = 360;
          const fleeAngle = Math.atan2(handCenterY - ptr.y, handCenterX - ptr.x);
          handStateRef.targetX = Math.max(
            40,
            Math.min(window.innerWidth - 120, handStateRef.x + Math.cos(fleeAngle) * 240)
          );
          handStateRef.targetY = Math.max(
            180,
            Math.min(window.innerHeight - 105, handStateRef.y + Math.sin(fleeAngle) * 160)
          );
          handStateRef.pauseUntil = 0;
          if (!handStateRef.fleeing) {
            handStateRef.fleeing = true;
            setHandState('FLEEING 2X!');
          }
        } else {
          if (handStateRef.fleeing) {
            handStateRef.fleeing = false;
            setHandState('ROAMING');
          }
          if (now < handStateRef.pauseUntil) {
            isMoving = false;
          }
        }

        if (isMoving) {
          const dx = handStateRef.targetX - handStateRef.x;
          const dy = handStateRef.targetY - handStateRef.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 14) {
            handStateRef.pauseUntil = now + 550 + Math.random() * 650;
            pickWaypoint();
            setHandState('TAPPING...');
          } else {
            const vx = (dx / dist) * speed;
            const vy = (dy / dist) * speed;
            handStateRef.x += vx * dt;
            handStateRef.y += vy * dt;
            handStateRef.facing = vx >= 0 ? 1 : -1;
            handStateRef.stridePhase += dt * (handStateRef.fleeing ? 26 : 15);
            if (!handStateRef.fleeing) {
              setHandState('SCUTTLING');
            }
          }
        } else {
          // Impatient finger tap while paused
          handStateRef.stridePhase += dt * 7;
        }

        const stride = isMoving ? Math.sin(handStateRef.stridePhase) : 0;
        const tap = !isMoving ? Math.abs(Math.sin(handStateRef.stridePhase)) * 14 : 0;
        const bounce = isMoving ? Math.abs(Math.sin(handStateRef.stridePhase)) * -10 : 0;

        handEl.style.transform = `translate3d(${handStateRef.x}px, ${handStateRef.y + bounce}px, 0) scaleX(${handStateRef.facing})`;

        if (leftLeg && rightLeg && bodyGroup) {
          leftLeg.setAttribute('transform', `rotate(${isMoving ? stride * 28 : -tap} 40 52)`);
          rightLeg.setAttribute('transform', `rotate(${isMoving ? -stride * 28 : tap * 0.4} 58 52)`);
          bodyGroup.setAttribute('transform', `rotate(${isMoving ? stride * 4 : 0} 50 40)`);
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    }, pageRef);

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  const triggerChatter = () => {
    setJawOpen(true);
    setSkullTip('WRONG TURN, MORTAL...');
    setTimeout(() => setJawOpen(false), 160);
    setTimeout(() => setJawOpen(true), 280);
    setTimeout(() => setJawOpen(false), 450);
    setTimeout(() => setSkullTip('CLICK ME'), 2400);
  };

  return (
    <div
      ref={pageRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#08070a] text-bone flex flex-col items-center justify-center px-4 py-16 select-none"
    >
      {/* Drifting Crypt Fog & Atmospheric Assets */}
      <video
        src={ASSETS.vidZoomAnim}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        width={512}
        height={912}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-screen blur-[3px]"
      />
      <img
        src={ASSETS.hand}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[42vh] w-auto opacity-20 mix-blend-lighten"
        style={{
          WebkitMaskImage: 'radial-gradient(ellipse 65% 65% at 50% 20%, #000 30%, transparent 95%)',
          maskImage: 'radial-gradient(ellipse 65% 65% at 50% 20%, #000 30%, transparent 95%)',
        }}
      />

      {/* Spotlight Beam & Ground Mist */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(139,13,26,0.28)_0%,rgba(255,107,0,0.08)_30%,rgba(8,7,10,0.96)_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-[#19171b]/80 via-[#19171b]/30 to-transparent blur-xl"
      />

      {/* Top Crypt Telemetry Badge */}
      <div className="relative z-20 mb-4 inline-flex items-center gap-2.5 rounded-full border border-crimson/60 bg-[#19171b]/85 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.22em] text-pumpkin-glow backdrop-blur-md">
        <Skull className="h-3.5 w-3.5" aria-hidden="true" />
        <span>CRYPT 404 • THING STATUS: {handState}</span>
      </div>

      {/* Centerpiece 4💀4 Display */}
      <main id="main-content" className="relative z-20 flex flex-col items-center text-center">
        <div className="flex items-center justify-center gap-3 sm:gap-6 md:gap-8">
          <span
            className="font-display font-black leading-none text-bone text-[7rem] md:text-[12rem]"
            style={{ textShadow: '0 0 38px rgba(139, 13, 26, 0.85)' }}
          >
            4
          </span>

          {/* Interactive Animated Skeleton Skull replacing '0' */}
          <div className="relative flex flex-col items-center">
            <span className="mb-2 rounded-full border border-pumpkin/55 bg-black/80 px-3 py-1 font-mono text-[10px] sm:text-xs font-bold tracking-widest text-pumpkin-glow shadow-[0_0_16px_rgba(255,107,0,0.4)]">
              {skullTip}
            </span>

            <button
              type="button"
              onClick={triggerChatter}
              onMouseEnter={() => setJawOpen(true)}
              onMouseLeave={() => setJawOpen(false)}
              aria-label="Interactive skull guardian. Click to chatter jaw."
              className="group relative cursor-pointer focus-visible:rounded-3xl p-1 transition-transform hover:scale-105 active:scale-95"
            >
              <svg
                viewBox="0 0 160 185"
                className="h-32 w-28 sm:h-44 sm:w-36 md:h-52 md:w-44 overflow-visible drop-shadow-[0_0_26px_rgba(255,107,0,0.45)]"
              >
                {/* Cranium */}
                <path
                  d="M80 12 C34 12 18 48 18 82 C18 106 32 122 44 130 L48 144 L112 144 L116 130 C128 122 142 106 142 82 C142 48 126 12 80 12 Z"
                  fill="#F5F2ED"
                  stroke="#19171b"
                  strokeWidth="4"
                />
                {/* Temple cracks */}
                <path d="M52 24 L62 42 L56 54" stroke="#8B0D1A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d="M112 34 L102 48" stroke="#19171b" strokeWidth="2" fill="none" strokeLinecap="round" />

                {/* Left Hollow Eye Socket + Tracking Fire Pupil */}
                <ellipse cx="54" cy="84" rx="18" ry="20" fill="#0B0B0B" stroke="#19171b" strokeWidth="2" />
                <g transform={`translate(${pupilOffset.x}, ${pupilOffset.y})`}>
                  <circle cx="54" cy="84" r="7.5" fill="#ff6b00" />
                  <circle cx="54" cy="84" r="3.5" fill="#fde047" />
                </g>

                {/* Right Hollow Eye Socket + Tracking Fire Pupil */}
                <ellipse cx="106" cy="84" rx="18" ry="20" fill="#0B0B0B" stroke="#19171b" strokeWidth="2" />
                <g transform={`translate(${pupilOffset.x}, ${pupilOffset.y})`}>
                  <circle cx="106" cy="84" r="7.5" fill="#ff6b00" />
                  <circle cx="106" cy="84" r="3.5" fill="#fde047" />
                </g>

                {/* Nasal Cavity */}
                <path d="M80 96 L71 118 L89 118 Z" fill="#0B0B0B" />

                {/* Upper Teeth */}
                <g fill="#F5F2ED" stroke="#0B0B0B" strokeWidth="2">
                  <rect x="52" y="134" width="11" height="12" rx="2" />
                  <rect x="63" y="134" width="11" height="12" rx="2" />
                  <rect x="74" y="134" width="12" height="12" rx="2" />
                  <rect x="86" y="134" width="11" height="12" rx="2" />
                  <rect x="97" y="134" width="11" height="12" rx="2" />
                </g>

                {/* Articulated Lower Jawbone */}
                <g
                  style={{
                    transform: jawOpen ? 'translateY(14px)' : 'translateY(0px)',
                    transition: 'transform 130ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <path
                    d="M46 146 L52 174 Q80 184 108 174 L114 146 L104 146 L100 162 L60 162 L56 146 Z"
                    fill="#e7e2da"
                    stroke="#19171b"
                    strokeWidth="3.5"
                  />
                  <g fill="#F5F2ED" stroke="#0B0B0B" strokeWidth="1.8">
                    <rect x="57" y="148" width="11" height="11" rx="2" />
                    <rect x="68" y="148" width="12" height="11" rx="2" />
                    <rect x="80" y="148" width="12" height="11" rx="2" />
                    <rect x="92" y="148" width="11" height="11" rx="2" />
                  </g>
                </g>
              </svg>
            </button>
          </div>

          <span
            className="font-display font-black leading-none text-bone text-[7rem] md:text-[12rem]"
            style={{ textShadow: '0 0 38px rgba(139, 13, 26, 0.85)' }}
          >
            4
          </span>
        </div>

        <h1 className="mt-4 font-display text-2xl sm:text-4xl font-bold tracking-wide text-bone">
          You&apos;ve Wandered Into the{' '}
          <span className="text-pumpkin-glow">Forbidden Crypt</span>
        </h1>
        <p className="mt-3 max-w-lg text-sm sm:text-base text-bone/75">
          This route doesn&apos;t exist—only our stitched two-fingered sentinel scuttling across the
          cobblestones. Try hovering near it or escape back to the main hackathon.
        </p>

        <div className="mt-8">
          <SpookyButton variant="pumpkin" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Escape Back to Hackathon</span>
          </SpookyButton>
        </div>
      </main>

      {/* Scuttling Two-Finger Frankenstein Hand ("Thing") */}
      <div
        ref={handWrapperRef}
        onClick={() => setHandState('NICE TRY, MORTAL!')}
        aria-hidden="true"
        className="fixed top-0 left-0 z-30 h-28 w-28 cursor-pointer will-change-transform"
      >
        <svg viewBox="0 0 110 115" className="h-full w-full overflow-visible drop-shadow-[0_14px_16px_rgba(0,0,0,0.85)]">
          <g className="thing-body">
            {/* Curled Thumb */}
            <path
              d="M28 42 Q12 48 16 62 Q24 66 34 56 Z"
              fill="#5a7652"
              stroke="#19171b"
              strokeWidth="2.5"
            />
            {/* Curled Ring & Pinky Fingers */}
            <path d="M68 48 Q86 44 88 58 Q82 66 66 60 Z" fill="#4d6846" stroke="#19171b" strokeWidth="2.2" />
            <path d="M72 38 Q92 34 94 46 Q88 54 70 48 Z" fill="#54704c" stroke="#19171b" strokeWidth="2.2" />

            {/* Index Walking Finger (Left Leg) */}
            <g className="thing-leg-left">
              <path
                d="M36 52 L28 84 L22 106 Q26 112 34 108 L40 84 L46 54 Z"
                fill="#5f7e56"
                stroke="#19171b"
                strokeWidth="2.5"
              />
              {/* Dark Fingernail */}
              <path d="M23 102 L27 110 L33 107 L31 100 Z" fill="#19171b" />
              {/* Finger stitch */}
              <path d="M31 74 L39 76 M34 71 L36 79" stroke="#121015" strokeWidth="2" />
            </g>

            {/* Middle Walking Finger (Right Leg) */}
            <g className="thing-leg-right">
              <path
                d="M54 52 L60 85 L68 106 Q75 110 78 102 L68 82 L64 52 Z"
                fill="#65865c"
                stroke="#19171b"
                strokeWidth="2.5"
              />
              {/* Dark Fingernail */}
              <path d="M68 102 L72 109 L78 103 L74 97 Z" fill="#19171b" />
            </g>

            {/* Palm / Back of Hand */}
            <path
              d="M30 22 Q26 48 34 58 Q50 64 68 56 Q76 44 70 22 Z"
              fill="#63835a"
              stroke="#19171b"
              strokeWidth="2.8"
            />

            {/* Severed Wrist Cuff + Stitches + Bolts */}
            <ellipse cx="50" cy="20" rx="22" ry="8" fill="#51080d" stroke="#19171b" strokeWidth="2.5" />
            <path d="M32 22 L68 22" stroke="#121015" strokeWidth="2.5" />
            <path d="M37 18 L37 26 M45 18 L45 26 M54 18 L54 26 M62 18 L62 26" stroke="#121015" strokeWidth="2" />
            {/* Wrist Bolts */}
            <rect x="22" y="17" width="8" height="6" rx="1" fill="#9ca3af" stroke="#19171b" strokeWidth="1.5" />
            <rect x="70" y="17" width="8" height="6" rx="1" fill="#9ca3af" stroke="#19171b" strokeWidth="1.5" />

            {/* Cross Scar Stitches on Hand */}
            <path d="M38 34 L58 46" stroke="#19171b" strokeWidth="2.2" />
            <path d="M41 39 L45 33 M47 43 L51 37 M53 46 L57 40" stroke="#19171b" strokeWidth="1.8" />
          </g>
        </svg>
      </div>
    </div>
  );
}
