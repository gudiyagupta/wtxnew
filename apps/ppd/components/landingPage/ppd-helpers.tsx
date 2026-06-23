'use client';
import { useEffect, useRef, ReactNode } from 'react';

export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add('in');
        }),
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, className = '' }: RevealProps) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`ppd-reveal${className ? ` ${className}` : ''}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export type EyebrowTone = 'brand' | 'emerald' | 'coral' | 'violet';

interface EyebrowProps {
  children: ReactNode;
  tone?: EyebrowTone;
}

export function Eyebrow({ children, tone = 'brand' }: EyebrowProps) {
  const colorMap: Record<EyebrowTone, string> = {
    brand: 'ppd-brand',
    emerald: 'ppd-emerald',
    coral: 'ppd-coral',
    violet: 'ppd-violet',
  };
  return (
    <div className={`ppd-eyebrow ${colorMap[tone]}`}>
      <span className="ppd-eyebrow-line" />
      {children}
    </div>
  );
}
