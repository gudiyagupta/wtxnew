'use client';

import { useRouter, useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { SECONDARY_ORDER_DETAIL, DELETE_SECONDARY_ORDER, TRACK_MARKETPLACE_ORDER_VIEW } from 'apps/buyer/graphql/queries';
import { PageHeader, Badge, RFQDetailsCard, TransportDetailsCard } from '@wtx/shared/ui';
import { DropdownMenu } from '../../../../../../libs/shared/ui/src/lib/dropdown-menu';
import { AdditionalNotesBySeller } from 'apps/buyer/components/additional-notes-by-seller';
import { ImageGallery } from 'apps/buyer/components/image-gallery';
import { NFTCard } from 'apps/buyer/components/nft-card/NftCard';
import CenteredLoader from 'apps/buyer/components/loader/CenteredLoader';
import BuyerProfileModal from 'apps/buyer/components/new-rfq/BuyerProfileModal';
import ConfirmationModal from 'apps/buyer/components/modal/confirmation-modal';
import toast from 'react-hot-toast';
import moment from 'moment';
import { formatDate } from 'apps/buyer/utils/functions';
import styles from './page.module.css';

export default function SecondaryOrderDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params?.id as string;
  const HIDE_DELIVERY_ADDRESS_ORDER_ID =
    'f0a00916-5599-44ee-8615-9632529c7daa';
  const shouldHideDeliveryAddress =
    String(orderId || '').toLowerCase() === HIDE_DELIVERY_ADDRESS_ORDER_ID;
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileUserId, setProfileUserId] = useState<string>('');
  const [profileUserType, setProfileUserType] = useState<string>('buyer');
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  // Fetch secondary order details
  const { data, loading, refetch } = useQuery(SECONDARY_ORDER_DETAIL, {
    variables: {
      secondaryOrderDetailsForBuyerId: orderId,
    },
    skip: !orderId,
    fetchPolicy: 'network-only',
  });

  const orderData = data?.SecondaryOrderDetailsForBuyer?.data;

  // Delete secondary order mutation
  const [deleteSecondaryOrder, { loading: deleting }] = useMutation(DELETE_SECONDARY_ORDER);

  // Track marketplace order view mutation
  const [trackMarketplaceOrderView] = useMutation(TRACK_MARKETPLACE_ORDER_VIEW);

  // Livestock data detection and processing
  const livestockData = useMemo(() => {
    const poDetails = orderData?.poDetails;
    if (!poDetails) return null;

    // Check from various sources for livestock data
    const productSummary = poDetails?.livestockData?.productSummary || poDetails?.productSummary;
    const attributes = poDetails?.livestockData?.attributes || poDetails?.attributes;
    const shipmentDetails = poDetails?.livestockData?.shipmentDetails || poDetails?.shipmentDetails;
    const productData = poDetails?.productData;

    // Check if it's livestock
    const productType = String(
      productSummary?.productType ||
      attributes?.productType ||
      shipmentDetails?.productType ||
      ''
    ).toLowerCase().trim();

    if (productType !== 'livestock' && productType !== 'livestock_breeds') {
      return null;
    }

    return {
      productSummary,
      attributes,
      shipmentDetails,
      productData,
    };
  }, [orderData]);

  const isLivestockProduct = Boolean(livestockData);

  // Track view when page loads
  useEffect(() => {
    if (orderId) {
      trackMarketplaceOrderView({
        variables: {
          orderId: orderId,
        },
      }).catch((error) => {
        // Silently fail - we don't want to show errors for view tracking
        console.error('Error tracking marketplace order view:', error);
      });
    }
  }, [orderId, trackMarketplaceOrderView]);

  // Handle cancel listing click - opens confirmation modal
  const handleCancelListingClick = () => {
    setIsCancelModalOpen(true);
  };

  // Handle confirmed cancellation
  const handleConfirmCancelListing = async () => {
    setIsCancelModalOpen(false);
    
    if (!orderId) {
      toast.error('Order ID not found');
      return;
    }

    const toastId = toast.loading('Cancelling listing...');

    try {
      const response = await deleteSecondaryOrder({
        variables: {
          deleteOrderId: orderId,
        },
      });

      if (response.data?.deleteOrder?.success) {
        toast.success(response.data?.deleteOrder?.message || 'Listing cancelled successfully', { id: toastId });
        setTimeout(() => {
          router.push('/app/orders');
        }, 1500);
      } else {
        toast.error(response.data?.deleteOrder?.message || 'Failed to cancel listing', { id: toastId });
      }
    } catch (error: any) {
      toast.error(error.message || 'An error occurred while cancelling the listing', { id: toastId });
      console.error('Error cancelling listing:', error);
    }
  };

  // Calculate expires in days
  const calculateExpiresIn = () => {
    if (!orderData?.fixedPriceDetails?.availableUntil && !orderData?.auctionDetails?.endTime) {
      return null;
    }
    const expiryDate = orderData?.fixedPriceDetails?.availableUntil || orderData?.auctionDetails?.endTime;
    if (!expiryDate) return null;
    const now = moment();
    const expiry = moment(expiryDate);
    const days = expiry.diff(now, 'days');
    return days > 0 ? days : 0;
  };

  const expiresInDays = calculateExpiresIn();

  // Get status badge
  const getStatusBadge = () => {
    if (orderData?.status === 'onGoing' || orderData?.status === 'ON_HOLD') {
      return <Badge variant="active">Ongoing</Badge>;
    }
    if (orderData?.status === 'sold' || orderData?.status === 'COMPLETED') {
      return <Badge variant="expired">Sold</Badge>;
    }
    return null;
  };

  const sanitizeAndDedupeImageUrls = (rawImages: unknown[]): string[] => {
    const uniqueImages: string[] = [];
    const seen = new Set<string>();

    rawImages.forEach((image) => {
      if (typeof image !== 'string') {
        return;
      }

      const normalizedImage = image.trim();
      if (!normalizedImage || seen.has(normalizedImage)) {
        return;
      }

      seen.add(normalizedImage);
      uniqueImages.push(normalizedImage);
    });

    return uniqueImages;
  };

  // Same image logic as secondary market product detail page
  const getImageGalleryUrls = (): string[] => {
    if (Array.isArray(orderData?.productImages)) {
      return sanitizeAndDedupeImageUrls(orderData.productImages);
    }

    const rawImages: string[] = [];
    const mainImage = orderData?.poDetails?.item?.image;
    const extraImages = orderData?.poDetails?.item?.extraImage || [];

    if (mainImage) {
      rawImages.push(mainImage);
    }

    extraImages.forEach((img: any) => {
      if (img?.url) {
        rawImages.push(img.url);
      }
    });

    return sanitizeAndDedupeImageUrls(rawImages);
  };

  const productImages = getImageGalleryUrls();

  if (loading) {
    return <CenteredLoader size="lg" minHeight="60vh" />;
  }

  if (!orderData) {
    return (
      <div className={styles.container}>
        <div className="text-center py-5">
          <h3>Order not found</h3>
          <button className="btn btn-secondary btn-sm btn-custom-radius" onClick={() => router.back()}>Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <PageHeader
        title={orderData?.productName || 'Product'}
        onBack={() => router.back()}
        leftBadges={
          <>
            <Badge>
              {orderData?.poDetails?.item?.categoryName || 'Product Category'}
            </Badge>
            <Badge>
              {orderData?.poDetails?.item?.subCategoryName || 'Product Sub Category'}
            </Badge>
          </>
        }
        rightBadges={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {expiresInDays !== null && (
              <Badge variant="days">Expires in {expiresInDays} {expiresInDays === 1 ? 'day' : 'days'}</Badge>
            )}
            {orderData?.totalView && (
              <Badge>{orderData.totalView}&nbsp;Viewed</Badge>
            )}
            {getStatusBadge()}
            <DropdownMenu
              items={[
                {
                  label: 'Cancel Listing',
                  onClick: handleCancelListingClick,
                  danger: true,
                  disabled: deleting || orderData?.status === 'sold' || orderData?.status === 'COMPLETED',
                },
              ]}
              align="right"
            />
          </div>
        }
      />

      {/* NFT Card and Image Gallery Section */}
      <div className={styles.productVisualSection}>
        {/* Left Section - NFT Card */}
        <div className={styles.nftSection}>
          <NFTCard
            size="large"
            id={orderId}
            name={orderData?.productName || 'Product'}
            quantity={orderData?.poDetails?.item?.quantity || orderData?.quantity || 0}
            unit={orderData?.poDetails?.item?.unit || orderData?.unit || ''}
            productImage={orderData?.poDetails?.item?.image}
          />
        </div>

        {/* Right Section - Image Gallery */}
        {productImages.length > 0 && (
          <div className={styles.imageGallerySection}>
            <ImageGallery images={productImages} maxImages={5} hideEmptySlots={true} />
          </div>
        )}
      </div>

      {/* Description Section */}
      {orderData?.description && (
        <div className={styles.descriptionSection}>
          <p className={styles.descriptionText}>{orderData.description}</p>
        </div>
      )}

      {/* RFQ Details Card */}
      <div className={styles.rfqSection}>
        <RFQDetailsCard
          rfqDetails={{
            id: orderData?.poDetails?.sellerPo?.rfqId || orderData?.orderId,
            productName: orderData?.productName,
            categoryName: orderData?.poDetails?.item?.categoryName,
            createdAt: orderData?.poDetails?.createdAt || orderData?.createdAt,
            expiryDate: orderData?.fixedPriceDetails?.availableUntil || orderData?.auctionDetails?.endTime,
            quantity: orderData?.poDetails?.item?.quantity?.toString() || orderData?.quantity?.toString(),
            unit: orderData?.poDetails?.item?.unit || orderData?.unit,
            detailRequirements: orderData?.description,
            integrityTracker: orderData?.poDetails?.integrityTracker,
            expectedPrice: orderData?.fixedPriceDetails?.price || orderData?.auctionDetails?.startingBid || orderData?.price,
            buyerData: {
              image: orderData?.poDetails?.buyer?.image,
              address: orderData?.poDetails?.buyer?.address ? [orderData.poDetails.buyer.address] : [],
              buyerRating: orderData?.poDetails?.buyer?.rating,
              buyerName: orderData?.poDetails?.buyer?.fullName,
            },
          }}
          businessDetails={{
            businessName: orderData?.poDetails?.buyer?.fullName || 'Buyer Company Pvt. LTD',
            rating: orderData?.poDetails?.buyer?.rating || 0,
            address: orderData?.poDetails?.buyer?.address ? [orderData.poDetails.buyer.address] : [],
          }}
          businessAddress={shouldHideDeliveryAddress ? undefined : orderData?.poDetails?.buyer?.address}
          attachments={orderData?.poDetails?.item?.extraImage || []}
          formatDate={formatDate}
          onViewProfile={() => {
            const buyerId = orderData?.poDetails?.buyerId;
            if (buyerId) {
              setProfileUserId(buyerId);
              setProfileUserType('buyer');
              setIsProfileModalOpen(true);
            }
          }}
        />
      </div>

      {/* Transport Details Card */}
      {(() => {
        const dimensionKeys: { key: string; type: string }[] = [
          { key: 'boxDimensions', type: 'Box' },
          { key: 'bagDimensions', type: 'Bag' },
          { key: 'barrelDimensions', type: 'Barrel' },
          { key: 'containerDimensions', type: 'Container' },
        ];
        const rawPackageData: Record<string, unknown>[] = orderData?.poDetails?.packageData || [];
        const deliveryPackageData = rawPackageData.flatMap((pkg: Record<string, unknown>) => {
          const expanded = dimensionKeys
            .filter(({ key }) => pkg[key] && typeof pkg[key] === 'object' && Object.keys(pkg[key] as object).length > 0)
            .map(({ key, type }) => ({ ...pkg, packageType: type, [key]: pkg[key] }));
          return expanded.length > 0 ? expanded : [pkg];
        });

        if (
          deliveryPackageData.length === 0 &&
          !orderData?.poDetails?.pickupAddress &&
          !orderData?.poDetails?.deliveryAddress &&
          !isLivestockProduct
        ) return null;

        return (
        <div className={styles.transportSection}>
          <TransportDetailsCard
            packages={deliveryPackageData}
            trackerData={orderData?.poDetails?.integrityTracker && orderData?.poDetails?.trackerFee ? {
              trackerRequired: orderData.poDetails.trackerFee > 0 ? '1' : '0',
              trackerCost: orderData.poDetails.trackerFee?.toString(),
            } : null}
            pickupAddress={shouldHideDeliveryAddress ? null : (() => {
              const rawDelivery = orderData?.poDetails?.deliveryAddress;
              const deliveryAddr = Array.isArray(rawDelivery) ? rawDelivery[0] : rawDelivery;
              return deliveryAddr ? {
                addressLine1: deliveryAddr.addressLine1,
                addressLine2: deliveryAddr.addressLine2,
                city: deliveryAddr.city,
                state: deliveryAddr.state,
                country: deliveryAddr.country,
                zipCode: deliveryAddr.postalCode || deliveryAddr.zipCode || deliveryAddr.pincode,
                phoneNumber: deliveryAddr.phoneNumber || deliveryAddr.phone,
                addressLableName: deliveryAddr.addressLableName,
                contactName: deliveryAddr.contactName,
                email: deliveryAddr.email,
              } : null;
            })()}
            deliveryAddress={orderData?.poDetails?.pickupAddress ? {
              firmName: orderData?.sellerDetails?.businessName || '',
              addressLine1: orderData.poDetails.pickupAddress.addressLine1,
              addressLine2: orderData.poDetails.pickupAddress.addressLine2,
              city: orderData.poDetails.pickupAddress.city,
              state: orderData.poDetails.pickupAddress.state,
              country: orderData.poDetails.pickupAddress.country,
              zipCode: orderData.poDetails.pickupAddress.postalCode || orderData.poDetails.pickupAddress.zipCode || orderData.poDetails.pickupAddress.pincode,
              contactPerson: orderData.poDetails.pickupAddress.assignedDriverName || orderData?.sellerDetails?.businessName || '',
              phoneNumber: orderData.poDetails.pickupAddress.phoneNumber || orderData.poDetails.pickupAddress.phone,
              addressLableName: orderData.poDetails.pickupAddress.addressLableName,
              contactName: orderData.poDetails.pickupAddress.contactName,
              email: orderData.poDetails.pickupAddress.email,
            } : null}
            hidePreparationAddress={shouldHideDeliveryAddress}
            integrityTracker={orderData?.poDetails?.integrityTracker}
            farmName={orderData?.poDetails?.farmData?.farmName}
            sellerDetails={orderData?.sellerDetails}
            isLivestockProduct={isLivestockProduct}
            livestockData={livestockData}
          />
        </div>
        );
      })()}

      {/* Additional Notes by Seller */}
      {(orderData?.poDetails?.notes || orderData?.description) && (
        <div className={styles.notesSection}>
          <AdditionalNotesBySeller
            notes={orderData?.poDetails?.notes}
            description={orderData?.description}
            seller={{
              businessName: orderData?.poDetails?.seller?.businessName,
              address: orderData?.poDetails?.seller?.address,
              rating: orderData?.poDetails?.averageRating,
            }}
            onViewProfile={() => {
              const sellerId = orderData?.poDetails?.sellerId;
              if (sellerId) {
                setProfileUserId(sellerId);
                setProfileUserType('seller');
                setIsProfileModalOpen(true);
              }
            }}
          />
        </div>
      )}

      {/* Buyer Profile Modal */}
      <BuyerProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        userId={profileUserId}
        userType={profileUserType}
      />

      {/* Cancel Listing Confirmation Modal */}
      {isCancelModalOpen && (
        <ConfirmationModal
          title="Cancel Listing"
          subtitle="Are you sure you want to cancel this listing? This action cannot be undone."
          btnName1="Yes, Cancel"
          btnName2="No"
          onClose={() => setIsCancelModalOpen(false)}
          loading={deleting}
          successHandler={handleConfirmCancelListing}
        />
      )}
    </div>
  );
}

