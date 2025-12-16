'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { GET_ORDERS } from 'apps/buyer/graphql/queries';
import { CONNECT_PO } from 'apps/buyer/graphql/mutation';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import moment from 'moment';
import styles from './new-rfq.module.css';

interface MaterialProvisioningCardProps {
  materialName: string;
  materialIndex: number;
  ppdName?: string;
  onOrderSelect?: (materialIndex: number, order: any) => void;
  onOrderChange?: (materialIndex: number, orderId: string) => void;
  selectedOrders?: any[]; // Array of selected orders
  ppdPoId?: string; // PPD PO ID for connecting orders
  productIdIndex?: number; // Product ID index for connecting orders
}

export default function MaterialProvisioningCard({
  materialName,
  materialIndex,
  ppdName = 'PPD',
  onOrderSelect,
  onOrderChange,
  selectedOrders = [],
  ppdPoId,
  productIdIndex,
}: MaterialProvisioningCardProps) {
  const [activeTab, setActiveTab] = useState<'Find Product' | 'Connect PO/RFQ' | 'Arrange Transport'>('Find Product');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedAccordions, setExpandedAccordions] = useState<Record<string, boolean>>({});
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const router = useRouter();

  // Mutation for connecting orders
  const [connectToPPDOrder] = useMutation(CONNECT_PO);

  const buyerId = Cookies.get('userId') || '';

  // Fetch orders for Connect PO/RFQ tab
  const { data: ordersData, loading: ordersQueryLoading, refetch: refetchOrders } = useQuery(GET_ORDERS, {
    variables: {
      input: {
        buyerId: buyerId,
        limit: 5,
        skip: 0,
        search: searchQuery || null,
        asc: false,
        // searchForOrderToConnectInPPD: true,
        // dateFilter: {
        //   startDate: "",
        //   endDate: "",
        // },
      },
    },
    skip: activeTab !== 'Connect PO/RFQ' || !buyerId,
    fetchPolicy: 'network-only',
    onCompleted: () => {
      setOrdersLoading(false);
    },
  });

