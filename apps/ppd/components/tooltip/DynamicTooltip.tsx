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
  const [horizontalOffset, setHorizontalOffset] = useState(0);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);

  const isOnOnboarding = typeof pathname === 'string' && pathname.startsWith('/onboarding');
  const tooltipWidth = isOnOnboarding ? 300 : 400;

  const handleMouseEnter = () => {
    if (!iconRef.current) return;

    const iconRect = iconRef.current.getBoundingClientRect();
    const tooltipHeight = 250; // estimated height
    const spaceBelow = window.innerHeight - iconRect.bottom;
    const overflowRight = iconRect.right + tooltipWidth + 16 - window.innerWidth;

    setOpenAbove(spaceBelow < tooltipHeight + 16);
    setHorizontalOffset(
      overflowRight > 0 && iconRect.left > 32
        ? -Math.min(overflowRight, iconRect.left - 32)
        : 0
    );
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
    setHorizontalOffset(0);
  };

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
          width: `${tooltipWidth}px`,
          transform: `translateX(${horizontalOffset}px)`,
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
