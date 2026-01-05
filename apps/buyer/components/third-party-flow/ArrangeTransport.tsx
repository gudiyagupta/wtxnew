'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Bell, ChevronDown } from 'lucide-react';
import { PageHeader } from '@wtx/shared/ui';
import DatePickerField from './DatePickerField';
import TimePickerField from './TimePickerField';
import PackageQuantityControl from './PackageQuantityControl';
import ShippingProviderTable, { ShippingService } from './ShippingProviderTable';
import useShipment from '../../app/app/rfq/shipment-option/useShipment';
import styles from './ArrangeTransport.module.css';

interface Package {
  id: string;
  length: number;
  width: number;
  height: number;
  weight: number;
  quantity: number;
  unit?: string;
}

interface AddressOption {
  id: number;
  name: string;
  label: string;
  address?: string;
}

const ArrangeTransport: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { fedExLogo, DHLlogo, UPSLogo } = useShipment();
  const poId = searchParams.get('ppdPoId') || '';

  // Schedule state
  const [pickupDate, setPickupDate] = useState<Date | null>(null);
  const [fromTime, setFromTime] = useState<Date | null>(null);
  const [toTime, setToTime] = useState<Date | null>(null);
  const [note, setNote] = useState('');

  // Address state
  const [pickupAddress, setPickupAddress] = useState<string>('');
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');

  // Package state
  const [packages, setPackages] = useState<Package[]>([
    {
      id: '1',
      length: 28,
      width: 28,
      height: 28,
      weight: 20,
      quantity: 80,
      unit: 'IN',
    },
    {
      id: '2',
      length: 28,
      width: 28,
      height: 28,
      weight: 20,
      quantity: 80,
      unit: 'IN',
    },
    {
      id: '3',
      length: 28,
      width: 28,
      height: 28,
      weight: 20,
      quantity: 80,
      unit: 'IN',
    },
  ]);

  // Provider selection state
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [selectedService, setSelectedService] = useState<ShippingService | null>(null);

  // Mock address options - replace with actual data from API
  const pickupAddressOptions: AddressOption[] = [
    {
      id: 1,
      name: 'address1',
      label: 'Firm Name 58 Eastport Manor Road Ju...',
      address: '58 Eastport Manor Road, Juneau, United States',
    },
  ];

  const deliveryAddressOptions: AddressOption[] = [
    {
      id: 1,
      name: 'address1',
      label: 'Firm Name 58 Eastport Manor Road Juleau Uni...',
      address: '58 Eastport Manor Road, Juneau, United States',
    },
  ];

  // Mock shipping services - replace with actual data from API
  const fedExServices: ShippingService[] = [
    {
      type: 'Express',
      expectedDelivery: '7-10 days Cost-effective shipping',
      cost: '$200',
      id: 'fedex-express',
    },
    {
      type: 'Standard',
      expectedDelivery: '7-10 days Cost-effective shipping',
      cost: '$200',
      id: 'fedex-standard',
    },
    {
      type: 'Super Fast',
      expectedDelivery: '7-10 days Cost-effective shipping',
      cost: '$200',
      id: 'fedex-super-fast',
    },
    {
      type: 'Relax',
      expectedDelivery: '7-10 days Cost-effective shipping',
      cost: '$200',
      id: 'fedex-relax',
    },
  ];

  const dhlServices: ShippingService[] = [
    {
      type: 'Express',
      expectedDelivery: '7-10 days Cost-effective shipping',
      cost: '$300',
      id: 'dhl-express',
    },
    {
      type: 'Standard',
      expectedDelivery: '7-10 days Cost-effective shipping',
      cost: '$250',
      id: 'dhl-standard',
    },
    {
      type: 'Super Fast',
      expectedDelivery: '7-10 days Cost-effective shipping',
      cost: '$300',
      id: 'dhl-super-fast',
    },
    {
      type: 'Relax',
      expectedDelivery: '7-10 days Cost-effective shipping',
      cost: '$250',
      id: 'dhl-relax',
    },
  ];

  const upsServices: ShippingService[] = [
    {
      type: 'Express',
      expectedDelivery: '7-10 days Cost-effective shipping',
      cost: '$200',
      id: 'ups-express',
    },
    {
      type: 'Standard',
      expectedDelivery: '7-10 days Cost-effective shipping',
      cost: '$200',
      id: 'ups-standard',
    },
    {
      type: 'Super Fast',
      expectedDelivery: '7-10 days Cost-effective shipping',
      cost: '$200',
      id: 'ups-super-fast',
    },
    {
      type: 'Relax',
      expectedDelivery: '7-10 days Cost-effective shipping',
      cost: '$200',
      id: 'ups-relax',
    },
  ];

  // Package quantity handlers
  const handleQuantityChange = (packageId: string, delta: number) => {
    setPackages((prev) =>
      prev.map((pkg) =>
        pkg.id === packageId
          ? { ...pkg, quantity: Math.max(0, pkg.quantity + delta) }
          : pkg
      )
    );
  };

  // Provider selection handlers
  const handleProviderSelect = (provider: string, service: ShippingService) => {
    setSelectedProvider(provider);
    setSelectedService(service);
  };

  const handleViewRateList = (provider: string, service: ShippingService) => {
    // TODO: Implement view rate list functionality
    console.log('View rate list for', provider, service);
  };

  // Get quotes handler
  const handleGetQuotes = () => {
    // TODO: Implement get quotes functionality
    console.log('Get quotes', {
      pickupDate,
      fromTime,
      toTime,
      note,
      pickupAddress,
      deliveryAddress,
      packages,
    });
  };

  // Calculate total boxes
  const totalBoxes = packages.reduce((sum, pkg) => sum + pkg.quantity, 0);

  // Header right content
  const headerRightContent = (
    <div className={styles.headerRightContent}>
      <span className={styles.languageSelector}>ENG</span>
      <button
        type="button"
        className={styles.bellButton}
        aria-label="Notifications"
      >
        <Bell size={20} />
      </button>
    </div>
  );

  return (
    <div className={styles.container}>
      <PageHeader
        title={`Arrange Transport ${poId ? `PO${poId.slice(-8)}` : ''}`}
        onBack={() => router.back()}
        rightContent={headerRightContent}
      />

      <div className={styles.content}>
        {/* Schedule Time and Date Section */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Schedule Time and date</h2>
          <div className={styles.scheduleGrid}>
            <div className={styles.datePickerWrapper}>
              <label className={styles.fieldLabel}>
                Pickup Date <span className="text-danger">*</span>
              </label>
              <DatePickerField
                selected={pickupDate}
                onChange={setPickupDate}
                placeholder="DDMMYY"
              />
            </div>
            <div className={styles.timeRangeContainer}>
              <label className={styles.fieldLabel}>Time Range</label>
              <div className={styles.timeRangeBox}>
                <div className={styles.timeRangeLabel}>
                  Time Range
                </div>
                <div className={styles.timeRangeDivider}></div>
                <div className={styles.timeRangeField}>
                  <TimePickerField
                    selected={fromTime}
                    onChange={setFromTime}
                    placeholder="From time"
                    isInline={true}
                  />
                </div>
                <div className={styles.timeRangeDivider}></div>
                <div className={styles.timeRangeField}>
                  <TimePickerField
                    selected={toTime}
                    onChange={setToTime}
                    placeholder="To time"
                    isInline={true}
                  />
                </div>
              </div>
            </div>
            <div className={styles.noteContainer}>
              <label className={styles.fieldLabel} htmlFor="note">
                Add Note
              </label>
              <textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add note"
                className={styles.noteInput}
                rows={3}
              />
            </div>
          </div>
        </section>

        {/* Pickup & Delivery Details Section */}
        <section className={styles.section}>
          <div className={styles.addressBox}>
            <div className={styles.addressSection}>
              <div className={styles.addressTitle}>Pickup Details</div>
              <div className={styles.addressContent}>
                <span className={styles.addressText}>
                  {pickupAddressOptions.find(opt => opt.name === pickupAddress)?.label || 
                   pickupAddressOptions[0]?.label || 
                   'Firm Name 58 Eastport Manor Road Ju...'}
                </span>
                <ChevronDown size={16} className={styles.chevronIcon} />
              </div>
            </div>
            <div className={styles.addressDivider}></div>
            <div className={styles.addressSection}>
              <div className={styles.addressTitle}>Delivery Details</div>
              <div className={styles.addressContent}>
                <span className={styles.addressText}>
                  {deliveryAddressOptions.find(opt => opt.name === deliveryAddress)?.label || 
                   deliveryAddressOptions[0]?.label || 
                   'Firm Name 58 Eastport Manor Road Juleau Uni...'}
                </span>
                <ChevronDown size={16} className={styles.chevronIcon} />
              </div>
            </div>
          </div>
        </section>

        {/* Choose Delivery Items Section */}
        <section className={styles.section}>
          <div className={styles.deliveryItemsHeader}>
            <h2 className={styles.sectionTitle}>Choose Delivery Items</h2>
            <div className={styles.packageInfo}>
              <span>Package Type 03</span>
              <span className={styles.packageInfoSeparator}>|</span>
              <span>No. of Boxes {totalBoxes}</span>
            </div>
          </div>
          <div className={styles.packagesList}>
            {packages.map((pkg, index) => (
              <div key={pkg.id} className={styles.packageItem}>
                <div className={styles.packageDetails}>
                  <div className={styles.packageName}>Package {index + 1}</div>
                  <div className={styles.packageSpecs}>
                    Length {pkg.length}
                    {pkg.unit}, Width {pkg.width}
                    {pkg.unit}, Height {pkg.height}
                    {pkg.unit}, Weight {pkg.weight} Per box
                  </div>
                </div>
                <PackageQuantityControl
                  quantity={pkg.quantity}
                  onDecrease={() => handleQuantityChange(pkg.id, -1)}
                  onIncrease={() => handleQuantityChange(pkg.id, 1)}
                  min={0}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={handleGetQuotes}
            className={styles.getQuotesButton}
          >
            Get quotes
          </button>
        </section>

        {/* Choose Providers and Package Section */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Choose Providers and Package</h2>
          <div className={styles.providersContainer}>
            <ShippingProviderTable
              providerName="FedEx"
              providerLogo={fedExLogo}
              services={fedExServices}
              onSelect={handleProviderSelect}
              onViewRateList={handleViewRateList}
              selectedServiceId={selectedService?.id}
            />
            <ShippingProviderTable
              providerName="DHL"
              providerLogo={DHLlogo}
              services={dhlServices}
              onSelect={handleProviderSelect}
              onViewRateList={handleViewRateList}
              selectedServiceId={selectedService?.id}
            />
            <ShippingProviderTable
              providerName="UPS"
              providerLogo={UPSLogo}
              services={upsServices}
              onSelect={handleProviderSelect}
              onViewRateList={handleViewRateList}
              selectedServiceId={selectedService?.id}
            />
          </div>
        </section>
      </div>
    </div>
  );
};

export default ArrangeTransport;