//   useEffect(() => {
//     if (activeTab === 'Connect PO/RFQ' && buyerId) {
//       setOrdersLoading(true);
//       refetchOrders({
//         input: {
//           buyerId: buyerId,
//           limit: 50,
//           skip: 0,
//           search: searchQuery || null,
//           asc: false,
//           searchForOrderToConnectInPPD: true,
//           dateFilter: {
//             startDate: null,
//             endDate: null,
//           },
//         },
//       });
//     }
//   }, [activeTab, searchQuery, buyerId, refetchOrders]);

  // Initialize expanded state for accordions when new orders are added
  useEffect(() => {
    selectedOrders.forEach((order: any) => {
      if (!expandedAccordions.hasOwnProperty(order.id)) {
        setExpandedAccordions(prev => ({
          ...prev,
          [order.id]: true, // Expand new orders by default
        }));
      }
    });
  }, [selectedOrders]);

  const orders = ordersData?.searchOrders?.items || [];

  // Format order for display
  const formatOrderForDisplay = (order: any) => {
    const orderId = order.sellerPo?.poId || order.transxPo?.poId || order.ppdPo?.poId || order.id;
    const sellerPoId = order.sellerPo?.poId || order.id; // Use sellerPo.poId or fallback to order.id
    const projectHeading = order.item?.name || order.productName || 'N/A';
    const postedDate = order.createdAt ? moment(order.createdAt).format('DD MMM YYYY') : 'N/A';
    const vendor = order.seller?.businessName || order.ppd?.businessName || order.transx?.businessName || '—';
    const status = order.orderStatus || '—';
    
    return {
      id: orderId,
      sellerPoId: sellerPoId, // Store sellerPoId for mutation
      projectHeading,
      postedDate,
      vendor,
      status,
      hasStatus: status !== '—',
      orderData: order,
    };
  };

  const handleOrderSelect = (order: any) => {
    const formattedOrder = formatOrderForDisplay(order);
    // Check if order already selected
    const exists = selectedOrders.some((o: any) => o.id === formattedOrder.id);
    if (!exists) {
      onOrderSelect?.(materialIndex, formattedOrder);
      // Expand the new accordion
      setExpandedAccordions(prev => ({
        ...prev,
        [formattedOrder.id]: true,
      }));
    }
  };

  // Handle radio button click - add order immediately
  const handleRadioChange = (order: any) => {
    handleOrderSelect(order);
  };

  const handleChangeOrder = (orderId: string) => {
    onOrderChange?.(materialIndex, orderId);
    toast.success('Order removed. You can select a new order.');
    // Remove from expanded state
    setExpandedAccordions(prev => {
      const newState = { ...prev };
      delete newState[orderId];
      return newState;
    });
  };

  const toggleAccordion = (orderId: string) => {
    setExpandedAccordions(prev => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  // Handle Proceed button - connect all selected orders
  const handleProceed = async () => {
    if (selectedOrders.length === 0) {
      toast.error('Please select at least one order first');
      return;
    }

    if (!ppdPoId) {
      toast.error('PPD PO ID is missing');
      return;
    }

    setConnecting(true);
    
    try {
      // Connect each selected order sequentially
      let successCount = 0;
      let failCount = 0;

      for (const selectedOrder of selectedOrders) {
        try {
          const sellerPoId = selectedOrder.sellerPoId || 
                            selectedOrder.orderData?.sellerPo?.poId || 
                            selectedOrder.orderData?.id || 
                            null;
          
          const { data } = await connectToPPDOrder({
            variables: {
              input: {
                sellerPoId: sellerPoId,
                productIdIndex: productIdIndex || null,
                ppdPoId: ppdPoId,
              },
            },
          });

          if (data?.connectToPPDOrder?.success) {
            successCount++;
          } else {
            failCount++;
            console.error('Failed to connect order:', data?.connectToPPDOrder?.message);
          }
        } catch (error: any) {
          failCount++;
          console.error('Error connecting order:', error);
        }
      }

      if (successCount > 0) {
        toast.success(`Successfully connected ${successCount} order(s)`);
        // Clear selected orders after successful connection
        selectedOrders.forEach((order: any) => {
          onOrderChange?.(materialIndex, order.id);
        });
      }
      
      if (failCount > 0) {
        toast.error(`${failCount} order(s) failed to connect`);
      }
    } catch (error: any) {
      console.error('Error connecting orders:', error);
      toast.error(error.message || 'Failed to connect orders');
    } finally {
      setConnecting(false);
    }
  };

  const getStatusDisplay = (status: string) => {
    if (!status || status === '—') return '—';
    // Map status to display format
    const statusMap: Record<string, string> = {
      'READY_FOR_PICKUP_SELLER': 'Ready for Pickup',
      'READY_FOR_PICKUP_BUYER': 'Ready for Pickup',
      'READY_FOR_PICKUP_PPD': 'Ready for Pickup',
      'ON_HOLD': 'On Hold',
      'PROCESSING': 'Processing',
      'IN_TRANSIT': 'In Transit',
      'DELIVERED': 'Delivered',
      'OPEN': 'Open',
    };
    return statusMap[status] || status;
  };

  return (
    <div className={styles.materialSection}>
      <div className={styles.materialSectionHeader}>
        <h4 className={styles.materialName}>{materialName}</h4>
      </div>

      {/* Tabs */}
      <div className={styles.materialTabs}>
        <button
          className={`${styles.materialTab} ${activeTab === 'Find Product' ? styles.materialTabActive : ''}`}
          onClick={() => setActiveTab('Find Product')}
        >
          Find Product
        </button>
        <button
          className={`${styles.materialTab} ${activeTab === 'Connect PO/RFQ' ? styles.materialTabActive : ''}`}
          onClick={() => setActiveTab('Connect PO/RFQ')}
        >
          Connect PO/RFQ
        </button>
        <button
          className={`${styles.materialTab} ${activeTab === 'Arrange Transport' ? styles.materialTabActive : ''}`}
          onClick={() => setActiveTab('Arrange Transport')}
        >
          Arrange Transport
        </button>
      </div>

      {/* Tab Content */}
      <div className={styles.materialTabContent}>
        {activeTab === 'Find Product' && (
          <div className={styles.materialTabPanel}>
            <div className={styles.materialSearchBar}>
              <input
                type="text"
                placeholder="Search by product name"
                className={styles.materialSearchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    const productSlug = searchQuery.trim().toLowerCase().replace(/\s+/g, '-');
                    router.push(`/search-page/${productSlug}`);
                  }
                }}
              />
              <button 
                className={styles.materialSearchButton}
                onClick={() => {
                  if (searchQuery.trim()) {
                    const productSlug = searchQuery.trim().toLowerCase().replace(/\s+/g, '-');
                    router.push(`/search-page/${productSlug}`);
                  } else {
                    toast.error('Please enter a product name to search');
                  }
                }}
              >
                Search
              </button>
            </div>
          </div>
        )}

        {activeTab === 'Connect PO/RFQ' && (
          <div className={styles.materialTabPanel}>
            <div className={styles.materialSearchBar}>
              <input
                type="text"
                placeholder="Search by Quote ID or Name"
                className={styles.materialSearchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select className={styles.materialFilterSelect}>
                <option>Posted Date</option>
              </select>
              <select className={styles.materialFilterSelect}>
                <option>Order Type</option>
              </select>
                        <button className={styles.materialActionButton}>Post New Requirement</button>
                        <button
                          className={styles.materialAssignButton}
                          onClick={handleProceed}
                          disabled={selectedOrders.length === 0 || ordersLoading || ordersQueryLoading || connecting}
                        >
                          {connecting ? 'Connecting...' : ordersLoading || ordersQueryLoading ? 'Loading...' : 'Proceed'}
                        </button>
            </div>
            <div className={styles.materialTableContainer}>
              <table className={styles.materialTable}>
                <thead>
                  <tr>
                    <th></th>
                    <th>ID</th>
                    <th>Project Heading</th>
                    <th>Posted Date</th>
                    <th>Vendor</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersQueryLoading || ordersLoading ? (
                    <tr>
                      <td colSpan={6} className={styles.materialTableEmpty}>
                        Loading orders...
                      </td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className={styles.materialTableEmpty}>
                        No orders found. Search to find orders.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order: any, index: number) => {
                      const formatted = formatOrderForDisplay(order);
                      const isAlreadyAdded = selectedOrders.some((o: any) => o.id === formatted.id);
                      return (
                        <tr key={order.id || index}>
                          <td>
                            <input
                              type="radio"
                              name={`material-${materialIndex}`}
                              checked={isAlreadyAdded}
                              disabled={isAlreadyAdded}
                              onChange={() => handleRadioChange(order)}
                            />
                          </td>
                          <td>{formatted.id}</td>
                          <td className={styles.materialTableLink}>{formatted.projectHeading}</td>
                          <td>{formatted.postedDate}</td>
                          <td>{formatted.vendor}</td>
                          <td>
                            {formatted.hasStatus ? (
                              <span className={styles.materialStatusBadge}>
                                {getStatusDisplay(formatted.status)}
                              </span>
                            ) : (
                              formatted.status
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Accordion Cards for Selected Orders */}
            {selectedOrders.length > 0 && (
              <div className={styles.connectedItemsAccordions}>
                {selectedOrders.map((selectedOrder: any, idx: number) => {
                  if (!selectedOrder || !selectedOrder.id) return null;
                  const isExpanded = expandedAccordions[selectedOrder.id] !== false;
                  // Determine tab type based on order or use default
                  const tabType = selectedOrder.tabType || 'Connect PO/RFQ';
                  
                  return (
                    <div key={`${selectedOrder.id}-${idx}`} className={styles.connectedAccordion}>
                      <div
                        className={styles.connectedAccordionHeader}
                        onClick={() => toggleAccordion(selectedOrder.id)}
                      >
                        <div className={styles.connectedAccordionTitle}>
                          {materialName}, {tabType}
                        </div>
                        <div className={styles.connectedAccordionActions}>
                          <button
                            className={styles.connectedChangeButton}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleChangeOrder(selectedOrder.id);
                            }}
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
                          <div className={styles.materialTableContainer}>
                            <table className={styles.materialTable}>
                              <thead>
                                <tr>
                                  <th>ID</th>
                                  <th>Project Heading</th>
                                  <th>Posted Date</th>
                                  <th>Vendor</th>
                                  <th>Status</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr>
                                  <td>{selectedOrder.id}</td>
                                  <td className={styles.materialTableLink}>
                                    {selectedOrder.projectHeading}
                                  </td>
                                  <td>{selectedOrder.postedDate}</td>
                                  <td>{selectedOrder.vendor}</td>
                                  <td>
                                    <div className={styles.statusCellContent}>
                                      {selectedOrder.hasStatus ? (
                                        <span className={styles.materialStatusBadge}>
                                          {getStatusDisplay(selectedOrder.status)}
                                        </span>
                                      ) : (
                                        <span>{selectedOrder.status}</span>
                                      )}
                                      <button
                                        className={styles.trackStatusButton}
                                        onClick={() => {
                                          // Navigate to track status page
                                          const orderId = selectedOrder.orderData?.id || selectedOrder.id;
                                          if (orderId) {
                                            window.location.href = `/app/active-order/${orderId}`;
                                          }
                                        }}
                                      >
                                        Track Status
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'Arrange Transport' && (
          <div className={styles.materialTabPanel}>
            <div className={styles.materialSearchBar}>
              <input
                type="text"
                placeholder="Search by Quote ID or Name"
                className={styles.materialSearchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className={styles.materialActionButton}>3rd Party Transport</button>
              <button className={styles.materialActionButton}>Post New Requirement</button>
              <button className={styles.materialAssignButton}>Assign</button>
            </div>
            <div className={styles.materialTableContainer}>
              <table className={styles.materialTable}>
                <thead>
                  <tr>
                    <th></th>
                    <th>ID</th>
                    <th>Project Heading</th>
                    <th>Posted Date</th>
                    <th>Vendor</th>
                    <th>No. of Box</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <input type="checkbox" />
                    </td>
                    <td>PO3832033</td>
                    <td className={styles.materialTableLink}>Van Transport for London to Easton London</td>
                    <td>24 Jan 2024</td>
                    <td className={styles.materialTableLink}>Super Transport</td>
                    <td>50</td>
                  </tr>
                  <tr>
                    <td>
                      <input type="checkbox" />
                    </td>
                    <td>RFQ328320</td>
                    <td>Truck Transport for 1 Ton Raw materials</td>
                    <td>25 Jan 2024</td>
                    <td>—</td>
                    <td>50</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

