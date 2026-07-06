'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, ArrowRight } from 'lucide-react';
import { heroImg } from './constants';

export function WatchSection() {
  const [tipVisible, setTipVisible] = useState(false);
  const [btnTip, setBtnTip] = useState(false);

  const showTip = () => {
    setTipVisible(true);
    setTimeout(() => setTipVisible(false), 2200);
  };

  const showBtnTip = () => {
    setBtnTip(true);
    setTimeout(() => setBtnTip(false), 2200);
  };

  return (
    <section
      id="watch"
      className="relative overflow-hidden py-24 text-white gradient-primary"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-2 lg:items-center">
        <div>
          <span
            className="text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: '#00C461' }}
          >
            Watch
          </span>
          <h2 className="mt-3 text-4xl font-bold tracking-tight">
            &ldquo;What &lsquo;Verified&rsquo; Actually Verifies&rdquo;
          </h2>
          <p className="mt-4 text-white/80">
            A 3-minute walkthrough from the WTX Training Center. See the compliance stack, the
            continuous monitoring, and what shows up on a verified storefront.
          </p>
          <div className="relative mt-6 inline-block">
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); showBtnTip(); }}
              className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-primary transition hover:scale-[1.02]"
            >
              Open the Training Center <ArrowRight className="h-4 w-4" />
            </a>
            <AnimatePresence>
              {btnTip && (
                <motion.div
                  key="btn-tip"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.2 }}
                  className="pointer-events-none absolute inset-x-0 flex justify-center"
                  style={{ top: 'calc(100% + 8px)', zIndex: 11 }}
                >
                  <span
                    className="whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold text-primary"
                    style={{ background: 'white', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.20)' }}
                  >
                    Coming Soon
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="overflow-hidden rounded-2xl shadow-2xl"
          style={{ border: '1px solid rgba(255,255,255,0.20)', background: 'rgba(0,0,0,0.40)' }}
        >
          <div className="relative aspect-video">
            <video
              className="h-full w-full object-cover"
              controls
              poster={heroImg}
              preload="none"
            >
              <source
                src="https://cdn.coverr.co/videos/coverr-aerial-view-of-a-farm-field-7715/1080p.mp4"
                type="video/mp4"
              />
              Your browser does not support the video tag.
            </video>
            {/* Transparent overlay — intercepts all clicks before native controls fire */}
            <div
              className="absolute inset-0 cursor-pointer"
              style={{ zIndex: 10 }}
              onClick={showTip}
            />
            <AnimatePresence>
              {tipVisible && (
                <motion.span
                  key="tip"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full px-4 py-1.5 text-xs font-semibold text-white"
                  style={{ zIndex: 11, background: 'rgba(3,65,137,0.90)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.20)' }}
                >
                  Coming Soon
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <div
            className="flex items-center justify-between p-4 text-sm"
            style={{ borderTop: '1px solid rgba(255,255,255,0.15)', background: 'rgba(0,0,0,0.60)' }}
          >
            <span className="flex items-center gap-2">
              <Play className="h-4 w-4" style={{ color: '#00C461' }} />
              3-minute walkthrough
            </span>
            <span className="text-white/60">WTX Training Center</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
