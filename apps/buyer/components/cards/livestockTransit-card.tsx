'use client';

import { BUYER_SECONDARY_ORDER_VIEWDETAIL } from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import moment from 'moment';
import styles from './livestockTransit-card.module.css';
import { SecondaryMarketItem } from '../secondary-market/types';

const formatStatus = (status?: string) => {
  if (!status) return 'IN TRANSIT';
  return status.replace(/_/g, ' ').toUpperCase();
};

const formatHeadCount = (item: SecondaryMarketItem) => {
  const quantity = item?.quantity || item?.poDetails?.item?.quantity || 0;
  const unit = item?.unit || item?.poDetails?.item?.unit || 'Head';
  const normalizedUnit = `${unit}`.trim();
  return `${quantity} ${normalizedUnit}`;
};

const getLocationLabel = (item: SecondaryMarketItem) => {
  if (item?.locationLabel) {
    return item.locationLabel;
  }

  const locations = [
    item?.poDetails?.farmData?.location,
    item?.poDetails?.pickupAddress,
    item?.buyerDetails?.address,
    item?.poDetails?.buyer?.address,
  ];

  for (const location of locations) {
    if (!location) continue;

    const parts = [location.city, location.state, location.country].filter(Boolean);
    if (parts.length > 0) {
      return parts.join(', ');
    }
  }

  if (Array.isArray(item?.preferredVendorLocations) && item.preferredVendorLocations.length > 0) {
    return item.preferredVendorLocations[0];
  }

  return 'N/A';
};

const getEtaLabel = (item: SecondaryMarketItem) => {
  if (item?.etaLabel) {
    return item.etaLabel;
  }

  const expectedDeliveryDate = item?.poDetails?.expectedDeliveryDate;
  if (expectedDeliveryDate) {
    const deliveryDate = moment(expectedDeliveryDate);
    if (deliveryDate.isValid()) {
      const diffInDays = Math.max(deliveryDate.startOf('day').diff(moment().startOf('day'), 'days'), 0);
      return `${diffInDays} ${diffInDays === 1 ? 'Day' : 'Days'}`;
    }
  }

  const estimatedPreparationTime = item?.estimatedPreparationTime;
  if (typeof estimatedPreparationTime === 'number') {
    return `${estimatedPreparationTime} ${estimatedPreparationTime === 1 ? 'Day' : 'Days'}`;
  }

  return 'N/A';
};

export const LivestockTransitCard = ({ item }: { item: SecondaryMarketItem }) => {
  const isDummyCard = !!item?.isDummy;

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (isDummyCard) {
      event.preventDefault();
      return;
    }

    trackMixpanelEvent(BUYER_SECONDARY_ORDER_VIEWDETAIL, {
      orderId: item?.id,
    });
  };

  const productImage =
    item?.image ||
    item?.poDetails?.item?.image ||
    item?.poDetails?.item?.extraImage?.[0]?.url ||
    item?.buyerDetails?.logo;

  return (
    <a
      className={styles.card}
      href={isDummyCard ? '#' : `/productdetailpage?id=${item?.id}`}
      onClick={handleClick}
    >
      {productImage ? (
        <img
          src={productImage}
          alt={item?.productName || 'Livestock listing'}
          className={styles.backgroundImage}
        />
      ) : null}

      <div className={styles.content}>
        <span className={styles.badge}>
         formatStatus(
                          (
                            item?.statusLabel ||
                            item?.poDetails?.currentLocationStatus ||
                            item?.poDetails?.orderStatus
                          ) ?? undefined
                        )
        </span>

        <div>
          <h3 className={styles.title}>{item?.productName || 'Livestock'}</h3>
          <p className={styles.quantity}>{formatHeadCount(item)}</p>
        </div>

        <div className={styles.divider} />

        <div className={styles.metaRow}>
          <div>
            <span className={styles.metaLabel}>Location</span>
            <span className={styles.metaValue}>{getLocationLabel(item)}</span>
          </div>
          <div>
            <span className={styles.metaLabel}>ETA</span>
            <span className={styles.metaValue}>{getEtaLabel(item)}</span>
          </div>
        </div>
      </div>
    </a>
  );
};
