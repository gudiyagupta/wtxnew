'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import {
  SAVE_ADDRESS,
  GET_MY_ADDRESSES,
} from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import {
  AddressFormModal,
  type Address,
} from 'apps/buyer/components/new-rfq/create-gox-rfq';
import styles from './ait-payment-address-card.module.css';

const FALLBACK_VALUE = '-';
const DEFAULT_REROUTE_DISTANCE_MILES = 92;
const DEFAULT_MAX_ALLOWED_REROUTE_MILES = 150;
const DEFAULT_DESCRIPTION =
  'Take over a confirmed Livestock In-Transit order available on the secondary marketplace.';

export type AitPaymentMode = 'INTENT_FEE' | 'FINAL_ESCROW';

export type RequestedDeliveryAddress = {
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  zipCode: string | null;
  latitude: string | null;
  longitude: string | null;
};

export type AitPaymentBreakdownRow = {
  label: string;
  value: string;
  tone?: 'default' | 'credit';
};

type AddressOption = {
  id: string;
  address: RequestedDeliveryAddress;
  distanceMiles: number | null;
};

export type DistanceOverride = {
  loading: boolean;
  distanceMiles: number | null;
  withinAllowedRadius: boolean | null;
};

export interface AitPaymentAddressCardProps {
  mode: AitPaymentMode;
  productImage?: string | null;
  description?: string | null;
  headcountText: string;
  expiresInText: string;
  paymentWindowText?: string;
  paymentWindowUrgent?: boolean;
  paymentWindowExpired?: boolean;
  breakdownTitle: string;
  breakdownRows: AitPaymentBreakdownRow[];
  totalValueText: string;
  totalLabel?: string;
  deliveryAddresses?: RequestedDeliveryAddress[] | null;
  addressPanelTitle?: string;
  addressPanelSubtitle?: string;
  defaultDistanceMiles?: number | null;
  maxAllowedRerouteMiles?: number | null;
  allowAddAddress?: boolean;
  autoSelectFirstAddress?: boolean;
  showDistanceNotice?: boolean;
  showContinueButton?: boolean;
  continueLabel?: string;
  continueDisabled?: boolean;
  distanceOverride?: DistanceOverride | null;
  onAddressSelect?: (address: RequestedDeliveryAddress | null) => void;
  onAddressSaved?: () => void;
  onContinue?: () => void;
}

const toSafeText = (value?: string | null) =>
  typeof value === 'string' ? value.trim() : '';

const toTextWithFallback = (value?: string | null) =>
  toSafeText(value) || FALLBACK_VALUE;

const normalizeAddress = (
  address?: RequestedDeliveryAddress | null
): RequestedDeliveryAddress => ({
  addressLine1: toSafeText(address?.addressLine1) || null,
  addressLine2: toSafeText(address?.addressLine2) || null,
  city: toSafeText(address?.city) || null,
  state: toSafeText(address?.state) || null,
  country: toSafeText(address?.country) || null,
  zipCode: toSafeText(address?.zipCode) || null,
  latitude: toSafeText(address?.latitude) || null,
  longitude: toSafeText(address?.longitude) || null,
});

const formatAddressLine = (address: RequestedDeliveryAddress): string => {
  const line = [
    address.addressLine1,
    address.addressLine2,
    address.city,
    address.state,
    address.country,
    address.zipCode,
  ]
    .map((value) => toSafeText(value))
    .filter(Boolean)
    .join(', ');

  return line || FALLBACK_VALUE;
};

