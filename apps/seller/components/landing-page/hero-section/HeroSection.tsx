import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Play } from 'lucide-react';
import styles from './HeroSection.module.css';
// import FarmImage from 'apps/seller/assets/usda.svg';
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
            Most farmers stop reading right there. They&apos;ve been promised
            &ldquo;global buyers&rdquo; and &ldquo;fair prices&rdquo; by every
            middleman who ever stood between them and the people eating their
            food, and most of those promises made someone else rich. We&apos;re
            not writing this for them. We&apos;re writing it for the one producer
            in ten who reads that and says &ldquo;Show me.&rdquo; Not by magic, by
            knowledge, and by the pattern of every marketplace that ever connected
            producers to buyers.
          </p>
          <nav className={styles.heroButtons} aria-label="Primary actions">
            <Link href="/register" className={styles.btnPrimary}>
              {/* <Image src={FarmImage} alt="Farm" width={20} height={20} /> */}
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
