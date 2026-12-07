import { MongoClient } from 'mongodb';
import { readFileSync } from 'node:fs';

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);

let seed = 42;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));

const reps = [
  { _id: 'rep-amira', name: 'Amira Mansour', initials: 'AM', role: 'RevOps lead', quota: 620000, region: 'MENA' },
  { _id: 'rep-youssef', name: 'Youssef Kamal', initials: 'YK', role: 'Account executive', quota: 540000, region: 'EMEA' },
  { _id: 'rep-lena', name: 'Lena Fischer', initials: 'LF', role: 'Account executive', quota: 505000, region: 'DACH' },
  { _id: 'rep-tomas', name: 'Tomás Herrera', initials: 'TH', role: 'Account executive', quota: 470000, region: 'LATAM' },
  { _id: 'rep-priya', name: 'Priya Raghavan', initials: 'PR', role: 'Enterprise AE', quota: 700000, region: 'APAC' },
];

const industries = ['Logistics', 'Manufacturing', 'Fintech', 'Retail', 'Healthcare', 'Energy'];
const regions = ['MENA', 'EMEA', 'DACH', 'LATAM', 'APAC'];
const sizes = ['50-200', '200-800', '800-2k', '2k+'];
const sources = ['outbound', 'inbound', 'partner', 'event', 'referral'];
const stages = ['discovery', 'evaluation', 'proposal', 'negotiation'];
const kinds = ['call', 'email', 'meeting', 'note', 'task'];

const accountNames = [
  'Cedarline Freight', 'Halden Steel', 'Northwind Payments', 'Blue Harbour Retail', 'Meridian Health',
  'Atlas Grid Energy', 'Kestrel Logistics', 'Vantage Foods', 'Orbis Manufacturing', 'Sable Financial',
  'Tidewater Marine', 'Lumen Diagnostics', 'Ironbark Mining', 'Solstice Apparel', 'Pinnacle Robotics',
  'Quarry Lane Group', 'Helios Solar', 'Fathom Analytics', 'Granite Peak Foods', 'Wavelength Media',
  'Bramble Pharma', 'Cobalt Systems', 'Dune Telecom', 'Everline Transport',
];

const titles = ['Head of Operations', 'VP Finance', 'CTO', 'Procurement Lead', 'COO', 'Head of Data', 'IT Director'];
const firstNames = ['Nadia', 'Omar', 'Sara', 'Jonas', 'Mei', 'Luis', 'Aya', 'Tobias', 'Farah', 'Ines', 'Karim', 'Elena', 'Hugo', 'Rania', 'Felix', 'Dalia'];
const lastNames = ['Haddad', 'Fischer', 'Okafor', 'Lindqvist', 'Chen', 'Moreno', 'Rahman', 'Brandt', 'Saleh', 'Costa', 'Nasser', 'Petrova', 'Duarte', 'Aziz', 'Keller', 'Mansour'];

const today = new Date();
today.setUTCHours(12, 0, 0, 0);
const daysAgo = (n) => new Date(today.getTime() - n * 86_400_000);

const client = await MongoClient.connect(env.MONGODB_URI);
const db = client.db(env.MONGODB_DB || 'mercator');

await Promise.all([
  db.collection('reps').deleteMany({}),
  db.collection('accounts').deleteMany({}),
  db.collection('contacts').deleteMany({}),
  db.collection('deals').deleteMany({}),
  db.collection('activities').deleteMany({}),
]);

await db.collection('reps').insertMany(reps);

const accounts = accountNames.map((name, i) => ({
  _id: `acc-${String(i + 1).padStart(3, '0')}`,
  name,
  industry: industries[i % industries.length],
  region: regions[i % regions.length],
  size: pick(sizes),
  ownerId: reps[i % reps.length]._id,
  health: pick(['healthy', 'healthy', 'healthy', 'watch', 'risk']),
  arr: int(24, 480) * 1000,
  since: `${int(2019, 2024)}-0${int(1, 9)}-1${int(0, 9)}`,
}));
await db.collection('accounts').insertMany(accounts);

