'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { useRouter, useSearchParams } from 'next/navigation';
import moment from 'moment';
import Cookies from 'js-cookie';
import {
  GET_ORDER_DETAIL,
  CONNECT_GOX_RFQ_ORDER,
  GET_CONNECTED_ORDERS,
} from '../../../../graphql/queries/new-rfq/new-rfq';
import { CenteredLoader } from 'apps/buyer/components';
import {
  QuoteCardData,
} from 'apps/buyer/components/new-rfq/new-rfq-card/quote-card';
import { useMemo } from 'react';
import { useGetAllRFQs } from 'apps/buyer/services/rfqService';
import toast from 'react-hot-toast';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import styles from './page.module.css';
import SellerOrder from './sellerorder';
import PPDOrder from './ppdorder';
import GoxOrder from './goxorder';

interface OrderDetailsPageProps {
  params: { id: string };
};

const parseConnectedOrdersValue = (value: any) => {
  if (!value) return null;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
  return value;
};

const ensureArray = (value: any) => {
  const parsed = parseConnectedOrdersValue(value);
  if (Array.isArray(parsed)) return parsed;
  if (parsed) return [parsed];
  return [];
};

const resolvePoTypeValue = (order: any, urlPoType?: string | null): string | null => {
  if (urlPoType) {
    const normalized = urlPoType.toLowerCase();
    if (normalized === 'seller') return 'Seller';
    if (normalized === 'ppd') return 'Ppd';
    if (normalized === 'transx' || normalized === 'gox') return 'Transx';
    return urlPoType;
  }

  if (order?.poType) {
    const poType = String(order.poType).toLowerCase();
    if (poType === 'seller') return 'Seller';
    if (poType === 'ppd') return 'Ppd';
    if (poType === 'transx' || poType === 'gox') return 'Transx';
    return order.poType;
  }

  if (order?.sellerId || order?.sellerPo) return 'Seller';
  if (order?.ppdId || order?.ppdPo) return 'Ppd';
  if (order?.transxId || order?.transxPo) return 'Transx';

  return null;
};

// Map order data to QuoteCardData format - moved outside component
const mapToQuoteCardData = (order: any): QuoteCardData | null => {
  if (!order) return null;

  // Format address from pickupAddress or deliveryAddress
  let address = 'N/A';
  if (order.pickupAddress) {
    const addr = order.pickupAddress;
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.country,
      addr.zipCode || addr.postalCode,
    ].filter(Boolean);
    address = parts.join(', ') || 'N/A';
  } else if (order.deliveryAddress) {
    const addr = order.deliveryAddress;
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.country,
      addr.zipCode || addr.postalCode,
    ].filter(Boolean);
    address = parts.join(', ') || 'N/A';
  }

  // Get vendor information
  const vendor = order.seller || order.ppd || order.transx;

  return {
    id: order.id || '',
    productName: order.item?.name || order.productName || 'N/A',
    productId: order.item?.id || order.id || '',
    productImage: order.item?.image || '',
    sellerName: vendor?.businessName || 'N/A',
    sellerImage: vendor?.image || '',
    isVerified: false, // This would come from vendor data
    averageRating: order.averageRating || 0, // This would come from vendor/order data
    address: address,
    farmName: vendor?.farmName || order.farmName || '',
    aiMatch: 80, // This could be calculated or come from API
    estimatedDays: order.pickupDate
      ? moment(order.pickupDate).diff(moment(order.createdAt), 'days')
      : 5,
    productQuotePrice: order.item?.price || order.subTotal || 0,
    overallInvoiceAmount: order.total || 0,
    currency: order.currency || '$',
    hsCode: order.item?.HSNCode || 'N/A',
    category: order.categoryName || order.item?.categoryName || 'N/A',
    subCategory: order.subcategoryName || order.item?.subCategoryName || 'N/A',
    isHighlighted: false,
    isSelectedForPayment: false,
    quotationDate: order.createdAt || order.quoteCreatedAt || '',
  };
};

