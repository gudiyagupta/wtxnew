'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useMutation } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { CONNECTED_PPD_ORDERS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { useGetAllRFQs, GetAllRFQsInput } from 'apps/buyer/services/rfqService';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import { ThisMonthDate, ThisWeekDate, isoDateToday } from 'apps/buyer/components/number-converter/utils';
import materialStyles from '../material-provisioning-card.module.css';
import {
  MaterialProvisioningCardContentProps,
  TabType,
  StatusFilter,
  DatePresetKey,
  RFQData,
  FormattedRFQ,
} from './types';
import { TABS, DEFAULT_TAB, RFQ_FILTERS, RFQ_FETCH_CONFIG, mapStatusToAPI } from './constants';
import { getVendorName, getProjectHeading, formatDate, createProductSlug } from './utils';
import { TabButton } from './components/TabButton';
import { SearchBar } from './components/SearchBar';
import { RFQTable } from './components/RFQTable';

export function MaterialProvisioningCardContent({
  materialName,
  productIdIndex,
  ppdPoId,
  orderData,
  expandedAccordions,
  setExpandedAccordions,
  onPendingAction,
  onChangeAction,
  refetchOrderDetails,
}: MaterialProvisioningCardContentProps) {
  const material = useMemo(() => {
    return (
      orderData?.additionalRequiredProduct?.[productIdIndex] ||
      orderData?.quote?.additionalRequiredProduct?.[productIdIndex] ||
      null
    );
  }, [orderData, productIdIndex]);

  const [activeTab, setActiveTab] = useState<TabType>(DEFAULT_TAB);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [datePreset, setDatePreset] = useState<DatePresetKey>('all');
  const [connecting, setConnecting] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState<FormattedRFQ[]>([]);
  const router = useRouter();
  
  const [connectToPPDOrder] = useMutation(CONNECTED_PPD_ORDERS);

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

        // Get status filter based on active tab and selected status filter
        const apiStatus = mapStatusToAPI(statusFilter);
        // Intersect with tab-specific statuses if statusFilter is not 'all'
        const finalStatus = statusFilter === 'all' 
          ? [...filterConfig.status]
          : apiStatus.filter(s => filterConfig.status.includes(s as any));

        const input: GetAllRFQsInput = {
          buyerId,
          ...RFQ_FETCH_CONFIG,
          createdFor: [...filterConfig.createdFor],
          status: finalStatus.length > 0 ? finalStatus : [...filterConfig.status],
          isConnected: filterConfig.isConnected,
        };

        const trimmedSearch = searchQuery.trim();
        if (trimmedSearch) {
          input.search = trimmedSearch;
        } else {
          input.search = null;
        }

        // Add createdAt filter
        if (datePreset !== 'all') {
          // Handle preset dates
          let dateRange: { startDate: string; endDate: string };
          if (datePreset === 'today') {
            dateRange = isoDateToday;
          } else if (datePreset === 'this_week') {
            dateRange = ThisWeekDate;
          } else if (datePreset === 'this_month') {
            dateRange = ThisMonthDate;
          } else {
            dateRange = { startDate: '', endDate: '' };
          }
          
          if (dateRange.startDate && dateRange.endDate) {
            input.createdAt = {
              gte: dateRange.startDate,
              lte: dateRange.endDate,
            };
          }
        } else {
          input.createdAt = {
            gte: null,
            lte: null,
          };
        }

        const response = await fetchRFQs(input);

        if (
          response?.success &&
          response.items &&
          Array.isArray(response.items)
        ) {
          // Filter RFQs to only show those where canBeConnected is true
          const filteredRFQs = response.items.filter(
            (rfq: RFQData) => rfq.canBeConnected === true
          );
          setRfqs(filteredRFQs);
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
  }, [activeTab, searchQuery, statusFilter, datePreset, buyerId, fetchRFQs]);

  // Handle order/RFQ select
  const handleOrderSelect = useCallback(
    (rfq: RFQData) => {
      const formattedOrder = formatRFQForDisplay(rfq);
      setSelectedOrders([formattedOrder]);
      // Don't change accordion state - keep the product accordion open
    },
    [formatRFQForDisplay]
  );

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
        // Clear selected orders after successful assignment
        setSelectedOrders([]);
        // Refetch order details instead of reloading
        if (refetchOrderDetails) {
          await refetchOrderDetails();
        }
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
  }, [selectedOrders, ppdPoId, productIdIndex, connectToPPDOrder, refetchOrderDetails]);

  // Handle search for Find Product tab
  const handleProductSearch = useCallback(() => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a product name to search');
      return;
    }
    const productSlug = createProductSlug(searchQuery);
    router.push(`/search-page/${productSlug}`);
  }, [searchQuery, router]);

  const isConnectTab = activeTab === 'Connect PO/RFQ';
  const isTransportTab = activeTab === 'Arrange Transport';
  const showBoxCount = isTransportTab;

  const proceedButtonText = useMemo(() => {
    if (connecting) return 'Connecting...';
    if (rfqsLoading) return 'Loading...';
    return isTransportTab ? 'Assign' : 'Proceed';
  }, [connecting, rfqsLoading, isTransportTab]);

  // Toggle accordion - allow multiple open; default first open
  const toggleAccordion = useCallback(() => {
    const uniqueId = `${productIdIndex}`;
    setExpandedAccordions((prev) => ({
      ...prev,
      [uniqueId]: !prev[uniqueId],
    }));
  }, [productIdIndex, setExpandedAccordions]);

  const uniqueId = `${productIdIndex}`;
  const isExpanded = expandedAccordions[uniqueId] === true;

  return (
    <div className={materialStyles.materialSection}>
      {/* Accordion Header */}
      <div
        className={materialStyles.materialAccordionHeader}
        onClick={toggleAccordion}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleAccordion();
          }
        }}
        aria-expanded={isExpanded}
      >
        <div className={materialStyles.materialAccordionTitle}>
          {materialName}
        </div>
        <span className={materialStyles.materialAccordionIcon}>
          {isExpanded ? '−' : '+'}
        </span>
      </div>

      {/* Accordion Content - Tabs and Tab Content */}
      {isExpanded && (
        <div className={materialStyles.materialAccordionContent}>
          {/* Tabs */}
          <div className={materialStyles.materialTabs} role="tablist">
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
          <div className={materialStyles.materialTabContent}>
            {activeTab === 'Find Product' && (
              <div className={materialStyles.materialTabPanel}>
                <SearchBar
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  placeholder="Search by product name"
                  onSearch={handleProductSearch}
                />
              </div>
            )}

            {(isConnectTab || isTransportTab) && (
              <div className={materialStyles.materialTabPanel}>
                <SearchBar
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  placeholder="Search by Quote ID or Name"
                  showFilters={isConnectTab || isTransportTab}
                  statusFilter={statusFilter}
                  onStatusFilterChange={setStatusFilter}
                  datePreset={datePreset}
                  onDatePresetChange={setDatePreset}
                  actionButtons={
                    <>
                      {isTransportTab && (
                        <button className={materialStyles.materialActionButton}>
                          3rd Party Transport
                        </button>
                      )}
                      {isConnectTab && (
                        <button className={materialStyles.materialActionButton}
                        onClick={()=>{
                          window.location.href = `/app/new-rfq/create-rfq?ppdPoId=${ppdPoId}`;
                        }}>
                          Post New Requirement
                        </button>
                      )}
                      {isTransportTab && (
                        <button className={materialStyles.materialActionButton}
                        onClick={()=>{
                          window.location.href = `/app/new-rfq/create-gox-rfq?ppdPoId=${ppdPoId}`;
                        }}>
                          Post New Requirement
                        </button>
                      )}
                      <button
                        className={materialStyles.materialAssignButton}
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
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

