'use client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { NFTCard } from 'apps/buyer/components/nft-card/NftCard';
import PlaceBidModal from 'apps/buyer/components/modal/PlaceBidModal';
import RejectInvitedRfq from 'apps/buyer/components/modal/success-modal';
import {
  FETCH_BANK_LIST,
  GET_LINK_TOKEN,
  SECONDARY_PRODUCT_DETAIL,
} from 'apps/buyer/graphql/queries';
import { useMutation, useQuery } from '@apollo/client';
import { STORE_PLAID_CREDENTIALS } from 'apps/buyer/graphql/mutation';
import CenteredLoader from 'apps/buyer/components/loader/CenteredLoader';
import BankListModal from '../../../components/modal/select-bank';
import toast from 'react-hot-toast';
import ConfirmationModal from 'apps/buyer/components/modal/confirmation-modal';
import {
  CONFIRM_SECONDARY_ORDER,
  PLACE_BID,
} from 'apps/buyer/graphql/mutation/secondary-market';
import CountTimer from 'apps/buyer/components/timer/timer';
import {
  buildPayxExtraBody,
  formatDate,
  formattedAddress,
  getKycStatus,
  handleRequestKyc,
} from 'apps/buyer/utils/functions';
import { socket } from 'apps/buyer/utils/socket';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import {
  initializeSocketListeners,
  PayxSocketListeners,
} from 'apps/buyer/utils/SocketData';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import PayxConfirmationModal from 'apps/buyer/components/modal/payx-confirmation';
import moment from 'moment';
import { CREATE_DIRECT_PAYMENT } from 'apps/buyer/graphql/queries/direct-bank';
import DirectBankModal from 'apps/buyer/components/modal/Direct-bank-Modal ';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_CONFIRM_SECONDARY_ORDER_FIXED_TYPE,
  BUYER_SECONDARY_ORDER_BUYNOW,
} from 'apps/buyer/constants/mix_panel_constant';
import { REQUEST_KYC } from 'apps/buyer/graphql/mutation/shufti-pro';
import AlertModal from 'apps/buyer/components/modal/AlertModal';
import kycStartIllustration from '../../../assets/kyc-symbol.jpg';
import Cookies from 'js-cookie';
import { useConvertedPrice } from 'apps/buyer/utils/currency';
import { ImageGallery } from '../../../components/image-gallery';
import { RFQDetailsCard, TransportDetailsCard, ContentCard, PageHeader, Badge } from '@wtx/shared/ui';
import { AdditionalNotesBySeller } from '../../../components/additional-notes-by-seller';
import { Breadcrumb } from '../../../components/breadcrumb';
import BuyerProfileModal from '../../../components/new-rfq/BuyerProfileModal';
import AttachmentViewer from '../../../components/message/attachment-viewer';
import { Download, ChevronDown, FileText } from 'lucide-react';
import styles from './productdetailpage.module.css';

const endTime = new Date();
endTime.setHours(endTime.getHours() + 2);


