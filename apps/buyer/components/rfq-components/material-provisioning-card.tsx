'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useMutation } from '@apollo/client';
import { useRouter } from 'next/navigation';
import {
  CONNECTED_PPD_ORDERS,
  DISCONNECTED_PPD_ORDERS,
} from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { useGetAllRFQs, GetAllRFQsInput } from 'apps/buyer/services/rfqService';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import moment from 'moment';
import styles from './new-rfq.module.css';
import materialStyles from './material-provisioning-card.module.css';

// ==================== Types & Interfaces ====================

type TabType = 'Find Product' | 'Connect PO/RFQ' | 'Arrange Transport';

type RFQType = 'SellerRFQ' | 'TransxRFQ' | 'PpdrRFQ';

interface AdditionalRequiredProduct {
  productId?: string;
  name?: string;
}

interface OrderData {
  id?: string;
  ppdPo?: {
    poId?: string;
  };
  additionalRequiredProduct?: AdditionalRequiredProduct[];
  quote?: {
    additionalRequiredProduct?: AdditionalRequiredProduct[];
  };
}

interface RFQData {
  id: string;
  poId?: string;
  __typename?: RFQType;
  productName?: string;
  title?: string;
  createdAt?: string;
  sellerName?: string;
  tranxName?: string;
  status?: string;
  orderStatus?: string;
  packageCount?: string | number;
}

interface FormattedRFQ {
  id: string;
  rfqId: string;
  projectHeading: string;
  postedDate: string;
  vendor: string;
  status: string;
  hasStatus: boolean;
  rfqData: RFQData;
  tabType: TabType;
}

interface MaterialProvisioningCardProps {
  orderData: OrderData;
}

interface MaterialProvisioningCardContentProps {
  materialName: string;
  productIdIndex: number;
  ppdPoId: string;
  orderData: OrderData;
}

// ==================== Constants ====================

const TABS: TabType[] = ['Find Product', 'Connect PO/RFQ', 'Arrange Transport'];

const DEFAULT_TAB: TabType = 'Connect PO/RFQ';

const STATUS_MAP: Record<string, string> = {
  READY_FOR_PICKUP_SELLER: 'Ready for Pickup',
  READY_FOR_PICKUP_BUYER: 'Ready for Pickup',
  READY_FOR_PICKUP_PPD: 'Ready for Pickup',
  ON_HOLD: 'On Hold',
  PROCESSING: 'Processing',
  IN_TRANSIT: 'In Transit',
  DELIVERED: 'Delivered',
  OPEN: 'Open',
};

const RFQ_FILTERS = {
  'Connect PO/RFQ': {
    createdFor: ['Seller'] as const,
    status: ['Raised', 'Ongoing_Discussion', 'Accepted'] as const,
    isConnected: false,
  },
  'Arrange Transport': {
    createdFor: ['Transx'] as const,
    status: ['Raised', 'Ongoing_Discussion', 'Accepted'] as const,
    isConnected: false,
  },
} as const;

const RFQ_FETCH_CONFIG = {
  sort: 'NEW_TO_OLD' as const,
  size: 100,
  from: 0,
};

// ==================== Utility Functions ====================

const getVendorName = (rfq: RFQData): string => {
  if (rfq.__typename === 'SellerRFQ') return rfq.sellerName || '—';
  if (rfq.__typename === 'TransxRFQ') return rfq.tranxName || '—';
  if (rfq.__typename === 'PpdrRFQ') return 'PPD';
  return '—';
};

const getProjectHeading = (rfq: RFQData): string => {
  if (rfq.__typename === 'TransxRFQ') {
    return rfq.title || rfq.productName || 'N/A';
  }
  return rfq.productName || 'N/A';
};

const formatDate = (date?: string): string => {
  return date ? moment(date).format('DD MMM YYYY') : 'N/A';
};

const getStatusDisplay = (status: string): string => {
  if (!status || status === '—') return '—';
  return STATUS_MAP[status] || status;
};