const buildDistanceMessage = (
  distanceMiles: number | null,
  maxAllowedRerouteMiles: number | null
) => {
  const hasDistance =
    distanceMiles !== null &&
    distanceMiles !== undefined &&
    Number.isFinite(distanceMiles);
  const hasAllowedLimit =
    maxAllowedRerouteMiles !== null &&
    maxAllowedRerouteMiles !== undefined &&
    Number.isFinite(maxAllowedRerouteMiles);
  const numericDistance = hasDistance ? Number(distanceMiles) : null;
  const numericAllowed = hasAllowedLimit ? Number(maxAllowedRerouteMiles) : null;

  const firstLine = `Distance from original route: ${
    numericDistance !== null ? `${numericDistance} miles` : FALLBACK_VALUE
  }`;

  if (!hasAllowedLimit || !hasDistance) {
    return {
      isValid: true,
      lines: [firstLine, 'Within allowed reroute radius.'],
    };
  }

  if (
    numericDistance !== null &&
    numericAllowed !== null &&
    numericDistance > numericAllowed
  ) {
    return {
      isValid: false,
      lines: [
        firstLine,
        `Outside allowed reroute radius (${numericAllowed} miles). Please select another address.`,
      ],
    };
  }

  return {
    isValid: true,
    lines: [firstLine, 'Within allowed reroute radius.'],
  };
};

const getContinueLabel = (mode: AitPaymentMode, continueLabel?: string) => {
  if (continueLabel) return continueLabel;
  return mode === 'FINAL_ESCROW'
    ? 'Continue to Final Escrow Payment'
    : 'Continue to Reroute Intent Fee';
};

