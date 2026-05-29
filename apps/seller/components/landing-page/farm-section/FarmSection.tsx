import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';
import styles from './FarmSection.module.css';

export default function FarmSection() {
  return (
    <section className={styles.section} aria-labelledby="farm-heading">
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.imageWrapper}>
            <Image
              src="/data/farm-image.webp"
              alt="Green crop field with farm silos in the background"
              fill
              sizes="(max-width: 768px) 100vw, 35vw"
              className={styles.image}
              loading="lazy"
              quality={80}
            />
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
                  className={styles.farmIcon}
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
              <h2 id="farm-heading" className={styles.heading}>
                Farmers: your farm is probably already here.
                <br />
                Claim it before someone else owns your category.
              </h2>
            </div>
            <div className={styles.body}>
              <p className={styles.text}>
                We&apos;ve indexed USDA registries, so if you farm in the U.S.
                or one of our active markets, your farm is likely already in our
                system, waiting for you.
              </p>
              <ul className={styles.steps} role="list">
                <li className={styles.step}>
                  <CheckCircle2
                    size={16}
                    className={styles.stepIcon}
                    aria-hidden="true"
                  />
                  <span>
                    <strong>Find your farm in 10 seconds.</strong> Claim it in
                    90.
                  </span>
                </li>
                <li className={styles.step}>
                  <CheckCircle2
                    size={16}
                    className={styles.stepIcon}
                    aria-hidden="true"
                  />
                  <span>
                    <strong>
                      Search by USDA entity name, USDA entity address.
                    </strong>
                  </span>
                </li>
              </ul>
              <p className={styles.text}>
                This is the fastest way to claim your first-mover position,
                before another producer in your region builds the reputation for
                the crop you grow. Find it, verify the details, add your
                products, and begin verification; most farmers finish in{' '}
                <em className={styles.emphasis}>72 hours</em>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
