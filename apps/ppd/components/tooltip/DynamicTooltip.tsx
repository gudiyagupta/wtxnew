'use client';
import Image from 'next/image';
import { useRef, useState } from 'react';
import styles from './Tooltip.module.css'; 
import { ALERT_ICON } from 'apps/ppd/assets';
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
        <Image src={ALERT_ICON} height={24} width={24} alt="help" />
      </span>
    </div>
  );
};

export default Tooltip;
