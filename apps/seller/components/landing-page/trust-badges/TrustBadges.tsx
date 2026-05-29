import {
  ShieldCheck,
  Landmark,
  DollarSign,
  Truck,
  FileCheck,
} from 'lucide-react';
import styles from './TrustBadges.module.css';

const badges = [
  {
    icon: ShieldCheck,
    title: 'Verified Buyers.',
    description: 'KYC/KYB verified. No middlemen.',
  },
  {
    icon: Landmark,
    title: 'Escrow Protected.',
    description: 'Funds held by a U.S.-regulated bank.',
  },
  {
    icon: DollarSign,
    title: 'Get Paid Fairly.',
    description: 'In your currency, when delivery confirms.',
  },
  {
    icon: Truck,
    title: 'Real-Time Tracking.',
    description: 'Every shipment. Every mile.',
  },
  {
    icon: FileCheck,
    title: 'Verifiable Record.',
    description: 'Blockchain-anchored proof of every trade.',
  },
] as const;

export default function TrustBadges() {
  return (
    <section className={styles.trustSection} aria-label="Platform trust guarantees">
      <ul className={styles.container} role="list">
        {badges.map((badge) => (
          <li key={badge.title} className={styles.badge}>
            <div className={styles.iconWrapper} aria-hidden="true">
              <badge.icon size={20} className={styles.icon} />
            </div>
            <div className={styles.badgeText}>
              <strong className={styles.badgeTitle}>{badge.title}</strong>
              <span className={styles.badgeDescription}>
                {badge.description}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
