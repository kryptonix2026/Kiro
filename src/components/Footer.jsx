import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Github, Mail, MessageSquare, Share2 } from 'lucide-react';
import { ASSETS } from '../config/assets';
import SpookyPacman from './SpookyPacman';

const ANCHOR_LINKS = [
  { label: 'About the Lab', target: 'about' },
  { label: 'Witching Timeline', target: 'timeline' },
  { label: 'Register & 3D Pass', target: 'register' },
  { label: 'Crypt Rules & CRT', target: 'rules' },
];

export default function Footer() {
  const navigate = useNavigate();

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="relative bg-[#060508] text-bone pt-4">
      {/* Custom SVG Haunted Graveyard & Twisted-Tree Silhouette Divider */}
      <div className="relative -mt-16 w-full overflow-hidden leading-none" aria-hidden="true">
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="h-20 sm:h-28 w-full fill-[#060508]"
        >
          {/* Rolling Hill & Tombstone Silhouettes + Twisted Tree Branches */}
          <path d="M0,120 L0,82 Q120,62 210,84 L224,84 L224,54 Q236,42 248,54 L248,84 L290,82 Q360,72 420,86 L435,86 L440,36 L418,18 L424,14 L443,31 L452,8 L458,10 L451,34 L478,20 L482,26 L454,42 L456,86 L530,88 L530,62 L536,52 L542,62 L542,88 L640,86 Q760,64 880,86 L898,86 L898,50 Q912,38 926,50 L926,86 L1010,88 L1022,30 L995,12 L1000,6 L1025,22 L1035,3 L1041,6 L1033,27 L1065,15 L1068,22 L1037,35 L1040,88 L1130,82 L1130,58 L1136,48 L1142,58 L1142,82 Q1290,62 1440,84 L1440,120 Z" />
          {/* Iron Cemetery Fence Posts */}
          <path d="M90,85 h8 v-24 l4,-5 l4,5 v24 h8 v-4 h-24 z M580,87 h8 v-22 l4,-5 l4,5 v22 h8 v-4 h-24 z M1230,81 h8 v-24 l4,-5 l4,5 v24 h8 v-4 h-24 z" fill="#19171b" />
        </svg>
      </div>

      {/* Subtle Spectral Ambient Jellyfish Accent */}
      <video
        src={ASSETS.vidJellyfish}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        width={720}
        height={1280}
        className="pointer-events-none absolute right-0 bottom-0 h-80 w-72 object-cover opacity-10 mix-blend-screen blur-[2px]"
        style={{
          WebkitMaskImage: 'radial-gradient(circle at 75% 75%, #000 10%, transparent 72%)',
          maskImage: 'radial-gradient(circle at 75% 75%, #000 10%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Bottom-Left Anchor: Playable Spooky Pac-Man Arcade */}
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <SpookyPacman />
          </div>

          {/* Center Column: Brand & Quick Navigation */}
          <div className="lg:col-span-3 space-y-5">
            <div>
              <span className="font-display text-2xl font-black tracking-[0.14em] text-bone">
                KIRO<span className="text-pumpkin-glow">WEEN</span>
              </span>
              <p className="mt-2.5 text-sm leading-relaxed text-bone/70">
                The 36-hour Halloween hackathon built for nocturnal engineers, hardware conjurers,
                and fearless midnight demos.
              </p>
            </div>

            <nav aria-label="Footer">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-pumpkin-glow mb-3">
                Quick Summons
              </p>
              <ul className="space-y-2">
                {ANCHOR_LINKS.map((link) => (
                  <li key={link.target}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(link.target)}
                      className="text-sm text-bone/75 transition hover:text-pumpkin-glow hover:translate-x-1"
                    >
                      → {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Right Column: Contact, Socials & 404 Easter Egg */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-pumpkin-glow mb-3">
                Commune with Organizers
              </p>
              <a
                href="mailto:summon@kiroween.dev"
                className="inline-flex items-center gap-2 text-sm font-medium text-bone/85 hover:text-pumpkin-glow"
              >
                <Mail className="h-4 w-4 text-crimson-bright" aria-hidden="true" />
                <span>summon@kiroween.dev</span>
              </a>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {[
                  { label: 'Discord', icon: MessageSquare, href: '#register' },
                  { label: 'GitHub', icon: Github, href: 'https://github.com' },
                  { label: 'X / Twitter', icon: Share2, href: 'https://x.com' },
                ].map((social) => {
                  const Icon = social.icon;
                  const external = social.href.startsWith('http');
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noreferrer' : undefined}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/15 bg-[#19171b]/90 px-3.5 py-1.5 font-mono text-xs text-bone/80 transition hover:border-pumpkin hover:text-pumpkin-glow"
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{social.label}</span>
                    </a>
                  );
                })}
              </div>
            </div>

            {/* 404 Easter-Egg Cursed Brass Tag */}
            <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-[#231910]/90 to-[#14090c]/95 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-300/80 mb-2">
                CURSED FLOORBOARD // RESTRICTED ACCESS
              </p>
              <button
                type="button"
                onClick={() => navigate('/404')}
                className="group inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-amber-500/60 bg-gradient-to-r from-[#3a260b] via-[#51080d] to-[#3a260b] px-4 py-2 font-mono text-xs font-bold tracking-[0.18em] text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.28)] transition hover:border-pumpkin hover:text-white hover:shadow-[0_0_26px_rgba(255,107,0,0.5)] active:scale-95 cursor-pointer"
              >
                <AlertTriangle className="h-4 w-4 text-amber-300 animate-pulse" aria-hidden="true" />
                <span>⚠ DO NOT PRESS: 404 CRYPT</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Legal Line */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-6 font-mono text-xs text-bone/50">
          <p>© {new Date().getFullYear()} KIROWEEN HAUNTED LAB. ALL SPELLS RESERVED.</p>
          <p>BUILT WITH REACT • THREE.JS • GSAP • CURSED CAFFEINE</p>
        </div>
      </div>
    </footer>
  );
}
