'use client';

import { IconType } from 'react-icons';
import { IoArrowForward, IoCloseOutline, IoCubeOutline } from 'react-icons/io5';
import { TbScaleOutline } from 'react-icons/tb';
import styles from './shipment-type-select-modal.module.css';

export type ShipmentTypeOption = {
  id: string;
  title: string;
  description: string;
  icon?: IconType;
};

export const DEFAULT_SHIPMENT_TYPE_OPTIONS: ShipmentTypeOption[] = [
  {
    id: 'agricultural-goods',
    title: 'Agricultural Goods',
    description: 'Standard agricultural products, crops, and raw farming materials.',
    icon: TbScaleOutline,
  },
  {
    id: 'livestock',
    title: 'Livestock',
    description: 'Live animals requiring special transport conditions and health care.',
    icon: IoArrowForward,
  },
  {
    id: 'general-cargo',
    title: 'General Cargo',
    description: 'Standard packaged goods, processed items, and equipment.',
    icon: IoCubeOutline,
  },
];

const FALLBACK_ICON_BY_TYPE: Record<string, IconType> = {
  'agricultural-goods': TbScaleOutline,
  livestock: IoArrowForward,
  'general-cargo': IoCubeOutline,
};

interface ShipmentTypeSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (shipmentType: ShipmentTypeOption) => void;
  title?: string;
  options?: ShipmentTypeOption[];
}

export const ShipmentTypeSelectModal = ({
  isOpen,
  onClose,
  onSelect,
  title = 'Select Shipment Type',
  options = DEFAULT_SHIPMENT_TYPE_OPTIONS,
}: ShipmentTypeSelectModalProps) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.card}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close shipment type modal"
          >
            <IoCloseOutline size={20} />
          </button>
        </div>

        <div className={styles.options}>
          {options.map((option) => {
            const OptionIcon =
              option.icon || FALLBACK_ICON_BY_TYPE[option.id] || IoCubeOutline;

            return (
              <div key={option.id} className={styles.optionRow}>
                <div className={styles.optionIcon}>
                  <OptionIcon size={21} />
                </div>
                <div className={styles.optionContent}>
                  <h4 className={styles.optionTitle}>{option.title}</h4>
                  <p className={styles.optionDescription}>{option.description}</p>
                </div>
                <button
                  type="button"
                  className={styles.selectButton}
                  onClick={() => onSelect(option)}
                >
                  Select
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};


