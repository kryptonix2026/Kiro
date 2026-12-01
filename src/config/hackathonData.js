export const HACKATHON_TARGET_DATE = '2026-10-31T18:00:00Z';

export const CURSED_METRICS = [
  {
    id: 'hours',
    value: 36,
    suffix: ' HRS',
    label: 'Sleepless Build Marathon',
    detail: 'From sunset summonings to the final dawn demo',
    accent: 'pumpkin',
  },
  {
    id: 'prize',
    value: 15000,
    prefix: '$',
    suffix: '+',
    label: 'Cursed Bounty Pool',
    detail: 'Cash, cursed hardware kits & cloud credits',
    accent: 'crimson',
  },
  {
    id: 'tracks',
    value: 4,
    suffix: ' TRACKS',
    label: 'Haunted Realms',
    detail: 'AI Agents, Haunted IoT, Dark Defense & Witchcraft',
    accent: 'ectoplasm',
  },
  {
    id: 'builders',
    value: 500,
    suffix: '+',
    label: 'Nocturnal Builders',
    detail: 'Engineers, hardware tinkerers & pixel alchemists',
    accent: 'amber',
  },
];

export const TRACKS = [
  {
    id: 'ai-cursed-agents',
    name: 'AI & Cursed Agents',
    code: 'TRK-01',
    tagline: 'Autonomous specters, haunted LLM workflows & eerie spatial AI.',
  },
  {
    id: 'hardware-haunted-iot',
    name: 'Hardware & Haunted IoT',
    code: 'TRK-02',
    tagline: 'Possessed microcontrollers, sensor rigs & physical animatronics.',
  },
  {
    id: 'cybersecurity-dark-web',
    name: 'Cybersecurity & Dark Web Defense',
    code: 'TRK-03',
    tagline: 'Zero-trust wards, threat hunting & cryptanalysis rituals.',
  },
  {
    id: 'open-witchcraft',
    name: 'Open Witchcraft',
    code: 'TRK-04',
    tagline: 'Shaders, retro games, audio-visual spells & uncategorized chaos.',
  },
];

export const TIMELINE_PHASES = [
  {
    phase: 'Phase 01',
    title: 'Summoning — Registration Opens',
    time: 'Oct 15 • 00:00 UTC',
    badge: 'PORTAL OPEN',
    description:
      'Claim your Hacker Pass, summon a coven of up to 4 builders in Discord, and lock your preferred realm before the crypt seals.',
  },
  {
    phase: 'Phase 02',
    title: 'The Witching Hour — Opening Ceremony',
    time: 'Oct 31 • 18:00 UTC',
    badge: 'KEYNOTE & REVEAL',
    description:
      'Live gothic keynote from the Haunted Lab, secret cursed API & hardware bounty reveals, and mandatory theme invocation.',
  },
  {
    phase: 'Phase 03',
    title: 'Midnight Hacking Begins',
    time: 'Oct 31 • 19:30 UTC',
    badge: 'BUILD SPRINT',
    description:
      'Repos initialize. Graveyard-shift mentors unlock live office hours across WebGL, embedded systems, and agent orchestration.',
  },
  {
    phase: 'Phase 04',
    title: 'Blood Moon Checkpoint — Mid-Evaluation',
    time: 'Nov 01 • 14:00 UTC',
    badge: 'MENTOR CHECK-IN',
    description:
      '3-minute live prototype pulse check with track guardians. Earn bonus energy elixirs and scope sanity checks before dark.',
  },
  {
    phase: 'Phase 05',
    title: 'Dawn of Reckoning — Submissions Freeze',
    time: 'Nov 02 • 07:30 UTC',
    badge: 'REPO LOCK',
    description:
      'Final Git commits, 2-minute demo spells, and architecture manifests locked on Devpost & GitHub before the sun breaches the ridge.',
  },
  {
    phase: 'Phase 06',
    title: 'Final Haunting — Demos & Awards',
    time: 'Nov 02 • 10:00 UTC',
    badge: 'CROWNING',
    description:
      'Top finalist teams demo live on the stage feed. Cursed trophies, bounty payouts, and immortal hall-of-fame placement awarded.',
  },
];

export const HACKATHON_RULES = [
  {
    rune: '01',
    title: 'Coven Size & Cross-Realm Teams',
    tag: 'SQUAD PROTOCOL',
    summary:
      'Compete solo or assemble a team of 2 to 4 hackers. Every member must hold a valid Kiroween Hacker Pass prior to Midnight Hacking.',
  },
  {
    rune: '02',
    title: 'Fresh Code Conjured Inside the Lab',
    tag: 'ORIGINALITY',
    summary:
      'All project code, circuits, and shaders must be built during the 36-hour window. Pre-existing boilerplates must be open-source and declared.',
  },
  {
    rune: '03',
    title: 'Open-Source Grimoires Permitted',
    tag: 'LIBRARIES',
    summary:
      'Public NPM packages, PyPI libraries, Three.js shaders, hardware SDKs, and starter templates are fair game—provided licenses are respected.',
  },
  {
    rune: '04',
    title: 'AI Co-Pilots & Cursed Agents Policy',
    tag: 'AI DISCLOSURE',
    summary:
      'AI coding assistants, generative models, and autonomous agents are actively encouraged—simply document prompts and model dependencies in your README.',
  },
  {
    rune: '05',
    title: 'Multi-Track Bounty Submissions',
    tag: 'SUBMISSIONS',
    summary:
      'Each team submits one primary build targeting one of the 4 Haunted Tracks, plus optional side-quests for sponsor mini-bounties.',
  },
  {
    rune: '06',
    title: 'Hard Freeze at the Dawn of Reckoning',
    tag: 'DEADLINE',
    summary:
      'Late commits after the submission lock are flagged by the Watchtower. Upload a playable link or 2-minute video walkthrough before time runs out.',
  },
  {
    rune: '07',
    title: 'Sacred Code of Conduct',
    tag: 'ETHICS & SAFETY',
    summary:
      'Zero harassment, zero malicious payloads targeting real infrastructure, and total respect for fellow nocturnal builders. Keep security tools ethical.',
  },
];

export const FNAF_CAMERAS = [
  {
    id: 'CAM 01',
    label: 'SHOW STAGE // HALL A',
    status: 'MOTION DETECTED',
    filterClass: 'brightness-100 contrast-125',
  },
  {
    id: 'CAM 02',
    label: 'WEST CORRIDOR // MENTOR DESK',
    status: 'AUDIO SPIKE -12dB',
    filterClass: 'hue-rotate-[28deg] contrast-150 brightness-90',
  },
  {
    id: 'CAM 04 [LIVE]',
    label: 'SAFE_ZONE_MONITOR // DO NOT LOOK AWAY',
    status: 'WATCHING',
    filterClass: 'contrast-125 saturate-110',
  },
];
