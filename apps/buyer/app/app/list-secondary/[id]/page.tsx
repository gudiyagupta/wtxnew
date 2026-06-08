'use client';

import { useRouter, useSearchParams, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronDown, Star } from 'lucide-react';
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

  // Get location from pickupAddress
  const locationParts = [];
  if (orderData?.pickupAddress?.country) {
    locationParts.push(orderData.pickupAddress.country);
  }
  if (orderData?.pickupAddress?.state) {
    locationParts.push(orderData.pickupAddress.state);
  }
  if (orderData?.pickupAddress?.city) {
    locationParts.push(orderData.pickupAddress.city);
  }
  const locationText = locationParts.length > 0 ? locationParts.join(' ') : null;

  // Package dimensions for TransportDetailsCard
  const packages = orderData?.packageDimensions?.map((pkg: any) => ({
    length: pkg.length,
    width: pkg.width,
    height: pkg.height,
    measurementUnit: pkg.measurementUnit,
    weight: pkg.weight,
    unit: pkg.unit,
    boxCount: pkg.boxCount,
  })) || [];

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

  // Delivery address (materialsDeliveryAddress)
  const deliveryAddress = orderData?.materialsDeliveryAddress ? {
    firmName: orderData.buyer?.fullName || '',
    addressLine1: orderData.materialsDeliveryAddress.addressLine1 || '',
    addressLine2: orderData.materialsDeliveryAddress.addressLine2 || '',
    city: orderData.materialsDeliveryAddress.city || '',
    state: orderData.materialsDeliveryAddress.state || '',
    country: orderData.materialsDeliveryAddress.country || '',
    zipCode: orderData.materialsDeliveryAddress.zipCode || '',
    contactPerson: orderData.buyer?.fullName || '',
    phoneNumber: orderData.buyer?.phone || '',
  } : null;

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
        setTimeout(() => {
          router.push('/app/orders');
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
            </div>
          </div>
        </div>
      </div>

      {/* Transport Details Card */}
      {(packages.length > 0 || pickupAddress || trackerData) && (
        <div className="mt-4">
          <TransportDetailsCard
            packages={packages}
            trackerData={trackerData}
            pickupAddress={pickupAddress}
            deliveryAddress={deliveryAddress}
            hidePreparationAddress={true}
            integrityTracker={orderData?.integrityTracker}
            farmName={orderData?.farmData?.farmName}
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

      {/* Already Listed Modal */}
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

