'use client';

import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import { FilterToolbar } from '../../../components/table-header/filter-toolbar';
import { DynamicTable, DynamicTableColumn } from '../../../components/table/dynamic-table';
import CustomPaginationSeller from '../../../components/pagination/CustomPaginationSeller';
import { GET_ALL_TRACKERS, GET_TRACKER_INVENTORY } from '../../../graphql/queries/tracker';
import { useDebounce } from '../../../hooks/useDebounce';
import CenteredLoader from '../../../components/spinner/CenteredLoader';
import styles from './tracker-manager.module.css';
import Link from 'next/link';
import ConfirmTrackerBulk from '../../../components/integrityTracker/confirmTrackerBulk';
import PaymentOptionModal from '../../../components/modal/PaymentOptionModal';
import DirectBankModal from '../../../components/modal/Direct-bank-Modal ';
import { CREATE_DIRECT_PAYMENT } from '../../../graphql/mutation/direct-bank';
import { MARK_TRACKER_ORDER_AS_DELIVERED } from '../../../graphql/mutation/rfq';

interface Tracker {
  _id?: string;
  trackerId: string;
  orderId?: string;
  currentStatus: 'Connected' | 'Not Connected';
  connectionStatus?: string;
  createdAt?: string;
  updatedAt?: string;
}

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Connected', value: 'Connected' },
  { label: 'Not Connected', value: 'Not Connected' },
];

const SORT_OPTIONS = [
  { label: 'Latest to Oldest', value: 'desc' },
  { label: 'Oldest to Latest', value: 'asc' },
];

