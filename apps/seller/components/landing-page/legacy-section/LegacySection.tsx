import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';
// import FeatureImage from 'apps/seller/assets/feature-image.webp';
import styles from './LegacySection.module.css';

const checklistItems = [
  'Without compromising what you believe in.',
  'Without selling out to the corporation.',
  'And without losing the standing your family spent generations building.',
  "We're talking to the one producer in ten who reads that and says: 'Show me.' Not by magic, by knowledge, and by the pattern of every marketplace that ever connected producers to buyers.",
] as const;

export default function LegacySection() {
  return (
    <section className={styles.section} aria-labelledby="legacy-heading">
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.imageWrapper}>
            {/* <Image
              src={FeatureImage}
              alt="Farming family walking into a field at sunset"
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className={styles.image}
              loading="lazy"
              quality={85}
            /> */}
          </div>
          <div className={styles.content}>
            <div className={styles.headingRow}>
              <div className={styles.iconWrapper} aria-hidden="true">
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 40 40"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className={styles.plantIcon}
                >
                  <path
                    d="M6 36V18L16 10L26 18V36H6Z"
                    stroke="#22c55e"
                    strokeWidth="2"
                    fill="none"
                  />
                  <path
                    d="M6 18L16 10L26 18"
                    stroke="#22c55e"
                    strokeWidth="2"
                    fill="none"
                  />
                  <path
                    d="M12 36V28H20V36"
                    stroke="#22c55e"
                    strokeWidth="2"
                    fill="none"
                  />
                  <rect
                    x="28"
                    y="14"
                    width="8"
                    height="22"
                    rx="1"
                    stroke="#22c55e"
                    strokeWidth="2"
                    fill="none"
                  />
                  <path
                    d="M28 14C28 14 32 10 36 14"
                    stroke="#22c55e"
                    strokeWidth="2"
                    fill="none"
                  />
                  <path
                    d="M16 8C16 8 18 5 18 3C18 5 20 8 20 8C20 8 18 9 16 8Z"
                    stroke="#22c55e"
                    strokeWidth="1.5"
                    fill="#22c55e"
                    opacity="0.3"
                  />
                </svg>
              </div>
              <h2 id="legacy-heading" className={styles.heading}>
                Build a Legacy,
                <br />
                Not Just a Harvest
              </h2>
            </div>
            <div className={styles.body}>
              <p className={styles.text}>
                The ones whose legacy their kids walk into, instead of away
                from.
              </p>
              <p className={styles.text}>
                And how you too can build the prices, the relationships, and
                become the first producer buyers around the world look for when
                they search for what you grow.
              </p>
              <ul className={styles.checklist} role="list">
                {checklistItems.map((item) => (
                  <li key={item} className={styles.checklistItem}>
                    <CheckCircle2
                      size={16}
                      className={styles.checklistIcon}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
