'use client';
import { useState } from 'react';
import { Play, X, Clock3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface VideoCardProps {
  title: string;
  variant?: 'chip' | 'tile';
  duration?: string;
  index?: number;
  src?: string;
}

const DEFAULT_SRC =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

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
  src = DEFAULT_SRC,
}: VideoCardProps) {
  const [open, setOpen] = useState(false);
  const gradient = TILE_GRADIENTS[index % TILE_GRADIENTS.length];

  return (
    <>
      {variant === 'chip' ? (
        <motion.button
          type="button"
          onClick={() => setOpen(true)}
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
      ) : (
        <motion.button
          type="button"
          onClick={() => setOpen(true)}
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
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center p-4 backdrop-blur-sm"
            style={{ backgroundColor: 'rgba(10, 13, 18, 0.7)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ type: 'spring', damping: 24, stiffness: 280 }}
              className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-elevated"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-3">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    Training Center
                  </p>
                  <p className="text-sm font-semibold text-navy">{title}</p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-navy"
                  aria-label="Close video"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <video src={src} controls autoPlay className="aspect-video w-full bg-navy" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
