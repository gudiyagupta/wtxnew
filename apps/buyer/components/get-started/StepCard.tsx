'use client';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { VideoCard } from './VideoCard';

type Accent = 'primary' | 'success' | 'violet' | 'coral' | 'rose';

interface StepCardProps {
  number: number;
  title: string;
  accent: Accent;
  icon: ReactNode;
  children: ReactNode;
  videos?: string[];
  ctaLabel?: string;
  ctaHref?: string;
}

const accentClasses: Record<Accent, string> = {
  primary: 'bg-primary text-white',
  success: 'bg-accent-green text-navy',
  violet: 'bg-accent-violet text-white',
  coral: 'bg-accent-orange text-navy',
  rose: 'bg-accent-coral text-white',
};

export function StepCard({
  number,
  title,
  accent,
  icon,
  children,
  videos = [],
  ctaLabel,
  ctaHref = '#start',
}: StepCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col gap-5 rounded-2xl border border-border bg-white p-7 shadow-card transition-shadow hover:shadow-elevated"
    >
      <div className="flex items-center justify-between">
        <div className={`grid h-12 w-12 place-items-center rounded-xl ${accentClasses[accent]}`}>
          {icon}
        </div>
        <span
          className="font-display text-5xl font-bold tabular-nums text-muted-foreground opacity-30"
        >
          {String(number).padStart(2, '0')}
        </span>
      </div>

      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-navy">{title}</h3>
        <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
      </div>

      {(videos.length > 0 || ctaLabel) && (
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          {ctaLabel && (
            <a
              href={ctaHref}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition-transform hover:scale-[1.02]"
            >
              → {ctaLabel}
            </a>
          )}
          {videos.map((v) => (
            <VideoCard key={v} title={v} />
          ))}
        </div>
      )}
    </motion.article>
  );
}