const createProductSlug = (query: string): string => {
  return query.trim().toLowerCase().replace(/\s+/g, '-');
};

// ==================== Sub-Components ====================

interface TabButtonProps {
  label: TabType;
  isActive: boolean;
  onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = React.memo(
  ({ label, isActive, onClick }) => (
    <button
      className={`${styles.materialTab} ${
        isActive ? styles.materialTabActive : ''
      }`}
      onClick={onClick}
      aria-selected={isActive}
      role="tab"
    >
      {label}
    </button>
  )
);
TabButton.displayName = 'TabButton';

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  placeholder: string;
  onSearch?: () => void;
  showFilters?: boolean;
  actionButtons?: React.ReactNode;
}

const SearchBar: React.FC<SearchBarProps> = React.memo(
  ({
    searchQuery,
    onSearchChange,
    placeholder,
    onSearch,
    showFilters = false,
    actionButtons,
  }) => {
    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && onSearch) {
          onSearch();
        }
      },
      [onSearch]
    );

    return (
      <div className={styles.materialSearchBar}>
        <input
          type="text"
          placeholder={placeholder}
          className={styles.materialSearchInput}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label={placeholder}
        />
        {showFilters && (
          <>
            <select className={styles.materialFilterSelect} aria-label="Sort by date">
              <option>Posted Date</option>
            </select>
            <select className={styles.materialFilterSelect} aria-label="Filter by order type">
              <option>Order Type</option>
            </select>
          </>
        )}
        {actionButtons}
      </div>
    );
  }
);
SearchBar.displayName = 'SearchBar';

interface RFQTableRowProps {
  rfq: RFQData;
  formatted: FormattedRFQ;
  isSelected: boolean;
  onSelect: () => void;
  showBoxCount?: boolean;
}

const RFQTableRow: React.FC<RFQTableRowProps> = React.memo(
  ({ rfq, formatted, isSelected, onSelect, showBoxCount = false }) => {
    const handleVendorClick = useCallback((e: React.MouseEvent) => {
      e.preventDefault();
    }, []);

    return (
      <tr>
        <td className={materialStyles.idColumn}>{formatted.id}</td>
        <td className={materialStyles.headingColumn}>
          {formatted.projectHeading}
        </td>
        <td className={materialStyles.dateColumn}>{formatted.postedDate}</td>
        <td className={materialStyles.vendorColumn}>
          {formatted.vendor !== '—' ? (
            <a
              href="#"
              onClick={handleVendorClick}
              className={materialStyles.vendorLink}
              aria-label={`View vendor ${formatted.vendor}`}
            >
              {formatted.vendor}
            </a>
          ) : (
            <span>—</span>
          )}
        </td>
        {showBoxCount ? (
          <td className={materialStyles.boxColumn}>
            <div className={materialStyles.boxCountWrapper}>
              <span>{rfq.packageCount || '—'}</span>
              <input
                type="checkbox"
                checked={isSelected}
                onChange={onSelect}
                className={materialStyles.checkbox}
                aria-label={`Select RFQ ${formatted.id}`}
              />
            </div>
          </td>
        ) : (
          <td className={materialStyles.statusColumn}>
            <div className={materialStyles.statusWrapper}>
              {formatted.hasStatus ? (
                <span className={styles.materialStatusBadge}>
                  {getStatusDisplay(formatted.status)}
                </span>
              ) : (
                <span>{formatted.status}</span>
              )}
              <input
                type="checkbox"
                checked={isSelected}
                onChange={onSelect}
                className={materialStyles.checkbox}
                aria-label={`Select RFQ ${formatted.id}`}
              />
            </div>
          </td>
        )}
      </tr>
    );
  }
);
RFQTableRow.displayName = 'RFQTableRow';

interface RFQTableProps {
  rfqs: RFQData[];
  loading: boolean;
  selectedOrders: FormattedRFQ[];
  onSelectRFQ: (rfq: RFQData) => void;
  formatRFQ: (rfq: RFQData) => FormattedRFQ;
  showBoxCount?: boolean;
  emptyMessage: string;
  loadingMessage: string;
}

