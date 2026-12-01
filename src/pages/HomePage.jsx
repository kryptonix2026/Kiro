import { useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Preloader from '../components/Preloader';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import AboutSection from '../components/AboutSection';
import TimelineSection from '../components/TimelineSection';
import RegistrationSection from '../components/RegistrationSection';
import RulesSection from '../components/RulesSection';
import Footer from '../components/Footer';

export default function HomePage() {
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    if (introDone) {
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(raf);
    }
  }, [introDone]);

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-bone">
      <a
        href="#main-content"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:rounded-full focus:bg-pumpkin focus:px-5 focus:py-2.5 focus:font-mono focus:text-xs focus:font-bold focus:text-black"
      >
        Skip to main content
      </a>

      {!introDone && <Preloader onComplete={() => setIntroDone(true)} />}

      <Navbar />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <HeroSection introReady={introDone} />
        <AboutSection />
        <TimelineSection />
        <RegistrationSection />
        <RulesSection />
      </main>

      <Footer />
    </div>
  );
}
