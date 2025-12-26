'use client';
import Image from 'next/image';
import { useRef, useState } from 'react';
import styles from './Tooltip.module.css';
import { usePathname } from 'next/navigation';

const Tooltip = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [showTooltip, setShowTooltip] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);


  const handleMouseEnter = () => {
    if (!iconRef.current) return;

    const iconRect = iconRef.current.getBoundingClientRect();
    const tooltipHeight = 250; // estimated height
    const spaceBelow = window.innerHeight - iconRect.bottom;

    setOpenAbove(spaceBelow < tooltipHeight + 16);
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };
  const isOnOnboarding = typeof pathname === 'string' && pathname.startsWith('/onboarding');
  const tooltipWidth = isOnOnboarding ? 300 : 400;
  return (
    <div
      className={styles.tooltipContainer}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={tooltipRef}
        className={`${styles.tooltip} ${openAbove ? styles.above : styles.below}`}
        style={{
          visibility: showTooltip ? 'visible' : 'hidden',
          opacity: showTooltip ? 1 : 0,
          width: `${tooltipWidth}px`
        }}
      >
        {children}
      </div>
      <span ref={iconRef} className="cursor-pointer">
            <button
                    type="button"
                    aria-label="About company description guidance"
                    aria-describedby="about-company-tooltip"
                    
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: '#0d1c3f',
                    color: '#ffffff',
                    fontWeight: '600',
                    fontSize: '16px',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: '1',
                    cursor: 'pointer',
                    padding: '0',
                    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.25)'
                  }}
                  >
                    ?
                  </button>
      </span>
    </div>
  );
};

export default Tooltip;