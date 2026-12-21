import { CardProfile, VaultEntry, defaultCard } from './models';

const mk = (id: string, p: Partial<CardProfile>): CardProfile => ({ ...defaultCard(p), id, mintedAt: '2026-11-02T10:00:00.000Z' });

export const SAMPLE_ME: CardProfile = mk('demo_aria', {
  displayName: 'Aria Voss', nickname: 'Vector', tagline: 'Creative technologist building tools that feel alive', serial: '0427',
  bio: 'I design and build small, delightful web tools. Mostly TypeScript, shaders and way too many side projects. Currently exploring on-device AI.',
  avatar: { type: 'monogram', value: '' }, edition: 'obsidian',
  interests: ['Generative art', 'On-device AI', 'Synths', 'Climbing'],
  skills: ['TypeScript', 'React', 'GLSL', 'Rust', 'Design systems'],
  achievements: ['Winner, Hack the Climate 2025', '2.4k GitHub stars on Lumen', 'Spoke at WebDevConf Berlin'],
  projects: [
    { id: 'p1', name: 'Lumen', description: 'A tiny browser shader playground with live-coded visuals and shareable links.', icon: '✦', url: 'https://example.com/lumen' },
    { id: 'p2', name: 'Parcel', description: 'Offline-first budgeting PWA. No accounts, no tracking, just numbers.', icon: '▣', url: 'https://example.com/parcel' },
    { id: 'p3', name: 'Atlas CLI', description: 'Open-source command line tool that maps a codebase into a navigable graph.', icon: '⌘', url: 'https://example.com/atlas' },
    { id: 'p4', name: 'Echo Notes', description: 'Voice notes that transcribe and tag themselves, entirely on device.', icon: '◉', url: 'https://example.com/echo' }
  ],
  links: [{ label: 'Portfolio', url: 'https://example.com/aria' }, { label: 'GitHub', url: 'https://example.com/aria/github' }, { label: 'Email', url: 'mailto:aria@example.com' }],
  branding: { accent: '#7CF5FF', monogram: 'AV', emblem: 'prism', signature: 'Aria Voss', effect: 'full' }
});

export const SAMPLE_INCOMING: CardProfile = mk('demo_theo', {
  displayName: 'Theo Lindqvist', nickname: 'Static', tagline: 'Hardware hacker & radio nerd', serial: '1180',
  bio: 'Soldering irons, microcontrollers and open radio. I build weird devices for fun and occasionally for money.',
  edition: 'chrome', interests: ['Radio', 'Retro computing', 'Cycling'], skills: ['C++', 'KiCad', 'Embedded', 'Python'],
  achievements: ['Built a pocket SDR from scrap'],
  projects: [{ id: 'p1', name: 'PocketSDR', description: 'A coin-sized software defined radio for hikers.', icon: '◈', url: 'https://example.com/pocketsdr' }],
  links: [{ label: 'Workshop', url: 'https://example.com/theo' }],
  branding: { accent: '#8FB4FF', monogram: 'TL', emblem: 'bolt', signature: 'Theo', effect: 'full' }
});

const others: CardProfile[] = [
  mk('demo_mira', {
    displayName: 'Mira Okonkwo', nickname: 'Prism', tagline: 'Product designer · motion obsessive', serial: '0912', edition: 'aurora',
    bio: 'I turn messy ideas into calm, tactile interfaces. Big believer in tiny animations.', interests: ['Motion', 'Typography', 'Ceramics'],
    skills: ['Figma', 'Prototyping', 'Branding', 'UX research'], achievements: ['Design lead on two award-winning apps'],
    projects: [{ id: 'p1', name: 'Kiln', description: 'A pottery tracker that feels like clay.', icon: '❋', url: 'https://example.com/kiln' }],
    links: [{ label: 'Work', url: 'https://example.com/mira' }],
    branding: { accent: '#B48CFF', monogram: 'MO', emblem: 'lotus', signature: 'Mira', effect: 'full' }
  }),
  mk('demo_sofia', {
    displayName: 'Sofia Marchetti', nickname: 'Gilded', tagline: 'Founder · fintech for freelancers', serial: '0033', edition: 'gold',
    bio: 'Second-time founder helping independents get paid on time. Coffee-fuelled, spreadsheet-proof.', interests: ['Startups', 'Espresso', 'Sailing'],
    skills: ['Strategy', 'Fundraising', 'Product', 'Sales'], achievements: ['Raised seed round in 6 weeks', 'Forbes 30u30 shortlist'],
    projects: [{ id: 'p1', name: 'Settle', description: 'Invoicing that chases payments politely.', icon: '◆', url: 'https://example.com/settle' }],
    links: [{ label: 'Company', url: 'https://example.com/settle' }],
    branding: { accent: '#FFD27A', monogram: 'SM', emblem: 'crest', signature: 'Sofia Marchetti', effect: 'full' }
  }),
  mk('demo_dev', {
    displayName: 'Dev Patel', nickname: 'Gradient', tagline: 'ML engineer · makes models small', serial: '2048', edition: 'obsidian',
    bio: 'Shrinking neural networks until they fit in your pocket. Tinkerer, teacher, tea drinker.', interests: ['TinyML', 'Teaching', 'Chess'],
    skills: ['PyTorch', 'ONNX', 'Python', 'WebGPU'], achievements: ['Open-sourced a 4MB speech model'],
    projects: [{ id: 'p1', name: 'Pico-ASR', description: 'Speech recognition in four megabytes.', icon: '✺', url: 'https://example.com/picoasr' }],
    links: [{ label: 'Blog', url: 'https://example.com/dev' }],
    branding: { accent: '#7DFFB0', monogram: 'DP', emblem: 'node', signature: 'Dev', effect: 'full' }
  })
];

export const SAMPLE_VAULT: VaultEntry[] = others.map((card, i) => ({ card, savedAt: new Date(Date.UTC(2026, 11, 20 - i, 18)).toISOString(), favourite: i === 0, source: 'showcase' as const }));
