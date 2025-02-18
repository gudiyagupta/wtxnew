import Image from 'next/image';
import { useState } from 'react';
import { ALERT_ICON } from 'apps/seller/assets';
// import styles from './Tooltip.module.css'; // Import your CSS file

const Tooltip = ({ text, children }: any) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const handleMouseEnter = () => {
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  return (
    <div className="tooltipContainer position-relative">
      <div
        className="tooltip tooltip-1"
        style={{ visibility: showTooltip ? 'visible' : 'hidden' }}
      >
        {children}
      </div>
      <span onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
        <Image src={ALERT_ICON} height={24} width={24} alt="help" />
      </span>
    </div>
  );
};

export default Tooltip;
