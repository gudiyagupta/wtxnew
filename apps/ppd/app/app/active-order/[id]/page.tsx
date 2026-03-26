'use client';

import { useEffect, useState, useRef } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import { GET_ORDER_DETAIL } from 'apps/ppd/graphql/queries/new-rfq';
import {
  GENERATE_LABEL,
  GENERATE_QR_PPD,
  CHECK_ORDER_STATUS,
} from 'apps/ppd/graphql/queries/new-rfq';
import { GET_PLATFORM_FEE } from 'apps/ppd/graphql/queries/new-rfq';
import CenteredLoader from 'apps/ppd/components/spinner/CenteredLoader';
import { OrderOverview, DownloadDocumentsPopover } from '@wtx/shared/ui';
import TrackerInformation from 'apps/ppd/components/active-order/tracker-information';
import ShipmentTrackingCard, {
  ShipmentTrackingCardGroupWrapper,
} from 'apps/ppd/components/active-order/shipment-tracking-card';
import AddItemsTransportModal from 'apps/ppd/components/modal/AddItemsTransportModal';
import PackageSelectionModal from 'apps/ppd/components/modal/PackageSelectionModal';
import ConfirmationModal from 'apps/ppd/components/modal/ConfirmationModal';
import ShowQRPickupModal, {
  type PickupDetails,
} from 'apps/ppd/components/modal/ShowQRPickupModal';
import {
  PageHeader,
  Badge,
  RFQDetailsCard,
  TransportDetailsCard,
  AdditionalNotesSummaryCard,
  TrackerRequirementSummaryCard,
} from '@wtx/shared/ui';
import { DropdownMenu } from '../../../../../../libs/shared/ui/src/lib/dropdown-menu';
import { formatDate } from 'apps/ppd/utils/utils';
import styles from './page.module.css';
import NftSentCard from 'apps/ppd/app/nft-card/nft-sent/page';
import { AdditionalProductTable } from 'apps/ppd/components/active-order/additional-product-table';
import BuyerProfileModal from 'apps/ppd/components/new-rfq-quote/components/BuyerProfileModal';
import MessageDropdown from 'apps/ppd/components/message/message-dropdown';
import messageIcon from '../../../../../../libs/shared/ui/src/assets/message-icon.png';
import printIcon from '../../../../../../libs/shared/ui/src/assets/print-icon.png';
import NftCardPreview from 'apps/ppd/components/nft-card-preview';
import OrderDetailModal from '../../order-history/OrderDetailModal';
import { useOrderDocumentsSections } from 'apps/ppd/components/order-documents/useOrderDocumentsSections';
interface OrderDetailsPageProps {
  params: { id: string };
}