const contacts = [];
let cid = 0;
for (const acc of accounts) {
  const n = int(2, 4);
  for (let i = 0; i < n; i++) {
    cid += 1;
    const first = pick(firstNames);
    const last = pick(lastNames);
    contacts.push({
      _id: `con-${String(cid).padStart(4, '0')}`,
      accountId: acc._id,
      name: `${first} ${last}`,
      title: pick(titles),
      email: `${first.toLowerCase()}.${last.toLowerCase()}@${acc.name.toLowerCase().replace(/[^a-z]/g, '')}.com`,
      phone: `+20 1${int(0, 2)} ${int(100, 999)} ${int(1000, 9999)}`,
      ownerId: acc.ownerId,
      lastTouchAt: daysAgo(int(0, 60)),
      stage: pick([...stages, 'won', 'lost']),
      source: pick(sources),
    });
  }
}
await db.collection('contacts').insertMany(contacts);

const deals = [];
let did = 0;
for (let i = 0; i < 116; i++) {
  const acc = accounts[int(0, accounts.length - 1)];
  const accContacts = contacts.filter((c) => c.accountId === acc._id);
  const contact = accContacts[int(0, accContacts.length - 1)];
  const createdDaysAgo = int(5, 350);
  const open = rnd() > 0.42;
  const stage = open ? pick(stages) : rnd() > 0.45 ? 'won' : 'lost';
  const amount = int(8, 190) * 1000;
  const probability = stage === 'won' ? 1 : stage === 'lost' ? 0 : stage === 'negotiation' ? 0.75 : stage === 'proposal' ? 0.5 : stage === 'evaluation' ? 0.3 : 0.15;
  const closedDaysAgo = open ? null : int(0, Math.max(createdDaysAgo - 10, 1));
  did += 1;
  deals.push({
    _id: `deal-${String(did).padStart(4, '0')}`,
    accountId: acc._id,
    contactId: contact._id,
    ownerId: acc.ownerId,
    name: `${acc.name.split(' ')[0]} ${pick(['platform', 'rollout', 'renewal', 'expansion', 'pilot'])}`,
    stage,
    amount,
    probability,
    createdAt: daysAgo(createdDaysAgo),
    expectedCloseAt: daysAgo(createdDaysAgo - int(20, 90)),
    closedAt: closedDaysAgo === null ? null : daysAgo(closedDaysAgo),
    source: pick(sources),
  });
}
await db.collection('deals').insertMany(deals);

const activities = [];
const summaries = {
  call: ['Discovery call, mapped the buying group', 'Follow-up on pricing pushback', 'Intro call, no budget yet', 'Renewal check-in'],
  email: ['Sent the security questionnaire', 'Shared the pilot scope', 'Nudged on signature', 'Answered procurement questions'],
  meeting: ['On-site workshop with ops team', 'Demo for the data team', 'Quarterly business review', 'Contract walkthrough'],
  note: ['Champion is leaving, find a new sponsor', 'Budget moved to Q1', 'Competitor mentioned: Northgate', 'Legal wants a DPA'],
  task: ['Draft mutual action plan', 'Send reference call options', 'Prepare ROI model', 'Book exec sponsor call'],
};

for (let i = 0; i < 2400; i++) {
  const contact = contacts[int(0, contacts.length - 1)];
  const d = int(0, 370);
  const kind = pick(kinds);
  const at = daysAgo(d);
  at.setUTCHours(int(7, 18), int(0, 59), 0, 0);
  activities.push({
    _id: `act-${String(i + 1).padStart(5, '0')}`,
    contactId: contact._id,
    accountId: contact.accountId,
    repId: contact.ownerId,
    kind,
    at,
    summary: pick(summaries[kind]),
    minutes: kind === 'meeting' ? int(30, 90) : kind === 'call' ? int(8, 35) : undefined,
  });
}
await db.collection('activities').insertMany(activities);

await db.collection('activities').createIndex({ at: -1 });
await db.collection('activities').createIndex({ accountId: 1, at: -1 });
await db.collection('deals').createIndex({ stage: 1, amount: -1 });
await db.collection('deals').createIndex({ closedAt: -1 });
await db.collection('contacts').createIndex({ accountId: 1 });
await db.collection('contacts').createIndex({ name: 'text', email: 'text' });

console.log(
  JSON.stringify({
    reps: reps.length,
    accounts: accounts.length,
    contacts: contacts.length,
    deals: deals.length,
    activities: activities.length,
    wonDeals: deals.filter((d) => d.stage === 'won').length,
  })
);

await client.close();
