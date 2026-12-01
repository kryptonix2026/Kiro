import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldCheck, Sparkles, Ticket } from 'lucide-react';
import { ASSETS } from '../config/assets';
import { TRACKS } from '../config/hackathonData';
import PumpkinHandCanvas from './PumpkinHandCanvas';
import SpookyButton from './SpookyButton';

const TEAM_SIZES = ['Solo', '2 Members', '3 Members', '4 Members'];

const INITIAL_FORM = {
  fullName: '',
  email: '',
  portfolioUrl: '',
  teamName: '',
  teamSize: 'Solo',
  track: TRACKS[0].name,
};

function generateHackerId(name) {
  const num = Math.floor(1000 + Math.random() * 9000);
  const tag = (name || 'KRW').replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'KR';
  return `#KRW-2026-${tag}${num}`;
}

export default function RegistrationSection() {
  const formRef = useRef(null);
  const announcerRef = useRef(null);
  const passRef = useRef(null);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [issuedPass, setIssuedPass] = useState(null);
  const [flashBurst, setFlashBurst] = useState(false);

  // Sync aria-invalid & aria-describedby with CSS :user-invalid + fallback for older browsers
  useEffect(() => {
    const form = formRef.current;
    if (!form || issuedPass) return;

    const dirtyState = new WeakMap();
    const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports('selector(:user-invalid)');
    let announceTimer;

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const syncControl = (el, shouldAnnounce = false) => {
      if (!el?.matches?.('input, select, textarea') || el.type === 'radio') return;
      let isInvalid = false;

      if (supportsUserInvalid) {
        isInvalid = el.matches(':user-invalid');
      } else {
        const state = dirtyState.get(el);
        if (state?.hasBlurred) {
          isInvalid = !el.validity.valid;
          el.classList.toggle('user-invalid-fallback', isInvalid);
          el.classList.toggle('user-valid-fallback', !isInvalid);
        }
      }

      el.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
      linkError(el, isInvalid);

      if (isInvalid && shouldAnnounce && announcerRef.current) {
        const errEl = document.getElementById(el.dataset.error);
        if (errEl) {
          clearTimeout(announceTimer);
          announceTimer = setTimeout(() => {
            if (announcerRef.current) {
              announcerRef.current.textContent = errEl.textContent?.trim() || '';
            }
          }, 350);
        }
      }
    };

    form.querySelectorAll('input:not([type="radio"]), select').forEach((el) => {
      el.setAttribute('aria-invalid', 'false');
    });

    const onBlur = (e) => {
      if (!supportsUserInvalid && e.target.checkValidity) {
        const state = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
        state.hasBlurred = true;
        dirtyState.set(e.target, state);
      }
      syncControl(e.target, true);
    };

    const onInput = (e) => {
      if (!supportsUserInvalid && e.target.checkValidity) {
        const state = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
        state.hasInteracted = true;
        dirtyState.set(e.target, state);
      }
      if (e.target.hasAttribute('aria-invalid')) {
        syncControl(e.target, false);
      }
    };

    const onInvalid = (e) => {
      if (!supportsUserInvalid) {
        dirtyState.set(e.target, { hasInteracted: true, hasBlurred: true });
      }
      syncControl(e.target, false);
    };

    form.addEventListener('blur', onBlur, true);
    form.addEventListener('input', onInput);
    form.addEventListener('change', onInput);
    form.addEventListener('invalid', onInvalid, true);

    return () => {
      clearTimeout(announceTimer);
      form.removeEventListener('blur', onBlur, true);
      form.removeEventListener('input', onInput);
      form.removeEventListener('change', onInput);
      form.removeEventListener('invalid', onInvalid, true);
    };
  }, [issuedPass]);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form) return;

    if (!form.checkValidity()) {
      const controls = [...form.querySelectorAll('input:not([type="radio"]), select')];
      let firstInvalid = null;
      controls.forEach((ctrl) => {
        if (!ctrl.checkValidity()) {
          if (!firstInvalid) firstInvalid = ctrl;
          ctrl.classList.add('user-invalid-fallback');
          ctrl.setAttribute('aria-invalid', 'true');
          const errId = ctrl.dataset.error;
          if (errId) {
            const ids = (ctrl.getAttribute('aria-describedby') || '')
              .split(/\s+/)
              .filter((id) => id && id !== errId);
            ids.push(errId);
            ctrl.setAttribute('aria-describedby', ids.join(' '));
          }
        }
      });
      firstInvalid?.focus();
      if (announcerRef.current) {
        announcerRef.current.textContent = 'Please correct the highlighted fields before summoning your pass.';
      }
      return;
    }

    // Trigger dramatic flash and transition to Official Kiroween Hacker Pass
    setFlashBurst(true);
    setTimeout(() => {
      setIssuedPass({
        ...formData,
        hackerId: generateHackerId(formData.fullName),
        issuedAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      });
      setFlashBurst(false);
      setTimeout(() => passRef.current?.focus(), 60);
    }, 320);
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setIssuedPass(null);
  };

  return (
    <section
      id="register"
      className="relative overflow-hidden bg-[#0B0B0B] py-24 md:py-32 border-t border-white/5"
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/4 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-crimson/20 blur-[140px]"
      />

      {/* Single polite live region for screen-reader error & pass announcements */}
      <div ref={announcerRef} aria-live="polite" className="visually-hidden" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-pumpkin/50 bg-[#19171b]/85 px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.22em] text-pumpkin-glow">
            <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
            <span>// SECTION 03 • CLAIM YOUR CURSED CREDENTIALS</span>
          </div>
          <h2 id="registration-heading" className="mt-4 font-display text-3xl sm:text-5xl font-black text-bone">
            Forge Your{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pumpkin-glow via-pumpkin to-crimson-bright">
              Hacker Pass
            </span>
          </h2>
          <p className="mt-3 text-base text-bone/75">
            Inspect the live 3D VIP artifact gripped by our stitched guardian, then inscribe your
            credentials to unlock your official Kiroween Hacker ID.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center min-h-[82vh]">
          {/* Left 6 Columns: Sculpted 3D Frankenstein Hand + VideoTexture VIP Card */}
          <div className="lg:col-span-6">
            <PumpkinHandCanvas />
          </div>

          {/* Right 6 Columns: Animated Conic-Gradient Registration Card */}
          <div className="lg:col-span-6">
            <div className="conic-ember-card shadow-[0_24px_80px_rgba(139,13,26,0.38)]">
              <div className="relative rounded-[calc(1.5rem-2px)] bg-[#141216]/95 p-6 sm:p-8 backdrop-blur-xl overflow-hidden">
                {/* Corner Rivet / Stitch Accents */}
                <span aria-hidden="true" className="absolute top-3 left-3 h-2.5 w-2.5 rounded-full bg-pumpkin/70 ring-2 ring-white/15" />
                <span aria-hidden="true" className="absolute top-3 right-3 h-2.5 w-2.5 rounded-full bg-pumpkin/70 ring-2 ring-white/15" />
                <span aria-hidden="true" className="absolute bottom-3 left-3 h-2.5 w-2.5 rounded-full bg-crimson-bright/80 ring-2 ring-white/15" />
                <span aria-hidden="true" className="absolute bottom-3 right-3 h-2.5 w-2.5 rounded-full bg-crimson-bright/80 ring-2 ring-white/15" />

                {/* Spooky Submit Flash Overlay */}
                {flashBurst && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 bg-gradient-to-tr from-pumpkin/50 via-crimson/45 to-white/40 animate-pulse"
                  />
                )}

                {!issuedPass ? (
                  <form
                    ref={formRef}
                    aria-labelledby="registration-heading"
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                      <div>
                        <p className="font-mono text-xs tracking-[0.22em] text-pumpkin-glow uppercase">
                          RITUAL ENROLLMENT // FORM 04
                        </p>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-bone mt-0.5">
                          Summon Your Spot
                        </h3>
                      </div>
                      <Sparkles className="h-5 w-5 text-pumpkin-glow" aria-hidden="true" />
                    </div>

                    {/* Hacker Full Name */}
                    <div>
                      <label htmlFor="hacker-name" className="block text-sm font-semibold text-bone mb-1">
                        Hacker Full Name <span aria-hidden="true" className="text-pumpkin">*</span>
                      </label>
                      <span id="hacker-name-hint" className="block text-xs text-bone/55 mb-1.5">
                        Used on your official Hacker Pass and stage demos.
                      </span>
                      <input
                        id="hacker-name"
                        name="fullName"
                        type="text"
                        required
                        minLength={2}
                        autoComplete="name"
                        enterKeyHint="next"
                        placeholder="Wednesday Addams"
                        value={formData.fullName}
                        onChange={handleChange('fullName')}
                        aria-describedby="hacker-name-hint"
                        data-error="hacker-name-error"
                        className="kiro-input w-full rounded-xl px-4 py-2.5"
                      />
                      <div id="hacker-name-error" className="kiro-error-msg">
                        <span role="img" aria-label="Error">!</span> Please enter your full name (at least 2 characters).
                      </div>
                    </div>

                    {/* Email Address */}
                    <div>
                      <label htmlFor="hacker-email" className="block text-sm font-semibold text-bone mb-1">
                        Email Address <span aria-hidden="true" className="text-pumpkin">*</span>
                      </label>
                      <span id="hacker-email-hint" className="block text-xs text-bone/55 mb-1.5">
                        Format: builder@domain.com
                      </span>
                      <input
                        id="hacker-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="next"
                        placeholder="wednesday@nevermore.dev"
                        value={formData.email}
                        onChange={handleChange('email')}
                        aria-describedby="hacker-email-hint"
                        data-error="hacker-email-error"
                        className="kiro-input w-full rounded-xl px-4 py-2.5"
                      />
                      <div id="hacker-email-error" className="kiro-error-msg">
                        <span role="img" aria-label="Error">!</span> Enter a valid email address in the format builder@domain.com.
                      </div>
                    </div>

                    {/* GitHub / Portfolio URL */}
                    <div>
                      <label htmlFor="hacker-url" className="block text-sm font-semibold text-bone mb-1">
                        GitHub / Portfolio URL <span aria-hidden="true" className="text-pumpkin">*</span>
                      </label>
                      <span id="hacker-url-hint" className="block text-xs text-bone/55 mb-1.5">
                        Include https:// (e.g. https://github.com/username)
                      </span>
                      <input
                        id="hacker-url"
                        name="portfolioUrl"
                        type="url"
                        required
                        autoComplete="url"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="next"
                        placeholder="https://github.com/nocturnal-coder"
                        value={formData.portfolioUrl}
                        onChange={handleChange('portfolioUrl')}
                        aria-describedby="hacker-url-hint"
                        data-error="hacker-url-error"
                        className="kiro-input w-full rounded-xl px-4 py-2.5"
                      />
                      <div id="hacker-url-error" className="kiro-error-msg">
                        <span role="img" aria-label="Error">!</span> Provide a valid URL starting with http:// or https://.
                      </div>
                    </div>

                    {/* Team Name */}
                    <div>
                      <label htmlFor="team-name" className="block text-sm font-semibold text-bone mb-1">
                        Team Name <span aria-hidden="true" className="text-pumpkin">*</span>
                      </label>
                      <input
                        id="team-name"
                        name="teamName"
                        type="text"
                        required
                        minLength={2}
                        enterKeyHint="next"
                        placeholder="Crypt Keepers"
                        value={formData.teamName}
                        onChange={handleChange('teamName')}
                        data-error="team-name-error"
                        className="kiro-input w-full rounded-xl px-4 py-2.5"
                      />
                      <div id="team-name-error" className="kiro-error-msg">
                        <span role="img" aria-label="Error">!</span> Enter a coven or solo alias (at least 2 characters).
                      </div>
                    </div>

                    {/* Team Size Radio Group (2-5 options => accessible radios) */}
                    <fieldset className="space-y-2">
                      <legend className="text-sm font-semibold text-bone">
                        Team Size <span aria-hidden="true" className="text-pumpkin">*</span>
                      </legend>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                        {TEAM_SIZES.map((size) => {
                          const id = `size-${size.replace(/\s+/g, '-').toLowerCase()}`;
                          const checked = formData.teamSize === size;
                          return (
                            <label
                              key={size}
                              htmlFor={id}
                              className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-mono font-semibold transition ${
                                checked
                                  ? 'border-pumpkin bg-pumpkin/20 text-bone shadow-[0_0_16px_rgba(255,107,0,0.3)]'
                                  : 'border-white/15 bg-black/55 text-bone/70 hover:border-white/35'
                              }`}
                            >
                              <input
                                id={id}
                                type="radio"
                                name="teamSize"
                                value={size}
                                checked={checked}
                                onChange={handleChange('teamSize')}
                                className="sr-only"
                              />
                              <span>{size}</span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* Preferred Track */}
                    <div>
                      <label htmlFor="preferred-track" className="block text-sm font-semibold text-bone mb-1.5">
                        Preferred Haunted Track <span aria-hidden="true" className="text-pumpkin">*</span>
                      </label>
                      <select
                        id="preferred-track"
                        name="track"
                        required
                        value={formData.track}
                        onChange={handleChange('track')}
                        data-error="track-error"
                        className="kiro-input w-full rounded-xl px-4 py-2.5 cursor-pointer"
                      >
                        {TRACKS.map((t) => (
                          <option key={t.id} value={t.name} className="bg-[#19171b] text-bone">
                            {t.code} — {t.name}
                          </option>
                        ))}
                      </select>
                      <div id="track-error" className="kiro-error-msg">
                        <span role="img" aria-label="Error">!</span> Select one of the four Haunted Tracks.
                      </div>
                    </div>

                    <div className="pt-2">
                      <SpookyButton type="submit" variant="pumpkin" className="w-full">
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        <span>Mint Official Hacker Pass</span>
                      </SpookyButton>
                    </div>
                  </form>
                ) : (
                  /* Official Kiroween Hacker Pass State */
                  <div
                    ref={passRef}
                    tabIndex={-1}
                    aria-label="Official Kiroween Hacker Pass Issued"
                    className="space-y-6 focus:outline-none"
                  >
                    <div className="flex items-center justify-between border-b border-pumpkin/30 pb-4">
                      <div className="flex items-center gap-2.5 text-ectoplasm-frank">
                        <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                        <div>
                          <p className="font-mono text-xs uppercase tracking-[0.22em] text-pumpkin-glow">
                            SUMMONING CONFIRMED
                          </p>
                          <h3 className="font-display text-xl sm:text-2xl font-black text-bone">
                            Official Kiroween Hacker Pass
                          </h3>
                        </div>
                      </div>
                      <span className="rounded-lg border border-pumpkin/50 bg-pumpkin/15 px-2.5 py-1 font-mono text-xs font-bold text-pumpkin-glow">
                        ACTIVE
                      </span>
                    </div>

                    {/* Visual Pass Card */}
                    <div className="relative overflow-hidden rounded-2xl border border-pumpkin/55 bg-gradient-to-br from-[#19171b] via-[#2b0307] to-[#0B0B0B] p-5 shadow-[0_14px_40px_rgba(255,107,0,0.22)]">
                      <img
                        src={ASSETS.img1}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-screen"
                      />
                      <div className="relative z-10 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-bone/70">
                            HACKER CREDENTIAL ID
                          </span>
                          <span className="rounded-md bg-black/70 px-3 py-1 font-mono text-sm font-bold tracking-wider text-pumpkin-glow border border-pumpkin/40">
                            {issuedPass.hackerId}
                          </span>
                        </div>

                        <div>
                          <p className="font-display text-2xl sm:text-3xl font-black text-bone tracking-wide">
                            {issuedPass.fullName}
                          </p>
                          <p className="mt-1 font-mono text-xs text-bone/70 break-all">
                            {issuedPass.email} • {issuedPass.portfolioUrl}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
                          <div className="rounded-xl bg-black/50 p-3 border border-white/10">
                            <p className="font-mono text-[10px] uppercase tracking-widest text-bone/55">
                              TEAM BADGE
                            </p>
                            <p className="mt-0.5 font-sans text-sm font-bold text-bone">
                              {issuedPass.teamName} ({issuedPass.teamSize})
                            </p>
                          </div>
                          <div className="rounded-xl bg-black/50 p-3 border border-white/10">
                            <p className="font-mono text-[10px] uppercase tracking-widest text-bone/55">
                              ASSIGNED REALM
                            </p>
                            <p className="mt-0.5 font-sans text-sm font-bold text-pumpkin-glow">
                              {issuedPass.track}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 text-[11px] font-mono text-bone/60">
                          <span>ISSUED {issuedPass.issuedAt}</span>
                          <span>OCT 31 – NOV 2 • 36H</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-bone/65">
                        Screenshot your pass ID or register teammates below.
                      </p>
                      <SpookyButton type="button" variant="violet" onClick={handleReset}>
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>Register Another Hacker</span>
                      </SpookyButton>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