const TrackerManagerPage = () => {
  const [sellerId, setSellerId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('desc');
  const [trackerQuantity, setTrackerQuantity] = useState(100);
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10;
  
  // Modal states
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDirectBankModal, setShowDirectBankModal] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);
  const [sendAmount, setSendAmount] = useState<string>('');
  const [platformAmount, setPlatformAmount] = useState<string>('');
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(searchTerm, 1000);

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    setSellerId(userid);
  }, []);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [statusFilter, sortBy, debouncedSearch]);

  // Build query input
  const queryInput = useMemo(() => {
    const input: any = {
      limit: pageSize,
      skip: currentPage * pageSize,
    };

    // Add search if present
    if (debouncedSearch && debouncedSearch.trim()) {
      input.search = debouncedSearch.trim();
    }

    // Add sort order
    if (sortBy === 'asc' || sortBy === 'desc') {
      input.sortOrder = sortBy.toUpperCase();
    }

    return input;
  }, [debouncedSearch, sortBy, currentPage, pageSize]);

  // Fetch trackers from API
  const { data, loading, refetch } = useQuery(GET_ALL_TRACKERS, {
    variables: { input: queryInput },
    fetchPolicy: 'network-only',
    skip: !sellerId,
  });

  // Fetch tracker inventory stats
  const { data: inventoryData, loading: inventoryLoading } = useQuery(GET_TRACKER_INVENTORY, {
    fetchPolicy: 'network-only',
    skip: !sellerId,
  });

  // Map API data to Tracker interface
  const trackers: Tracker[] = useMemo(() => {
    if (!data?.getAllTrackers?.data || !Array.isArray(data.getAllTrackers.data)) {
      return [];
    }

    return data.getAllTrackers.data
      .filter((tracker: any) => !tracker.isDeleted)
      .map((tracker: any) => {
        // Map connectionStatus to currentStatus
        const currentStatus =
          tracker.connectionStatus === 'Connected' || tracker.connectionStatus === 'connected'
            ? 'Connected'
            : 'Not Connected';

        return {
          _id: tracker._id,
          trackerId: tracker.trackerId || '-',
          orderId: tracker.orderId || '-',
          currentStatus,
          connectionStatus: tracker.connectionStatus,
          createdAt: tracker.createdAt,
          updatedAt: tracker.updatedAt,
        };
      })
      .filter((tracker: Tracker) => {
        // Apply status filter on client side if needed
        if (statusFilter !== 'all') {
          return tracker.currentStatus === statusFilter;
        }
        return true;
      });
  }, [data, statusFilter]);

  // Get pagination info
  const pagination = data?.getAllTrackers?.pagination;
  const totalItems = pagination?.totalCount || pagination?.total || 0;

  // Get stats from inventory API
  const inventory = inventoryData?.getTrackerInventory?.data;
  const connectedTrackers = inventory?.connectedTrackers || 0;
  const inStock = inventory?.currentStock || 0;
  const pendingTrackers = inventory?.totalTrackerPurchased 
    ? Math.max(0, inventory.totalTrackerPurchased - (inventory.connectedTrackers || 0))
    : 0;

  const handleQuantityChange = (delta: number) => {
    setTrackerQuantity((prev) => Math.max(1, prev + delta));
  };

  // Create payment mutation
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);
  
  // Mark tracker order as delivered mutation
  const [markTrackerOrderAsDelivered] = useMutation(MARK_TRACKER_ORDER_AS_DELIVERED);

  const handlePay = () => {
    setShowConfirmModal(true);
  };

  const handleConfirmPay = (data: any) => {
    setOrderData(data);
    // Store the order ID for marking as delivered
    if (data?.orderId) {
      setActiveOrderId(data.orderId);
    }
    setShowConfirmModal(false);
    setShowPaymentModal(true);
  };

  const handlePayxSuccess = () => {
    // Handle PayX payment success
    // This will be implemented based on your PayX integration
    toast.success('PayX payment initiated');
    setShowPaymentModal(false);
    // Refetch trackers after payment
    refetch();
  };

  const handleDirectBankSuccess = () => {
    setShowPaymentModal(false);
    setShowDirectBankModal(true);
  };

  const makeDirectTransferApiCall = async ({
    transactionId,
    receiptUrl,
  }: {
    transactionId: string;
    receiptUrl: string;
  }) => {
    if (!orderData) return;

    const toastId = toast.loading('Payment Initiated');
    try {
      const { data } = await createPayment({
        variables: {
          input: {
            accountId: sellerId,
            amount: orderData.totalAmount.toFixed(2),
            receipientEmail: 'vani@yopmail.com',
            receipientName: 'WTX',
            receipientType: 'ADMIN',
            image: receiptUrl,
            referenceId: transactionId,
            paymentBy: 'TRACKER',
            trackerDeliveryAddress: orderData.selectedAddress,
            orderId: orderData.orderId,
          },
        },
      });

      if (data?.createPayment?.success) {
        toast.success(data?.createPayment?.message);
        setShowPaymentModal(false);
        setOrderData(null);
        // Refetch trackers after payment
        refetch();
        // Keep the order ID for marking as delivered
      } else {
        toast.error(data?.createPayment?.message);
      }
      toast.dismiss(toastId);
    } catch (err: any) {
      console.error(err.message);
      toast.error(err.message || 'Payment failed');
      toast.dismiss(toastId);
    }
  };

  // Get active order ID from state or trackers (first tracker with a valid orderId)
  const currentActiveOrderId = useMemo(() => {
    if (activeOrderId) return activeOrderId;
    const trackerWithOrder = trackers.find(
      (tracker) => tracker.orderId && tracker.orderId !== '-'
    );
    return trackerWithOrder?.orderId || null;
  }, [activeOrderId, trackers]);

  const handleMarkAsDelivered = async () => {
    if (!currentActiveOrderId) {
      toast.error('No active tracker order found');
      return;
    }

    const toastId = toast.loading('Marking order as delivered...');
    try {
      const { data } = await markTrackerOrderAsDelivered({
        variables: {
          orderId: currentActiveOrderId,
        },
      });

      if (data?.markTrackerOrderAsDelivered?.success) {
        toast.success(data?.markTrackerOrderAsDelivered?.message || 'Order marked as delivered successfully');
        // Refetch trackers to update the UI
        refetch();
      } else {
        toast.error(data?.markTrackerOrderAsDelivered?.message || 'Failed to mark order as delivered');
      }
      toast.dismiss(toastId);
    } catch (err: any) {
      console.error('Error marking order as delivered:', err);
      toast.error(err.message || 'Failed to mark order as delivered');
      toast.dismiss(toastId);
    }
  };

  const handleTrackNow = () => {
    // Handle track now logic
    console.log('Track now');
  };

  const handlePageChange = (selected: number) => {
    setCurrentPage(selected);
  };

  const columns: DynamicTableColumn<Tracker>[] = [
    {
      key: 'trackerId',
      header: 'TRACKER ID',
      render: (row) => (
        <span className={row.trackerId === '-' ? styles.emptyValue : ''}>{row.trackerId}</span>
      ),
    },
    {
      key: 'orderId',
      header: 'PO ID',
      render: (row) => (
        <span className={row.orderId === '-' ? styles.emptyValue : ''}>{row.orderId || '-'}</span>
      ),
    },
    {
      key: 'currentStatus',
      header: 'Current Status',
      render: (row) => (
        <span
          className={`${styles.statusBadge} ${
            row.currentStatus === 'Connected' ? styles.statusConnected : styles.statusNotConnected
          }`}
        >
          {row.currentStatus}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <div className={styles.actionCell}>
          {row.currentStatus === 'Connected' && row.trackerId !== '-' ? (
            <Link href={`/app/active-order/track-order/${row.trackerId}`} className={styles.trackLink}>
              Track Order
            </Link>
          ) : (
            <span className={styles.noAction}>-</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        {/* Active Tracker Order Banner */}
        <div className={styles.orderBanner}>
          <div className={styles.bannerContent}>
            <div className={styles.bannerLeft}>
              <span className={styles.bannerLabel}>Active Tracker Order</span>
              <span className={styles.orderId}>{currentActiveOrderId || 'No Active Order'}</span>
              <span className={styles.trackerCount}>{trackerQuantity} Trackers</span>
              <span className={styles.shippedBadge}>Shipped</span>
            </div>
            <div className={styles.bannerActions}>
              <button className={styles.markDeliveredBtn} onClick={handleMarkAsDelivered}>
                Mark as Delivered
              </button>
              <button className={styles.trackNowBtn} onClick={handleTrackNow}>
                Track Now
              </button>
            </div>
          </div>
        </div>

        {/* Summary Cards and Buy Section */}
        <div className={styles.summarySection}>
          <div className={styles.summaryCards}>
            <div className={styles.summaryCard}>
              <div className={styles.cardValue}>{connectedTrackers}</div>
              <div className={styles.cardLabel}>Connected Trackers</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.cardValue}>{inStock}</div>
              <div className={styles.cardLabel}>In Stock</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.cardValue}>{pendingTrackers}</div>
              <div className={styles.cardLabel}>Trackers Purchased</div>
            </div>
          </div>
          <div className={styles.buySection}>
            <div className={styles.buySectionTitle}>Buy Trackers</div>
            <div className={styles.quantityControl}>
              <button
                className={styles.quantityBtn}
                onClick={() => handleQuantityChange(-1)}
                disabled={trackerQuantity <= 1}
              >
                -
              </button>
              <span className={styles.quantityValue}>{trackerQuantity}</span>
              <button className={styles.quantityBtn} onClick={() => handleQuantityChange(1)}>
                +
              </button>
            <button className={styles.payBtn} onClick={handlePay}>
              Pay
            </button>
            </div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <FilterToolbar
          searchConfig={{
            placeholder: 'Search by Order Name or ID',
            value: searchTerm,
            onChange: (value) => setSearchTerm(value),
          }}
          dropdowns={[
            {
              placeholder: 'All Status',
              value: statusFilter,
              options: STATUS_OPTIONS,
              onChange: (value) => setStatusFilter(String(value)),
              widthClassName: 'w-auto',
            },
            {
              placeholder: 'Sort By',
              value: sortBy,
              options: SORT_OPTIONS,
              onChange: (value) => setSortBy(String(value)),
              widthClassName: 'w-auto',
            },
          ]}
        />

        {/* Tracker Table */}
        {loading && trackers.length === 0 ? (
          <div className={styles.loaderWrapper}>
            <CenteredLoader />
          </div>
        ) : (
          <>
            <DynamicTable
              columns={columns}
              data={trackers}
              wrapperClassName={styles.tableWrapper}
              tableClassName={styles.table}
              emptyState={
                <tr className={styles.emptyRow}>
                  <td colSpan={columns.length} className={styles.emptyCell}>
                    No trackers found
                  </td>
                </tr>
              }
            />
            {totalItems > pageSize && (
              <div className={styles.paginationWrapper}>
                <CustomPaginationSeller
                  totalItems={totalItems}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Confirm Tracker Bulk Modal */}
      {showConfirmModal && (
        <ConfirmTrackerBulk
          onClose={() => setShowConfirmModal(false)}
          quantity={trackerQuantity}
          handleConfirmPay={handleConfirmPay}
        />
      )}

      {/* Payment Option Modal */}
      {showPaymentModal && orderData && (
        <PaymentOptionModal
          setsendamount={setSendAmount}
          setplatformamount={setPlatformAmount}
          ordertype="tracker"
          orderAmount={orderData.totalAmount.toFixed(2)}
          TrackerNumber={orderData.quantity}
          integrityTracker={true}
          onClose={() => {
            setShowPaymentModal(false);
            setOrderData(null);
          }}
          successHandler={() => {
            setShowPaymentModal(false);
            // Handle bank list modal if needed
          }}
          PayxSuccessHandler={handlePayxSuccess}
          DirectBankSuccessHandler={handleDirectBankSuccess}
        />
      )}

      {/* Direct Bank Modal */}
      {showDirectBankModal && orderData && (
        <DirectBankModal
          SellerDetail={null}
          onClose={() => {
            setShowDirectBankModal(false);
            setOrderData(null);
          }}
          onSubmit={makeDirectTransferApiCall}
        />
      )}
    </section>
  );
};

export default TrackerManagerPage;

