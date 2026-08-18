'use client';

import { useMemo } from 'react';
import AitPaymentAddressCard, {
  RequestedDeliveryAddress,
  DistanceOverride,
} from 'apps/buyer/components/new-rfq/ai-reroute-rfq/ait-payment-address-card';

type DeliveryAddressInput = {
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  zipCode?: string | null;
  postalCode?: string | null;
  pincode?: string | null;
  phone?: string | null;
  contactName?: string | null;
  latitude?: string | number | null;
  longitude?: string | number | null;
};

type LivestockIntentCheckoutProps = {
  productImage?: string | null;
  description?: string | null;
  headcountText: string;
  expiresInText: string;
  shipmentValueText: string;
  intentFeePercentText: string;
  intentFeeText: string;
  platformFeePercentText: string;
  platformFeeText: string;
  totalToPayNowText: string;
  deliveryAddresses?: DeliveryAddressInput[] | null;
  distanceOverride?: DistanceOverride | null;
  continueLabel?: string;
  continueDisabled?: boolean;
  onAddressSelect?: (address: RequestedDeliveryAddress | null) => void;
  onAddressSaved?: () => void;
  onContinue: () => void;
};

const MAX_ALLOWED_REROUTE_MILES = 150;

const LivestockIntentCheckout = ({
  productImage,
  description,
  headcountText,
  expiresInText,
  shipmentValueText,
  intentFeePercentText,
  intentFeeText,
  platformFeePercentText,
  platformFeeText,
  totalToPayNowText,
  deliveryAddresses,
  distanceOverride,
  continueLabel = 'Continue to Reroute Intent Fee',
  continueDisabled = false,
  onAddressSelect,
  onAddressSaved,
  onContinue,
}: LivestockIntentCheckoutProps) => {
  const mappedDeliveryAddresses = useMemo<RequestedDeliveryAddress[]>(() => {
    if (!Array.isArray(deliveryAddresses) || deliveryAddresses.length === 0) {
      return [];
    }

    return deliveryAddresses.map((address) => ({
      addressLine1: address.addressLine1 || null,
      addressLine2: address.addressLine2 || null,
      city: address.city || null,
      state: address.state || null,
      country: address.country || null,
      zipCode: address.zipCode || address.postalCode || address.pincode || null,
      latitude:
        address.latitude !== undefined && address.latitude !== null
          ? String(address.latitude)
          : null,
      longitude:
        address.longitude !== undefined && address.longitude !== null
          ? String(address.longitude)
          : null,
    }));
  }, [deliveryAddresses]);

  return (
    <AitPaymentAddressCard
      mode="INTENT_FEE"
      productImage={productImage}
      description={description}
      headcountText={headcountText}
      expiresInText={expiresInText}
      breakdownTitle="Intent Fee Breakdown"
      breakdownRows={[
        { label: 'Shipment Value', value: shipmentValueText },
        {
          label: `Intent Fee (${intentFeePercentText})`,
          value: intentFeeText,
        },
        {
          label: `Platform Fee (${platformFeePercentText})`,
          value: platformFeeText,
        },
      ]}
      totalLabel="Total to Pay Now"
      totalValueText={totalToPayNowText}
      deliveryAddresses={mappedDeliveryAddresses}
      defaultDistanceMiles={null}
      maxAllowedRerouteMiles={MAX_ALLOWED_REROUTE_MILES}
      allowAddAddress
      autoSelectFirstAddress={false}
      showDistanceNotice
      showContinueButton
      continueLabel={continueLabel}
      continueDisabled={continueDisabled}
      distanceOverride={distanceOverride}
      onAddressSelect={onAddressSelect}
      onAddressSaved={onAddressSaved}
      onContinue={onContinue}
    />
  );
};

export default LivestockIntentCheckout;
