import {
  CircleDollarSign,
  Handshake,
  ClipboardCheck,
  TrendingUp,
  Hourglass,
  CalendarClock,
  LucideIcon,
} from 'lucide-react';
import styles from './ValueColumns.module.css';

// --- Data arrays for easy content updates ---

interface TextCard {
  type: 'text';
  icon: LucideIcon;
  heading: string;
  paragraphs: string[];
}

interface BenefitCard {
  type: 'benefit';
  icon: LucideIcon;
  heading: string;
  benefits: { bold: string; rest: string }[];
  tagline?: string;
}

interface CtaCard {
  type: 'cta';
  icon: LucideIcon;
  heading: string;
  paragraphs: string[];
  ctaText: string;
}

interface DifferentiatorCard {
  type: 'differentiator';
  icon: LucideIcon;
  heading: string;
  items: { term: string; description: string }[];
}

type CardData = TextCard | BenefitCard | CtaCard | DifferentiatorCard;

// Top row cards (E & F)
const topRowCards: TextCard[] = [
  {
    type: 'text',
    icon: CircleDollarSign,
    heading: "What your local buyer won't tell you.",
    paragraphs: [
      'The coffee you sell to a local buyer goes for less than the export price, and a fraction of the roasted bag on a shelf in New York. The soybeans you haul to the elevator get docked for \u201Cbasis\u201D the buyer never fully explains, then move on to the export terminal for a dollar or more above what you cleared. Your buyer knows exactly what your crop fetches downstream, he\u2019s just never going to tell you, because the gap between what he pays you and what it\u2019s worth is his entire business. That gap is your margin, and it\u2019s been going to someone else your whole career.',
    ],
  },
  {
    type: 'text',
    icon: Handshake,
    heading: 'You are past due for direct buyer access.',
    paragraphs: [
      'You grow it, take the weather risk, and carry the season, then hand the crop to someone who carries none of that and captures most of the reward. The direct relationship with the buyer should have been yours years ago.',
      "But let's face it, the middleman is never going to give it to you. Not because he's a villain, but because the day you get direct access is the day his margin disappears. So you don't ask him.",
      "You go direct. That's what World TradeX is, the way straight to the verified buyers who've been on the other side the whole time. And the producers who claim their position first get to them first",
    ],
  },
];

// Bottom row cards (E & F)
const bottomRowCards: (BenefitCard | CtaCard)[] = [
  {
    type: 'benefit',
    icon: TrendingUp,
    heading: 'What you keep.',
    benefits: [
      {
        bold: 'Higher prices,',
        rest: ' because no aggregator takes the margin between you and the buyer.',
      },
      {
        bold: 'Faster payment,',
        rest: ' because funds release the moment milestones clear.',
      },
      {
        bold: 'Lower FX loss,',
        rest: ' because rates lock in before you accept.',
      },
      {
        bold: 'Lower risk,',
        rest: ' because escrow is held by a regulated bank.',
      },
      {
        bold: 'More buyer relationships,',
        rest: ' because your verified storefront is visible across the whole network, not gated.',
      },
    ],
    tagline: "These aren't promises. They're math.",
  },
  {
    type: 'cta',
    icon: Hourglass,
    heading: "What's at stake by waiting.",
    paragraphs: [
      'Every harvest you sell the old way is a season another producer in your region is becoming the default match for your crop, forming the buyer relationships that should be yours, while your value goes, one more time, to the middle of the chain. No gimmick.',
    ],
    ctaText:
      'Just marketplace math: buyers find the sellers who got there first, and reputation starts the day you claim your storefront.',
  },
];

// Right panel card (solo)
const rightPanelCard: DifferentiatorCard = {
  type: 'differentiator',
  icon: ClipboardCheck,
  heading: "What's different here.",
  items: [
    {
      term: 'You sell directly to verified buyers.',
      description:
        "Every buyer clears KYC/KYB before posting a single request for quote, you're selling to the buyer, not a broker who'll resell to one.",
    },
    {
      term: 'You set the price.',
      description:
        'Submit your quote directly, your price, your terms. The 60–80% that used to disappear into broker chains stays with you.',
    },
    {
      term: 'You get paid in your own currency, when delivery confirms.',
      description:
        'Funds sit in escrow at a U.S.-regulated bank from the moment a buyer accepts, then release automatically on your local rails.',
    },
    {
      term: "Your goods stay traceable, and that's leverage, not paperwork.",
      description:
        "Every shipment runs with integrity trackers, real-time location, temperature, and humidity tracking, including live condition monitoring for livestock and perishables in transit, all anchored to a tamper-evident record. When a buyer claims goods arrived in poor condition that didn't, the record settles it. Not the buyer's word. The record.",
    },
    {
      term: 'Every trade leaves you a verifiable record, and a window into the market.',
      description:
        'Every paid order generates a Digital Sellable Receipt, a tamper-evident, blockchain-anchored proof of trade that follows the goods through the pipeline (transferred at each handoff by QR scan or tap) and builds the track record buyers rank you by. You can also watch the Secondary Marketplace, where buyers and traders move goods already in transit, so for the first time you can see live demand for crops like yours before you plant or list the next one.',
    },
    {
      term: 'You build a verified reputation that compounds.',
      description:
        'Your storefront, certifications, and transaction history build a record buyers verify on their own, and the earlier you start, the higher it ranks.',
    },
  ],
};