const RFQTable: React.FC<RFQTableProps> = React.memo(
  ({
    rfqs,
    loading,
    selectedOrders,
    onSelectRFQ,
    formatRFQ,
    showBoxCount = false,
    emptyMessage,
    loadingMessage,
  }) => {
    const headers = showBoxCount
      ? ['ID', 'Project Heading', 'Posted Date', 'Vendor', 'No. of Box']
      : ['ID', 'Project Heading', 'Posted Date', 'Vendor', 'Status'];

    return (
      <div className={materialStyles.materialTableContainer}>
        <table className={materialStyles.materialTable}>
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={headers.length}
                  className={materialStyles.materialTableEmpty}
                >
                  {loadingMessage}
                </td>
              </tr>
            ) : rfqs.length === 0 ? (
              <tr>
                <td
                  colSpan={headers.length}
                  className={materialStyles.materialTableEmpty}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rfqs.map((rfq) => {
                const formatted = formatRFQ(rfq);
                const isSelected = selectedOrders.some((o) => o.id === formatted.id);
                return (
                  <RFQTableRow
                    key={rfq.id}
                    rfq={rfq}
                    formatted={formatted}
                    isSelected={isSelected}
                    onSelect={() => onSelectRFQ(rfq)}
                    showBoxCount={showBoxCount}
                  />
                );
              })
            )}
          </tbody>
        </table>
      </div>
    );
  }
);
RFQTable.displayName = 'RFQTable';

interface ConnectedOrderAccordionProps {
  order: FormattedRFQ;
  materialName: string;
  isExpanded: boolean;
  onToggle: () => void;
  onChangeOrder: () => void;
  showBoxCount?: boolean;
}

