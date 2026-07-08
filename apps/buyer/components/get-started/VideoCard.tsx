'use client';
import { useRef, useState } from 'react';
import { Play, Clock3 } from 'lucide-react';
import { motion } from 'framer-motion';

interface VideoCardProps {
  title: string;
  variant?: 'chip' | 'tile';
  duration?: string;
  index?: number;
}

const TILE_GRADIENTS = [
  'linear-gradient(to bottom right, #034189, #0a5cbf, #643AFF)',
  'linear-gradient(to bottom right, #643AFF, #8a5cff, #FF6E4D)',
  'linear-gradient(to bottom right, #00C461, #0aa67a, #034189)',
  'linear-gradient(to bottom right, #FF6E4D, #FF5561, #643AFF)',
  'linear-gradient(to bottom right, #034189, #1f78d1, #00C461)',
  'linear-gradient(to bottom right, #FF5561, #ff7a8a, #643AFF)',
];

export function VideoCard({
  title,
  variant = 'chip',
  duration = '2 min',
  index = 0,
}: VideoCardProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gradient = TILE_GRADIENTS[index % TILE_GRADIENTS.length];

  function handleClick() {
    setShowTooltip(true);
    if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
    tooltipTimer.current = setTimeout(() => setShowTooltip(false), 2000);
  }

  return (
    <>
      {variant === 'chip' ? (
        <div className="relative inline-block">
          <motion.button
            type="button"
            onClick={handleClick}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full border border-primary/15 px-2 py-2 pr-4 text-left text-xs font-medium text-navy transition-all hover:border-primary/40 hover:shadow-card"
            style={{ background: 'linear-gradient(to right, rgba(3,65,137,0.06), rgba(100,58,255,0.06))' }}
          >
            <span className="relative grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-white shadow-sm">
              <Play className="h-3 w-3 translate-x-[1px] fill-current" />
              <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-primary/40" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                Watch · {duration}
              </span>
              <span className="text-[13px] font-semibold">{title}</span>
            </span>
          </motion.button>
          {showTooltip && <span className="coming-soon-tooltip coming-soon-tooltip--below-badge">Coming soon!</span>}
        </div>
      ) : (
        <div className="relative">
          <motion.button
            type="button"
            onClick={handleClick}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-white text-left shadow-card transition-all hover:shadow-elevated"
          >
            <div
              className="relative aspect-video w-full overflow-hidden"
              style={{ background: gradient }}
            >
              <div
                className="absolute inset-0 opacity-20"
                style={{ background: 'radial-gradient(ellipse at top left, white 0%, transparent 55%)' }}
              />
              <div className="absolute inset-0 bg-grid opacity-25" />
              <span className="absolute left-4 top-4 rounded-full bg-black/30 px-2.5 py-1 text-[10px] font-medium uppercase tracking-widest text-white backdrop-blur-sm">
                EP {String(index + 1).padStart(2, '0')}
              </span>
              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-black/30 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
                <Clock3 className="h-3 w-3" /> {duration}
              </span>
              <span className="absolute inset-0 grid place-items-center">
                <span className="relative grid h-14 w-14 place-items-center rounded-full bg-white text-primary shadow-elevated transition-transform duration-300 group-hover:scale-110">
                  <Play className="h-5 w-5 translate-x-[1px] fill-current" />
                  <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-white/50" />
                </span>
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-1 p-5">
              <span className="text-[10px] uppercase tracking-[0.18em] text-accent-violet">
                Training Center
              </span>
              <span className="text-base font-semibold leading-snug text-navy">{title}</span>
            </div>
            <span className="video-card-bar" />
          </motion.button>
          {showTooltip && <span className="coming-soon-tooltip coming-soon-tooltip--center">Coming soon!</span>}
        </div>
      )}
    </>
  );
}
