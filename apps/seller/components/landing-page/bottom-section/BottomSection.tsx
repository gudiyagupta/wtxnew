import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ShieldBan,
  Calculator,
  Coffee,
  Wheat,
  LucideIcon,
} from 'lucide-react';
import styles from './BottomSection.module.css';

interface SubItem {
  icon: LucideIcon;
  label: string;
  text: string;
}

interface SectionItem {
  icon?: LucideIcon;
  heading: string;
  paragraphs?: string[];
  subItems?: SubItem[];
  closingText?: string;
}

const sections: SectionItem[] = [
  {
    icon: ShieldBan,
    heading: 'Who we say no to.',
    paragraphs: [
      "Verification takes up to 72 hours, business registration, beneficial ownership, certifications, and sanctions screening, and we don\u2019t accept everyone. If your operation can\u2019t survive a documented review, please don\u2019t apply. But if you run a real business with standing you can defend, you\u2019re who this was built for, and the verification standard is exactly what makes your verified status worth claiming first.",
    ],
  },
  {
    icon: Calculator,
    heading: 'The math, plainly.',
    paragraphs: [
      "The numbers move with the market, but the structure never changes: you sell low to whoever\u2019s standing closest, and the spread between that price and what the buyer actually pays gets captured by everyone in between. World TradeX removes the in-between.",
    ],
    subItems: [
      {
        icon: Coffee,
        label: 'Coffee.',
        text: 'With arabica trading near $2.80/lb, a commodity grower who sells to a local aggregator might clear around $2.30/lb, while the same beans reach a roaster at $4\u20135/lb landed once the exporter, importer, freight, and tariffs stack on top. Sell direct to a verified roaster on World TradeX and you capture the exporter-and-importer spread you were never paid for, often $0.80\u20131.00 more per pound, in your own currency, within hours of delivery.',
      },
      {
        icon: Wheat,
        label: 'Soybeans.',
        text: 'A grower in the interior takes the futures price minus a wide basis, much of it just the cost of trucking beans hundreds of miles to a terminal. With beans near $11.50/bushel at the exchange, a remote farmer might clear $10.20 while the export price runs north of $12. On World TradeX, with logistics coordinated and the export buyer on the other end directly, you recover a chunk of that basis, and in a crop that lives or dies on dimes per bushel, a dollar back is the whole margin.',
      },
    ],
    closingText:
      "In both cases you didn\u2019t get a better deal. You got the deal, the one the middle of the chain was keeping for itself. Eighteen months from now, you\u2019ll surface first when buyers search your crop, and the producers who waited will be bidding against your reputation. The market is the market. The marketplace is the rails. The window is now.",
  },
];

const moveSteps = [
  'Find your farm, 10 seconds to search, 90 to claim',
  'Create your free seller storefront, 5 minutes',
  'Schedule onboarding with a U.S. specialist, 30 minutes',
  'Watch "Building Your Seller Storefront in 10 Minutes" in the Training Center',
] as const;

export default function BottomSection() {
  return (
    <section className={styles.section} aria-labelledby="bottom-heading">
      <h2 id="bottom-heading" className={styles.srOnly}>
        Verification, economics, and next steps
      </h2>
      <div className={styles.container}>
        <div className={styles.grid}>
          {sections.map((section) => (
            <article key={section.heading} className={styles.column}>
              <div className={styles.headerRow}>
                {section.icon && (
                  <div className={styles.iconWrapper} aria-hidden="true">
                    <section.icon size={40} className={styles.icon} />
                  </div>
                )}
                <h3 className={styles.heading}>{section.heading}</h3>
              </div>

              {section.paragraphs?.map((paragraph, i) => (
                <p key={i} className={styles.text}>
                  {paragraph}
                </p>
              ))}

              {section.subItems?.map((sub) => (
                <div key={sub.label} className={styles.subItem}>
                  <div className={styles.subIconWrapper} aria-hidden="true">
                    <sub.icon size={25} className={styles.subIcon} />
                  </div>
                  <div className={styles.subContent}>
                    <p className={styles.text}>
                      <strong>{sub.label}</strong> {sub.text}
                    </p>
                  </div>
                </div>
              ))}

              {section.closingText && (
                <p className={styles.text}>{section.closingText}</p>
              )}
            </article>
          ))}

          {/* Your move */}
          <article className={styles.column}>
            <h3 className={styles.heading}>Your move.</h3>
            <ol className={styles.moveList} role="list">
              {moveSteps.map((step, index) => (
                <li key={index} className={styles.moveItem}>
                  <span className={styles.moveIconWrapper}>
                    <Check
                      size={14}
                      className={styles.moveIcon}
                      aria-hidden="true"
                    />
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <Link href="/register" className={styles.ctaButton}>
              Find Your Farm
              <ArrowRight size={25} aria-hidden="true" />
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
