'use client';
import Image from 'next/image';
import { useRef, useState, ReactElement, cloneElement } from 'react';
import styles from './Tooltip.module.css';

interface TooltipProps {
  children: React.ReactNode;
  customTrigger?: ReactElement;
}

const Tooltip = ({ children, customTrigger }: TooltipProps) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (!triggerRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipHeight = 250; // estimated height
    const spaceBelow = window.innerHeight - triggerRect.bottom;

    setOpenAbove(spaceBelow < tooltipHeight + 16);
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  return (
    <div
      className={styles.tooltipContainer}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={tooltipRef}
        className={`${styles.tooltip} ${
          openAbove ? styles.above : styles.below
        }`}
        style={{
          display: showTooltip ? 'block' : 'none',
          opacity: showTooltip ? 1 : 0,
        }}
      >
        {children}
      </div>
      {customTrigger ? (
        <div ref={triggerRef} style={{ display: 'inline-block' }}>
          {customTrigger}
        </div>
      ) : (
        <span ref={triggerRef} className="cursor-pointer">
          <Image src="/data/alert.png" height={24} width={24} alt="help" />
        </span>
      )}
    </div>
  );
};

export default Tooltip;