// --- Render helpers ---

function renderTextCard(card: TextCard, key: string) {
  const Icon = card.icon;
  return (
    <article className={styles.column} key={key}>
      <div className={styles.headerRow}>
        <div className={styles.iconWrapper} aria-hidden="true">
          <Icon size={40} className={styles.icon} />
        </div>
        <h3 className={styles.heading}>{card.heading}</h3>
      </div>
      {card.paragraphs.map((p, i) => (
        <p className={styles.text} key={i}>
          {p}
        </p>
      ))}
    </article>
  );
}

function renderBenefitCard(card: BenefitCard, key: string) {
  const Icon = card.icon;
  return (
    <article className={styles.column} key={key}>
      <div className={styles.headerRow}>
        <div className={styles.iconWrapper} aria-hidden="true">
          <Icon size={40} className={styles.icon} />
        </div>
        <h3 className={styles.heading}>{card.heading}</h3>
      </div>
      <ul className={styles.benefitList}>
        {card.benefits.map((b, i) => (
          <li className={styles.benefitItem} key={i}>
            <span className={styles.benefitCheck}>✓</span>
            <span>
              <strong>{b.bold}</strong>
              {b.rest}
            </span>
          </li>
        ))}
      </ul>
      {card.tagline && <p className={styles.tagline}>{card.tagline}</p>}
    </article>
  );
}

function renderCtaCard(card: CtaCard, key: string) {
  const Icon = card.icon;
  return (
    <article className={`${styles.column} ${styles.ctaCard}`} key={key}>
      <div className={styles.headerRow}>
        <div className={styles.iconWrapper} aria-hidden="true">
          <Icon size={40} className={styles.icon} />
        </div>
        <h3 className={styles.heading}>{card.heading}</h3>
      </div>
      <div className={styles.ctaContent}>
        <div>
          {card.paragraphs.map((p, i) => (
            <p className={styles.text} key={i}>
              {p}
            </p>
          ))}
          <p className={styles.ctaText}>{card.ctaText}</p>
        </div>
        <div className={styles.ctaIllustration} aria-hidden="true">
          <CalendarClock size={64} className={styles.ctaIllustrationIcon} />
        </div>
      </div>
    </article>
  );
}

function renderDifferentiatorCard(card: DifferentiatorCard) {
  const Icon = card.icon;
  return (
    <article className={`${styles.column} ${styles.rightPanel}`}>
      <div className={styles.headerRow}>
        <div className={styles.iconWrapper} aria-hidden="true">
          <Icon size={40} className={styles.icon} />
        </div>
        <h3 className={styles.heading}>{card.heading}</h3>
      </div>
      <dl className={styles.definitionList}>
        {card.items.map((item, i) => (
          <div className={styles.definitionItem} key={i}>
            <span className={styles.checkIcon} aria-hidden="true">✔</span>
            <dt className={styles.definitionTerm}>{item.term}</dt>{' '}
            <dd className={styles.definitionDesc}>{item.description}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

function renderCard(card: CardData, key: string) {
  switch (card.type) {
    case 'text':
      return renderTextCard(card, key);
    case 'benefit':
      return renderBenefitCard(card, key);
    case 'cta':
      return renderCtaCard(card, key);
    case 'differentiator':
      return renderDifferentiatorCard(card);
  }
}

// --- Main component ---

export default function ValueColumns() {
  return (
    <section className={styles.section} aria-labelledby="value-heading">
      <h2 id="value-heading" className={styles.srOnly}>
        Why sell on World TradeX
      </h2>
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* Part A - Left side */}
          <div className={styles.leftPanel}>
            {/* Top row */}
            <div className={styles.topRow}>
              {topRowCards.map((card, i) => renderCard(card, `top-${i}`))}
            </div>
            {/* Bottom row */}
            <div className={styles.bottomRow}>
              {bottomRowCards.map((card, i) => renderCard(card, `bottom-${i}`))}
            </div>
          </div>

          {/* Part B - Right side (solo) */}
          {renderDifferentiatorCard(rightPanelCard)}
        </div>
      </div>
    </section>
  );
}
