'use client';

import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { NFTCard } from 'apps/buyer/components/nft-card/NftCard';
import { useQuery, useMutation } from '@apollo/client';
import { GET_ORDER_DETAIL } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { CREATE_SECONDARY_ORDER } from 'apps/buyer/graphql/queries/listing';
import { TransportDetailsCard, AdditionalNotesSummaryCard, PageHeader, Badge } from '@wtx/shared/ui';
import CenteredLoader from 'apps/buyer/components/loader/CenteredLoader';
import toast from 'react-hot-toast';
import moment from 'moment';
import styles from './list-secondary.module.css';
import { NO_IMG_ICON } from 'apps/buyer/assets';

export default function ListSecondaryPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params?.id as string;

  const [actualCost, setActualCost] = useState('');
  const [preparationTime, setPreparationTime] = useState('');
  const [expiresIn, setExpiresIn] = useState('5');
  const [listedPrice, setListedPrice] = useState('');
  const [description, setDescription] = useState('');
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [showExpiresDropdown, setShowExpiresDropdown] = useState(false);
  const [showAlreadyListedModal, setShowAlreadyListedModal] = useState(false);

  // Fetch order details
  const { data, loading } = useQuery(GET_ORDER_DETAIL, {
    variables: { getOrderId: orderId },
    skip: !orderId,
    fetchPolicy: 'network-only',
  });

  const orderData = data?.getOrder?.data;
  const isCurrentlyListed = !!orderData?.isCurrentlyListed;
  // Show "already listed" popup if the order is already on the secondary market
  useEffect(() => {
    if (orderData?.isCurrentlyListed) {
      setShowAlreadyListedModal(true);
    }
  }, [orderData?.isCurrentlyListed]);
  // Populate actual cost and preparation time when data is loaded (this is read-only, from order)
  useEffect(() => {
    if (orderData) {
      setActualCost(orderData?.total?.toString() || '0');
      
      // Extract estimateTime from quoteData
      let estimateTime = null;
      if (orderData?.quoteData) {
        try {
          // quoteData might be a JSON string, so try parsing it
          const quoteDataParsed = typeof orderData.quoteData === 'string' 
            ? JSON.parse(orderData.quoteData) 
            : orderData.quoteData;
          
          // estimateTime is an array, get the first value
          if (quoteDataParsed?.estimateTime && Array.isArray(quoteDataParsed.estimateTime) && quoteDataParsed.estimateTime.length > 0) {
            estimateTime = quoteDataParsed.estimateTime[0];
          }
        } catch (error) {
          console.error('Error parsing quoteData:', error);
        }
      }
      
      if (estimateTime) {
        setPreparationTime(estimateTime.toString());
      }

      // Extract expiryDate from productData.attributes.expiryDate and calculate days until expiry
      if (orderData?.productData?.attributes?.expiryDate) {
        try {
          const expiryDateValue = moment(orderData.productData.attributes.expiryDate);
          const now = moment();
          const daysUntilExpiry = expiryDateValue.diff(now, 'days');
          
          // Set the days until expiry
          if (daysUntilExpiry > 0) {
            setExpiresIn(daysUntilExpiry.toString());
          } else {
            setExpiresIn('0');
          }
        } catch (error) {
          console.error('Error calculating expiry date:', error);
        }
      }
    }
  }, [orderData]);

  // Extract data from order
  const productName = orderData?.item?.name || 'N/A';
  const quantity = orderData?.item?.quantity || 0;
  const unit = orderData?.item?.unit || '';
  const poId = orderData?.sellerPo?.poId || orderData?.id || 'N/A';
  const rfqRaisedDate = orderData?.createdAt || '';
  const qtyForQuote = `${quantity} ${unit}`;
  const integrityTrackerRequired = orderData?.integrityTracker ? 'Yes' : 'No';

  const isLivestockProduct =
    String(
      orderData?.productData?.attributes?.productType ||
      orderData?.livestockData?.productSummary?.productType ||
      orderData?.livestockData?.attributes?.productType ||
      ''
    )
      .trim()
      .toLowerCase() === 'livestock';
  const secondaryProductType = isLivestockProduct
    ? 'Livestock'
    : 'Agricultural';
  const postPublishRedirectPath =
    secondaryProductType === 'Livestock'
      ? '/app/orders/livestock-intransit'
      : '/app/orders?marketplace=resale';

  const inTransitOrder =
    Array.isArray(orderData?.transxOrderDetails) &&
    orderData.transxOrderDetails.length > 0
      ? orderData.transxOrderDetails.find(
        (detail: any) =>
          String(detail?.orderStatus || '').toUpperCase() === 'IN_TRANSIT'
      ) || orderData.transxOrderDetails[0]
      : null;
  const isInTransitOrder =
    String(inTransitOrder?.orderStatus || orderData?.orderStatus || '')
      .trim()
      .toUpperCase() === 'IN_TRANSIT';

  const livestockHeadcount =
    orderData?.livestockData?.shipmentDetails?.headcount ??
    orderData?.livestockData?.attributes?.headcount ??
    orderData?.item?.quantity ??
    null;
  const livestockBreed =
    orderData?.livestockData?.shipmentDetails?.breed ||
    orderData?.livestockData?.attributes?.breed ||
    orderData?.subcategoryName ||
    orderData?.item?.subCategoryName ||
    'N/A';
  const livestockHeadcountText =
    livestockHeadcount === null || livestockHeadcount === undefined || livestockHeadcount === ''
      ? 'N/A'
      : `${livestockHeadcount} Head`;
  const livestockDetailsSummary = `${livestockHeadcountText} | ${livestockBreed}`;
  const livestockType =
    orderData?.livestockData?.shipmentDetails?.animalType ||
    orderData?.livestockData?.attributes?.animalType ||
    orderData?.livestockData?.attributes?.species ||
    productName ||
    'N/A';
  const livestockAverageWeight =
    orderData?.livestockData?.productSummary?.averageWeightKg ??
    orderData?.livestockData?.attributes?.averageWeightKg ??
    'N/A';
  const livestockAverageWeightText =
    livestockAverageWeight === 'N/A'
      ? 'N/A'
      : `${livestockAverageWeight} kg`;
  const livestockAgeValue =
    orderData?.livestockData?.attributes?.age ||
    orderData?.livestockData?.productSummary?.age ||
    '';
  const livestockAgeUnit =
    orderData?.livestockData?.attributes?.ageUnit ||
    orderData?.livestockData?.productSummary?.ageUnit ||
    '';
  const livestockAge =
    livestockAgeValue && livestockAgeUnit
      ? `${livestockAgeValue} ${livestockAgeUnit}`
      : livestockAgeValue || 'N/A';
  const livestockGender =
    orderData?.livestockData?.attributes?.gender ||
    orderData?.livestockData?.productSummary?.gender ||
    'N/A';  
  // Seller data
  const sellerName = orderData?.seller?.businessName || 'N/A';
  const sellerRating = orderData?.averageRating || 0;
  const sellerImage = orderData?.item?.image || NO_IMG_ICON;
  const joinedDate =
    orderData?.seller?.joinedWorldtradexDate ||
    orderData?.seller?.createdAt ||
    orderData?.buyer?.joinedWorldtradexDate ||
    orderData?.buyer?.createdAt ||
    '';
  const joinedDateLabel = joinedDate && moment(joinedDate).isValid()
    ? moment(joinedDate).format('DD MMM YYYY')
    : 'N/A';
  const businessType =
    orderData?.seller?.businessType ||
    orderData?.buyer?.businessType ||
    'N/A';

  // Check if order is active based on expiry date
  const isActive = parseInt(expiresIn) > 0;

  // Get location from current in-transit pickup if available
  const locationSource = inTransitOrder?.pickupAddress || orderData?.pickupAddress;
  const locationParts = [locationSource?.country, locationSource?.state].filter(Boolean);
  const locationText = locationParts.length > 0 ? locationParts.join(' ') : null;

  // Package dimensions for TransportDetailsCard (mirrors active-order/[id] pattern)
  const dimensionKeys: { key: string; type: string }[] = [
    { key: 'boxDimensions', type: 'Box' },
    { key: 'bagDimensions', type: 'Bag' },
    { key: 'barrelDimensions', type: 'Barrel' },
    { key: 'containerDimensions', type: 'Container' },
  ];
  const rawPackageData: Record<string, unknown>[] = orderData?.packageData || [];
  const deliveryPackageData = rawPackageData.flatMap((pkg: Record<string, unknown>) => {
    const expanded = dimensionKeys
      .filter(({ key }) => pkg[key] && typeof pkg[key] === 'object' && Object.keys(pkg[key] as object).length > 0)
      .map(({ key, type }) => ({ ...pkg, packageType: type, [key]: pkg[key] }));
    return expanded.length > 0 ? expanded : [pkg];
  });

  // Tracker data
  const trackerData = orderData?.integrityTracker && orderData?.trackerData ? {
    trackerRequired: orderData.trackerData.trackerRequired?.toString() || '0',
    trackerCost: orderData.trackerData.trackerCost?.toString() || '0',
  } : null;

  // Pickup address
  const pickupAddress = orderData?.pickupAddress ? {
    firmName: orderData.farmData?.farmName || orderData.seller?.businessName || '',
    addressLine1: orderData.pickupAddress.addressLine1 || '',
    addressLine2: orderData.pickupAddress.addressLine2 || '',
    city: orderData.pickupAddress.city || '',
    state: orderData.pickupAddress.state || '',
    country: orderData.pickupAddress.country || '',
    zipCode: orderData.pickupAddress.postalCode || orderData.pickupAddress.pincode || '',
    contactPerson: orderData.pickupAddress.assignedDriverName || '',
    phoneNumber: orderData.pickupAddress.phone || '',
  } : null;

  // Delivery address (prefer materialsDeliveryAddress, fallback to first deliveryAddress entry)
  const deliveryAddressSource =
    orderData?.materialsDeliveryAddress ||
    (Array.isArray(orderData?.deliveryAddress) ? orderData.deliveryAddress[0] : null) ||
    (Array.isArray(inTransitOrder?.deliveryAddress) ? inTransitOrder.deliveryAddress[0] : null);

  const deliveryAddress = deliveryAddressSource
    ? {
      firmName: orderData.buyer?.fullName || '',
      addressLine1: deliveryAddressSource.addressLine1 || '',
      addressLine2: deliveryAddressSource.addressLine2 || '',
      city: deliveryAddressSource.city || '',
      state: deliveryAddressSource.state || '',
      country: deliveryAddressSource.country || '',
      zipCode:
        deliveryAddressSource.zipCode ||
        deliveryAddressSource.postalCode ||
        deliveryAddressSource.pincode ||
        '',
      contactPerson: orderData.buyer?.fullName || deliveryAddressSource.contactName || '',
      phoneNumber: orderData.buyer?.phone || deliveryAddressSource.contactPhone || '',
    }
    : null;

  const transitPickupAddress = inTransitOrder?.pickupAddress || orderData?.pickupAddress;
  const transitDeliveryAddress =
    (Array.isArray(inTransitOrder?.deliveryAddress) ? inTransitOrder.deliveryAddress[0] : null) ||
    (Array.isArray(orderData?.deliveryAddress) ? orderData.deliveryAddress[0] : null);

  const currentLocationLabel = [
    transitPickupAddress?.city,
    transitPickupAddress?.state,
    transitPickupAddress?.country,
  ]
    .filter(Boolean)
    .join(', ') || 'N/A';

  const originalRouteLabel = (() => {
    const source = transitPickupAddress?.state || transitPickupAddress?.city;
    const destination =
      transitDeliveryAddress?.state || transitDeliveryAddress?.city;
    if (source && destination) return `${source} -> ${destination}`;
    return source || destination || 'N/A';
  })();

  const estimatedArrivalLabel = (() => {
    const expected = inTransitOrder?.expectedDeliveryDate || orderData?.expectedDeliveryDate;
    if (!expected) return 'N/A';
    const expectedMoment = moment(expected);
    if (!expectedMoment.isValid()) return 'N/A';
    const diff = Math.max(expectedMoment.startOf('day').diff(moment().startOf('day'), 'days'), 0);
    return `${diff} ${diff === 1 ? 'Day' : 'Days'}`;
  })();

  const allowedRouteRadiusLabel = (() => {
    const radius =
      inTransitOrder?.allowedRerouteRadius ||
      inTransitOrder?.rerouteRadius ||
      orderData?.livestockData?.shipmentDetails?.allowedRerouteRadius ||
      orderData?.livestockData?.attributes?.allowedRerouteRadius ||
      orderData?.livestockData?.attributes?.rerouteRadius;
    if (radius === undefined || radius === null || radius === '') return '150 Miles';
    return `${radius} Miles`;
  })();

  const originFarmName =
    orderData?.farmData?.farmName ||
    orderData?.livestockData?.productSummary?.farmName ||
    'N/A';
  const originFarmAddress = [
    orderData?.farmData?.location?.addressLine1,
    orderData?.farmData?.location?.city,
    orderData?.farmData?.location?.state,
    orderData?.farmData?.location?.zipCode,
    orderData?.farmData?.location?.country,
  ]
    .filter(Boolean)
    .join(', ');

  const transitContactName =
    inTransitOrder?.assignedDriver ||
    inTransitOrder?.transx?.businessName ||
    orderData?.transxOrders?.[0]?.transx?.businessName ||
    'N/A';
  const transitContactPhone =
    inTransitOrder?.assignedDriverContactNumber ||
    inTransitOrder?.transx?.phone ||
    orderData?.transxOrders?.[0]?.transx?.phone ||
    '';

  const shipmentView = {
    currentLocation: currentLocationLabel !== 'N/A' ? currentLocationLabel : 'Location pending',
    originalRoute: originalRouteLabel !== 'N/A' ? originalRouteLabel : 'Route pending',
    estimatedArrival: estimatedArrivalLabel !== 'N/A' ? estimatedArrivalLabel : 'ETA pending',
    allowedRouteRadius: allowedRouteRadiusLabel || '150 Miles',
    originFarmName: originFarmName !== 'N/A' ? originFarmName : 'Farm Name pending',
    originFarmAddress: originFarmAddress || 'Address pending',
    contactName: transitContactName !== 'N/A' ? transitContactName : 'Contact pending',
    contactPhone: transitContactPhone || 'Phone pending',
    mapLabel: currentLocationLabel !== 'N/A' ? currentLocationLabel : 'Location pending',
  };

  // Additional notes
  const notes = orderData?.notes || '';

  // Create secondary order mutation
  const [createSecondaryOrder, { loading: publishing }] = useMutation(CREATE_SECONDARY_ORDER);

  const handlePublish = async () => {
    if (!agreeToTerms) {
      toast.error('Please agree to Terms and Conditions');
      return;
    }

    if (!listedPrice || parseFloat(listedPrice) <= 0) {
      toast.error('Please enter a valid listing price');
      return;
    }

    if (!description || description.trim() === '') {
      toast.error('Please enter a listing description');
      return;
    }

    const toastId = toast.loading('Publishing...');

    try {
      const input = {
        orderType: 'FIXED_PRICE',
        orderId: orderId,
        productName: productName,
        productType: secondaryProductType,
        fixedPriceDetails: {
          price: parseFloat(listedPrice),
        },
        description: description.trim(),
      };

      const response = await createSecondaryOrder({
        variables: { input },
      });

      if (response.data?.createSecondaryOrder?.success) {
        toast.success(response.data?.createSecondaryOrder?.message || 'Listing published successfully!', { id: toastId });
        window.localStorage.setItem('showSecondaryOrderSuccess', '1');
        setTimeout(() => {
          router.push(postPublishRedirectPath);
        }, 1500);
      } else {
        toast.error(response.data?.createSecondaryOrder?.message || 'Failed to publish listing', { id: toastId });
      }
    } catch (error: any) {
      toast.error(error.message || 'An error occurred while publishing the listing', { id: toastId });
      console.error('Error publishing listing:', error);
    }
  };

  if (loading) {
    return <CenteredLoader size="lg" minHeight="60vh" />;
  }

  if (!orderData) {
    return (
      <div className={styles.container}>
        <div className="text-center py-5">
          <h3>Order not found</h3>
          <button className='btn btn-outline-secondary btn-sm' onClick={() => router.back()}>Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <PageHeader
        title={productName}
        onBack={() => router.back()}
      />

      <div className={styles.card}>
        {/* Header */}
        <h1 className={styles.title}>List on Secondary Marketplace</h1>

        {/* Listing Details Section */}
        <div className={styles.listingDetails}>
          <div className={styles.detailItem}>
            <label className={styles.detailLabel}>Your Actual Cost</label>
            <div className={styles.detailValue}>${actualCost}</div>
          </div>
          <div className={styles.detailItem}>
            <label className={styles.detailLabel}>Estimated Preparation Time</label>
            <div className={styles.detailValue}>{preparationTime} Days</div>
          </div>
          <div className={styles.detailItem}>
            <label className={styles.detailLabel}>Expires In</label>
            <div className={styles.detailValueContainer}>
              <div className={styles.detailValue}>{expiresIn} Days</div>
              {/* <button
                className={styles.dropdownButton}
                onClick={() => setShowExpiresDropdown(!showExpiresDropdown)}
              >
                <ChevronDown size={16} />
              </button> */}
            </div>
          </div>
          <div className={styles.detailItem}>
            <label className={styles.detailLabel}>Listing Price</label>
            <div className={styles.detailValueContainer}>
              <span className={styles.currencySymbol}>$</span>
              <input
                type="number"
                className={styles.detailValueInput}
                placeholder="0.00"
                value={listedPrice}
                onChange={(e) => setListedPrice(e.target.value)}
                min="0"
                step="0.01"
              />
            </div>
          </div>
        </div>

        {/* Listing Description Section */}
        <div className={styles.descriptionSection}>
          <label className={styles.descriptionLabel}>Listing Description</label>
          <textarea
            className={styles.descriptionTextarea}
            placeholder="Type here"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={6}
          />
        </div>

        {/* Action Section */}
        <div className={styles.actionSection}>
          {!isCurrentlyListed && (
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={agreeToTerms}
                onChange={(e) => setAgreeToTerms(e.target.checked)}
                className={styles.checkbox}
              />
              <span>I Agree with Terms and Conditions</span>
            </label>
          )}
          {isCurrentlyListed ? (
            <button
              className={styles.publishButton}
              style={{ backgroundColor: '#6b7280', cursor: 'not-allowed' }}
              onClick={() => setShowAlreadyListedModal(true)}
              disabled
            >
              Already Listed
            </button>
          ) : (
            <button
              className={styles.publishButton}
              onClick={handlePublish}
              disabled={!agreeToTerms || publishing || !listedPrice || !description.trim()}
            >
              {publishing ? 'Publishing...' : 'Publish Listing'}
            </button>
          )}
        </div>
      </div>

      {/* Badges outside the card */}
      <div className={styles.badgeContainer}>
        {isActive && (
          <Badge variant="active">Active</Badge>
        )}
        {locationText && (
          <Badge>{locationText}</Badge>
        )}
      </div>
      {/* Product Info and Order Details Section */}
      <div className={styles.productInfoSection}>
        {/* Left Side - NFT Card */}
        <div className={styles.nftCardContainer}>
          <NFTCard
            size="secondary-market"
            id={orderId}
            name={productName}
            quantity={quantity}
            unit={unit}
            productImage={orderData?.item?.image}
          />
        </div>

        {/* Right Side - Seller Info and Order Details */}
        <div className={styles.rightSection}>
          {/* Seller Information */}
          <div className={styles.sellerInfoSection}>
            <div className={styles.sellerHeader}>
              <img
                src={sellerImage}
                alt={sellerName}
                className={styles.sellerAvatar}
              />
              <div className={styles.sellerDetails}>
                <h3 className={styles.sellerName}>{sellerName}</h3>
                {sellerRating > 0 && (
                  <div className={styles.ratingContainer}>
                    <span className={styles.ratingValue}>{sellerRating}</span>
                    <div className={styles.stars}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={16}
                          fill={i < Math.floor(sellerRating) ? '#FFB800' : 'none'}
                          color={i < Math.floor(sellerRating) ? '#FFB800' : '#E5E7EB'}
                          style={{ marginRight: '2px' }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className={styles.sellerMeta}>
                <span className={styles.metaText}>
                  Joined World TradeX {joinedDateLabel}
                </span>
                <span className={styles.metaText}>Business Type: {businessType}</span>
              </div>
            </div>
          </div>

          {/* Order Details */}
          <div className={styles.orderDetailsSection}>
            <div className={styles.orderDetailsGrid}>
              <div className={styles.orderDetailRow}>
                <div className={styles.orderDetailItem}>
                  <span className={styles.orderDetailLabel}>PO ID</span>
                  <span className={styles.orderDetailValue}>{poId}</span>
                </div>
                <div className={styles.orderDetailItem}>
                  <span className={styles.orderDetailLabel}>Qty for quote</span>
                  <span className={styles.orderDetailValue}>{qtyForQuote}</span>
                </div>
              </div>
              <div className={styles.orderDetailRow}>
                <div className={styles.orderDetailItem}>
                  <span className={styles.orderDetailLabel}>Product Name</span>
                  <span className={styles.orderDetailValue}>{productName}</span>
                </div>
                <div className={styles.orderDetailItem}>
                  <span className={styles.orderDetailLabel}>Integrity Tracker Required</span>
                  <span className={styles.orderDetailValue}>{integrityTrackerRequired}</span>
                </div>
              </div>
              <div className={styles.orderDetailRow}>
                <div className={styles.orderDetailItem}>
                  <span className={styles.orderDetailLabel}>RFQ Raised Date</span>
                  <span className={styles.orderDetailValue}>
                    {moment(rfqRaisedDate).format('MM/DD/YYYY, HH:mm')}
                  </span>
                </div>
                <div className={styles.orderDetailItem}></div>
              </div>
              {isLivestockProduct && (
                <div className={styles.orderDetailRow}>
                  <div className={styles.orderDetailItem}>
                    <span className={styles.orderDetailLabel}>Livestock Details</span>
                    <span className={styles.orderDetailValue}>{livestockDetailsSummary}</span>
                  </div>
                  <div className={styles.orderDetailItem}></div>
                </div>
              )}
              {isLivestockProduct && (
                <>
                  <div className={styles.orderDetailRow}>
                    <div className={styles.orderDetailItem}>
                      <span className={styles.orderDetailLabel}>Livestock Type</span>
                      <span className={styles.orderDetailValue}>{livestockType}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <span className={styles.orderDetailLabel}>Average Weight</span>
                      <span className={styles.orderDetailValue}>{livestockAverageWeightText}</span>
                    </div>
                  </div>
                  <div className={styles.orderDetailRow}>
                    <div className={styles.orderDetailItem}>
                      <span className={styles.orderDetailLabel}>Breed</span>
                      <span className={styles.orderDetailValue}>{livestockBreed}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <span className={styles.orderDetailLabel}>Age</span>
                      <span className={styles.orderDetailValue}>{livestockAge}</span>
                    </div>
                  </div>
                  <div className={styles.orderDetailRow}>
                    <div className={styles.orderDetailItem}>
                      <span className={styles.orderDetailLabel}>Headcount</span>
                      <span className={styles.orderDetailValue}>{livestockHeadcountText}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <span className={styles.orderDetailLabel}>Gender</span>
                      <span className={styles.orderDetailValue}>{livestockGender}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Transport Details Card */}
      {isLivestockProduct && (
        <div className={styles.shipmentCard}>
          <div className={styles.shipmentHeader}>
            <span>Livestock Shipment Details</span>
            <span className={styles.shipmentAitBadge}>AIT Enabled - In-Transit Resale Allowed</span>
          </div>
          <div className={styles.shipmentBody}>
            <div className={styles.shipmentColumn}>
              <div className={styles.shipmentRow}>
                <span className={styles.shipmentLabel}>Current Location</span>
                <span className={styles.shipmentValue}>{shipmentView.currentLocation}</span>
              </div>
              <div className={styles.shipmentRow}>
                <span className={styles.shipmentLabel}>Original Route</span>
                <span className={styles.shipmentValue}>{shipmentView.originalRoute}</span>
              </div>
              <div className={styles.shipmentRow}>
                <span className={styles.shipmentLabel}>Estimated Arrival</span>
                <span className={styles.shipmentValue}>{shipmentView.estimatedArrival}</span>
              </div>
              <div className={styles.shipmentRow}>
                <span className={styles.shipmentLabel}>Allowed Route Radius</span>
                <span className={styles.shipmentValue}>{shipmentView.allowedRouteRadius}</span>
              </div>
              <div className={styles.shipmentMapSection}>
                <div className={styles.shipmentMapTitle}>Current Shipment Location</div>
                <div className={styles.shipmentMapPlaceholder}>
                  <span className={styles.shipmentMapChip}>{shipmentView.mapLabel}</span>
                </div>
              </div>
            </div>
            <div className={styles.shipmentColumn}>
              <div className={styles.shipmentRow}>
                <span className={styles.shipmentLabel}>Origin Farm</span>
                <span className={styles.shipmentValue}>{shipmentView.originFarmName}</span>
              </div>
              <div className={styles.shipmentAddress}>{shipmentView.originFarmAddress}</div>
              <div className={styles.shipmentContact}>{shipmentView.contactName}</div>
              <div className={styles.shipmentPhone}>{shipmentView.contactPhone}</div>
            </div>
          </div>
        </div>
      )}

      {/* Transport Details Card */}
      {(deliveryPackageData.length > 0 || pickupAddress || trackerData) &&
        !(isLivestockProduct && isInTransitOrder) && (
        <div className="mt-4">
          <TransportDetailsCard
            packages={deliveryPackageData}
            trackerData={trackerData}
            pickupAddress={pickupAddress}
            deliveryAddress={deliveryAddress}
            pickupAddressTitle={
              isLivestockProduct
                ? 'Delivery Address'
                : 'Pickup Address for final delivery'
            }
            hidePreparationAddress={true}
            integrityTracker={orderData?.integrityTracker}
            farmName={orderData?.farmData?.farmName}
            isLivestockProduct={isLivestockProduct}
            livestockData={orderData?.livestockData}
          />
        </div>
      )}

      {/* Additional Notes Card */}
      {notes && (
        <div className="mt-4">
          <AdditionalNotesSummaryCard
            notes={notes || 'N/A'}
            hideFooter={true}
          />
        </div>
      )}
       {showAlreadyListedModal && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '16px',
          }}
          onClick={() => setShowAlreadyListedModal(false)}
        >
          <div
            style={{
              background: '#fff', borderRadius: '12px', padding: '32px 28px',
              maxWidth: '420px', width: '100%', textAlign: 'center',
              boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              width: '56px', height: '56px', borderRadius: '50%',
              backgroundColor: '#fef3c7', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                  stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', marginBottom: '8px' }}>
              Order Already Listed
            </h3>
            <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '24px', lineHeight: 1.6 }}>
              This order is already listed on the Secondary Marketplace. You cannot create a duplicate listing for the same order.
            </p>
            <button
              onClick={() => router.push('/app/orders')}
              style={{
                width: '100%', padding: '11px', borderRadius: '8px',
                backgroundColor: '#111827', color: '#fff', border: 'none',
                fontSize: '14px', fontWeight: 600, cursor: 'pointer', marginBottom: '10px',
              }}
            >
              Go to My Orders
            </button>
            <button
              onClick={() => setShowAlreadyListedModal(false)}
              style={{
                width: '100%', padding: '11px', borderRadius: '8px',
                backgroundColor: '#f3f4f6', color: '#374151', border: 'none',
                fontSize: '14px', fontWeight: 600, cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}


