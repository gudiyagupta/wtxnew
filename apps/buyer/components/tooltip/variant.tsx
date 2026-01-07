import { useState } from 'react';
import { usePathname } from 'next/navigation';
// import styles from './Tooltip.module.css'; // Import your CSS file

const Tooltip = ({ text, children }: any) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const pathname = usePathname();


  return (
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
  );
};

export default Tooltip;
