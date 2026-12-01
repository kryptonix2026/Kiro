import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Sparkles, X } from 'lucide-react';
import { ASSETS } from '../config/assets';
import SpookyButton from './SpookyButton';

const NAV_ITEMS = [
  { label: 'About', target: 'about' },
  { label: 'Timeline', target: 'timeline' },
  { label: 'Register', target: 'register' },
  { label: 'Rules', target: 'rules' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dialogRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id) => {
    setMobileOpen(false);
    const performScroll = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(performScroll, 120);
    } else {
      performScroll();
    }
  };

  const openTrickOrTreat = () => {
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  };

  const closeTrickOrTreat = () => {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#0B0B0B]/85 backdrop-blur-xl border-b border-crimson/40 shadow-[0_8px_32px_rgba(0,0,0,0.65)]'
            : 'bg-gradient-to-b from-[#0B0B0B]/90 via-[#0B0B0B]/45 to-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16 sm:h-20">
          {/* Brand Logo */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              if (location.pathname !== '/') navigate('/');
              else window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="group flex items-center gap-3 text-bone focus-visible:rounded-lg"
          >
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-pumpkin/45 bg-gradient-to-br from-[#19171b] to-[#51080d] shadow-[0_0_16px_rgba(255,107,0,0.35)] transition-transform group-hover:scale-105">
              <svg
                aria-hidden="true"
                viewBox="0 0 32 32"
                className="h-6 w-6 text-pumpkin-glow"
                fill="none"
              >
                <path
                  d="M16 4c1 0 2 .9 2 2v2c4.4.4 8 3.6 8 8.5 0 5.5-4.2 9.5-10 9.5S6 22 6 16.5C6 11.6 9.6 8.4 14 8V6c0-1.1 1-2 2-2Z"
                  fill="currentColor"
                  fillOpacity="0.22"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path d="M11 14l2.5 2L11 17.5M21 14l-2.5 2 2.5 1.5" stroke="#F5F2ED" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M11.5 21l2-1.2 2.5 1.4 2.5-1.4 2 1.2" stroke="#F5F2ED" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg sm:text-xl font-black tracking-[0.16em] text-bone">
                KIRO<span className="text-pumpkin-glow">WEEN</span>
              </span>
              <span className="font-mono text-[10px] tracking-[0.26em] text-bone/60">
                HAUNTED LAB // 2026
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => scrollToSection(item.target)}
                className="min-h-[44px] rounded-full px-4 py-2 font-sans text-sm font-medium tracking-wider uppercase text-bone/80 transition hover:bg-white/5 hover:text-pumpkin-glow"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={openTrickOrTreat}
              aria-label="Open Trick or Treat cursed card preview"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-crimson/60 bg-[#19171b]/80 px-3.5 py-2 font-mono text-xs tracking-wider text-bone/85 transition hover:border-pumpkin hover:text-pumpkin-glow"
            >
              <Sparkles className="h-3.5 w-3.5 text-pumpkin" aria-hidden="true" />
              <span>TRICK OR TREAT</span>
            </button>
            <SpookyButton
              variant="crimson"
              className="!px-5 !py-2.5 !min-h-[44px] !text-xs"
              onClick={() => scrollToSection('register')}
            >
              Claim Pass
            </SpookyButton>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#19171b]/90 text-bone"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile Nav Panel */}
        {mobileOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile"
            className="md:hidden border-t border-white/10 bg-[#0B0B0B]/95 backdrop-blur-xl px-4 pb-6 pt-4"
          >
            <div className="flex flex-col gap-2">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => scrollToSection(item.target)}
                  className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-white/5 bg-[#19171b]/70 px-4 text-left font-sans text-base font-medium uppercase tracking-wider text-bone hover:border-pumpkin/40 hover:text-pumpkin-glow"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-pumpkin/70">→</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openTrickOrTreat();
                }}
                className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-crimson/50 bg-[#2b0307]/60 px-4 text-left font-mono text-sm uppercase tracking-wider text-bone"
              >
                <span>Trick or Treat Relic</span>
                <Sparkles className="h-4 w-4 text-pumpkin" aria-hidden="true" />
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Native <dialog> Easter-Egg featuring trick or treat.mp4 */}
      <dialog
        ref={dialogRef}
        aria-labelledby="trick-treat-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeTrickOrTreat();
        }}
        className="m-auto max-w-md w-[92vw] rounded-3xl border border-crimson/70 bg-[#19171b] p-0 text-bone shadow-[0_24px_80px_rgba(139,13,26,0.65)] backdrop:bg-black/80 backdrop:backdrop-blur-md"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-pumpkin-glow">
                CURSED ARTIFACT // 0xDEAD
              </p>
              <h2 id="trick-treat-title" className="font-display text-2xl font-bold text-bone mt-1">
                Trick or Treat?
              </h2>
            </div>
            <button
              type="button"
              onClick={closeTrickOrTreat}
              aria-label="Close Trick or Treat modal"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 text-bone hover:border-pumpkin hover:text-pumpkin"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black aspect-[4/5]">
            <video
              src={ASSETS.vidTrickOrTreat}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              width={720}
              height={900}
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-transparent to-transparent"
            />
            <p className="absolute bottom-3 left-3 right-3 rounded-xl bg-black/75 px-3 py-2 font-mono text-xs text-bone/90 backdrop-blur-sm">
              Secret Hint: Look closely at the footer crypt for a cursed brass button...
            </p>
          </div>

          <div className="mt-5 flex justify-end gap-3">
            <SpookyButton
              variant="pumpkin"
              className="!py-2.5 !px-5 !text-xs"
              onClick={() => {
                closeTrickOrTreat();
                scrollToSection('register');
              }}
            >
              Claim Hacker Pass
            </SpookyButton>
          </div>
        </div>
      </dialog>
    </>
  );
}
