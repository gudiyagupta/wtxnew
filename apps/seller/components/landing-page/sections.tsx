import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Tag,
  Banknote,
  Radar,
  FileCheck2,
  TrendingUp,
  ArrowUpRight,
  ArrowRight,
  MapPin,
  Eye,
  AlertTriangle,
  Camera,
  Upload,
  Languages,
  Headphones,
  Calendar,
  CheckCircle2,
  XCircle,
  Quote,
  UserPlus,
  Search,
  Repeat,
  Award,
  Rocket,
  BarChart3,
} from 'lucide-react';
import { Reveal, Stagger, staggerChild, Eyebrow } from './reveal';
import farmerImg from '../../assets/landing-page/farmer.jpg';
import FarmImage from '../../assets/usda.svg';
import heroStyles from './hero-section/HeroSection.module.css';

const ease = [0.22, 1, 0.36, 1] as const;

/* ----------------------------------------------------------------- */
export function NarrativeIntro() {
  const lines = [
    'But this isn’t for every farmer.',
    'If you’re someone who is a leader that cares.',
    'Someone who wants their farm to outlive them, and grow stronger with every generation that takes over.',
    'Then this is for you.',
  ];
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-4xl px-5 md:px-8">
        <Stagger className="space-y-4">
          {lines.map((l) => (
            <motion.p
              key={l}
              variants={staggerChild}
              className="text-2xl font-semibold leading-snug md:text-3xl"
            >
              <span className="mark-hl">{l}</span>
            </motion.p>
          ))}
        </Stagger>
        <Reveal
          delay={0.1}
          className="mt-10 space-y-5 text-lg leading-relaxed text-muted-foreground"
        >
          <p>
            Because what I’m about to show you is how the producers who broke
            free finally earned the respect, and the prices, their work was
            worth all along. The ones whose legacy their kids walk into, instead
            of away from.
          </p>
          <p>
            And how you too can build the prices, the relationships, and become
            the first producer buyers around the world look for when they search
            for what you grow, without compromising what you believe in, without
            selling out to the corporation, and without losing the standing your
            family spent generations building.
          </p>
          <p className="text-foreground">
            We’re talking to the one producer in ten who reads that and says:{' '}
            <span className="font-semibold text-emerald">“Show me.”</span> Not
            by magic, by knowledge, and by the pattern of every marketplace that
            ever connected producers to buyers.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- */
export function PatternSection() {
  return (
    <section id="pattern" className="bg-ink py-20 text-ink-foreground md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-bright">
            The pattern is consistent. Every time.
          </span>
          <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl text-white">
            Early sellers capture an outsized share of demand, because buyers
            learn their names first.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {[
            {
              year: '2002',
              title: 'Amazon opens to third-party sellers',
              body: 'The sellers who joined first built the histories, rankings, and buyer relationships newcomers spent the next twenty years fighting against.',
            },
            {
              year: '2003',
              title: 'Alibaba opens to global suppliers',
              body: 'Same story, different continent: the early suppliers became the default match, and demand compounded toward the names buyers already knew.',
            },
            {
              year: 'Now',
              title: 'World TradeX for global food trade',
              body: 'The marketplace doing this for producers, and right now, buyers are arriving faster than verified sellers.',
              highlight: true,
            },
          ].map((c, i) => (
            <Reveal key={c.year} delay={i * 0.1}>
              <div
                className={`h-full rounded-3xl border p-7 ${
                  c.highlight
                    ? 'border-emerald/40 bg-emerald/10'
                    : 'border-white/10 bg-white/[0.04]'
                }`}
              >
                <div
                  className={`font-display text-4xl font-extrabold ${
                    c.highlight ? 'text-emerald' : 'text-white/40'
                  }`}
                >
                  {c.year}
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">{c.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/70">
                  {c.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.15}>
          <div className="mt-10 rounded-3xl border border-white/10 bg-gradient-to-r from-brand/30 to-emerald/20 p-8 md:p-10">
            <p className="text-xl font-semibold leading-relaxed md:text-2xl">
              <span className="text-emerald">World TradeX</span> is the
              marketplace doing this for global food trade, and right now,
              buyers are arriving faster than verified sellers.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- */
export function FirstMeans() {
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="max-w-3xl">
          <Eyebrow>What being first actually means</Eyebrow>
          <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl">
            Become the default match for your crop and origin, before
            competitors arrive.
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Radar,
              title: 'Surfaced by relevance',
              body: 'When a buyer searches a product, region, or certification, the matching engine surfaces verified sellers by relevance and accumulated history.',
            },
            {
              icon: Tag,
              title: 'Own your niche',
              body: 'The earliest sellers become the default match for their crop and origin, win direct buyer relationships, and own their niche first.',
            },
            {
              icon: TrendingUp,
              title: 'Year 2 plays catch-up',
              body: 'Producers who join in Year 2 compete against reputations the early sellers already built. That’s not a guess, it’s the pattern of every producer marketplace that ever existed.',
            },
          ].map((c, i) => (
            <Reveal key={c.title} delay={i * 0.1}>
              <div className="h-full rounded-3xl border border-border bg-surface p-7 transition-shadow hover:shadow-soft">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                  <c.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold">{c.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {c.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- */
export function ClaimFarm() {
  return (
    <section id="claim" className="bg-surface py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-2">
        <Reveal>
          <Eyebrow>Farmers: your farm is probably already here</Eyebrow>
          <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl">
            Claim it before someone else owns your category.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            We’ve indexed USDA registries, so if you farm in the U.S. or one of
            our active markets, your farm is likely already in our system,
            waiting for you.
          </p>

          <div className="mt-8">
            <Link href="/register" className={heroStyles.btnPrimary}>
              <Image
                src={FarmImage}
                alt="Farm"
                width={52}
                height={52}
                className={heroStyles.btnLogo}
              />
              Find Your Farm
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">
            This is the fastest way to claim your first-mover position, before
            another producer in your region builds the reputation for the crop
            you grow. Find it, verify the details, add your products, and begin
            verification,{' '}
            <strong className="text-foreground">
              most farmers finish in 72 hours.
            </strong>
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative overflow-hidden rounded-[2rem] border border-border shadow-soft">
            <img
              src={farmerImg.src}
              alt="Farm workers harvesting crops in a field"
              width={1024}
              height={1280}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-background/90 p-4 backdrop-blur">
              <p className="text-sm font-semibold text-white">
                “The direct relationship with the buyer should have been yours
                years ago.”
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- */
export function LocalBuyer() {
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>What your local buyer won’t tell you</Eyebrow>
            <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-4xl">
              That gap is your margin, and it’s been going to someone else your
              whole career.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              The coffee you sell to a local buyer goes for less than the export
              price, and a fraction of the roasted bag on a shelf in New York.
              The soybeans you haul to the elevator get docked for “basis” the
              buyer never fully explains, then move on to the export terminal
              for a dollar or more above what you cleared.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              Your buyer knows exactly what your crop fetches downstream, he’s
              just never going to tell you, because the gap between what he pays
              you and what it’s worth is his entire business.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-3xl border border-border bg-ink p-8 text-ink-foreground md:p-10">
              <Quote className="h-8 w-8 text-emerald" />
              <h3 className="mt-5 text-2xl font-bold text-white">
                You are past due for direct buyer access.
              </h3>
              <p className="mt-4 leading-relaxed text-white/80">
                You grow it, take the weather risk, and carry the season, then
                hand the crop to someone who carries none of that and captures
                most of the reward.
              </p>
              <p className="mt-4 leading-relaxed text-white/80">
                The middleman is never going to give it to you. Not because he’s
                a villain, but because the day you get direct access is the day
                his margin disappears. So you don’t ask him.
              </p>
              <p className="mt-6 font-display text-3xl font-extrabold text-emerald">
                You go direct.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                That’s what World TradeX is, the way straight to the verified
                buyers who’ve been on the other side the whole time. And the
                producers who claim their position first get to them first.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- */
export function WhatWereNot() {
  return (
    <section className="bg-surface py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-5 text-center md:px-8">
        <Reveal>
          <Eyebrow>What we’re not</Eyebrow>
          <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-4xl">
            We didn’t build this in spite of those experiences. We built it
            because of them.
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-5 text-left md:grid-cols-3">
          {[
            'A national broker who pushed you toward volume over quality.',
            'A boutique who charged premium fees and never delivered the buyers they promised.',
            'A local operator who meant well but couldn’t reach beyond a county line.',
          ].map((t, i) => (
            <Reveal key={t} delay={i * 0.1}>
              <div className="flex h-full items-start gap-3 rounded-2xl border border-border bg-background p-6">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-coral" />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {t}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- */
const differentFeatures = [
  {
    icon: ShieldCheck,
    title: 'You sell directly to verified buyers',
    body: 'Every buyer clears KYC/KYB before posting a single request for quote. You’re selling to the buyer, not a broker who’ll resell to one.',
  },
  {
    icon: Tag,
    title: 'You set the price',
    body: 'Submit your quote directly, your price, your terms. The 60–80% that used to disappear into broker chains stays with you.',
  },
  {
    icon: Banknote,
    title: 'Paid in your own currency',
    body: 'Funds sit in escrow at a U.S.-regulated bank from the moment a buyer accepts, then release automatically on your local rails when delivery confirms.',
  },
  {
    icon: Radar,
    title: 'Traceable goods are leverage',
    body: 'Integrity trackers monitor location, temperature and humidity, including live condition monitoring for livestock and perishables, anchored to a tamper-evident record. When a buyer claims goods arrived poorly, the record settles it. Not his word. The record.',
  },
  {
    icon: FileCheck2,
    title: 'A verifiable record + market window',
    body: 'Every paid order generates a Digital Sellable Receipt, blockchain-anchored proof of trade transferred at each handoff by QR scan or tap. Watch the Secondary Marketplace to see live demand for crops like yours before you plant or list the next one.',
  },
  {
    icon: TrendingUp,
    title: 'A reputation that compounds',
    body: 'Your storefront, certifications and transaction history build a record buyers verify on their own, and the earlier you start, the higher it ranks.',
  },
];

export function WhatsDifferent() {
  return (
    <section id="different" className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="max-w-3xl">
          <Eyebrow>What’s different here</Eyebrow>
          <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl">
            Six things the middle of the chain can’t offer you.
          </h2>
        </Reveal>
        <Stagger className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {differentFeatures.map((f) => (
            <motion.div key={f.title} variants={staggerChild}>
              <div className="group h-full rounded-3xl border border-border bg-surface p-7 transition-all hover:-translate-y-1 hover:shadow-glow">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald/15 text-emerald transition-transform group-hover:scale-110">
                  <f.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold">{f.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {f.body}
                </p>
              </div>
            </motion.div>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- */
export function WhatYouKeep() {
  const items = [
    [
      'Higher prices',
      'No aggregator takes the margin between you and the buyer.',
    ],
    ['Faster payment', 'Funds release the moment milestones clear.'],
    ['Lower FX loss', 'Rates lock in before you accept.'],
    ['Lower risk', 'Escrow is held by a regulated bank.'],
    [
      'More buyer relationships',
      'Your verified storefront is visible across the whole network.',
    ],
  ];
  return (
    <section className="bg-ink py-20 text-ink-foreground md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-bright">
            What you keep
          </span>
          <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl text-white">
            These aren’t promises. They’re math.
          </h2>
        </Reveal>
        <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {items.map(([t, d]) => (
            <motion.div
              key={t}
              variants={staggerChild}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
            >
              <CheckCircle2 className="h-6 w-6 text-emerald" />
              <h3 className="mt-4 font-display text-base font-bold text-white">
                {t}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/70">{d}</p>
            </motion.div>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- */
export function AtStake() {
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-5 md:px-8">
        <Reveal>
          <div className="rounded-[2rem] border border-coral/30 bg-coral/[0.06] p-8 md:p-12">
            <span className="inline-flex items-center gap-2 rounded-full bg-coral/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-coral">
              <AlertTriangle className="h-4 w-4" /> What’s at stake by waiting
            </span>
            <p className="mt-6 text-xl leading-relaxed text-foreground md:text-2xl">
              Every harvest you sell the old way is a season another producer in
              your region is becoming the default match for your crop, forming
              the buyer relationships that should be yours, while your value
              goes, one more time, to the middle of the chain.
            </p>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              No gimmick. Just marketplace math: buyers find the sellers who got
              there first, and reputation starts the day you claim your
              storefront.
            </p>
            <p className="mt-6 border-l-4 border-coral pl-5 text-lg font-semibold italic">
              The worst case isn’t that another producer ranks ahead of you.
              It’s twenty years from now, looking back, and the thing you
              remember about right now is that you saw the moment… and you
              didn’t move.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- */
export function HowToStart() {
  const steps = [
    {
      icon: MapPin,
      title: 'Search or pin your farm',
      body: 'It’s likely already here; if not, add it with a map pin from your phone using Current Location.',
    },
    {
      icon: Camera,
      title: 'Snap a photo',
      body: 'AI fills in the product name, category, and description automatically.',
    },
    {
      icon: Upload,
      title: 'Upload your catalog',
      body: 'Bring your whole catalog by CSV, and list crops ahead of harvest with expected availability dates.',
    },
    {
      icon: Languages,
      title: 'Receive RFQs in your language',
      body: 'Get requests for quotes in your own language, no translation barrier between you and the buyer.',
    },
  ];
  return (
    <section className="bg-surface py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="max-w-3xl">
          <Eyebrow>How easy it is to start</Eyebrow>
          <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl">
            From your phone, in minutes, with real people behind you.
          </h2>
        </Reveal>
        <Stagger className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div key={s.title} variants={staggerChild}>
              <div className="h-full rounded-3xl border border-border bg-background p-7">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                    <s.icon className="h-6 w-6" />
                  </span>
                  <span className="font-display text-3xl font-extrabold text-border">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {s.body}
                </p>
              </div>
            </motion.div>
          ))}
        </Stagger>
        <Reveal delay={0.1}>
          <div className="mt-8 flex items-center gap-4 rounded-3xl border border-border bg-background p-6">
            <Headphones className="h-8 w-8 shrink-0 text-emerald" />
            <p className="text-base leading-relaxed text-muted-foreground">
              Real expert, real authority, real time zone:{' '}
              <strong className="text-foreground">
                U.S.-based onboarding specialists
              </strong>{' '}
              and a full Training Center behind you the whole way.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- */
export function Timeline() {
  const phases = [
    {
      tag: 'Within 90 days',
      color: 'var(--emerald)',
      points: [
        'First verified buyers reviewing your storefront',
        'First quotes submitted',
        'First orders cleared through escrow',
      ],
    },
    {
      tag: 'By six months',
      color: 'var(--brand)',
      points: [
        'Consistent direct buyer relationships',
        'Repeat orders coming in',
        'A transaction history starting to compound',
      ],
    },
    {
      tag: 'By a year',
      color: 'var(--violet)',
      points: [
        'Lane and category reputation that surfaces you ahead of newcomers',
        'A network of verified buyers who know your name before you introduce yourself',
      ],
    },
  ];

  const journey = [
    {
      icon: UserPlus,
      label: 'Join Network',
      note: 'Storefront goes live',
      v: 8,
      meta: 'Day 0',
    },
    {
      icon: ShieldCheck,
      label: 'Verification',
      note: 'KYC/KYB cleared',
      v: 18,
      meta: '72 hrs',
    },
    {
      icon: Search,
      label: 'Buyer Discovery',
      note: 'Surfaced to buyers',
      v: 32,
      meta: 'Reach',
    },
    {
      icon: FileCheck2,
      label: 'First Transaction',
      note: 'First escrow order',
      v: 48,
      meta: 'First revenue',
    },
    {
      icon: Repeat,
      label: 'Repeat Orders',
      note: 'Recurring demand',
      v: 66,
      meta: 'Volume up',
    },
    {
      icon: Award,
      label: 'Preferred Supplier Status',
      note: 'The default match',
      v: 84,
      meta: 'Top rank',
    },
    {
      icon: Rocket,
      label: 'Business Expansion',
      note: 'New lanes & scale',
      v: 98,
      meta: 'Scale',
    },
  ];

  // build smooth growth curve from journey values
  const W = 1000;
  const H = 320;
  const padX = 24;
  const padY = 28;
  const pts = journey.map((s, i) => ({
    x: padX + (i / (journey.length - 1)) * (W - padX * 2),
    y: H - padY - (s.v / 100) * (H - padY * 2),
  }));
  let line = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const xc = (pts[i - 1].x + pts[i].x) / 2;
    const yc = (pts[i - 1].y + pts[i].y) / 2;
    line += ` Q ${pts[i - 1].x} ${pts[i - 1].y} ${xc} ${yc}`;
  }
  line += ` L ${pts[pts.length - 1].x} ${pts[pts.length - 1].y}`;
  const area = `${line} L ${pts[pts.length - 1].x} ${H} L ${pts[0].x} ${H} Z`;

  return (
    <section
      id="timeline"
      className="relative overflow-hidden bg-ink py-20 text-ink-foreground md:py-28"
    >
      <div className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-emerald/20 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-brand/25 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-bright">
            What you should see, and when
          </span>
          <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl text-white">
            We don’t trade in promises. Here’s the growth journey.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-white/70">
            Every seller follows the same path through the WTX ecosystem, from a
            fresh storefront to a preferred supplier expanding into new markets.
          </p>
        </Reveal>

        {/* ===== Revenue & trade volume progression ===== */}
        <Reveal delay={0.05}>
          <div className="mt-12 rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald/15 text-emerald">
                  <BarChart3 className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Trade volume & revenue progression
                  </h3>
                  <p className="text-sm text-white/55">
                    The compounding curve of a verified seller over time
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald/15 px-4 py-2 text-sm font-semibold text-emerald">
                <TrendingUp className="h-4 w-4" />
                Compounding growth
              </span>
            </div>

            <div className="mt-8">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="h-56 w-full md:h-72"
                preserveAspectRatio="none"
                role="img"
                aria-label="Trade volume and revenue progression curve across the seller journey"
              >
                <defs>
                  <linearGradient id="growthArea" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--emerald)"
                      stopOpacity="0.45"
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--emerald)"
                      stopOpacity="0"
                    />
                  </linearGradient>
                  <linearGradient id="growthLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--brand-bright)" />
                    <stop offset="100%" stopColor="var(--emerald)" />
                  </linearGradient>
                </defs>

                {/* baseline grid */}
                {[0.25, 0.5, 0.75].map((g) => (
                  <line
                    key={g}
                    x1={padX}
                    x2={W - padX}
                    y1={H * g}
                    y2={H * g}
                    stroke="currentColor"
                    strokeOpacity="0.08"
                    strokeWidth="1"
                  />
                ))}

                <motion.path
                  d={area}
                  fill="url(#growthArea)"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: 0.6 }}
                />
                <motion.path
                  d={line}
                  fill="none"
                  stroke="url(#growthLine)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.6, ease }}
                />

                {pts.map((p, i) => (
                  <motion.circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r="6"
                    fill="var(--ink)"
                    stroke="var(--emerald)"
                    strokeWidth="3"
                    initial={{ scale: 0, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 0.4 + i * 0.18 }}
                    style={{ transformOrigin: `${p.x}px ${p.y}px` }}
                  />
                ))}
              </svg>
            </div>
          </div>
        </Reveal>

        {/* ===== Milestone journey ===== */}
        <Stagger className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {journey.map((s, i) => (
            <motion.div
              key={s.label}
              variants={staggerChild}
              className="relative"
            >
              <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-emerald/40 hover:bg-white/[0.07]">
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex shrink-0 items-center justify-center rounded-full bg-emerald/15"
                    style={{ color: "var(--emerald)", width: '2.5rem', height: '2.5rem', minWidth: '2.5rem', minHeight: '2.5rem' }}
                  >
                    <s.icon size={20} className="shrink-0" style={{ width: '1.25rem', height: '1.25rem' }} />
                  </span>
                  <span className="font-display text-xs font-extrabold text-white/30">
                    0{i + 1}
                  </span>
                </div>
                <h4 className="mt-3 font-display text-sm font-bold leading-snug text-white">
                  {s.label}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-white/55">
                  {s.note}
                </p>
                <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-brand/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-bright">
                  <ArrowUpRight className="h-3 w-3" />
                  {s.meta}
                </span>
              </div>
              {i < journey.length - 1 && (
                <ArrowUpRight className="absolute -right-2 top-7 hidden h-4 w-4 rotate-45 text-white/25 lg:block" />
              )}
            </motion.div>
          ))}
        </Stagger>

        {/* ===== Existing phased outcomes (kept content) ===== */}
        <Reveal delay={0.05} className="mt-20">
          <h3 className="font-display text-2xl font-extrabold md:text-3xl text-white">
            The milestones you’ll hit along the way
          </h3>
        </Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {phases.map((p, i) => (
            <Reveal key={p.tag} delay={i * 0.12}>
              <div className="relative h-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-7">
                <span
                  className="absolute left-0 top-0 h-full w-1.5"
                  style={{ background: p.color }}
                />
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" style={{ color: p.color }} />
                  <h3 className="font-display text-xl font-bold text-white">
                    {p.tag}
                  </h3>
                </div>
                <ul className="mt-5 space-y-3">
                  {p.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 text-sm leading-relaxed"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: p.color }}
                      />
                      <span className="text-white/70">{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- */
export function WhoWeSayNo() {
  return (
    <section className="bg-surface py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-5 md:px-8">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <Reveal>
            <Eyebrow>Who we say no to</Eyebrow>
            <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-4xl">
              The verification standard is exactly what makes your status worth
              claiming first.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-3xl border border-border bg-background p-7">
              <p className="text-base leading-relaxed text-muted-foreground">
                Verification takes up to 72 hours, business registration,
                beneficial ownership, certifications, and sanctions screening,
                and we don’t accept everyone.
              </p>
              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-coral/10 p-4">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-coral" />
                <p className="text-sm font-medium">
                  If your operation can’t survive a documented review, please
                  don’t apply.
                </p>
              </div>
              <div className="mt-3 flex items-start gap-3 rounded-2xl bg-emerald/12 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald" />
                <p className="text-sm font-medium">
                  But if you run a real business with standing you can defend,
                  you’re who this was built for.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- */
export function YourMove() {
  const steps = [
    {
      icon: MapPin,
      title: 'Find your farm',
      meta: '10 seconds to search, 90 to claim',
    },
    {
      icon: FileCheck2,
      title: 'Create your free seller storefront',
      meta: '5 minutes',
    },
    {
      icon: Headphones,
      title: 'Schedule onboarding with a U.S. specialist',
      meta: '30 minutes',
    },
    {
      icon: Eye,
      title: 'Watch “Building Your Seller Storefront in 10 Minutes”',
      meta: 'In the Training Center',
    },
  ];
  return (
    <section
      id="yourmove"
      className="relative overflow-hidden bg-ink py-20 text-ink-foreground md:py-28"
    >
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-emerald/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-brand/30 blur-3xl" />
      <div className="relative mx-auto max-w-5xl px-5 text-center md:px-8">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-bright">
            Your move
          </span>
          <h2 className="mt-6 text-4xl font-extrabold leading-tight md:text-6xl text-white">
            Eighteen months from now, you’ll surface first when buyers search
            your crop.
          </h2>
          <p className="mt-5 text-lg text-white/75">
            The producers who waited will be bidding against your reputation.
          </p>
        </Reveal>

        <Stagger className="mt-12 grid gap-4 text-left sm:grid-cols-2">
          {steps.map((s) => (
            <motion.a
              key={s.title}
              href="#"
              variants={staggerChild}
              className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.05] p-5 transition-colors hover:border-brand-bright/40 hover:bg-white/[0.09]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground">
                <s.icon className="h-6 w-6" />
              </span>
              <span className="flex-1">
                <span className="block font-display text-base font-bold text-white">
                  {s.title}
                </span>
                <span className="block text-sm text-white/60">{s.meta}</span>
              </span>
              <ArrowUpRight className="h-5 w-5 text-white/40 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </motion.a>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
