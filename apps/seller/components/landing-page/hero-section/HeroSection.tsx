import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import styles from './HeroSection.module.css';
import FarmImage from 'apps/seller/assets/usda.svg';
import HeroVideoEmbed from './HeroVideoEmbed';

export default function HeroSection() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.heroInner}>
        <div className={styles.heroContent}>
          <h1 id="hero-heading" className={styles.heroTitle}>
            <span className={styles.titleLine}>Sell Direct.</span>
            <span className={styles.titleLine}>Trade Globally.</span>
            <span className={styles.titleLineGreen}>Get Paid Fairly.</span>
          </h1>
          <blockquote className={styles.heroQuote}>
            <p>
              &ldquo;You can become the first producer buyers around the world
              look for when they search for what you grow.&rdquo;
            </p>
          </blockquote>
          <nav className={styles.heroButtons} aria-label="Primary actions">
            <Link href="/register" className={styles.btnPrimary}>
              <Image
                src={FarmImage}
                alt="Farm"
                width={52}
                height={52}
                className={styles.btnLogo}
              />
              Find Your Farm
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              href="#different"
              className={styles.btnOutline}
              title="Coming soon"
            >
              See what's different
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </nav>
        </div>
        <div className={styles.heroVideo}>
          <HeroVideoEmbed />
        </div>
      </div>
    </section>
  );
}