export default function ProductDetailsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id: any = searchParams.get('id');
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [bankListOpen, setBankListOpen] = useState(false);
  const [fetchToken, setFetchToken] = useState('');
  const [existingModal, setExistingModal] = useState(false);
  const [DirectOpen, setDirectOpen] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [PayxOpen, setPAyxOpen] = useState(false);
  const [optionMethod, setOptionMethod] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [bankList, setBankList] = useState([]);
  const [time, setTime] = useState<any>(null);
  const [amount, setamount] = useState('');
  const [transferLoader, setTranferLoader] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bidAmount, setBidAmount] = useState('');
  const [SecondaryProductDetail, setSecondaryListProductDetail] =
    useState<any>(undefined);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalType, setModalType] = useState<'onboarding' | 'kyc' | 'bank' | null>(null);
  const [sendamount, setsendamount] = useState('');
  const [platformfeeamount, setplatformamount] = useState('')
  const [payxResponse, setPayxResponse] = useState<any>([])
  const [open, setOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileUserId, setProfileUserId] = useState<string>('');
  const [profileUserType, setProfileUserType] = useState<string>('buyer');
  const [isHealthViewerOpen, setIsHealthViewerOpen] = useState(false);
  const currentTime = new Date();
  const pathName = usePathname();
  const getUserId = () => {
    const UserId = Cookies.get('userId') || '';
    return UserId;
  };
  const PaXUserId = () => {
    const PayxId = Cookies.get('PayxId') || '';

    return PayxId;
  };
  // Called custom socket connection Hook based on path
  useSocketHook(pathName);
  let toastId: any;

  const {
    data,
    loading,
    refetch: secondaryRefetch,
  } = useQuery(SECONDARY_PRODUCT_DETAIL, {
    variables: {
      secondaryProductDetailsId: id,
    },
  });
  const [RequestKYC] = useMutation(REQUEST_KYC);

  useEffect(() => {
    if (data?.secondaryProductDetails?.data) {
      setSecondaryListProductDetail(data?.secondaryProductDetails?.data);
    }
  }, [data]);

  useEffect(() => {
    const storedProfile = window.localStorage.getItem('profile');
    if (storedProfile) {
      try {
        const parsed = JSON.parse(storedProfile);

        if (!parsed?.onboardedStatus) {
          setModalType('onboarding');
          setShowModal(true);
        } else if (getKycStatus(parsed?.kyc)) {
          setModalType('kyc');
          setShowModal(true);
        } else if (!parsed?.isAccountAdded) {
          setModalType('bank');
          setShowModal(true);
        }
      } catch (error) {
        console.error(error);
      }
    }
  }, []);

  const handleModal = async () => {
    if (modalType === 'onboarding') {
      window.location.href = '/onboarding';
      setShowModal(false);
    } else if (modalType === 'kyc') {
      await handleRequestKyc(RequestKYC);
      setShowModal(false);
    } else if (modalType === 'bank') {
      window.location.href = '/app/profile';
      setShowModal(false);
    }
  };

  const handleClose = () => {
    setShowModal(false);
  };

  // Default values
  const handleSuccess = (bidAmount: string) => {
    setIsModalOpen(false);
    setAcceptOpen(true);
  };
  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDENTIALS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });
  const [confirmOrder] = useMutation(CONFIRM_SECONDARY_ORDER);
  const [placeBid] = useMutation(PLACE_BID);
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);

  const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_BANK_LIST, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  const {
    loading: linkTokenLoader,
    data: linkTokenData,
    refetch,
  } = useQuery(GET_LINK_TOKEN, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  useEffect(() => {
    if (linkTokenData?.getLinkToken?.token)
      setFetchToken(linkTokenData?.getLinkToken?.token);
  }, [linkTokenData]);

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts?.length)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  // Plaid logic starts here

  const config = {
    token: fetchToken,
    onSuccess: async (public_token: any, metadata: any) => {
      setFetchToken('');
      refetch();
      try {
        toastId = toast.loading('Linking bank account...');
        const { data } = await storePlaidCreds({
          variables: {
            publicToken: metadata?.public_token,
            userType: 'BUYER',
          },
        });
        if (data?.storePlaidCredentials?.success) {
          toast.success('Bank account added successfully!');
          refetchBankList();
          setBankListOpen(true);
        } else {
          toast.error(data?.storePlaidCredentials?.message);
        }
        toast.dismiss(toastId);
      } catch (err: any) {
        console.log(err.message);
        toast.dismiss(toastId);
      }
    },
    onExit: (error: any, metadata: any) => {
      existingModal && setBankListOpen(true);
    },
  };

  const { open: openPlaid, ready } = usePlaidLink(config);

  const handleConfirmOrder = async () => {
    if (
      selectedBank?.balances?.available <
      SecondaryProductDetail?.fixedPriceDetails?.price
    ) {
      toast.error('Insufficient Funds!');
      return;
    }
    toastId = toast.loading('Payment Initiated');
    setTranferLoader(true);
    try {
      const { data } = await confirmOrder({
        variables: {
          input: {
            accountId: selectedBank?.account_id,
            orderId: id,
            paymentBy: 'PLAID',
          },
        },
      });
      if (data?.confirmOrder?.success) {
        setTranferLoader(false);
        toast.dismiss(toastId);
        setOpen(true);
        setTimeout(() => {
          window.location.href = '/secondary-market';
        }, 1500);
      } else {
        toast.error(data?.confirmOrder?.message);
        toast.dismiss(toastId);
        setTranferLoader(false);
      }
    } catch (err: any) {
      console.log(err.message);
      toast.dismiss(toastId);
      setTranferLoader(false);
    }
  };
  const handlePlaceBid = async () => {
    if (
      selectedBank?.balances?.available < parseInt(bidAmount) ||
      parseFloat(selectedBank?.balances?.available) < parseFloat(bidAmount)
    ) {
      toast.error('Insufficient Funds!');
      return;
    }
    toastId = toast.loading('Payment Initiated');
    setTranferLoader(true);
    try {
      const { data } = await placeBid({
        variables: {
          input: {
            accountId: selectedBank?.account_id,
            orderId: id,
            bidPrice: parseFloat(bidAmount),
          },
        },
      });
      if (data?.placeBid?.success) {
        setTranferLoader(false);
        toast.dismiss(toastId);
        setOpen(true);
        secondaryRefetch({
          secondaryProductDetailsId: id, // Optionally update variables here
        });
        setTimeout(() => {
          window.location.href = '/secondary-market';
        }, 1500);
      } else {
        toast.error(data?.placeBid?.message);
        toast.dismiss(toastId);
        setTranferLoader(false);
      }
    } catch (err: any) {
      console.log(err.message);
      toast.dismiss(toastId);
      setTranferLoader(false);
    }
  };
  const HandleConfirmOrder = async (paymentId: any) => {
    const UserId = getUserId();
    try {
      const { data: confirm } = await confirmOrder({
        variables: {
          input: {
            accountId: UserId,
            orderId: id,
            paymentBy: 'MANUAL',
            paymentId: paymentId,
          },
        },
      });
      trackMixpanelEvent(BUYER_CONFIRM_SECONDARY_ORDER_FIXED_TYPE, {
        orderId: id,
        status: confirm?.confirmOrder?.success,
      });
      if (confirm?.confirmOrder?.success) {
        setTranferLoader(false);
        toast.dismiss(toastId);
        setOpen(true);
        setTimeout(() => {
          window.location.href = '/secondary-market';
        }, 1500);
      } else {
        toast.error(confirm?.confirmOrder?.message);
        toast.dismiss(toastId);
        setTranferLoader(false);
      }
    } catch (err: any) {
      console.log(err.message);
      toast.dismiss(toastId);
      setTranferLoader(false);

    }
  }

  const makeDirectTransferApiCall = async ({
    transactionId,
    receiptUrl,
  }: {
    transactionId: string;
    receiptUrl: string;
  }) => {
    toastId = toast.loading('Payment Initiated');
    setTranferLoader(true);
    const UserId = getUserId();
    try {
      const { data } = await createPayment({
        variables: {
          input: {
            paymentBy: 'SECONDARY_ORDER',
            accountId: UserId,
            amount: parseFloat(SecondaryProductDetail?.fixedPriceDetails?.price)
              .toFixed(2)
              ?.toString(),
            receipientEmail: SecondaryProductDetail?.poDetails?.buyer?.email,
            receipientId: SecondaryProductDetail?.createdBy,
            receipientName: SecondaryProductDetail?.poDetails?.buyer?.fullName,
            receipientType: 'BUYER',
            image: receiptUrl,
            referenceId: transactionId,
          },
        },
      });
      if (data?.createPayment?.success) {
        HandleConfirmOrder(data?.createPayment?.paymentId)
        setTranferLoader(false);
      } else {
        toast.error(data?.createPayment?.message);
        toast.dismiss(toastId);
        setTranferLoader(false);
      }
    } catch (err: any) {
      console.log(err.message);
      toast.dismiss(toastId);
      setTranferLoader(false);
    }
  };
  const PayxExtraBody = buildPayxExtraBody(
    PaXUserId(),
    SecondaryProductDetail?.createdBy,
    SecondaryProductDetail?.poDetails?.buyer?.fullName,
    'BUYER',
    'SECONDARY_ORDER',
    "BUYER",
    getUserId(),
    sendamount,
    parseFloat(SecondaryProductDetail?.fixedPriceDetails?.price)
      .toFixed(2)
      ?.toString(),
    platformfeeamount,
    SecondaryProductDetail?.poDetails?.buyer?.email,
  );
  const addBankHandler = () => {
    if (ready && fetchToken.length) {
      setAcceptOpen(false);
      if (bankList?.length) setBankListOpen(true);
      else openPlaid();
    }
  };
  useEffect(() => {
    if (!SecondaryProductDetail) {
      return;
    }

    if (PayxOpen) {
      const price =
        SecondaryProductDetail?.orderType === 'AUCTION'
          ? SecondaryProductDetail?.highestBid === '0'
            ? SecondaryProductDetail?.auctionDetails?.startingBid
            : SecondaryProductDetail?.highestBid
          : SecondaryProductDetail?.fixedPriceDetails?.price;
      // Initialize socket listeners
      const cleanup = PayxSocketListeners(
        socket,
        id,
        null,
        parseFloat(price).toFixed(2).toString(),

        moment(SecondaryProductDetail?.poDetails?.createdAt)
          .local()
          .format('YYYY-MM-DD')
          .toString(),
        PayxExtraBody,
        setPayxResponse
      );
      // Cleanup listeners on unmount or socket change
      return cleanup;
    }
  }, [socket, PayxOpen, SecondaryProductDetail, PayxExtraBody, id]);
  // Using Socket Function and Update APi Data based on different Event
  useEffect(() => {
    // Initialize socket listeners
    const cleanup = initializeSocketListeners(
      socket,
      'Detail',
      setSecondaryListProductDetail
    );

    // Cleanup listeners on unmount or socket change
    return cleanup;
  }, [socket]);
  const { convertPrice } = useConvertedPrice();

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

  // Prepare image gallery URLs
  const getImageGalleryUrls = (): string[] => {
    if (SecondaryProductDetail?.productImages && Array.isArray(SecondaryProductDetail.productImages)) {
      return sanitizeAndDedupeImageUrls(SecondaryProductDetail.productImages);
    }

    // Fallback to old method (poDetails.item.image and extraImage)
    const rawImages: string[] = [];
    const mainImage = SecondaryProductDetail?.poDetails?.item?.image;
    const extraImages = SecondaryProductDetail?.poDetails?.item?.extraImage || [];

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

  const imageGalleryUrls = getImageGalleryUrls();

  // Calculate days until expiry
  const calculateDaysUntilExpiry = () => {
    const expiryDate = SecondaryProductDetail?.fixedPriceDetails?.availableUntil;
    if (!expiryDate) return 0;
    const expiry = moment(expiryDate);
    const now = moment();
    const diffInDays = expiry.diff(now, 'days');
    return diffInDays > 0 ? diffInDays : 0;
  };

  // Format quantity
  const formatQuantity = () => {
    const qty = SecondaryProductDetail?.quantity || SecondaryProductDetail?.poDetails?.item?.quantity || 0;
    const unit = SecondaryProductDetail?.unit || SecondaryProductDetail?.poDetails?.item?.unit || '';
    if (!qty) return 'N/A';
    // Convert to Ton if quantity is large enough
    if (qty >= 1000 && (unit.toLowerCase().includes('kilogram') || unit.toLowerCase().includes('kg'))) {
      return `${(qty / 1000).toFixed(1)} Ton`;
    }
    return `${qty} ${unit}`;
  };

  const daysUntilExpiry = SecondaryProductDetail?.expiresIn;
  const expiryDate = SecondaryProductDetail?.expiryDate || SecondaryProductDetail?.fixedPriceDetails?.availableUntil || SecondaryProductDetail?.auctionDetails?.endTime;
  const isExpired = daysUntilExpiry === 0 && expiryDate ? true : false;
  const resolvedLivestockData =
    SecondaryProductDetail?.livestockData ||
    SecondaryProductDetail?.poDetails?.livestockData ||
    null;
  const isLivestockProduct =
    String(
      SecondaryProductDetail?.productType ||
      resolvedLivestockData?.productSummary?.productType ||
      resolvedLivestockData?.shipmentDetails?.shipmentType ||
      SecondaryProductDetail?.poDetails?.item?.categoryName ||
      ''
    )
      .trim()
      .toLowerCase() === 'livestock';
  const livestockShipmentDetails = resolvedLivestockData?.shipmentDetails || {};
  const livestockProductSummary = resolvedLivestockData?.productSummary || {};
  const livestockHeadcount =
    livestockShipmentDetails?.headcount ??
    SecondaryProductDetail?.quantity ??
    SecondaryProductDetail?.poDetails?.item?.quantity ??
    '-';
  const livestockBreed = livestockShipmentDetails?.breed || '-';
  const livestockAverageWeight =
    livestockProductSummary?.averageWeightKg !== undefined &&
    livestockProductSummary?.averageWeightKg !== null &&
    `${livestockProductSummary?.averageWeightKg}`.trim() !== ''
      ? `${livestockProductSummary.averageWeightKg} kg`
      : '-';
  const livestockCategoryBadge =
    SecondaryProductDetail?.productType ||
    livestockProductSummary?.productType ||
    SecondaryProductDetail?.poDetails?.item?.categoryName ||
    'N/A';
  const livestockSubcategoryBadge = livestockBreed !== '-' ? livestockBreed : 'N/A';
  const orderStatusRaw =
    SecondaryProductDetail?.poDetails?.orderStatus ||
    SecondaryProductDetail?.poDetails?.changeLog?.[
      (SecondaryProductDetail?.poDetails?.changeLog?.length || 1) - 1
    ]?.orderStatus ||
    '';
  const isInTransitOrder =
    String(orderStatusRaw).trim().toUpperCase() === 'IN_TRANSIT';
  const unitPriceForShipment =
    Number(
      SecondaryProductDetail?.listedPrice ||
      SecondaryProductDetail?.fixedPriceDetails?.price ||
      0
    ) || 0;
  const numericHeadcount = Number(livestockHeadcount);
  const hasValidHeadcount =
    livestockHeadcount !== '-' && Number.isFinite(numericHeadcount) && numericHeadcount > 0;
  const totalShipmentPrice = hasValidHeadcount ? unitPriceForShipment * numericHeadcount : null;
  const totalShipmentPriceText =
    totalShipmentPrice !== null && Number.isFinite(totalShipmentPrice)
      ? convertPrice(totalShipmentPrice)
      : '-';
  const pickupAddressSource = SecondaryProductDetail?.poDetails?.pickupAddress || {};
  const deliveryAddressSource =
    (Array.isArray(SecondaryProductDetail?.poDetails?.deliveryAddress) &&
      SecondaryProductDetail?.poDetails?.deliveryAddress?.[0]) ||
    {};
  const currentLocation = [
    pickupAddressSource?.city,
    pickupAddressSource?.state,
    pickupAddressSource?.country,
  ]
    .filter(Boolean)
    .join(', ') || '-';
  const routeStart = pickupAddressSource?.state || pickupAddressSource?.city || '-';
  const routeEnd = deliveryAddressSource?.state || deliveryAddressSource?.city || '-';
  const originalRoute =
    routeStart !== '-' && routeEnd !== '-' ? `${routeStart} -> ${routeEnd}` : '-';
  const estimatedArrival = (() => {
    const fromExpectedDelivery = SecondaryProductDetail?.poDetails?.expectedDeliveryDate;
    if (fromExpectedDelivery) {
      const expectedDate = moment(fromExpectedDelivery);
      if (expectedDate.isValid()) {
        const diff = Math.max(
          expectedDate.startOf('day').diff(moment().startOf('day'), 'days'),
          0
        );
        return `${diff} ${diff === 1 ? 'Day' : 'Days'}`;
      }
    }
    const pickupWindow = livestockShipmentDetails?.pickupWindow;
    if (pickupWindow && typeof pickupWindow === 'string' && pickupWindow.includes('to')) {
      const windowEnd = pickupWindow.split('to')[1]?.trim();
      const endDate = moment(windowEnd);
      if (endDate.isValid()) {
        const diff = Math.max(
          endDate.startOf('day').diff(moment().startOf('day'), 'days'),
          0
        );
        return `${diff} ${diff === 1 ? 'Day' : 'Days'}`;
      }
    }
    return '-';
  })();
  const allowedRerouteRadius = (() => {
    const radius =
      livestockShipmentDetails?.allowedRerouteRadius ??
      livestockShipmentDetails?.rerouteRadius ??
      150;
    if (radius === null || radius === undefined || `${radius}`.trim() === '') return '-';
    return `${radius} miles`;
  })();
  const rerouteDistanceFromBuyer =
    SecondaryProductDetail?.aitPurchaseFlow?.rerouteDistanceMiles ??
    SecondaryProductDetail?.poDetails?.aitPurchaseFlow?.rerouteDistanceMiles ??
    92;
  const shipmentOriginTitle =
    livestockProductSummary?.farmName ||
    SecondaryProductDetail?.poDetails?.seller?.businessName ||
    SecondaryProductDetail?.sellerDetails?.businessName ||
    '-';
  const shipmentOriginAddress = [
    pickupAddressSource?.addressLine1,
    pickupAddressSource?.addressLine2,
    pickupAddressSource?.city,
    pickupAddressSource?.state,
    pickupAddressSource?.postalCode || pickupAddressSource?.zipCode || pickupAddressSource?.pincode,
    pickupAddressSource?.country,
  ]
    .filter(Boolean)
    .join(', ') || '-';
  const originalDeliveryTitle = SecondaryProductDetail?.buyerDetails?.businessName || 'Destination';
  const originalDeliveryAddress = [
    deliveryAddressSource?.addressLine1,
    deliveryAddressSource?.addressLine2,
    deliveryAddressSource?.city,
    deliveryAddressSource?.state,
    deliveryAddressSource?.postalCode || deliveryAddressSource?.zipCode || deliveryAddressSource?.pincode,
    deliveryAddressSource?.country,
  ]
    .filter(Boolean)
    .join(', ') || '-';
  const healthComplianceDocs:any = (() => {
    const docsFromLivestock =
      resolvedLivestockData?.productSummary?.healthCertificates ||
      resolvedLivestockData?.attributes?.healthCertificates ||
      [];

    // Filter to only include docs with valid URLs
    const normalized = (docsFromLivestock as any[])
      .filter(Boolean)
      .map((doc: any, index: number) => {
        if (!doc) return null;
        const url = typeof doc === 'string' ? doc : doc?.url;
        if (!url) return null;
        return {
          id: doc?.id || `health-doc-${index + 1}`,
          url: url,
          name: doc?.name || `Health Document ${index + 1}`,
          type: doc?.type || 'document',
        };
      })
      .filter(Boolean);

    return normalized;
  })();
  const


    preparationTime = SecondaryProductDetail?.preparationTime || SecondaryProductDetail?.estimatedPreparationTime || 0;
  const price = unitPriceForShipment;
  const livestockExpiresInText = (() => {
    if (daysUntilExpiry !== null && daysUntilExpiry !== undefined && `${daysUntilExpiry}`.trim() !== '') {
      return `${daysUntilExpiry} ${Number(daysUntilExpiry) === 1 ? 'Day' : 'Days'}`;
    }
    if (estimatedArrival !== '-') return estimatedArrival;
    return `${preparationTime || 0} ${Number(preparationTime) === 1 ? 'Day' : 'Days'}`;
  })();
  // Description with character limit
  const description = SecondaryProductDetail?.description ||
    `N/A`;
  const charLimit = 150;
  const shouldTruncate = description.length > charLimit;
  const displayDescription = shouldTruncate && !showFullDescription
    ? `${description.substring(0, charLimit)}...`
    : description;

  return (
    <>
      {loading ? (
        <CenteredLoader size="lg" minHeight="60vh" />
      ) : (
        <div className={`container-fluid mt-14 ${styles.productDetailContainer}`}>
          {/* Breadcrumb */}
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Secondary Markets', href: '/secondary-market' },
              { label: SecondaryProductDetail?.productName || 'Product' },
            ]}
          />

          {/* Page Header with Badges and Download Button */}
          <PageHeader
            title={SecondaryProductDetail?.productName || 'Product'}
            // onBack={() => router.push('/secondary-market')}
            leftBadges={
              <>
                <Badge>
                  {isLivestockProduct
                    ? `Category: ${livestockCategoryBadge}`
                    : SecondaryProductDetail?.poDetails?.item?.categoryName || 'N/A'}
                </Badge>
                <Badge>
                  {isLivestockProduct
                    ? `Subcategory: ${livestockSubcategoryBadge}`
                    : SecondaryProductDetail?.poDetails?.item?.subCategoryName || 'N/A'}
                </Badge>
              </>
            }
            rightBadges={
              <button
                onClick={() => {
                  // Print functionality
                  window.print();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                }}
              >
                <Badge>
                  <Download size={16} className='me-2' />
                  Download as PDF
                </Badge>
              </button>
            }
          />

          <div className={styles.pageLayout}>
            <div className={styles.leftColumn}>
              {/* Main Content Grid */}
              <div className={styles.contentGrid}>
                {/* Left Section - NFT Card */}
                <div className={styles.nftSection}>
                  <NFTCard
                    size="large"
                    id={id}
                    name={SecondaryProductDetail?.productName}
                    quantity={SecondaryProductDetail?.quantity || SecondaryProductDetail?.poDetails?.item?.quantity}
                    unit={SecondaryProductDetail?.unit || SecondaryProductDetail?.poDetails?.item?.unit}
                    productImage={SecondaryProductDetail?.poDetails?.item?.image}
                  />
                </div>

                {/* Middle Section - Image Gallery */}
                <ImageGallery
                  images={imageGalleryUrls}
                  maxImages={5}
                  hideEmptySlots={true}
                  onImageClick={(imageUrl, index) => {
                    // Optional: Handle image click (e.g., open lightbox)
                    console.log('Image clicked:', imageUrl, index);
                  }}
                />
              </div>

              {/* Buyer Info Content - No Tabs */}
              <div className="mt-4">
                <div className={styles.detailsSection}>
                {/* Description Section */}
                <div className={styles.descriptionSection}>
                  <p className={styles.descriptionText}>
                    {displayDescription}
                  </p>
                  {shouldTruncate && (
                    <button
                      className={styles.seeMoreButton}
                      onClick={() => setShowFullDescription(!showFullDescription)}
                    >
                      {showFullDescription ? 'See Less' : 'See More'}
                      <ChevronDown size={16} className={showFullDescription ? styles.chevronRotated : ''} />
                    </button>
                  )}
                </div>

                {/* RFQ Details Card */}
                <RFQDetailsCard
                  rfqDetails={{
                    id: SecondaryProductDetail?.poDetails?.sellerPo?.rfqId,
                    productName: SecondaryProductDetail?.productName,
                    categoryName: SecondaryProductDetail?.poDetails?.item?.categoryName,
                    createdAt: SecondaryProductDetail?.poDetails?.createdAt,
                    expiryDate: SecondaryProductDetail?.expiryDate || SecondaryProductDetail?.fixedPriceDetails?.availableUntil || SecondaryProductDetail?.auctionDetails?.endTime,
                    quantity: SecondaryProductDetail?.quantity?.toString() || SecondaryProductDetail?.poDetails?.item?.quantity?.toString(),
                    unit: SecondaryProductDetail?.unit || SecondaryProductDetail?.poDetails?.item?.unit,
                    detailRequirements: SecondaryProductDetail?.description,
                    integrityTracker: SecondaryProductDetail?.poDetails?.integrityTracker,
                    expectedPrice: SecondaryProductDetail?.listedPrice || SecondaryProductDetail?.fixedPriceDetails?.price || SecondaryProductDetail?.auctionDetails?.startingBid,
                    buyerData: {
                      image: SecondaryProductDetail?.buyerDetails?.logo || SecondaryProductDetail?.poDetails?.buyer?.image,
                      address: SecondaryProductDetail?.buyerDetails?.address ? [SecondaryProductDetail.buyerDetails.address] : (SecondaryProductDetail?.poDetails?.buyer?.address ? [SecondaryProductDetail.poDetails.buyer.address] : []),
                      buyerRating: SecondaryProductDetail?.buyerDetails?.rating || SecondaryProductDetail?.poDetails?.buyer?.rating,
                      buyerName: SecondaryProductDetail?.buyerDetails?.fullName || SecondaryProductDetail?.buyerDetails?.businessName || SecondaryProductDetail?.poDetails?.buyer?.fullName,
                    },
                  }}
                  preferredVendorLocation={SecondaryProductDetail?.preferredVendorLocations && Array.isArray(SecondaryProductDetail.preferredVendorLocations)
                    ? SecondaryProductDetail.preferredVendorLocations.join(', ')
                    : undefined}
                  businessDetails={{
                    businessName: SecondaryProductDetail?.buyerDetails?.businessName || SecondaryProductDetail?.buyerDetails?.fullName || SecondaryProductDetail?.poDetails?.buyer?.fullName || 'Buyer Company Pvt. LTD',
                    rating: SecondaryProductDetail?.buyerDetails?.rating || SecondaryProductDetail?.poDetails?.buyer?.rating || 0,
                    address: SecondaryProductDetail?.buyerDetails?.address ? [SecondaryProductDetail.buyerDetails.address] : (SecondaryProductDetail?.poDetails?.buyer?.address ? [SecondaryProductDetail.poDetails.buyer.address] : []),
                  }}
                  businessAddress={SecondaryProductDetail?.buyerDetails?.address || SecondaryProductDetail?.poDetails?.buyer?.address}
                  attachments={SecondaryProductDetail?.poDetails?.item?.extraImage || []}
                  hideIntegrityTrackerRow={isLivestockProduct}
                  formatDate={formatDate}
                  onViewProfile={() => {
                    const buyerId = SecondaryProductDetail?.buyerDetails?.id || SecondaryProductDetail?.poDetails?.buyerId;
                    if (buyerId) {
                      setProfileUserId(buyerId);
                      setProfileUserType('buyer');
                      setIsProfileModalOpen(true);
                    }
                  }}
                />

                {isLivestockProduct ? (
                  <>
                    <div className={styles.livestockSectionCard}>
                      <div className={styles.livestockSectionTitle}>Shipment Details</div>
                      <div className={styles.livestockMetricsGrid}>
                        <div className={styles.livestockMetricItem}>
                          <span className={styles.livestockMetricLabel}>Headcount</span>
                          <span className={styles.livestockMetricValue}>
                            {livestockHeadcount !== '-' ? `${livestockHeadcount} Head` : '-'}
                          </span>
                        </div>
                        <div className={styles.livestockMetricItem}>
                          <span className={styles.livestockMetricLabel}>Breed</span>
                          <span className={styles.livestockMetricValue}>{livestockBreed}</span>
                        </div>
                        <div className={styles.livestockMetricItem}>
                          <span className={styles.livestockMetricLabel}>Average Weight</span>
                          <span className={styles.livestockMetricValue}>{livestockAverageWeight}</span>
                        </div>
                      </div>
                    </div>

                    <div className={styles.livestockSectionCard}>
                      <div className={styles.livestockSectionTitle}>Health & Compliance</div>
                      {healthComplianceDocs.length > 0 ? (
                        <div className={styles.healthComplianceGrid}>
                          {healthComplianceDocs.map((doc: any, index: number) => (
                            <div key={doc.id} className={styles.healthComplianceItem}>
                              <div className={styles.healthComplianceContent}>
                                <FileText size={16} className={styles.healthComplianceIcon} />
                                <span className={styles.healthComplianceName}>{doc.name}</span>
                              </div>
                              <button
                                type="button"
                                className={styles.healthComplianceViewBtn}
                                onClick={() => {
                                  setIsHealthViewerOpen(true);
                                }}
                              >
                                View
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className={styles.noCertificatesText}>
                          No Health Certificate Available
                        </div>
                      )}
                    </div>

                    <div className={styles.livestockSectionCard}>
                      <div className={styles.livestockTransportHeader}>
                        <span className={styles.livestockSectionTitle}>Transport Details</span>
                        <span className={styles.aitEnabledBadge}>AIT Enabled</span>
                      </div>
                      <div className={styles.livestockTransportGrid}>
                        <div className={styles.livestockTransportColumn}>
                          <div className={styles.livestockTransportSubTitle}>Current Transit Status</div>
                          <div className={styles.livestockTransportRow}>
                            <span>Current Location</span>
                            <strong>{currentLocation}</strong>
                          </div>
                          <div className={styles.livestockTransportRow}>
                            <span>Original Route</span>
                            <strong>{originalRoute}</strong>
                          </div>
                          <div className={styles.livestockTransportRow}>
                            <span>Estimated Arrival</span>
                            <strong>{estimatedArrival}</strong>
                          </div>
                          <div className={styles.livestockTransportRow}>
                            <span>Allowed Reroute Radius</span>
                            <strong>{allowedRerouteRadius}</strong>
                          </div>
                        </div>
                        <div className={styles.livestockTransportColumn}>
                          <div className={styles.livestockTransportSubTitle}>Shipment Origin</div>
                          <div className={styles.livestockAddressTitle}>{shipmentOriginTitle}</div>
                          <div className={styles.livestockAddressText}>{shipmentOriginAddress}</div>
                          <div className={styles.livestockTransportSubTitle}>Original Delivery Destination</div>
                          <div className={styles.livestockAddressTitle}>{originalDeliveryTitle}</div>
                          <div className={styles.livestockAddressText}>{originalDeliveryAddress}</div>
                        </div>
                      </div>
                      <div className={styles.rerouteNotice}>
                        <div className={styles.rerouteNoticeTitle}>Reroute Rule Notice</div>
                        <div className={styles.rerouteNoticeText}>
                          Shipment reroute allowed within {allowedRerouteRadius}. Distance from your registered location: {rerouteDistanceFromBuyer} miles.
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="mt-4">
                    <TransportDetailsCard
                      packages={SecondaryProductDetail?.poDetails?.packageDimensions && Array.isArray(SecondaryProductDetail.poDetails.packageDimensions) && SecondaryProductDetail.poDetails.packageDimensions.length > 0
                        ? SecondaryProductDetail.poDetails.packageDimensions.map((pkg: any) => ({
                          length: pkg.length,
                          width: pkg.width,
                          height: pkg.height,
                          measurementUnit: pkg.measurementUnit,
                          weight: pkg.weight,
                          unit: pkg.unit,
                          boxCount: pkg.boxCount,
                        }))
                        : []}
                      trackerData={SecondaryProductDetail?.poDetails?.integrityTracker ? {
                        trackerRequired: SecondaryProductDetail?.poDetails?.trackerFee ? '1' : '0',
                        trackerCost: SecondaryProductDetail?.poDetails?.trackerFee?.toString(),
                      } : null}
                      pickupAddress={SecondaryProductDetail?.poDetails?.pickupAddress ? {
                        firmName: SecondaryProductDetail.poDetails.seller?.businessName || SecondaryProductDetail.poDetails.farmData?.farmName,
                        addressLine1: SecondaryProductDetail.poDetails.pickupAddress.addressLine1,
                        addressLine2: SecondaryProductDetail.poDetails.pickupAddress.addressLine2,
                        city: SecondaryProductDetail.poDetails.pickupAddress.city,
                        state: SecondaryProductDetail.poDetails.pickupAddress.state,
                        country: SecondaryProductDetail.poDetails.pickupAddress.country,
                        zipCode: SecondaryProductDetail.poDetails.pickupAddress.postalCode || SecondaryProductDetail.poDetails.pickupAddress.zipCode,
                        contactPerson: SecondaryProductDetail.poDetails.seller?.fullName,
                        phoneNumber: SecondaryProductDetail.poDetails.pickupAddress.phone,
                      } : (SecondaryProductDetail?.poDetails?.seller?.address ? {
                        firmName: SecondaryProductDetail.poDetails.seller?.businessName || SecondaryProductDetail.poDetails.farmData?.farmName,
                        addressLine1: SecondaryProductDetail.poDetails.seller.address.addressLine1,
                        addressLine2: SecondaryProductDetail.poDetails.seller.address.addressLine2,
                        city: SecondaryProductDetail.poDetails.seller.address.city,
                        state: SecondaryProductDetail.poDetails.seller.address.state,
                        country: SecondaryProductDetail.poDetails.seller.address.country,
                        zipCode: SecondaryProductDetail.poDetails.seller.address.zipCode,
                        contactPerson: SecondaryProductDetail.poDetails.seller?.businessName,
                        phoneNumber: SecondaryProductDetail.poDetails.seller?.phone,
                      } : null)}
                      integrityTracker={SecondaryProductDetail?.poDetails?.integrityTracker}
                      farmName={SecondaryProductDetail?.poDetails?.farmData?.farmName}
                    />
                  </div>
                )}

                {/* Additional Notes by Seller Card */}
                <div className="mt-4">
                  <AdditionalNotesBySeller
                    notes={SecondaryProductDetail?.poDetails?.notes}
                    // description={SecondaryProductDetail?.description}
                    seller={{
                      ...SecondaryProductDetail?.poDetails?.seller,
                      businessName: SecondaryProductDetail?.sellerDetails?.businessName || SecondaryProductDetail?.poDetails?.seller?.businessName,
                      email: SecondaryProductDetail?.sellerDetails?.email || SecondaryProductDetail?.poDetails?.seller?.email,
                      phone: SecondaryProductDetail?.sellerDetails?.phone || SecondaryProductDetail?.poDetails?.seller?.phone,
                      rating: SecondaryProductDetail?.sellerDetails?.rating,
                      verified: SecondaryProductDetail?.sellerDetails?.verified,
                      address: SecondaryProductDetail?.sellerDetails?.address || SecondaryProductDetail?.poDetails?.seller?.address,
                      logo: SecondaryProductDetail?.sellerDetails?.logo || SecondaryProductDetail?.poDetails?.seller?.logo,
                    }}
                    onViewProfile={() => {
                      const sellerId = SecondaryProductDetail?.sellerDetails?.id || SecondaryProductDetail?.poDetails?.sellerId;
                      if (sellerId) {
                        setProfileUserId(sellerId);
                        setProfileUserType('seller');
                        setIsProfileModalOpen(true);
                      }
                    }}
                  />
                </div>
              </div>
              </div>
            </div>

            {/* Right Sidebar - Sticky */}
            <aside className={styles.rightSidebar}>
              <div className={styles.rightSidebarSticky}>
                {/* Right Section - Purchase Card */}
                <div className={styles.purchaseCard}>
                  {SecondaryProductDetail?.orderType === 'AUCTION' ? (
                    // Auction Product Layout
                    <>
                      <div className={styles.priceSection}>
                        <p className={styles.price}>
                          {convertPrice(
                            SecondaryProductDetail.highestBid === '0'
                              ? SecondaryProductDetail?.auctionDetails?.startingBid
                              : SecondaryProductDetail?.highestBid
                          ) || 'N/A'}
                        </p>
                      </div>
                      <div className={styles.quantitySection}>
                        <span className={styles.quantityText}>Quantity: {formatQuantity()}</span>
                      </div>
                      <div className={styles.detailsGrid}>
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>Expires In</span>
                          <span className={styles.detailValue}>
                            {SecondaryProductDetail?.auctionDetails?.endTime
                              ? moment(SecondaryProductDetail?.auctionDetails?.endTime).diff(moment(), 'days')
                              : 0}{' '}
                            Days
                          </span>
                        </div>
                        <div className={styles.detailItem}>
                          {/* Empty space for alignment */}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          const storedProfile = window.localStorage.getItem('profile');
                          if (storedProfile) {
                            try {
                              const parsed = JSON.parse(storedProfile);
                              if (!parsed?.onboardedStatus) {
                                setModalType('onboarding');
                                setShowModal(true);
                                return;
                              }
                              if (getKycStatus(parsed?.kyc)) {
                                setModalType('kyc');
                                setShowModal(true);
                                return;
                              }
                              if (!parsed?.isAccountAdded) {
                                setModalType('bank');
                                setShowModal(true);
                                return;
                              }
                            } catch (error) {
                              console.error(error);
                            }
                          }
                          setIsModalOpen(true);
                        }}
                        className={styles.buyButton}
                        disabled={
                          new Date(
                            SecondaryProductDetail?.auctionDetails?.endTime
                          ) < currentTime
                        }
                      >
                        Place Your Bid
                      </button>
                      <CountTimer
                        item={SecondaryProductDetail}
                        endTime={SecondaryProductDetail?.auctionDetails?.endTime}
                        startTime={
                          SecondaryProductDetail?.auctionDetails?.startTime
                        }
                      />
                    </>
                  ) : (
                    // Fixed Price Product Layout
                    <>
                      {isLivestockProduct ? (
                        <>
                          {isInTransitOrder && (
                            <span className={styles.purchaseStatusTag}>IN TRANSIT</span>
                          )}
                          <div className={styles.priceSection}>
                            <p className={styles.price}>{convertPrice(price) || 'N/A'}</p>
                            <span className={styles.perUnitText}>Per Head</span>
                          </div>
                          <div className={styles.totalShipmentPriceText}>
                            Total Shipment Price: <strong>{totalShipmentPriceText}</strong>
                          </div>
                          <div className={styles.detailsGrid}>
                            <div className={styles.detailItem}>
                              <span className={styles.detailLabel}>Headcount</span>
                              <span className={styles.detailValue}>
                                {hasValidHeadcount ? `${livestockHeadcount} Animals` : '-'}
                              </span>
                            </div>
                            <div className={styles.detailItem}>
                              <span className={styles.detailLabel}>Expires In</span>
                              <span className={styles.detailValue}>{livestockExpiresInText}</span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className={styles.priceSection}>
                            <p className={styles.price}>{convertPrice(price) || 'N/A'}</p>
                          </div>
                          <div className={styles.quantitySection}>
                            <span className={styles.quantityText}>Quantity: {formatQuantity()}</span>
                          </div>
                          <div className={styles.detailsGrid}>
                            <div className={styles.detailItem}>
                              <span className={styles.detailLabel}>Est. Preparation Time</span>
                              <span className={styles.detailValue}>
                                {preparationTime} {preparationTime === 1 ? 'Day' : 'Days'}
                              </span>
                            </div>
                            <div className={styles.detailItem}>
                              <span className={styles.detailLabel}>Expires In</span>
                              <span className={styles.detailValue}>
                                {daysUntilExpiry} {daysUntilExpiry === 1 ? 'Day' : 'Days'}
                              </span>
                            </div>
                          </div>
                        </>
                      )}
                      <button
                        onClick={() => {
                          const storedProfile = window.localStorage.getItem('profile');
                          if (storedProfile) {
                            try {
                              const parsed = JSON.parse(storedProfile);
                              if (!parsed?.onboardedStatus) {
                                setModalType('onboarding');
                                setShowModal(true);
                                return;
                              }
                              if (getKycStatus(parsed?.kyc)) {
                                setModalType('kyc');
                                setShowModal(true);
                                return;
                              }
                              if (!parsed?.isAccountAdded) {
                                setModalType('bank');
                                setShowModal(true);
                                return;
                              }
                            } catch (error) {
                              console.error(error);
                            }
                          }
                          trackMixpanelEvent(BUYER_SECONDARY_ORDER_BUYNOW, {
                            orderId: id,
                          });
                          router.push(`/productdetailpage/${id}/checkout`);
                        }}
                        disabled={transferLoader || isExpired}
                        className={`${styles.buyButton} ${isLivestockProduct ? styles.buyButtonLivestock : ''}`}
                      >
                        {isLivestockProduct ? 'Submit Purchase Offer' : 'Buy Now'}
                      </button>
                    </>
                  )}
                </div>

                {/* How it works */}
                <div className={styles.howItWorksSection}>
                  <ContentCard title="How it works?">
                    <div className={styles.stepsContainer}>
                      <div className={styles.stepItem}>
                        <div className={styles.stepContent}>
                          <h6 className={styles.stepTitle}>
                            {isLivestockProduct ? '1. Submit Purchase Offer' : 'Buy & Order Creation'}
                          </h6>
                          <p className={styles.stepDescription}>
                            {isLivestockProduct
                              ? 'Place an offer and lock funds in escrow. Reroute logistics will be validated automatically.'
                              : 'Purchase the order, and it will be automatically added to your Orders page.'}
                          </p>
                        </div>
                      </div>
                      <div className={styles.stepItem}>
                        <div className={styles.stepContent}>
                          <h6 className={styles.stepTitle}>
                            {isLivestockProduct ? '2. Confirm Reroute & GoX' : 'Arrange Transport & Assign Seller'}
                          </h6>
                          <p className={styles.stepDescription}>
                            {isLivestockProduct
                              ? 'Once accepted, GoX assigns the new destination and updates the transit ETA.'
                              : 'Arrange transport, and the seller will ship the product to the assigned transport provider.'}
                          </p>
                        </div>
                      </div>
                      <div className={styles.stepItem}>
                        <div className={styles.stepContent}>
                          <h6 className={styles.stepTitle}>
                            {isLivestockProduct ? '3. Final Delivery' : 'Final Pickup & Completion'}
                          </h6>
                          <p className={styles.stepDescription}>
                            {isLivestockProduct
                              ? 'The livestock is delivered to your new location. Escrow releases funds upon completion.'
                              : 'The transport provider picks up the product from the seller, delivers it to the specified delivery address, and the order is marked as completed.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </ContentCard>
                </div>
              </div>
            </aside>
          </div>
          {isModalOpen && (
            <PlaceBidModal
              successHandler={handleSuccess}
              handleClose={() => {
                setIsModalOpen(false);
                setBidAmount('');
              }}
              currentBid={
                SecondaryProductDetail.highestBid === '0'
                  ? SecondaryProductDetail?.auctionDetails?.startingBid
                  : SecondaryProductDetail?.highestBid || 'N/A'
              }
              auctionEndDate={SecondaryProductDetail?.auctionDetails?.endTime}
              bidAmount={bidAmount}
              setBidAmount={setBidAmount}
            />
          )}
          {acceptOpen && (
            <ConfirmationModal
              title="Accept Confirmation"
              subtitle={
                SecondaryProductDetail?.orderType === 'AUCTION'
                  ? 'Are you sure you want to place this bid?'
                  : 'Are you sure you want to buy this order?'
              }
              btnName1="Yes"
              btnName2="No"
              onClose={() => setAcceptOpen(false)}
              loading={loading}
              successHandler={() => {
                setOptionMethod(true);
                // addBankHandler();
              }}
            />
          )}
          {optionMethod && (
            <PayxConfirmationModal
              // title="Payment Options"
              // subtitle="Choose Your Payment Options"
              // btnName1="Plaid"
              // btnName2="PayX"
              // btnName3="Cancel"
              // btnName4="Direct Transfer"
              ordertype="secondary"
              setplatformamount={setplatformamount}
              setsendamount={setsendamount}
              setamount={setamount}
              orderAmount={parseFloat(

                SecondaryProductDetail?.fixedPriceDetails?.price
              ).toFixed(2)}
              integrityTracker={false}
              onClose={() => {
                setOptionMethod(false);
                setAcceptOpen(false);
              }}
              loading={loading}
              successHandler={() => {
                addBankHandler();
              }}
              PayxSuccessHandler={() => {
                setPAyxOpen(true);
                setAcceptOpen(false);
                setOptionMethod(false);
              }}
              DirectBankSuccessHandler={() => {
                setDirectOpen(true);
                setAcceptOpen(false);
                setOptionMethod(false);
              }}
            />
          )}
          {PayxOpen && (
            <PayXPaymentModal
              payxResponse={payxResponse}
              onClose={() => {
                setPAyxOpen(false);
                setOptionMethod(false);
              }}

              acceptOrder={(transactionId: string) => HandleConfirmOrder(transactionId)}

              animation={false}
            />
          )}
          {DirectOpen && (
            <DirectBankModal
              onClose={() => {
                setDirectOpen(false);
                setOptionMethod(false);
              }}
              country={SecondaryProductDetail?.country}
              onSubmit={makeDirectTransferApiCall}
            />
          )}
          {bankListOpen && (
            <BankListModal
              banks={bankList}
              loading={bankLoader}
              addBank={() => {
                setBankListOpen(false);
                setExistingModal(true);
                ready && fetchToken.length && openPlaid();
              }}
              onClose={() => {
                setBankListOpen(false);
                setExistingModal(false);
              }}
              successHandler={() => {
                SecondaryProductDetail?.orderType === 'AUCTION'
                  ? handlePlaceBid()
                  : handleConfirmOrder();
                setPAyxOpen(false);
                setDirectOpen(false);
                setOptionMethod(false);
              }}
              selectedBank={selectedBank}
              setSelectedBank={setSelectedBank}
            />
          )}
          {open && (
            <RejectInvitedRfq
              title={
                SecondaryProductDetail?.orderType === 'AUCTION'
                  ? 'Congratulations! Your bid has been placed successfully!'
                  : 'Congratulations! Your payment has been initiated successfully!'
              }
              btnName="Close"
              successHandler={() => {
                setOpen(false);
                router.back();
              }}
            />
          )}
          {showModal && modalType && (
            <AlertModal
              successHandler={handleModal}
              handleClose={handleClose}
              title={
                modalType === 'onboarding'
                  ? 'Complete Your Onboarding'
                  : modalType === 'kyc'
                  ? 'Complete KYC/KYB Verification'
                  : 'Add Bank Account'
              }
              subtitle={
                modalType === 'onboarding'
                  ? 'Please complete your onboarding to access all features.'
                  : modalType === 'kyc'
                  ? `Please complete your KYC/KYB verification to access all features.`
                  : 'Add your bank account to start with payments.'
              }
              btnName={
                modalType === 'onboarding'
                  ? 'Complete Onboarding'
                  : modalType === 'kyc'
                  ? 'Verify Now'
                  : 'Add Bank Account'
              }
              image={modalType === 'kyc' ? kycStartIllustration.src : undefined}
            />
          )}
          <BuyerProfileModal
            isOpen={isProfileModalOpen}
            onClose={() => setIsProfileModalOpen(false)}
            userId={profileUserId}
            userType={profileUserType}
          />
          <AttachmentViewer
            isOpen={isHealthViewerOpen}
            onClose={() => setIsHealthViewerOpen(false)}
            attachments={healthComplianceDocs}
            initialIndex={0}
          />
        </div>
      )}
    </>
  );
}
