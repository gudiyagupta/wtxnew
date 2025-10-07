import React, { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@apollo/client';
import { formatDate } from 'apps/buyer/utils/functions';
import { rfqProfileQuery } from 'apps/buyer/utils/rfqProfileQuery';
import { debounce } from 'apps/buyer/utils/elasticsearch';
import RFQCard from '../cards/rfq-card-1';
import { GET_ORDERS } from 'apps/buyer/graphql/queries';
import CustomPagination from '../pagination/CustomPagination';
import Cookies from 'js-cookie';
import './new-chat-modals.css';

interface UserType {
  type: 'Buyer' | 'Seller' | 'PPD' | 'GoX';
  label: string;
}

interface UserTypeSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (userType: UserType) => void;
  onBack: () => void;
  preSelectedUserType?: string; // 'seller', 'ppd', 'transx'
}

interface RFQOrdersSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (item: any) => void;
  onBack?: () => void;
}

const userTypes: UserType[] = [
  { type: 'Buyer', label: 'Buyer' },
  { type: 'Seller', label: 'Seller' },
  { type: 'PPD', label: 'PPD' },
  { type: 'GoX', label: 'GoX' }
];

export const UserTypeSelectionModal: React.FC<UserTypeSelectionModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  onBack,
  preSelectedUserType
}) => {
  const handleUserTypeClick = (userType: UserType) => {
    onSelect(userType);
  };

  // Filter user types based on pre-selected type
  const getFilteredUserTypes = () => {
    if (preSelectedUserType) {
      const typeMapping: { [key: string]: string } = {
        'seller': 'Seller',
        'ppd': 'PPD',
        'transx': 'GoX'
      };
      
      const selectedType = typeMapping[preSelectedUserType];
      return userTypes.filter(userType => userType.type === selectedType);
    }
    return userTypes;
  };

  const filteredUserTypes = getFilteredUserTypes();

  if (!isOpen) return null;

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: '#00000080' }}
        role="dialog"
        aria-labelledby="userTypeModalTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="userTypeModalTitle">
                {preSelectedUserType ? 'Confirm User Type' : 'Select User Type'}
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label="Close"
              ></button>
            </div>

            <div className="modal-body">
              {preSelectedUserType && (
                <div className="alert alert-info mb-3">
                  <i className="bi bi-info-circle me-2"></i>
                  This RFQ is associated with a {preSelectedUserType}. Please confirm to continue.
                </div>
              )}
              
              <div className="row g-3">
                {filteredUserTypes.map((userType) => (
                  <div key={userType.type} className={preSelectedUserType ? "col-12" : "col-6"}>
                    <div
                      className="card h-100 cursor-pointer border-2 hover-shadow"
                      onClick={() => handleUserTypeClick(userType)}
                      style={{ transition: 'all 0.2s ease' }}
                    >
                      <div className="card-body text-center d-flex flex-column justify-content-center">
                        <i className={`bi ${
                          userType.type === 'Buyer' ? 'bi-person' :
                          userType.type === 'Seller' ? 'bi-shop' :
                          userType.type === 'PPD' ? 'bi-truck' :
                          'bi-globe'
                        } display-4 text-primary mb-3`}></i>
                        <h6 className="card-title">{userType.label}</h6>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4">
                <button
                  className="btn btn-outline-secondary w-100"
                  onClick={onBack}
                >
                  <i className="bi bi-arrow-left me-2"></i>
                  Back to Selection
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// RFQ and Orders Selection Modal - First modal in the flow
export const RFQOrdersSelectionModal: React.FC<RFQOrdersSelectionModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  onBack
}) => {
  const [activeTab, setActiveTab] = useState<'rfq' | 'orders'>('rfq');
  const [rfqSubTab, setRfqSubTab] = useState<'seller' | 'ppd' | 'transx'>('seller');
  const [rfqSearchTerm, setRfqSearchTerm] = useState('');
  const [ordersSearchTerm, setOrdersSearchTerm] = useState('');
  const [rfqData, setRfqData] = useState<any[]>([]);
  const [ordersData, setOrdersData] = useState<any[]>([]);
  const [rfqLoading, setRfqLoading] = useState(false);
  
  // Pagination states
  const [rfqCurrentPage, setRfqCurrentPage] = useState(0);
  const [rfqTotalItems, setRfqTotalItems] = useState(0);
  const [ordersCurrentPage, setOrdersCurrentPage] = useState(0);
  const [ordersTotalItems, setOrdersTotalItems] = useState(0);
  const pageSize = 10;

  // Orders GraphQL query
  const { data: ordersResponse, loading: ordersLoading, refetch: refetchOrders } = useQuery(GET_ORDERS, {
    variables: {
      input: {
        skip: ordersCurrentPage * pageSize,
        buyerId: Cookies.get('userId'),
        asc: false,
        limit: pageSize,
        search: ordersSearchTerm || null
      }
    },
    skip: !isOpen || activeTab !== 'orders',
    onCompleted: (data) => {
      if (data?.searchOrders?.items) {
        // Transform orders data to RFQ card format
        const transformedOrders = data.searchOrders.items.map((order: any) => ({
          title: 'Order ID:',
          title_value: order.id,
          subtitle1: order.productName || order.item?.name || 'N/A',
          subtitle2: 'Quantity: ',
          subtitle2_value: `${order.item?.quantity || 0} ${order.item?.unit || ''}`,
          items: [
            {
              key: 'Total Amount: ',
              value: `$${order.total || 0}`,
              index: 0,
            },
            {
              key: 'Created On: ',
              value: formatDate(order.createdAt, 'D-MMM-YY, HH:mm'),
              index: 1,
            },
            {
              key: 'Service Type: ',
              value: order.serviceType || 'N/A',
              index: 2,
            },
          ],
            actions: [
              {
                type: 'outlined',
                name: 'Select',
                handler: () => {
                  // Extract user info from order for chat creation/selection
                  let userType = null;
                  let userId = null;
                  let userName = null;
                  let userImage = null;
                  
                  if (order.sellerId && order.seller?.businessName) {
                    userType = 'seller';
                    userId = order.sellerId;
                    userName = order.seller.businessName;
                    userImage = order.seller.image || null;
                  } else if (order.ppdId && order.ppd?.businessName) {
                    userType = 'ppd';
                    userId = order.ppdId;
                    userName = order.ppd.businessName;
                    userImage = order.ppd.image || null;
                  } else if (order.transxId && order.transx?.businessName) {
                    userType = 'transx';
                    userId = order.transxId;
                    userName = order.transx.businessName;
                    userImage = order.transx.image || null;
                  }
                  
                  onSelect({ 
                    type: 'order', 
                    data: {
                      ...order,
                      userType,
                      userId,
                      userName,
                      userImage,
                      userInfo: {
                        [`${userType}Id`]: userId,
                        name: userName,
                        image: userImage
                      }
                    }
                  });
                },
              },
            ],
          labels: [
            {
              name: order.orderStatus || 'Order',
              type: 'basic',
            },
          ],
        }));
        setOrdersData(transformedOrders);
        setOrdersTotalItems(data.searchOrders.pagination?.totalCount || 0);
      }
    }
  });

  // Fetch RFQs for buyer based on user type (with explicit tab parameter)
  const fetchBuyerRFQsForTab = async (tabType: 'seller' | 'ppd' | 'transx', searchTerm: string = '', page: number = 0) => {
    setRfqLoading(true);
    try {
      const buyerId = Cookies.get('userId');
      if (!buyerId) return;

      console.log(`Fetching RFQs for sub-tab: ${tabType}, page: ${page}`);
      const result = await rfqProfileQuery.fetchAllRFQsForNewChat(buyerId, tabType, pageSize, page, searchTerm);

      if (result.success) {
        // Filter RFQs based on current sub-tab and transform data
        const filteredRFQs = result.data.filter((rfq: any) => {
          if (tabType === 'seller') {
            return rfq.sellerId && rfq.acceptedQuote?.quoteDetails?.sellerId;
          } else if (tabType === 'ppd') {
            return rfq.acceptedQuote?.quoteDetails?.ppdId;
          } else if (tabType === 'transx') {
            return rfq.acceptedQuote?.quoteDetails?.transxId;
          }
          return false;
        });

        const transformedRFQs = filteredRFQs.map((rfq: any) => {
          // Use the provided data structure to get user info
          let userInfo:any = null;
          let userType = tabType;
          
          if (tabType === 'seller') {
            userInfo = {
              sellerId: rfq.acceptedQuote?.quoteDetails?.sellerId,
              name: rfq.acceptedQuote?.quoteDetails?.sellerName,
              image: rfq.acceptedQuote?.quoteDetails?.sellerImage?.image
            };
          } else if (tabType === 'ppd') {
            userInfo = {
              ppdId: rfq.acceptedQuote?.quoteDetails?.ppdId,
              name: rfq.acceptedQuote?.quoteDetails?.ppdName,
              image: rfq.acceptedQuote?.quoteDetails?.ppdImage?.image
            };
          } else if (tabType === 'transx') {
            userInfo = {
              transxId: rfq.acceptedQuote?.quoteDetails?.transxId,
              name: rfq.acceptedQuote?.quoteDetails?.transxName,
              image: rfq.acceptedQuote?.quoteDetails?.transxImage?.image
            };
          }

          return {
            title: 'RFQ ID:',
            title_value: rfq.id,
            subtitle1: rfq.productName || rfq.title || 'N/A',
            subtitle2: 'Quantity: ',
            subtitle2_value: `${rfq.quantity || 0} ${rfq.unit || ''}`,
            items: [
              {
                key: 'Status: ',
                value: rfq.status || 'N/A',
                index: 0,
              },
              {
                key: 'Created On: ',
                value: formatDate(rfq.createdAt || rfq.updatedAt, 'D-MMM-YY, HH:mm'),
                index: 1,
              },
              {
                key: 'Type: ',
                value: rfq.openRFQ ? 'Open RFQ' : 'Invited RFQ',
                index: 2,
              },
            ],
            actions: [
              {
                type: 'outlined',
                name: 'Select',
                handler: () => {
                  onSelect({ 
                    type: 'rfq', 
                    data: {
                      ...rfq,
                      userType,
                      userId: userInfo?.sellerId || userInfo?.ppdId || userInfo?.transxId,
                      userName: userInfo?.name,
                      userImage: userInfo?.image,
                      userInfo
                    }
                  });
                },
              },
            ],
            labels: [
              {
                name: rfq.status || 'RFQ',
                type: 'basic',
              },
              {
                name: rfq.openRFQ ? 'Open' : 'Invited',
                type: 'basic',
              },
            ],
          };
        });

        setRfqData(transformedRFQs);
        setRfqTotalItems(result.total || 0);
      }
    } catch (error) {
      console.error('Error fetching buyer RFQs:', error);
    } finally {
      setRfqLoading(false);
    }
  };

  // Fetch RFQs for buyer based on user type (using state)
  const fetchBuyerRFQs = async (searchTerm: string = '') => {
    fetchBuyerRFQsForTab(rfqSubTab, searchTerm, rfqCurrentPage);
  };

  // Handle tab change
  const handleTabChange = (tab: 'rfq' | 'orders') => {
    setActiveTab(tab);
    if (tab === 'rfq') {
      setRfqCurrentPage(0);
      fetchBuyerRFQs();
    } else if (tab === 'orders') {
      setOrdersCurrentPage(0);
    }
  };

  // Handle RFQ sub-tab change
  const handleRfqSubTabChange = (subTab: 'seller' | 'ppd' | 'transx') => {
    console.log(`Changing sub-tab from ${rfqSubTab} to ${subTab}`);
    setRfqSubTab(subTab);
    setRfqCurrentPage(0);
    // Use the new subTab value directly instead of relying on state
    fetchBuyerRFQsForTab(subTab, rfqSearchTerm, 0);
  };

  // Handle RFQ search
  const handleRfqSearch = (searchTerm: string) => {
    setRfqSearchTerm(searchTerm);
    debouncedRfqSearch(searchTerm);
  };

  // Handle orders search
  const handleOrdersSearch = (searchTerm: string) => {
    setOrdersSearchTerm(searchTerm);
    debouncedOrdersSearch(searchTerm);
  };

  // Handle RFQ pagination
  const handleRfqPageChange = (selectedPage: number) => {
    setRfqCurrentPage(selectedPage);
    fetchBuyerRFQsForTab(rfqSubTab, rfqSearchTerm, selectedPage);
  };

  // Handle Orders pagination
  const handleOrdersPageChange = (selectedPage: number) => {
    setOrdersCurrentPage(selectedPage);
    refetchOrders({
      input: {
        skip: selectedPage * pageSize,
        buyerId: Cookies.get('userId'),
        asc: false,
        limit: pageSize,
        search: ordersSearchTerm || null
      }
    });
  };

  // Debounced search functions
  const debouncedRfqSearch = useCallback(
    debounce((searchTerm: string) => {
      setRfqCurrentPage(0);
      fetchBuyerRFQsForTab(rfqSubTab, searchTerm, 0);
    }, 1000),
    [rfqSubTab]
  );

  const debouncedOrdersSearch = useCallback(
    debounce((searchTerm: string) => {
      setOrdersCurrentPage(0);
      refetchOrders({
        input: {
          skip: 0,
          buyerId: Cookies.get('userId'),
          asc: false,
          limit: pageSize,
          search: searchTerm || null
        }
      });
    }, 1000),
    []
  );

  // Fetch RFQs when modal opens
  useEffect(() => {
    if (isOpen && activeTab === 'rfq') {
      fetchBuyerRFQs();
    }
  }, [isOpen, activeTab]);

  // Cleanup effect for component unmount
  useEffect(() => {
    return () => {
      // Component cleanup - debounced functions will be automatically cleaned up
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: '#00000080' }}
        role="dialog"
        aria-labelledby="rfqOrdersModalTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="rfqOrdersModalTitle">
                Select RFQ or Order
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label="Close"
              ></button>
            </div>

            <div className="modal-body">
              {/* Tab Navigation */}
              <ul className="nav nav-tabs mb-3" id="rfqOrdersTabs" role="tablist">
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link ${activeTab === 'rfq' ? 'active' : ''}`}
                    onClick={() => handleTabChange('rfq')}
                    type="button"
                  >
                    <i className="bi bi-file-text me-2"></i>
                    RFQs
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link ${activeTab === 'orders' ? 'active' : ''}`}
                    onClick={() => handleTabChange('orders')}
                    type="button"
                  >
                    <i className="bi bi-box me-2"></i>
                    Orders
                  </button>
                </li>
              </ul>

              {/* RFQ Sub-tabs - Only show when RFQ tab is active */}
              {activeTab === 'rfq' && (
                <ul className="nav nav-pills nav-fill mb-3" id="rfqSubTabs" role="tablist">
                  <li className="nav-item" role="presentation">
                    <button
                      className={`nav-link ${rfqSubTab === 'seller' ? 'active bg-dark' : ''}`}
                      onClick={() => handleRfqSubTabChange('seller')}
                      type="button"
                    >
                      <i className="bi bi-shop me-2"></i>
                      Seller
                    </button>
                  </li>
                  <li className="nav-item" role="presentation">
                    <button
                      className={`nav-link ${rfqSubTab === 'ppd' ? 'active bg-dark' : ''}`}
                      onClick={() => handleRfqSubTabChange('ppd')}
                      type="button"
                    >
                      <i className="bi bi-truck me-2"></i>
                      PPD
                    </button>
                  </li>
                  <li className="nav-item" role="presentation">
                    <button
                      className={`nav-link ${rfqSubTab === 'transx' ? 'active bg-dark' : ''}`}
                      onClick={() => handleRfqSubTabChange('transx')}
                      type="button"
                    >
                      <i className="bi bi-globe me-2"></i>
                      GoX
                    </button>
                  </li>
                </ul>
              )}

              {/* Search Bar */}
              <div className="mb-3">
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder={`Search ${activeTab === 'rfq' ? 'RFQs' : 'Orders'}...`}
                    value={activeTab === 'rfq' ? rfqSearchTerm : ordersSearchTerm}
                    onChange={(e) => {
                      if (activeTab === 'rfq') {
                        handleRfqSearch(e.target.value);
                      } else {
                        handleOrdersSearch(e.target.value);
                      }
                    }}
                  />
                </div>
              </div>

              {/* Content */}
              <div className="tab-content">
                <div className={`tab-pane fade ${activeTab === 'rfq' ? 'show active' : ''}`}>
                  {rfqLoading ? (
                    <div className="text-center py-4">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      <p className="text-muted mt-2">Loading RFQs...</p>
                    </div>
                  ) : rfqData.length > 0 ? (
                    <>
                      <div className="row">
                        {rfqData.map((item: any, index: number) => (
                          <div key={index} className="col-12 mb-3">
                            <RFQCard
                              data={item}
                              type="open"
                              onView={() => {
                                onSelect({ type: 'rfq', data: item });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                      {rfqTotalItems > pageSize && (
                        <div className="mt-4">
                          <CustomPagination
                            totalItems={rfqTotalItems}
                            currentPage={rfqCurrentPage}
                            pageSize={pageSize}
                            onPageChange={handleRfqPageChange}
                            containerClass="justify-content-center"
                          />
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-5">
                      <i className="bi bi-file-text display-1 text-muted"></i>
                      <p className="text-muted mt-3">No RFQs found</p>
                    </div>
                  )}
                </div>

                <div className={`tab-pane fade ${activeTab === 'orders' ? 'show active' : ''}`}>
                  {ordersLoading ? (
                    <div className="text-center py-4">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      <p className="text-muted mt-2">Loading Orders...</p>
                    </div>
                  ) : ordersData.length > 0 ? (
                    <>
                      <div className="row">
                        {ordersData.map((item: any, index: number) => (
                          <div key={index} className="col-12 mb-3">
                            <RFQCard
                              data={item}
                              type="open"
                              onView={() => {
                                onSelect({ type: 'order', data: item });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                      {ordersTotalItems > pageSize && (
                        <div className="mt-4">
                          <CustomPagination
                            totalItems={ordersTotalItems}
                            currentPage={ordersCurrentPage}
                            pageSize={pageSize}
                            onPageChange={handleOrdersPageChange}
                            containerClass="justify-content-center"
                          />
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-5">
                      <i className="bi bi-box display-1 text-muted"></i>
                      <p className="text-muted mt-3">No Orders found</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