const ConnectedOrderAccordion: React.FC<ConnectedOrderAccordionProps> =
  React.memo(({ order, materialName, isExpanded, onToggle, onChangeOrder, showBoxCount = false }) => {
    const handleTrackStatus = useCallback(() => {
      const orderId = order.rfqData?.id || order.id;
      if (orderId) {
        window.location.href = `/app/active-order/${orderId}`;
      }
    }, [order]);

    const headers = showBoxCount
      ? ['ID', 'Project Heading', 'Posted Date', 'Vendor', 'No. of Box']
      : ['ID', 'Project Heading', 'Posted Date', 'Vendor', 'Status'];

    const handleVendorClick = useCallback((e: React.MouseEvent) => {
      e.preventDefault();
    }, []);

    return (
      <div className={styles.connectedAccordion}>
        <div
          className={styles.connectedAccordionHeader}
          onClick={onToggle}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onToggle();
            }
          }}
          aria-expanded={isExpanded}
        >
          <div className={styles.connectedAccordionTitle}>
            {materialName}, {order.tabType}
          </div>
          <div className={styles.connectedAccordionActions}>
            <button
              className={styles.connectedChangeButton}
              onClick={(e) => {
                e.stopPropagation();
                onChangeOrder();
              }}
              aria-label="Change order"
            >
              Change
            </button>
            <span className={styles.connectedAccordionIcon}>
              {isExpanded ? '−' : '+'}
            </span>
          </div>
        </div>
        {isExpanded && (
          <div className={styles.connectedAccordionContent}>
            <div className={materialStyles.materialTableContainer}>
              <table className={materialStyles.materialTable}>
                <thead>
                  <tr>
                    {headers.map((header) => (
                      <th key={header}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={materialStyles.idColumn}>{order.id}</td>
                    <td className={materialStyles.headingColumn}>
                      {order.projectHeading}
                    </td>
                    <td className={materialStyles.dateColumn}>
                      {order.postedDate}
                    </td>
                    <td className={materialStyles.vendorColumn}>
                      {order.vendor !== '—' ? (
                        <a
                          href="#"
                          onClick={handleVendorClick}
                          className={materialStyles.vendorLink}
                        >
                          {order.vendor}
                        </a>
                      ) : (
                        <span>—</span>
                      )}
                    </td>
                    {showBoxCount ? (
                      <td className={materialStyles.boxColumn}>
                        <div className={materialStyles.boxCountWrapper}>
                          <span>
                            {order.rfqData?.packageCount || '—'}
                          </span>
                        </div>
                      </td>
                    ) : (
                      <td className={materialStyles.statusColumn}>
                        <div className={materialStyles.statusWrapper}>
                          {order.hasStatus ? (
                            <span className={styles.materialStatusBadge}>
                              {getStatusDisplay(order.status)}
                            </span>
                          ) : (
                            <span>{order.status}</span>
                          )}
                          <button
                            className={styles.trackStatusButton}
                            onClick={handleTrackStatus}
                            aria-label="Track order status"
                          >
                            Track Status
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  });
ConnectedOrderAccordion.displayName = 'ConnectedOrderAccordion';

// ==================== Main Component ====================

export default function MaterialProvisioningCard({
  orderData,
}: MaterialProvisioningCardProps) {
  const additionalRequiredProducts = useMemo(() => {
    return (
      orderData?.additionalRequiredProduct ||
      orderData?.quote?.additionalRequiredProduct ||
      []
    );
  }, [orderData]);

  const ppdPoId = useMemo(() => {
    return orderData?.ppdPo?.poId || orderData?.id || '';
  }, [orderData]);

  return (
    <>
      {additionalRequiredProducts.map(
        (material: AdditionalRequiredProduct, materialIndex: number) => {
          const materialName = material?.name || 'Material';
          const productIdIndex = materialIndex;

          return (
            <MaterialProvisioningCardContent
              key={material?.productId || materialIndex}
              materialName={materialName}
              productIdIndex={productIdIndex}
              ppdPoId={ppdPoId}
              orderData={orderData}
            />
          );
        }
      )}
    </>
  );
}

function MaterialProvisioningCardContent({
  materialName,
  productIdIndex,
  ppdPoId,
  orderData,
}: MaterialProvisioningCardContentProps) {
  const [activeTab, setActiveTab] = useState<TabType>(DEFAULT_TAB);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedAccordions, setExpandedAccordions] = useState<
    Record<string, boolean>
  >({});
  const [connecting, setConnecting] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState<FormattedRFQ[]>([]);
  const router = useRouter();

  const [connectToPPDOrder] = useMutation(CONNECTED_PPD_ORDERS);
  const [disconnectFromPPDOrder] = useMutation(DISCONNECTED_PPD_ORDERS);

  const { fetchRFQs, loading: rfqsLoading } = useGetAllRFQs();

  const buyerId = useMemo(() => Cookies.get('userId') || '', []);

  const [rfqs, setRfqs] = useState<RFQData[]>([]);

  // Format RFQ for display
  const formatRFQForDisplay = useCallback(
    (rfq: RFQData): FormattedRFQ => {
      const rfqId = rfq.poId || rfq.id;
      const projectHeading = getProjectHeading(rfq);
      const postedDate = formatDate(rfq.createdAt);
      const vendor = getVendorName(rfq);
      const status = rfq.status || rfq.orderStatus || '—';

      return {
        id: rfqId,
        rfqId: rfq.id,
        projectHeading,
        postedDate,
        vendor,
        status,
        hasStatus: status !== '—',
        rfqData: rfq,
        tabType: activeTab,
      };
    },
    [activeTab]
  );

  // Fetch RFQs based on active tab
  useEffect(() => {
    if (!buyerId || activeTab === 'Find Product') {
      setRfqs([]);
      return;
    }

    const loadRFQs = async () => {
      try {
        const filterConfig = RFQ_FILTERS[activeTab];
        if (!filterConfig) {
          setRfqs([]);
          return;
        }

        const input: GetAllRFQsInput = {
          buyerId,
          ...RFQ_FETCH_CONFIG,
          createdFor: [...filterConfig.createdFor],
          status: [...filterConfig.status],
          isConnected: filterConfig.isConnected,
        };

        const trimmedSearch = searchQuery.trim();
        if (trimmedSearch) {
          input.search = trimmedSearch;
        } else {
          input.search = null;
        }

        const response = await fetchRFQs(input);

        if (
          response?.success &&
          response.items &&
          Array.isArray(response.items)
        ) {
          setRfqs(response.items);
        } else {
          setRfqs([]);
        }
      } catch (error) {
        console.error('Error fetching RFQs:', error);
        toast.error('Failed to load RFQs');
        setRfqs([]);
      }
    };

    loadRFQs();
  }, [activeTab, searchQuery, buyerId, fetchRFQs]);

  // Initialize expanded state for accordions
  useEffect(() => {
    selectedOrders.forEach((order) => {
      if (order?.id && !(order.id in expandedAccordions)) {
        setExpandedAccordions((prev) => ({
          ...prev,
          [order.id]: true,
        }));
      }
    });
  }, [selectedOrders, expandedAccordions]);

  // Handle order/RFQ select
  const handleOrderSelect = useCallback(
    (rfq: RFQData) => {
      const formattedOrder = formatRFQForDisplay(rfq);
      setSelectedOrders([formattedOrder]);
      setExpandedAccordions({
        [formattedOrder.id]: true,
      });
    },
    [formatRFQForDisplay]
  );

  // Handle change order
  const handleChangeOrder = useCallback(
    async (orderId: string) => {
      const orderToDisconnect = selectedOrders.find((o) => o.id === orderId);

      if (!orderToDisconnect) {
        setSelectedOrders((prev) => prev.filter((order) => order.id !== orderId));
        setExpandedAccordions((prev) => {
          const newState = { ...prev };
          delete newState[orderId];
          return newState;
        });
        return;
      }

      try {
        const { data } = await disconnectFromPPDOrder({
          variables: {
            input: {
              connectedPoId: orderToDisconnect.id,
              ppdPoId: ppdPoId,
              productIdIndex: productIdIndex.toString(),
            },
          },
        });

        if (data?.disconnectFromPPDOrder?.success) {
          toast.success(
            data.disconnectFromPPDOrder.message ||
              'Order disconnected successfully'
          );
          setSelectedOrders((prev) =>
            prev.filter((order) => order.id !== orderId)
          );
          setExpandedAccordions((prev) => {
            const newState = { ...prev };
            delete newState[orderId];
            return newState;
          });
        } else {
          toast.error(
            data?.disconnectFromPPDOrder?.message ||
              'Failed to disconnect order'
          );
        }
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to disconnect order';
        console.error('Error disconnecting order:', error);
        toast.error(errorMessage);
      }
    },
    [selectedOrders, disconnectFromPPDOrder, ppdPoId, productIdIndex]
  );

  const toggleAccordion = useCallback((orderId: string) => {
    setExpandedAccordions((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  }, []);

  // Handle Proceed button
  const handleProceed = useCallback(async () => {
    if (selectedOrders.length === 0) {
      toast.error('Please select an order first');
      return;
    }

    if (!ppdPoId) {
      toast.error('PPD PO ID is missing');
      return;
    }

    setConnecting(true);

    try {
      const selectedOrder = selectedOrders[0];

      const { data } = await connectToPPDOrder({
        variables: {
          input: {
            ppdPoId: ppdPoId,
            productIdIndex: productIdIndex.toString(),
            rfqId: selectedOrder.rfqData.id,
          },
        },
      });

      if (data?.connectToPPDOrder?.success) {
        toast.success(
          data.connectToPPDOrder.message || 'Order connected successfully'
        );
        setSelectedOrders([]);
      } else {
        toast.error(
          data?.connectToPPDOrder?.message || 'Failed to connect order'
        );
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to connect order';
      console.error('Error connecting order:', error);
      toast.error(errorMessage);
    } finally {
      setConnecting(false);
    }
  }, [selectedOrders, ppdPoId, productIdIndex, connectToPPDOrder]);

  // Handle search for Find Product tab
  const handleProductSearch = useCallback(() => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a product name to search');
      return;
    }
    const productSlug = createProductSlug(searchQuery);
    router.push(`/search-page/${productSlug}`);
  }, [searchQuery, router]);

  const handleProductSearchKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && searchQuery.trim()) {
        handleProductSearch();
      }
    },
    [searchQuery, handleProductSearch]
  );

  const isConnectTab = activeTab === 'Connect PO/RFQ';
  const isTransportTab = activeTab === 'Arrange Transport';
  const showBoxCount = isTransportTab;

  const proceedButtonText = useMemo(() => {
    if (connecting) return 'Connecting...';
    if (rfqsLoading) return 'Loading...';
    return isTransportTab ? 'Assign' : 'Proceed';
  }, [connecting, rfqsLoading, isTransportTab]);

  return (
    <div className={styles.materialSection}>
      <div className={styles.materialSectionHeader}>
        <h4 className={styles.materialName}>{materialName}</h4>
      </div>

      {/* Tabs */}
      <div className={styles.materialTabs} role="tablist">
        {TABS.map((tab) => (
          <TabButton
            key={tab}
            label={tab}
            isActive={activeTab === tab}
            onClick={() => setActiveTab(tab)}
          />
        ))}
      </div>

      {/* Tab Content */}
      <div className={styles.materialTabContent}>
        {activeTab === 'Find Product' && (
          <div className={styles.materialTabPanel}>
            <SearchBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              placeholder="Search by product name"
              onSearch={handleProductSearch}
            />
          </div>
        )}

        {(isConnectTab || isTransportTab) && (
          <div className={styles.materialTabPanel}>
            <SearchBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              placeholder="Search by Quote ID or Name"
              showFilters={isConnectTab}
              actionButtons={
                <>
                  {isTransportTab && (
                    <button className={styles.materialActionButton}>
                      3rd Party Transport
                    </button>
                  )}
                  {isConnectTab && (
                    <button className={styles.materialActionButton}>
                      Post New Requirement
                    </button>
                  )}
                  {isTransportTab && (
                    <button className={styles.materialActionButton}>
                      Post New Requirement
                    </button>
                  )}
                  <button
                    className={styles.materialAssignButton}
                    onClick={handleProceed}
                    disabled={
                      selectedOrders.length === 0 || rfqsLoading || connecting
                    }
                    aria-label={proceedButtonText}
                  >
                    {proceedButtonText}
                  </button>
                </>
              }
            />
            <RFQTable
              rfqs={rfqs}
              loading={rfqsLoading}
              selectedOrders={selectedOrders}
              onSelectRFQ={handleOrderSelect}
              formatRFQ={formatRFQForDisplay}
              showBoxCount={showBoxCount}
              emptyMessage={
                isTransportTab
                  ? 'No transport RFQs found. Search to find RFQs.'
                  : 'No orders found. Search to find orders.'
              }
              loadingMessage={
                isTransportTab
                  ? 'Loading transport RFQs...'
                  : 'Loading orders...'
              }
            />

            {/* Accordion Cards for Selected Orders */}
            {selectedOrders.length > 0 && (
              <div className={styles.connectedItemsAccordions}>
                {selectedOrders.map((selectedOrder, idx) => {
                  if (!selectedOrder?.id) return null;
                  const isExpanded =
                    expandedAccordions[selectedOrder.id] !== false;

                  return (
                    <ConnectedOrderAccordion
                      key={`${selectedOrder.id}-${idx}`}
                      order={selectedOrder}
                      materialName={materialName}
                      isExpanded={isExpanded}
                      onToggle={() => toggleAccordion(selectedOrder.id)}
                      onChangeOrder={() => handleChangeOrder(selectedOrder.id)}
                      showBoxCount={showBoxCount}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
