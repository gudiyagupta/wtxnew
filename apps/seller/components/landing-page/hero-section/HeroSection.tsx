import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Play } from 'lucide-react';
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
          <p className={styles.heroDescription}>
            But this isn&apos;t for every farmer.
            <br />
            If you&apos;re someone who is a leader that cares.
            <br />
            Someone who wants their farm to outlive them, and grow stronger with
            every generation that takes over.
            <br />
            Then this is for you.
            <br />
            <br />
            Because what I&apos;m about to show you is how the producers who
            broke free finally earned the respect, and the prices, their work was
            worth all along.
          </p>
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
              href="#how-it-works"
              className={styles.btnOutline}
              title="See how World TradeX works"
            >
              How It Works
              <Play size={14} aria-hidden="true" />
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
