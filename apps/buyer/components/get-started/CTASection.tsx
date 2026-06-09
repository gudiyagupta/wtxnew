'use client';
import { ArrowRight, Box } from 'lucide-react';

export function CTASection() {
  return (
    <section id="start" className="px-6 pb-24 pt-4">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl gradient-primary px-8 py-16 text-center text-white md:px-16 md:py-24">
        <div className="absolute inset-0 bg-grid opacity-30" />
        {/* <div
          className="absolute left-1/2 -translate-x-1/2 -top-20 h-72 w-72 rounded-full bg-accent-green opacity-20 blur-3xl"
        /> */}
        <div className="relative">
          <Box className="mx-auto h-10 w-10 text-accent-green" />
          <h2 className="mt-4 text-3xl font-bold md:text-5xl">Start now.</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/80">
            Two paths in, both short. Create your buyer account in two minutes, or browse the
            short-video library first.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href="/user-selection"
              className="inline-flex items-center gap-2 rounded-full bg-accent-green px-6 py-3 text-sm font-semibold text-navy shadow-elevated transition-transform hover:scale-[1.02]"
            >
              Create your buyer account — 2 minutes <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#flow"
              className="glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white hover:bg-white/10"
            >
              Visit the Training Center first
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