export default function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const router = useRouter();
  const [orderData, setOrderData] = useState<any>(null);
  const [showAddItemsModal, setShowAddItemsModal] = useState(false);
  const [showPackageSelectionModal, setShowPackageSelectionModal] =
    useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrLoading, setQrLoading] = useState(false);
  const [labelLoading, setLabelLoading] = useState(false);
  const [selectedPackages, setSelectedPackages] = useState<any[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const [qrData, setQrData] = useState<any>(null);
  const [qrModalDetails, setQrModalDetails] = useState<PickupDetails | null>(
    null
  );
  const [currentTransxRfqId, setCurrentTransxRfqId] = useState<string | null>(
    null
  );
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
  const [isflyDown, setFlyDown] = useState(true);
  const [isflyUp, setFlyUp] = useState(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [showMessageDropdown, setShowMessageDropdown] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showNft, setShowNft] = useState<boolean>(false);
  const [isLoadingFirst, setIsLoadingFirst] = useState(true);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const messageButtonRef = useRef<HTMLButtonElement>(null);
  const orderId = params.id;

  const [GenerateQRDataPPD] = useMutation(GENERATE_QR_PPD);
  const [GenerateLabel] = useMutation(GENERATE_LABEL);

  const {
    data,
    loading,
    refetch: refetchOrderDetails,
  } = useQuery(GET_ORDER_DETAIL, {
    variables: {
      viewOrderHistoryId: orderId,
    },
    skip: !orderId,
    fetchPolicy: 'network-only',
  });

  // Get Platform Fee from API
  const { data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const feedetail = platformFeeData?.getPlatFormFee?.data;
  const platformFeeItem = feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );
  const downloadSections = useOrderDocumentsSections(orderData?.id);

  useEffect(() => {
    if (data?.viewOrderHistory?.data) {
      setOrderData(data.viewOrderHistory.data);
    }
  }, [data]);
  const { data: checkOrderData } = useQuery(CHECK_ORDER_STATUS, {
    pollInterval:
      qrData && orderData?.orderStatus === 'READY_FOR_PICKUP_PPD' ? 5000 : 0,
    variables: {
      orderId: orderId,
      orderStatus: orderData?.orderStatus,
    },
    fetchPolicy: 'network-only',
    skip: !orderId || !qrData,
  });

  const OrderStatusCheckInfo = checkOrderData?.orderStatusCheck?.data;
  useEffect(() => {
    if (
      OrderStatusCheckInfo?.orderStatus === 'IN_TRANSIT_PPD' ||
      OrderStatusCheckInfo?.orderStatus === 'IN_TRANSIT'
    ) {
      // close QR modal
      if (showQRModal) setShowQRModal(false);

      // show card animation
      setFlyDown(false);
      setshowNftReceivedCard(true);
      setFlyUp(true);
      setTimeout(() => {
        setFlyUp(false);
        setshowNftReceivedCard(false);
        refetchOrderDetails();
      }, 8000);
    }
  }, [OrderStatusCheckInfo]);

  // Get transxOrderDetails array
  const transxOrderDetails =
    orderData?.transxOrderDetails &&
    Array.isArray(orderData.transxOrderDetails) &&
    orderData.transxOrderDetails.length > 0
      ? orderData.transxOrderDetails
      : [];
  console.log("🚀 ~ OrderDetailsPage ~ transxOrderDetails:", transxOrderDetails)

      

  // Get first transxOrderDetail for fallback values
  const transxOrderDetail =
    transxOrderDetails.length > 0 ? transxOrderDetails[0] : null;

  // Get PO ID for status tracker - moved before conditional returns
  const poId =
    transxOrderDetail?.id ||
    transxOrderDetail?.transxPo?.ppdPOId ||
    transxOrderDetail?.transxPo?.bstPOId ||
    orderData?.sellerPo?.poId ||
    orderData?.transxPo?.poId ||
    orderData?.transxPo?.ppdPOId ||
    orderData?.transxPo?.bstPOId ||
    orderData?.ppdPo?.poId ||
    orderData?.mainOrderId ||
    orderData?.id;
  const rfqType = orderData?.rfqType || 'Open';

  // Calculate items ready (this would come from API in real scenario)
  // Use childOrder if available, otherwise fallback to childOrderData
  const childOrders = orderData?.childOrder
    ? Array.isArray(orderData.childOrder)
      ? orderData.childOrder
      : [orderData.childOrder]
    : orderData?.childOrderData
    ? Array.isArray(orderData.childOrderData)
      ? orderData.childOrderData
      : [orderData.childOrderData]
    : [];
  const totalItems = childOrders.length || 1;
  const readyItems =
    childOrders.filter(
      (sub: any) =>
        sub.orderStatus === 'READY_FOR_PICKUP_BUYER' ||
        sub.orderStatus === 'READY_FOR_PICKUP_SELLER' ||
        sub.orderStatus === 'READY_FOR_PICKUP_PPD'
    ).length || totalItems;

  // Now safe to do conditional returns after all hooks
  if (loading && !orderData) {
    return (
      <div className={styles.container}>
        <CenteredLoader />
      </div>
    );
  }

  if (!orderData) {
    return (
      <div className={styles.container}>
        <div className={styles.errorMessage}>Order not found</div>
      </div>
    );
  }

  // Prepare RFQ data for RFQDetailsSection
  const rfqData = {
    id: orderData.sellerPo?.rfqId || orderData.transxPo?.rfqId || orderData.id,
    productName: orderData.item?.name || orderData.productName || 'N/A',
    createdAt: orderData.createdAt,
    quantity: orderData.item?.quantity,
    unit: orderData.item?.unit,
    integrityTracker: orderData.integrityTracker || false,
    additionalNotes: orderData.notes,
    productQuotePrice: orderData.item?.price || orderData.subTotal,
    estimateTime: orderData.pickupDate
      ? moment(orderData.pickupDate).diff(moment(orderData.createdAt), 'days')
      : undefined,
    buyerName:
      orderData.buyerBusinessName || orderData.buyer?.fullName || 'N/A',
  };

  const quoteData = {
    id: orderData.sellerPo?.quoteId || orderData.transxPo?.quoteId || 'N/A',
    productName: orderData.item?.name || orderData.productName,
    productQuotePrice: orderData.item?.price || orderData.subTotal,
    overallPrice: orderData.total,
    estimateTime: orderData.pickupDate
      ? moment(orderData.pickupDate).diff(moment(orderData.createdAt), 'days')
      : undefined,
    additionalNotes: orderData.notes,
    pickUpAddress: orderData.pickupAddress,
    packageDimensions: orderData.packageDimensions
      ? orderData.packageDimensions
      : undefined,
    trackerData: orderData.trackerData,
  };

  const getDeliveryAddressData = () => {
    if (Array.isArray(orderData?.deliveryAddress)) {
      return orderData.deliveryAddress[0];
    }
    return orderData?.deliveryAddress;
  };

  const buildQrPickupDetails = (detail?: any): PickupDetails => {
    const deliveryAddressData = getDeliveryAddressData();
    const fallbackDriverName = orderData?.driverData?.firstName
      ? `${orderData.driverData.firstName} ${
          orderData.driverData.lastName || ''
        }`.trim()
      : deliveryAddressData?.assignedDriverName || 'N/A';
    const resolvedDriverName = detail?.assignedDriverName ?? fallbackDriverName;

    return {
      assignedDriver:
        resolvedDriverName === 'N/A'
          ? 'Not Assigned'
          : resolvedDriverName || 'Not Assigned',
      connectNumber:
        detail?.assignedDriverPhone ||
        orderData?.driverData?.phone ||
        deliveryAddressData?.phone ||
        'N/A',
      vehicle:
        detail?.assignedVehicleNumber ||
        orderData?.vehicleData?.vehicleNumber ||
        deliveryAddressData?.assignedVehicleId ||
        'N/A',
      poId:
        detail?.id ||
        detail?.transxPo?.ppdPOId ||
        detail?.transxPo?.bstPOId ||
        poId ||
        'N/A',
      expectedPickupDate:
        detail?.pickupDate || orderData?.pickupDate || undefined,
      expectedDeliveryDate:
        detail?.expectedDeliveryDate || orderData?.deliveryDate || undefined,
    };
  };

  // Handler for Generate QR button
  const handleGenerateQR = async (detail?: any) => {
    const targetPoId =
      detail?.id ||
      detail?.transxPo?.ppdPOId ||
      detail?.transxPo?.bstPOId ||
      poId;

    setQrModalDetails(buildQrPickupDetails(detail));
    setQrLoading(true);
    const toastId = toast.loading('Generating QR code...');
    try {
      const { data } = await GenerateQRDataPPD({
        variables: {
          poId: targetPoId,
        },
      });
      if (data?.generateQRDataPPD?.success) {
        toast.success(
          data?.generateQRDataPPD?.message || 'QR code generated successfully'
        );
        setQrData(data?.generateQRDataPPD?.data);
        setShowQRModal(true);
        toast.dismiss(toastId);
      } else {
        toast.error(
          data?.generateQRDataPPD?.message || 'Failed to generate QR code'
        );
        toast.dismiss(toastId);
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to generate QR code');
      toast.dismiss(toastId);
    } finally {
      setQrLoading(false);
    }
  };

  // Handler for Shipping Label - show package selection
  const handleShippingLabel = () => {
    setShowConfirmationModal(true);
  };

  // Handler for package selection in shipping label
  const handlePackageSelect = async () => {
    setLabelLoading(true);
    const toastId = toast.loading('Generating shipping label...');
    try {
      const { data } = await GenerateLabel({
        variables: {
          poId: orderData?.id,
        },
      });
      if (data?.generateLabel?.success && data?.generateLabel?.labelUrl) {
        toast.success(
          data?.generateLabel?.message || 'Label generated successfully'
        );
        // Download the label
        window.open(data.generateLabel.labelUrl, '_blank');
        toast.dismiss(toastId);
        setShowConfirmationModal(false);
      } else {
        toast.error(data?.generateLabel?.message || 'Failed to generate label');
        toast.dismiss(toastId);
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to generate label');
      toast.dismiss(toastId);
    } finally {
      setLabelLoading(false);
    }
  };
  // Handler for confirmation modal - Yes, Done
  const handleConfirmationYes = () => {
    setShowConfirmationModal(false);
  };

  // Handler for confirmation modal - Download Label
  const handleConfirmationDownloadLabel = () => {
    setShowConfirmationModal(false);
    handleShippingLabel();
  };

  // Handler for Add Items button - accepts optional rfqId parameter
  const handleAddItems = (rfqId?: string) => {
    setCurrentTransxRfqId(rfqId || null);
    setShowAddItemsModal(true);
  };

  // Handler for View Profile button
  const handleViewProfile = () => {
    const buyerId = orderData?.buyer?.id || orderData?.buyerId;
    if (!buyerId) {
      console.error('Buyer ID not available');
      return;
    }
    setIsProfileModalOpen(true);
  };

  // Handler for closing profile modal
  const handleCloseProfileModal = () => {
    setIsProfileModalOpen(false);
  };

  // Handler for Print
  const handlePrint = () => {
    window.print();
  };

  // Handler for View DSR / NFT Card
  const handleViewDSR = () => {
    if (isLoadingFirst) {
      const toastId = toast.loading('Loading..');
      setTimeout(() => {
        setShowNft(true);
        toast.dismiss(toastId);
        setIsLoadingFirst(false);
      }, 3000);
    } else {
      setShowNft(true);
    }
  };

  // Handler for Chat
  const handleChat = () => {
    setShowMessageDropdown(!showMessageDropdown);
  };

  // Parse packageDetails from API (it might be a JSON string or already an array)
  const parsePackageDetails = (packageDetails: any): any[] => {
    if (!packageDetails) return [];
    if (Array.isArray(packageDetails)) return packageDetails;
    if (typeof packageDetails === 'string') {
      try {
        return JSON.parse(packageDetails);
      } catch {
        return [];
      }
    }
    return [];
  };

  const formatPreferredLocation = (
    preferredLocation: any
  ): string | undefined => {
    if (!preferredLocation) return undefined;

    if (typeof preferredLocation === 'string') {
      return preferredLocation;
    }

    if (Array.isArray(preferredLocation)) {
      return preferredLocation
        .map((location: any) => {
          if (typeof location === 'string') {
            return location;
          }

          return [location?.city, location?.state, location?.country]
            .filter(Boolean)
            .join(', ');
        })
        .filter(Boolean)
        .join(', ');
    }

    if (typeof preferredLocation === 'object') {
      return [
        preferredLocation.city,
        preferredLocation.state,
        preferredLocation.country,
      ]
        .filter(Boolean)
        .join(', ');
    }

    return undefined;
  };

  // Get package data from API - prefer transxOrderDetails packageDetails, fallback to main orderData
  const packageData = parsePackageDetails(
    transxOrderDetail?.packageDetails || orderData?.packageDetails
  );
  const handleClick = () => {
    if (!flipped) {
      setFlipped(true);
    }
  };

  const handleUpdate = () => {
    setshowNftReceivedCard(false);
    refetchOrderDetails();
  };

  // Check if order status is READY_FOR_PICKUP_SELLER
  const showActionButtons =
    orderData?.orderStatus === 'READY_FOR_PICKUP_SELLER';
  const isInTransit = orderData?.orderStatus === 'IN_TRANSIT';
  const itemsAdded = selectedPackages.length > 0;
  const shouldShowTrackerRequirementCard = orderData?.integrityTracker === true;

  // Combine trackerList with selected packages for display
  const displayTrackerData = () => {
    const trackerList =
      orderData?.trackerList &&
      Array.isArray(orderData.trackerList) &&
      orderData.trackerList.length > 0
        ? orderData.trackerList.map((tracker: any) => ({
            box: tracker.packageName || tracker.name || '--',
            trackerInfo: tracker.trackerId || tracker.name || null,
            temperature: tracker.temperature ?? null,
            humidity: tracker.humidity ?? null,
            lastUpdate: tracker.lastUpdatedAt || null,
            status: tracker.trackerId ? 'Active' : 'Not Found',
          }))
        : [];

    // Add selected packages that aren't already in trackerList
    const selectedPackageNames = new Set(trackerList.map((t: any) => t.box));
    const additionalPackages = selectedPackages
      .filter((pkg: any) => !selectedPackageNames.has(pkg.packageName))
      .map((pkg: any) => ({
        box: pkg.packageName,
        trackerInfo: pkg.transxId || null,
        temperature: null,
        humidity: null,
        lastUpdate: null,
        status: 'Active' as const,
      }));

    return [...trackerList, ...additionalPackages];
  };

  return (
    <div className={styles.container}>
      <div className={styles.inner}>
        {/* Header Section */}
        <PageHeader
          title={orderData.title || orderData.productName || 'Order Details'}
          onBack={() => router.back()}
          leftBadges={
            <div className="d-flex gap-2 flex-wrap align-items-center">
              <Badge variant="active">Active</Badge>
              <Badge variant="default">Open RFQ</Badge>
            </div>
          }
          rightBadges={
            <div className={styles.actionButtonsRow}>
              <div className={styles.messageDropdownWrapper}>
                <button
                  ref={messageButtonRef}
                  className={styles.actionIconButton}
                  onClick={handleChat}
                  aria-label="Chat"
                >
                  <Image src={messageIcon} alt="Chat" width={20} height={20} />
                </button>
                {orderData && showMessageDropdown && (
                  <MessageDropdown
                    orderId={orderData?.id || orderId}
                    orderDetails={orderData}
                    className={styles.messageDropdown}
                    isOpen={showMessageDropdown}
                    onToggle={setShowMessageDropdown}
                    hideButton={true}
                    triggerRef={messageButtonRef}
                  />
                )}
              </div>
              <button
                className={styles.actionIconButton}
                onClick={handlePrint}
                aria-label="Print"
              >
                <Image src={printIcon} alt="Print" width={20} height={20} />
              </button>
              <DownloadDocumentsPopover
                open={showDownloadModal}
                setIsOpen={setShowDownloadModal}
                sections={downloadSections}
                searchPlaceholder="Search by name or ID Number"
                trigger={
                  <button
                    className={styles.downloadButton}
                    aria-label="Download"
                  >
                    <span>Download</span>
                    <ChevronDown size={16} />
                  </button>
                }
              />
              <button className={styles.viewDsrButton} onClick={handleViewDSR}>
                <span>View DSR</span>
                <div className={styles.dsrBadge}>DSR</div>
              </button>
              <DropdownMenu items={[]} align="right" />
            </div>
          }
        />

        {/* Status Tabs */}
        {/* <div className={styles.statusTabs}>
          <button className={`${styles.tab} ${styles.tabActive}`}>
            Active
          </button>
          <button className={styles.tab}>Open RFQ</button>
          <button className={styles.tab}>For Seller</button>
        </div> */}

        {/* Shipment Tracking Cards - Single box with one stepper when multiple transx; one card per transx when single */}
        {transxOrderDetails.length > 1 ? (
          <ShipmentTrackingCardGroupWrapper>
            <ShipmentTrackingCard
              variant="headerAndStepperOnly"
              poId={orderData.id}
              orderDetailsData={orderData}
              nftHolder={orderData.nftDetails?.nftHolder}
              orderStatus={
                transxOrderDetails[0]?.orderStatus || orderData.orderStatus
              }
              orderId={orderData.id}
              rfqType={rfqType}
              title={transxOrderDetails[0]?.title || orderData.title}
              transx={transxOrderDetails[0]?.transx || orderData.transx}
              pickupAddress={
                transxOrderDetails[0]?.pickupAddress || orderData.pickupAddress
              }
              driverData={orderData.driverData}
              vehicleData={orderData.vehicleData}
              additionalRequiredProduct={orderData?.additionalRequiredProduct}
              transxOrderDetails={transxOrderDetails}
              trackerList={orderData.trackerList}
              pickupDate={
                transxOrderDetails[0]?.pickupDate || orderData.pickupDate
              }
              deliveryDate={transxOrderDetails[0]?.expectedDeliveryDate}
              onPostSecondaryMarket={() => {
                window.location.href = '/app/secondary-market';
              }}
              onStatusUpdate={() => {}}
              onShippingLabel={handleShippingLabel}
              onAddItems={() =>
                handleAddItems(transxOrderDetails[0]?.transxPo?.rfqId)
              }
              onGenerateQR={() => handleGenerateQR(transxOrderDetails[0])}
              onComm={() => {}}
              transxPo={transxOrderDetails[0]?.transxPo}
            />
            {transxOrderDetails.map((transxDetail: any, index: number) => {
              const detailPoId =
                transxDetail?.id ||
                transxDetail?.transxPo?.ppdPOId ||
                transxDetail?.transxPo?.bstPOId ||
                poId;
              const detailPackageData = parsePackageDetails(
                transxDetail?.packageDetails
              );
              return (
                <ShipmentTrackingCard
                  key={transxDetail?.id || index}
                  variant="contentOnly"
                  poId={detailPoId || orderData.id}
                  transxOrderDetailsPoId={transxDetail?.id}
                  orderDetailsData={orderData}
                  nftHolder={orderData.nftDetails?.nftHolder}
                  orderStatus={
                    transxDetail?.orderStatus || orderData.orderStatus
                  }
                  orderId={orderData.id}
                  rfqType={rfqType}
                  isAllItemsAdded={transxDetail?.isAllItemsAdded}
                  title={transxDetail?.title || orderData.title}
                  transx={transxDetail?.transx || orderData.transx}
                  pickupAddress={
                    transxDetail?.pickupAddress || orderData.pickupAddress
                  }
                  driverData={orderData.driverData}
                  vehicleData={orderData.vehicleData}
                  packageDetails={detailPackageData}
                  transxOrderDetails={transxOrderDetails}
                  trackerList={orderData.trackerList}
                  pickupDate={transxDetail?.pickupDate || orderData.pickupDate}
                  deliveryDate={transxDetail?.expectedDeliveryDate}
                  assignedDriverName={transxDetail?.assignedDriverName}
                  assignedDriverPhone={transxDetail?.assignedDriverPhone}
                  assignedVehicleNumber={transxDetail?.assignedVehicleNumber}
                  onPostSecondaryMarket={() => {
                    window.location.href = '/app/secondary-market';
                  }}
                  onStatusUpdate={() => {}}
                  onShippingLabel={handleShippingLabel}
                  onAddItems={() =>
                    handleAddItems(transxDetail?.transxPo?.rfqId)
                  }
                  onGenerateQR={() => handleGenerateQR(transxDetail)}
                  onComm={() => {}}
                  transxPo={transxDetail?.transxPo}
                />
              );
            })}
          </ShipmentTrackingCardGroupWrapper>
        ) : transxOrderDetails.length === 1 ? (
          (() => {
            const transxDetail = transxOrderDetails[0];
            const detailPoId =
              transxDetail?.id ||
              transxDetail?.transxPo?.ppdPOId ||
              transxDetail?.transxPo?.bstPOId ||
              poId;
            const detailPackageData = parsePackageDetails(
              transxDetail?.packageDetails
            );
            const fallbackPackageData = parsePackageDetails(
              orderData?.packageDetails
            ).filter((pkg: any) => pkg?.transxOrderId === transxDetail?.id);
            const scopedPackageData =
              detailPackageData.length > 0
                ? detailPackageData
                : fallbackPackageData;

            return (
              <ShipmentTrackingCard
                poId={orderData.id}
                transxOrderDetailsPoId={transxDetail?.id}
                orderDetailsData={orderData}
                nftHolder={orderData.nftDetails?.nftHolder}
                orderStatus={transxDetail?.orderStatus || orderData.orderStatus}
                orderId={orderData.id}
                rfqType={rfqType}
                isAllItemsAdded={transxDetail?.isAllItemsAdded}
                title={transxDetail?.title || orderData.title}
                transx={transxDetail?.transx || orderData.transx}
                pickupAddress={
                  transxDetail?.pickupAddress || orderData.pickupAddress
                }
                driverData={orderData.driverData}
                vehicleData={orderData.vehicleData}
                packageDetails={scopedPackageData}
                additionalRequiredProduct={orderData?.additionalRequiredProduct}
                transxOrderDetails={transxOrderDetails}
                trackerList={orderData.trackerList}
                pickupDate={transxDetail?.pickupDate || orderData.pickupDate}
                deliveryDate={transxDetail?.expectedDeliveryDate}
                assignedDriverName={transxDetail?.assignedDriverName}
                assignedDriverPhone={transxDetail?.assignedDriverPhone}
                assignedVehicleNumber={transxDetail?.assignedVehicleNumber}
                onPostSecondaryMarket={() => {
                  window.location.href = '/app/secondary-market';
                }}
                onStatusUpdate={() => {}}
                onShippingLabel={handleShippingLabel}
                onAddItems={() => handleAddItems(transxDetail?.transxPo?.rfqId)}
                onGenerateQR={() => handleGenerateQR(transxDetail)}
                onComm={() => {}}
                transxPo={transxDetail?.transxPo}
              />
            );
          })()
        ) : (
          // Fallback: Show main order data if no transxOrderDetails
          <ShipmentTrackingCard
            poId={poId || orderData.id}
            orderStatus={orderData.orderStatus}
            orderDetailsData={orderData}
            orderId={orderData.id}
            nftHolder={orderData.nftDetails?.nftHolder}
            rfqType={rfqType}
            title={orderData.title}
            additionalRequiredProduct={orderData?.additionalRequiredProduct}
            // transxOrderDetails={transxOrderDetails}
            transx={orderData.transx}
            pickupAddress={orderData.pickupAddress}
            driverData={orderData.driverData}
            vehicleData={orderData.vehicleData}
            packageDetails={packageData}
            trackerList={orderData.trackerList}
            pickupDate={orderData.pickupDate}
            deliveryDate={orderData.deliveryDate}
            onPostSecondaryMarket={() => {
              window.location.href = '/app/secondary-market';
            }}
            onStatusUpdate={() => {
              // Refetch order details if needed
            }}
            onShippingLabel={handleShippingLabel}
            onAddItems={
              showActionButtons
                ? () =>
                    handleAddItems(
                      orderData?.sellerPo?.rfqId || orderData?.transxPo?.rfqId
                    )
                : undefined
            }
            onGenerateQR={
              showActionButtons ? () => handleGenerateQR(orderData) : undefined
            }
            onComm={() => {
              // Handle communication
            }}
            transxPo={orderData?.transxPo}
          />
        )}

        {/* Track Order button - Show when status is IN_TRANSIT */}

        {/* Show Tracker Information when trackerList exists or selected packages exist */}
        {(orderData?.trackerList &&
          Array.isArray(orderData.trackerList) &&
          orderData.trackerList.length > 0) ||
        selectedPackages.length > 0 ? (
          <TrackerInformation trackerData={displayTrackerData()} />
        ) : null}

        <RFQDetailsCard
          rfqDetails={{
            id: rfqData.id,
            productName: rfqData.productName,
            createdAt: rfqData.createdAt,
            quantity: rfqData.quantity ? String(rfqData.quantity) : undefined,
            unit: rfqData.unit,
            detailRequirements: rfqData.additionalNotes,
            integrityTracker: rfqData.integrityTracker,
            productUnitPrice:
              orderData.productQuotePrice || rfqData.productQuotePrice,
            buyerName: rfqData.buyerName,
            buyerData: {
              image: orderData.buyerImage,
            },
            address: orderData.buyer?.address
              ? {
                  addressLine1: orderData.buyer.address.addressLine1,
                  addressLine2: orderData.buyer.address.addressLine2,
                  city: orderData.buyer.address.city,
                  state: orderData.buyer.address.state,
                  country: orderData.buyer.address.country,
                  zipCode:
                    orderData.buyer.address.zipCode ||
                    orderData.buyer.address.postalCode ||
                    orderData.buyer.address.pincode,
                }
              : undefined,
          }}
          businessDetails={{
            fullName: orderData.buyer?.fullName || orderData.buyer?.name,
            businessName: orderData.buyer?.businessName,
          }}
          formatDate={formatDate}
          onViewProfile={handleViewProfile}
          preferredVendorLocation={formatPreferredLocation(
            orderData.preferredLocation
          )}
          preferredVendorLocationDisplay="inline"
        />

        {/* Order Overview Section */}
        <OrderOverview orderData={{ ...orderData, platformFeeItem }} />
        <AdditionalProductTable
          additionalRequiredProduct={orderData.additionalRequiredProduct}
        />

        {/* Transport Details Card */}
        {(quoteData.packageDimensions?.length > 0 ||
          quoteData.pickUpAddress ||
          quoteData.trackerData) && (
          <TransportDetailsCard
            packages={quoteData.packageDimensions || []}
            trackerData={quoteData.trackerData}
            pickupAddress={quoteData.pickUpAddress}
            farmName={orderData?.farmData?.farmName}
          />
        )}

        {shouldShowTrackerRequirementCard && (
          <TrackerRequirementSummaryCard
            trackerRequired={orderData?.trackerRequired}
            trackerCost={orderData?.trackerCost}
          />
        )}

        {/* Additional Notes Card */}
        <AdditionalNotesSummaryCard
          notes={orderData.notes || orderData.additionalNotes || 'N/A'}
          furtherNegotiationText={
            orderData.furtherNegotiationPossible === true
              ? 'Yes'
              : orderData.furtherNegotiationPossible === false
              ? 'No'
              : 'No'
          }
        />
      </div>

      {/* Add Items Modal */}
      {showAddItemsModal && (
        <AddItemsTransportModal
          isOpen={showAddItemsModal}
          onClose={() => {
            setShowAddItemsModal(false);
            setCurrentTransxRfqId(null);
          }}
          orderId={orderId}
          refetchOrder={refetchOrderDetails}
          rfqId={
            currentTransxRfqId ||
            orderData?.sellerPo?.rfqId ||
            orderData?.transxPo?.rfqId ||
            null
          }
          packages={packageData}
          onConfirm={(selectedPackageNames: string[]) => {
            // Filter selected packages from packageData
            const selected = packageData.filter((pkg: any) =>
              selectedPackageNames.includes(pkg.packageName)
            );
            setSelectedPackages(selected);
            setShowAddItemsModal(false);
            setCurrentTransxRfqId(null);
            // Note: Success toast is handled in the modal after API call
          }}
        />
      )}

      {/* Package Selection Modal for Shipping Label */}
      {showPackageSelectionModal && (
        <PackageSelectionModal
          isOpen={showPackageSelectionModal}
          onClose={() => setShowPackageSelectionModal(false)}
          packages={selectedPackages.map((pkg: any) => ({
            packageName: pkg.packageName,
            transxId: pkg.transxId,
          }))}
          onSelect={handlePackageSelect}
        />
      )}

      {/* Confirmation Modal */}
      {showConfirmationModal && (
        <ConfirmationModal
          isOpen={showConfirmationModal}
          onClose={() => setShowConfirmationModal(false)}
          onConfirm={handleConfirmationYes}
          onDownloadLabel={handlePackageSelect}
        />
      )}
      {showNftReceivedCard && (
        <NftSentCard
          flipped={flipped}
          setFlipped={setFlipped}
          vanished={vanished}
          setVanished={setVanished}
          initial={initial}
          setInitial={setInitial}
          handleClick={handleClick}
          order={orderData}
          setshowNftReceivedCard={setshowNftReceivedCard}
          isfly={isflyDown}
          isflyUp={isflyUp}
          handleUpdate={handleUpdate}
        />
      )}
      {/* QR Modal */}
      {showQRModal && (
        <ShowQRPickupModal
          isOpen={showQRModal}
          onClose={() => setShowQRModal(false)}
          details={{
            ...(qrModalDetails || {}),
            generateData: qrData || undefined,
          }}
        />
      )}

      {/* NFT Card Preview */}
      {showNft && (
        <NftCardPreview
          order={orderData}
          show={showNft}
          onClose={() => setShowNft(false)}
          handleQRClick={(e: any) => {
            e.preventDefault();
            e.stopPropagation();
            setShowOrderDetailsModal(true);
          }}
        />
      )}

      {/* Order Detail Modal - shows on click QR of card preview */}
      {showOrderDetailsModal && (
        <OrderDetailModal
          orderDetails={orderData}
          onClose={() => setShowOrderDetailsModal(false)}
        />
      )}

      {/* Buyer Profile Modal */}
      {(orderData?.buyer?.id || orderData?.buyerId) && (
        <BuyerProfileModal
          isOpen={isProfileModalOpen}
          onClose={handleCloseProfileModal}
          buyerId={orderData?.buyer?.id || orderData?.buyerId}
          userType="buyer"
        />
      )}
    </div>
  );
}
