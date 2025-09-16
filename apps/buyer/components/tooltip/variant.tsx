import Image from 'next/image';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
// import styles from './Tooltip.module.css'; // Import your CSS file

const Tooltip = ({ text, children }: any) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const pathname = usePathname();

  const handleMouseEnter = () => {
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  return (
    <div className="tooltipContainer position-relative">
      <div
        className={`tooltip ${
          pathname.includes('app/rfq/shipment-option')
            ? 'shipmentOption-tooltip'
            : 'tooltip-1'
        } `}
        style={{ visibility: showTooltip ? 'visible' : 'hidden' }}
      >
        {children}
      </div>
      <span onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
        <Image src="/data/alert.png" height={24} width={24} alt="help" />
      </span>
    </div>
  );
};

export default Tooltip;
