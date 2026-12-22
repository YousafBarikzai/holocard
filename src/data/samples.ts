import { Card, normalizeCard, PURPOSE_INFO, Purpose, Style, styleFor, TemplateId } from './models';

/** Fictional people and companies. Contact details use reserved example domains and numbers. */
const mk = (template: TemplateId, purpose: Purpose, role: string, style: Partial<Style>, c: Partial<Card>): { role: string; card: Card } => {
  const all = { email: true, phone: true, website: true, location: true };
  return { role, card: normalizeCard({ id: 'demo_' + template, shareId: 'demo_' + template, updatedAt: '2026-11-02T09:00:00Z', purpose, label: role, publicContact: all, sections: PURPOSE_INFO[purpose].order.map((id) => ({ id, visible: true, title: '' })), ...c, style: { ...styleFor(template), ...style } }) };
};
export const SAMPLES = [
  mk('executive', 'business', 'Consultant', {}, {
    name: 'Eleanor Whitcombe', title: 'Strategy consultant, public infrastructure', company: 'Whitcombe Advisory', monogram: 'EW',
    contact: { email: 'eleanor@example.com', phone: '+44 20 7946 0112', website: 'https://example.com/whitcombe', location: 'Edinburgh' },
    intro: 'I advise transport authorities and utilities on decisions that take decades to pay back. Most of my work happens before procurement, when the difficult questions are still cheap to ask.',
    services: [{ id: 'a', name: 'Investment case review', description: 'An independent read of the business case, with the weak assumptions marked and priced.' }, { id: 'b', name: 'Board advisory', description: 'A standing counsel for non-executive directors on capital programmes.' }, { id: 'c', name: 'Programme recovery', description: 'Ninety-day engagements for projects that have drifted from their original purpose.' }],
    experience: [{ id: 'a', role: 'Founder', company: 'Whitcombe Advisory', period: '2017 – Present', description: 'Independent practice working with five to six clients a year.' }, { id: 'b', role: 'Partner, infrastructure', company: 'Harrow Lane Partners', period: '2008 – 2017', description: 'Led the regulated utilities practice across the UK and Ireland.' }],
    qualifications: [{ id: 'a', name: 'MBA', issuer: 'Example Business School', year: '2007' }, { id: 'b', name: 'BEng Civil Engineering', issuer: 'Example University', year: '2001' }],
    achievements: ['Reviewed 41 capital programmes since 2017', 'Contributor to a national guide on infrastructure appraisal'], links: [{ label: 'Published papers', url: 'https://example.com/papers' }]
  }),
  mk('technology', 'freelance', 'Software developer', {}, {
    name: 'Tomasz Ruda', title: 'Backend engineer, payments', company: 'Independent', monogram: 'tr',
    contact: { email: 'tomasz@example.com', phone: '', website: 'https://example.com/ruda', location: 'Leeds' },
    intro: 'I build ledgers, reconciliation and the unglamorous parts of moving money. Twelve years in, I still think the best system is the one your on-call engineer can explain at 3am.',
    projects: [{ id: 'a', name: 'Tally', description: 'Open-source double-entry ledger with a readable audit trail.', url: 'https://example.com/tally', image: '' }, { id: 'b', name: 'Settle', description: 'Reconciles bank files against internal records and explains each mismatch.', url: 'https://example.com/settle', image: '' }, { id: 'c', name: 'Quiet Hours', description: 'Alert routing that learns which pages can wait until morning.', url: 'https://example.com/quiet', image: '' }],
    skills: ['Go', 'PostgreSQL', 'Event sourcing', 'TypeScript', 'Terraform', 'Observability'],
    experience: [{ id: 'a', role: 'Independent engineer', company: '', period: '2021 – Present', description: 'Ledger and settlement systems for three fintech companies.' }, { id: 'b', role: 'Staff engineer', company: 'Copperline', period: '2016 – 2021', description: 'Took the core ledger from one market to nine.' }],
    links: [{ label: 'Code', url: 'https://example.com/code' }, { label: 'Writing', url: 'https://example.com/notes' }]
  }),
  mk('entrepreneur', 'business', 'Business owner', {}, {
    name: 'Adaeze Nwosu', title: 'Founder and managing director', company: 'Fernhill Joinery', monogram: 'F',
    contact: { email: 'adaeze@example.com', phone: '+44 117 496 0148', website: 'https://example.com/fernhill', location: 'Bristol' },
    intro: 'Fernhill makes staircases, kitchens and shopfronts in English oak and ash. We are fourteen people in one workshop, and the person who draws your job is the person who fits it.',
    services: [{ id: 'a', name: 'Staircases', description: 'Designed, made and installed in eight to twelve weeks.' }, { id: 'b', name: 'Fitted kitchens', description: 'Solid timber cabinetry with a twenty-year guarantee.' }, { id: 'c', name: 'Shopfronts', description: 'Traditional and contemporary, including listed buildings.' }],
    projects: [{ id: 'a', name: 'Corn Street bakery', description: 'A listed Victorian shopfront rebuilt from two photographs.', url: 'https://example.com/corn-street', image: '' }, { id: 'b', name: 'Dundry farmhouse', description: 'Oak stair and gallery over three floors.', url: 'https://example.com/dundry', image: '' }],
    achievements: ['Regional small business of the year finalist', 'Eleven apprentices trained since 2014'], links: [{ label: 'Workshop visits', url: 'https://example.com/visit' }]
  }),
  mk('creative', 'freelance', 'Designer', { orientation: 'portrait' }, {
    name: 'Inès Carvalho', title: 'Identity and type designer', company: 'Studio Carvalho', monogram: 'IC',
    contact: { email: 'ines@example.com', phone: '', website: 'https://example.com/carvalho', location: 'Lisbon' },
    intro: 'I draw letters for a living and build identities around them. Museums, publishers and one very patient ice-cream maker.',
    projects: [{ id: 'a', name: 'Museu do Rio', description: 'Identity and a signage typeface that bends with the building.', url: 'https://example.com/museu', image: '' }, { id: 'b', name: 'Salt & Ink', description: 'Covers for a twelve-book poetry series.', url: 'https://example.com/salt', image: '' }, { id: 'c', name: 'Gelato Nove', description: 'Nine flavours, nine alphabets.', url: 'https://example.com/nove', image: '' }],
    services: [{ id: 'a', name: 'Brand identity', description: 'From first sketch to a system your team can use.' }, { id: 'b', name: 'Custom typefaces', description: 'A voice nobody else can license.' }],
    skills: ['Type design', 'Identity', 'Lettering', 'Art direction', 'Signage'], links: [{ label: 'Type specimens', url: 'https://example.com/type' }]
  }),
  mk('minimalist', 'freelance', 'Freelancer', {}, {
    name: 'Mei-Lin Zhou', title: 'Translator, Mandarin and English', company: '', monogram: '周',
    contact: { email: 'meilin@example.com', phone: '', website: 'https://example.com/zhou', location: 'Manchester' },
    intro: 'Legal and literary translation. I take on two long projects at a time and answer email before ten.',
    services: [{ id: 'a', name: 'Contracts and filings', description: 'Certified translation, usually within five working days.' }, { id: 'b', name: 'Literary translation', description: 'Fiction and essays, with samples on request.' }],
    qualifications: [{ id: 'a', name: 'Diploma in Translation', issuer: 'Example Institute', year: '2015' }], interests: ['Contemporary fiction', 'Letterpress', 'Hill walking'], links: [{ label: 'Published translations', url: 'https://example.com/translations' }]
  })
];