export default function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [orderData, setOrderData] = useState<any>(null);
  const orderId = params.id;
  const [buyerId, setBuyerId] = useState<string>('');
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [rfqsLoading, setRfqsLoading] = useState(false);
  const [connectLoading, setConnectLoading] = useState<Record<string, boolean>>({});
  const [connectedOrdersData, setConnectedOrdersData] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRFQ, setSelectedRFQ] = useState<string | null>(null);
  const [isAssigning, setIsAssigning] = useState(false);
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const { fetchRFQs } = useGetAllRFQs();
  const [connectOrderToRFQ] = useMutation(CONNECT_GOX_RFQ_ORDER);

  // Get ppdPoId from URL params or use orderId as fallback
  const ppdPoId = searchParams?.get('ppdPoId') || orderId;

  const { data, loading, refetch: refetchOrderDetails } = useQuery(GET_ORDER_DETAIL, {
    variables: {
      getOrderId: orderId,
    },
    skip: !orderId,
    fetchPolicy: 'network-only',
  });
  const { data: connectedOrdersResponse, refetch: refetchConnectedOrders } = useQuery(GET_CONNECTED_ORDERS, {
    variables: {
      orderId: orderData?.id || '',
    },
    skip:
      !orderData?.id ||
      !['Seller', 'Ppd'].includes(
        resolvePoTypeValue(orderData, searchParams?.get('PoType')) || ''
      ),
    fetchPolicy: 'network-only',
    context: {
      headers: {
        Authorization: Cookies.get('accessToken') || '',
      },
    },
  });
  useEffect(() => {
    if (data?.getOrder?.data) {
      setOrderData(data.getOrder.data);
    }
  }, [data]);
  useEffect(() => {
    if (
      connectedOrdersResponse &&
      !connectedOrdersResponse?.getConnectedOrders?.success
    ) {
      setConnectedOrdersData(null);
      return;
    }
    const payload = connectedOrdersResponse?.getConnectedOrders?.data;
    if (!payload) {
      setConnectedOrdersData(null);
      return;
    }

    setConnectedOrdersData({
      order: parseConnectedOrdersValue(payload.order),
      sellerOrders: ensureArray(payload.sellerOrders),
      transxOrders: ensureArray(payload.transxOrders),
    });
  }, [connectedOrdersResponse]);

  // Get buyerId from cookies
  useEffect(() => {
    const userId = Cookies.get('userId') || '';
    setBuyerId(userId);
  }, []);

  // Check if status is Processing
  const isProcessingStatus = useMemo(() => {
    if (!orderData) return false;
    return (
      orderData.orderStatus === 'READY_FOR_PICKUP_SELLER' ||
      orderData.orderStatus === 'READY_FOR_PICKUP_BUYER'
    );
  }, [orderData]);

  // Fetch RFQs for Transx with Raised and Ongoing status
  useEffect(() => {
    if (!buyerId) return;

    const loadRFQs = async () => {
      setRfqsLoading(true);
      try {
        const input: any = {
          buyerId,
          createdFor: ['Transx'],
          status: ['Raised', 'Ongoing_Discussion', 'Accepted'],
          sort: 'NEW_TO_OLD' as const,
          size: 100, // Show more items for table view
          from: 0,
          isConnected: false,
        };

        // Add search parameter only if user has entered a search term
        const trimmedSearch = debouncedSearchTerm.trim();
        if (trimmedSearch) {
          input.search = trimmedSearch;
        } else {
          input.search = null;
        }

        console.log('Fetching RFQs with input:', input);
        const response = await fetchRFQs(input);
        console.log('RFQs response:', response);

        if (response && response.success && response.items && Array.isArray(response.items)) {
          setRfqs(response.items);
        } else {
          setRfqs([]);
        }
      } catch (error) {
        console.error('Error fetching RFQs:', error);
        setRfqs([]);
      } finally {
        setRfqsLoading(false);
      }
    };

    loadRFQs();
  }, [buyerId, fetchRFQs, debouncedSearchTerm]);

  // Handle single selection toggle
  const handleToggleSelect = (rfqId: string) => {
    setSelectedRFQ((prev) => (prev === rfqId ? null : rfqId));
  };

  // Handle assign button click - connect single selected RFQ
  const handleAssign = async () => {
    if (!selectedRFQ) {
      toast.error('Please select a transport request to assign');
      return;
    }

    if (!ppdPoId) {
      toast.error('Order ID is missing');
      return;
    }

    setIsAssigning(true);
    setConnectLoading((prev) => ({ ...prev, [selectedRFQ]: true }));

    try {
      const { data: mutationData } = await connectOrderToRFQ({
        variables: {
          input: {
            ppdPoId: ppdPoId,
            rfqId: selectedRFQ,
          },
        },
      });

      if (mutationData?.connectOrderToRFQ?.success) {
        toast.success(
          mutationData.connectOrderToRFQ.message || 'RFQ connected successfully'
        );
        refetchOrderDetails();
        // Clear selection after successful connection
        setSelectedRFQ(null);
        // Refetch RFQs after connection
        if (buyerId) {
          const input: any = {
            buyerId,
            createdFor: ['Transx'],
            status: ['Raised', 'Ongoing_Discussion', 'Accepted'],
            sort: 'NEW_TO_OLD' as const,
            size: 100,
            from: 0,
          };
          // Add search parameter only if user has entered a search term
          const trimmedSearch = debouncedSearchTerm.trim();
          if (trimmedSearch) {
            input.search = trimmedSearch;
          } else {
            input.search = null;
          }
          const response = await fetchRFQs(input);
          if (response && response.success && response.items) {
            setRfqs(response.items);
          }
        }
      } else {
        toast.error(
          mutationData?.connectOrderToRFQ?.message || 'Failed to connect RFQ'
        );
      }
    } catch (error: any) {
      console.error('Error connecting RFQ:', error);
      toast.error(error.message || 'Failed to connect RFQ');
    } finally {
      setIsAssigning(false);
      setConnectLoading((prev) => ({ ...prev, [selectedRFQ]: false }));
    }
  };

  // Use rfqs directly since search is handled by API
  const filteredRFQs = rfqs;

  // Get box count from RFQ data
  const getBoxCount = (rfq: any): number => {
    // Try to get from deliveryData first
    if (rfq?.packageCount) {
      return rfq?.packageCount;
    }
    return 0;
  };

  // Get vendor name from RFQ
  const getVendorName = (rfq: any): string => {
    if (rfq.quote?.transxName) return rfq.quote.transxName;
    if (rfq.tranxName) return rfq.tranxName;
    if (rfq.transportedBy) return rfq.transportedBy;
    return '--';
  };
  // Get PO ID for status tracker - moved before conditional returns
  const poId =
    orderData?.sellerPo?.poId ||
    orderData?.transxPo?.poId ||
    orderData?.ppdPo?.poId ||
    orderData?.id;
  const rfqType = orderData?.rfqType || 'Open';

  // Determine if this is a PPD RFQ - check poType === 'Ppd'
  const isPpdrRFQ = orderData?.poType === 'Ppd';

  // Construct ppdrData structure from order data for PPD RFQ
  const ppdrData = useMemo(() => {
    if (!isPpdrRFQ || !orderData?.additionalRequiredProduct) return null;

    // Filter materials that buyer needs to provide (isSellerOrderRequired === false means buyer provides)
    const buyerMaterials = orderData.additionalRequiredProduct.filter(
      (material: any) => !material.isSellerOrderRequired
    );

    if (buyerMaterials.length === 0) return null;

    return {
      getPPDRFQDetails: {
        data: {
          quote: {
            ppdName: orderData.ppd?.businessName || 'PPD',
            additionalRequiredProduct: buyerMaterials.map((material: any) => ({
              ...material,
              provider: 'Buyer', // Set provider as Buyer since isSellerOrderRequired is false
            })),
          },
        },
      },
    };
  }, [isPpdrRFQ, orderData]);

  // Calculate items ready (this would come from API in real scenario)
  const totalItems = orderData?.subOrders?.length || 1;
  const readyItems =
    orderData?.subOrders?.filter(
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
    buyerData: orderData.buyer,
    sellerData: orderData.seller,
    goxData: orderData.transx,
  };

  // Get vendor information
  const vendor = orderData.seller || orderData.ppd || orderData.transx;

  // Payment information
  const paymentMethod = orderData.paymentMethod || 'Credit/debit card';
  const currency = orderData.currency || 'USD';

  const paymentStatus =
    orderData.orderStatus === 'PAYMENT_INITIATED' ||
      orderData.orderStatus === 'PAYMENT_VERIFIED'
      ? 'Paid'
      : 'Pending';

  // Payment date - use updatedAt if payment was made, otherwise createdAt
  const paymentDate = orderData.updatedAt || orderData.createdAt;

  const poType = resolvePoTypeValue(orderData, searchParams?.get('PoType'));

  return (
    <div className={styles.container}>
      <div className={styles.inner}>

        {/* Order Type Specific Components - Render all UI */}
        {poType === 'Seller' && (
          <SellerOrder
            orderData={orderData}
            poId={poId}
            rfqType={rfqType}
            vendor={orderData.seller}
            paymentInfo={{
              method: paymentMethod,
              currency,
              status: paymentStatus,
              date: paymentDate,
            }}
            quoteData={quoteData}
            rfqData={rfqData}
            readyItems={readyItems}
            totalItems={totalItems}
            ppdPoId={ppdPoId}
            router={router}
            isProcessingStatus={isProcessingStatus}
            rfqs={filteredRFQs}
            rfqsLoading={rfqsLoading}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedRFQ={selectedRFQ}
            isAssigning={isAssigning}
            handleToggleSelect={handleToggleSelect}
            handleAssign={handleAssign}
            getBoxCount={getBoxCount}
            getVendorName={getVendorName}
            refetchOrderDetails={refetchOrderDetails}
            refetchConnectedOrders={refetchConnectedOrders}
            poType={poType}
            connectedOrdersData={connectedOrdersData}
          />
        )}
        {poType === 'Ppd' && (
          <PPDOrder
            orderData={orderData}
            poId={poId}
            rfqType={rfqType}
            vendor={orderData.seller}
            paymentInfo={{
              method: paymentMethod,
              currency,
              status: paymentStatus,
              date: paymentDate,
            }}
            quoteData={quoteData}
            rfqData={rfqData}
            readyItems={readyItems}
            totalItems={totalItems}
            ppdPoId={ppdPoId}
            router={router}
            isProcessingStatus={isProcessingStatus}
            rfqs={filteredRFQs}
            rfqsLoading={rfqsLoading}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedRFQ={selectedRFQ}
            isAssigning={isAssigning}
            handleToggleSelect={handleToggleSelect}
            handleAssign={handleAssign}
            getBoxCount={getBoxCount}
            getVendorName={getVendorName}
            refetchOrderDetails={refetchOrderDetails}
            refetchConnectedOrders={refetchConnectedOrders}
            poType={poType}
            connectedOrdersData={connectedOrdersData}
          />
        )}
        {(poType === 'Transx' || poType === 'GOX') && (
          <GoxOrder
            orderData={orderData}
            poId={poId}
            rfqType={rfqType}
            vendor={orderData.transx}
            paymentInfo={{
              method: paymentMethod,
              currency,
              status: paymentStatus,
              date: paymentDate,
            }}
            quoteData={quoteData}
            rfqData={rfqData}
            readyItems={readyItems}
            totalItems={totalItems}
            ppdPoId={ppdPoId}
            router={router}
            isProcessingStatus={isProcessingStatus}
            rfqs={filteredRFQs}
            rfqsLoading={rfqsLoading}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedRFQ={selectedRFQ}
            isAssigning={isAssigning}
            handleToggleSelect={handleToggleSelect}
            handleAssign={handleAssign}
            getBoxCount={getBoxCount}
            getVendorName={getVendorName}
            poType={poType}
            refetchOrderDetails={refetchOrderDetails}
          />
        )}


      </div>
    </div>
  );
}