const AitPaymentAddressCard = ({
  mode,
  productImage,
  description,
  headcountText,
  expiresInText,
  paymentWindowText,
  paymentWindowUrgent,
  paymentWindowExpired,
  breakdownTitle,
  breakdownRows,
  totalValueText,
  totalLabel = 'Total to Pay Now',
  deliveryAddresses,
  addressPanelTitle = 'Select New Delivery Address for Shipment',
  addressPanelSubtitle = 'The shipment will be rerouted to this address if GoX approves the reroute request.',
  defaultDistanceMiles = DEFAULT_REROUTE_DISTANCE_MILES,
  maxAllowedRerouteMiles = DEFAULT_MAX_ALLOWED_REROUTE_MILES,
  allowAddAddress = true,
  autoSelectFirstAddress = true,
  showDistanceNotice = true,
  showContinueButton = true,
  continueLabel,
  continueDisabled = false,
  distanceOverride,
  onAddressSelect,
  onAddressSaved,
  onContinue,
}: AitPaymentAddressCardProps) => {
  const [addMyAddress, { loading: savingAddress }] = useMutation(SAVE_ADDRESS);
  const { refetch: refetchAddresses } = useQuery(GET_MY_ADDRESSES, {
    fetchPolicy: 'cache-only',
    skip: true,
  });
  const pendingSelectLastRef = useRef(false);

  const baseDistance = Number(defaultDistanceMiles);
  const resolvedDefaultDistance =
    defaultDistanceMiles !== null &&
    defaultDistanceMiles !== undefined &&
    Number.isFinite(baseDistance)
      ? baseDistance
      : null;
  const baseLimit = Number(maxAllowedRerouteMiles);
  const resolvedMaxAllowed = Number.isFinite(baseLimit) ? baseLimit : null;

  const computedAddressOptions = useMemo<AddressOption[]>(() => {
    if (!Array.isArray(deliveryAddresses) || deliveryAddresses.length === 0) {
      return [];
    }

    return deliveryAddresses.map((address, index) => ({
      id: `delivery-address-${index}`,
      address: normalizeAddress(address),
      distanceMiles: resolvedDefaultDistance,
    }));
  }, [deliveryAddresses, resolvedDefaultDistance]);

  const [showFullDescription, setShowFullDescription] = useState(false);
  const [addresses, setAddresses] = useState<AddressOption[]>(
    computedAddressOptions
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
   ''
  );
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  useEffect(() => {
    setAddresses(computedAddressOptions);
    if (!autoSelectFirstAddress) return;

    setSelectedAddressId((previousId) => {
      if (computedAddressOptions.some((item) => item.id === previousId)) {
        return previousId;
      }
      if (pendingSelectLastRef.current) {
        pendingSelectLastRef.current = false;
        return (
          computedAddressOptions[computedAddressOptions.length - 1]?.id ||
          computedAddressOptions[0]?.id ||
          ''
        );
      }
      return computedAddressOptions[0]?.id || '';
    });
  }, [computedAddressOptions, autoSelectFirstAddress]);

  const selectedAddress = useMemo(
    () => addresses.find((item) => item.id === selectedAddressId) || null,
    [addresses, selectedAddressId]
  );

  const distanceStatus = useMemo(
    () =>
      buildDistanceMessage(
        selectedAddress?.distanceMiles ?? null,
        resolvedMaxAllowed
      ),
    [selectedAddress?.distanceMiles, resolvedMaxAllowed]
  );

  const content = toSafeText(description) || DEFAULT_DESCRIPTION;
  const shouldTruncate = content.length > 120;
  const renderedDescription =
    shouldTruncate && !showFullDescription
      ? `${content.slice(0, 120)}...`
      : content;

  const handleSaveAddress = async (newAddress: Omit<Address, 'id'>) => {
    const tempId = `custom-address-${Date.now()}`;
    const latitude =
      newAddress.latitude !== undefined && newAddress.latitude !== null
        ? String(newAddress.latitude)
        : null;
    const longitude =
      newAddress.longitude !== undefined && newAddress.longitude !== null
        ? String(newAddress.longitude)
        : null;

    const requestedDeliveryAddress = normalizeAddress({
      addressLine1: newAddress.addressLine1 || null,
      addressLine2: newAddress.addressLine2 || null,
      city: newAddress.city || null,
      state: newAddress.state || null,
      country: newAddress.country || null,
      zipCode: newAddress.zipCode || null,
      latitude,
      longitude,
    });

    // Add to local state immediately for instant feedback
    setAddresses((previous) => [
      ...previous,
      { id: tempId, address: requestedDeliveryAddress, distanceMiles: resolvedDefaultDistance },
    ]);
    setSelectedAddressId(tempId);
    onAddressSelect?.(requestedDeliveryAddress);

    // Save to backend
    try {
      const { data } = await addMyAddress({
        variables: {
          input: {
            addressLableName: newAddress.addressLableName || null,
            addressLine1: newAddress.addressLine1 || null,
            addressLine2: newAddress.addressLine2 || null,
            city: newAddress.city || null,
            state: newAddress.state || null,
            country: newAddress.country || null,
            zipCode: newAddress.zipCode || null,
            contactName: newAddress.contactName || null,
            contactPhone: newAddress.contactPhone || null,
            latitude: newAddress.latitude ?? null,
            longitude: newAddress.longitude ?? null,
            email: newAddress.email || null,
          },
        },
      });

      if (data?.addMyAddress?.success) {
        // Signal parent to refetch getMyAddresses; select the last (newly added) address
        pendingSelectLastRef.current = true;
        onAddressSaved?.();
        await refetchAddresses();
      }
    } catch {
      // Address stays in local state even if save fails
    }
  };

  const activeDistanceStatus = distanceOverride
    ? {
        isValid: distanceOverride.loading ? false : distanceOverride.withinAllowedRadius === true,
        lines: distanceOverride.loading
          ? ['Calculating distance...', '']
          : [
              `Distance from original route: ${
                distanceOverride.distanceMiles !== null && distanceOverride.distanceMiles !== undefined
                  ? `${distanceOverride.distanceMiles} miles`
                  : FALLBACK_VALUE
              }`,
              distanceOverride.withinAllowedRadius
                ? 'Within allowed reroute radius.'
                : 'Outside allowed reroute radius. Please select another address.',
            ],
      }
    : distanceStatus;

  const hasDistanceData =
    (distanceOverride !== null && distanceOverride !== undefined) ||
    (selectedAddress?.distanceMiles !== null && selectedAddress?.distanceMiles !== undefined);
  const shouldDisableContinue =
    continueDisabled ||
    paymentWindowExpired ||
    !selectedAddress ||
    !onContinue ||
    distanceOverride?.loading === true ||
    (hasDistanceData && !activeDistanceStatus.isValid);

  return (
    <div className={styles.wrapper}>
      <div className={styles.layout}>
        <div className={styles.summaryCard}>
          <div className={styles.summaryTop}>
            <span className={styles.inTransitTag}>IN TRANSIT</span>
            <div className={styles.summaryInfo}>
              {productImage ? (
                <img
                  src={productImage}
                  alt="Livestock"
                  className={styles.summaryThumb}
                />
              ) : (
                <div className={styles.summaryThumbFallback}>No Image</div>
              )}
              <div>
                <p className={styles.summaryText}>{renderedDescription}</p>
                {shouldTruncate && (
                  <button
                    type="button"
                    className={styles.seeMore}
                    onClick={() => setShowFullDescription((value) => !value)}
                  >
                    {showFullDescription ? 'See Less' : 'See More'} v
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className={styles.summaryStats}>
            <div>
              <div className={styles.statLabel}>Headcount</div>
              <div className={styles.statValue}>
                {toTextWithFallback(headcountText)}
              </div>
            </div>
            <div>
              <div className={styles.statLabel}>Expires In</div>
              <div className={styles.statValue}>
                {toTextWithFallback(expiresInText)}
              </div>
            </div>
          </div>

          <div className={styles.fees}>
            <div className={styles.feesTitle}>{breakdownTitle}</div>
            {breakdownRows.map((row, index) => (
              <div
                key={`${row.label}-${index}`}
                className={`${styles.feeRow} ${
                  row.tone === 'credit' ? styles.feeRowCredit : ''
                }`}
              >
                <span>{toTextWithFallback(row.label)}</span>
                <span>{toTextWithFallback(row.value)}</span>
              </div>
            ))}
            <hr className={styles.feeDivider} />
            <div className={styles.totalRow}>
              <span>{toTextWithFallback(totalLabel)}</span>
              <span>{toTextWithFallback(totalValueText)}</span>
            </div>
          </div>
        </div>

        <div className={styles.addressPanel}>
          <div className={styles.addressHeader}>
            <div className={styles.addressTitle}>{addressPanelTitle}</div>
            <div className={styles.addressSubtitle}>{addressPanelSubtitle}</div>
          </div>

          <div className={styles.addressList}>
            {addresses.length === 0 ? (
              <div className={styles.emptyAddress}>No delivery address found.</div>
            ) : (
              addresses.map((address) => {
                const checked = selectedAddressId === address.id;
                return (
                  <div className={styles.addressItem} key={address.id}>
                    <label className={styles.addressOption}>
                      <input
                        type="radio"
                        name="livestock-address"
                        value={address.id}
                        className={styles.addressRadio}
                        checked={checked}
                        onChange={() => {
                          setSelectedAddressId(address.id);
                          onAddressSelect?.(address.address);
                        }}
                      />
                      <span>
                        <div className={styles.addressName}>
                          {toTextWithFallback(
                            address.address.addressLine1 || address.address.city
                          )}
                        </div>
                        <div className={styles.addressLine}>
                          {formatAddressLine(address.address)}
                        </div>
                      </span>
                    </label>

                    {checked && showDistanceNotice && (distanceOverride !== null && distanceOverride !== undefined || (address.distanceMiles !== null && address.distanceMiles !== undefined)) && (
                      <div
                        className={
                          distanceOverride?.loading
                            ? styles.distanceNoticeSuccess
                            : activeDistanceStatus.isValid
                            ? styles.distanceNoticeSuccess
                            : styles.distanceNoticeError
                        }
                      >
                        <div>{activeDistanceStatus.lines[0]}</div>
                        {activeDistanceStatus.lines[1] && (
                          <div>{activeDistanceStatus.lines[1]}</div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {allowAddAddress && (
            <button
              type="button"
              className={styles.addAddress}
              onClick={() => setIsAddressModalOpen(true)}
            >
              + Add New Address
            </button>
          )}

          {showContinueButton && (
            <div className={styles.continueWrap}>
              <button
                type="button"
                className={styles.continueButton}
                disabled={shouldDisableContinue}
                onClick={() => onContinue?.()}
              >
                {getContinueLabel(mode, continueLabel)}
              </button>
            </div>
          )}
        </div>
      </div>

      {allowAddAddress && (
        <AddressFormModal
          isOpen={isAddressModalOpen}
          onClose={() => setIsAddressModalOpen(false)}
          onSave={handleSaveAddress}
          loading={savingAddress}
        />
      )}
    </div>
  );
};

export default AitPaymentAddressCard;
