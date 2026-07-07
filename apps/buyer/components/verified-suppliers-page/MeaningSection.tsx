'use client';
import { motion } from 'framer-motion';

const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } };
const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };

export function MeaningSection() {
  return (
    <section id="what" className="border-b border-border bg-background py-24">
      <div className="mx-auto max-w-5xl px-6">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={container}
          className="space-y-6 text-lg leading-relaxed text-muted-foreground"
        >
          <motion.p variants={fadeUp}>
            Most B2B platforms hand out verification badges like participation trophies.
            &ldquo;Verified&rdquo; usually means: someone uploaded a PDF that no one read carefully, paid a
            membership fee, and clicked agree on a terms page.
          </motion.p>
          <motion.p variants={fadeUp}>
            You&rsquo;ve seen what that&rsquo;s worth. A &ldquo;verified supplier&rdquo; tag next to a seller who
            ghosts you after a quality complaint. A &ldquo;verified producer&rdquo; page for an operation that
            closed two years ago. A &ldquo;transaction assurance&rdquo; stamp on a seller who, when challenged, turns
            out to be a trading company three middlemen away from the actual farm.
          </motion.p>
          <motion.p variants={fadeUp} className="font-medium text-foreground">
            We&rsquo;ve seen it too. That&rsquo;s why we built verification differently.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-12 rounded-2xl border border-border bg-secondary/60 p-8"
          >
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              What &ldquo;verified&rdquo; means on WTX.
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              A verified supplier on WTX has cleared{' '}
              <span className="font-semibold text-primary">
                the same compliance stack regulated banks use
              </span>{' '}
              to onboard their own customers. That&rsquo;s not a marketing claim. That&rsquo;s the literal
              architecture. Every seller, processor, and logistics provider on WTX runs through the same
              KYC/KYB infrastructure used by financial institutions to satisfy U.S. and international
              regulatory requirements before they can move money.
            </p>
            <p className="mt-6 text-xl font-semibold" style={{ color: '#034189' }}>
              Verification isn&rsquo;t a badge. It&rsquo;s the architecture.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
