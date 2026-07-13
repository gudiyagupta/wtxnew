import React, { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@apollo/client';
import axios from 'axios';
import { formatDate } from 'apps/buyer/utils/functions';
import { rfqProfileQuery } from 'apps/buyer/utils/rfqProfileQuery';
import { debounce } from 'apps/buyer/utils/elasticsearch';
import CommonInfoCard from '../cards/common-info-card';
import { GET_ORDERS } from 'apps/buyer/graphql/queries';
import CustomPagination from '../pagination/CustomPagination';
import Cookies from 'js-cookie';
import RightSidebarModal from '../modal/RightSidebarModal';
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
  onChatSelect?: (userData: any) => void;
}

interface OrderUsersModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  onUserSelect: (userData: any) => void;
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

  return (
    <RightSidebarModal
      open={isOpen}
      onClose={onClose}
      title={preSelectedUserType ? 'Confirm User Type' : 'Select User Type'}
      width={500}
      ariaLabel="Select User Type"
      showCloseButton={true}
      closeLabel="Close"
    >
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
              <div className="card-body text-center d-flex flex-column justify-content-center py-4">
                <i className={`bi ${
                  userType.type === 'Buyer' ? 'bi-person' :
                  userType.type === 'Seller' ? 'bi-shop' :
                  userType.type === 'PPD' ? 'bi-truck' :
                  'bi-globe'
                } display-4 text-primary mb-3`}></i>
                <h6 className="card-title mb-0">{userType.label}</h6>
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
    </RightSidebarModal>
  );
};

// RFQ and Orders Selection Modal - First modal in the flow
export const RFQOrdersSelectionModal: React.FC<RFQOrdersSelectionModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  onBack,
  onChatSelect
}) => {
  const [activeTab, setActiveTab] = useState<'rfq' | 'orders'>('rfq');
  const [rfqSearchTerm, setRfqSearchTerm] = useState('');
  const [ordersSearchTerm, setOrdersSearchTerm] = useState('');
  const [rfqData, setRfqData] = useState<any[]>([]);
  const [ordersData, setOrdersData] = useState<any[]>([]);
  const [rfqLoading, setRfqLoading] = useState(false);

  // Order users modal state
  const [showOrderUsersModal, setShowOrderUsersModal] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');

  // Fixed tabType for RFQ - always use 'seller'
  const tabType = 'seller';
  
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
              value: order.serviceType ?? order.transportedBy ?? order.poType ?? 'N/A',
              index: 2,
            },
          ],
            actions: [
              {
                type: 'outlined',
                name: 'Select',
                handler: () => {
                  // Open order users modal to select specific participant
                  setSelectedOrderId(order.id);
                  setShowOrderUsersModal(true);
                },
              },
            ],
          labels: [
            {
              name: (order.orderStatus).replace(/_/g, ' ') || 'Order',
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
        const allRFQs = result.data;

        const transformedRFQs = allRFQs.map((rfq: any) => {
          // An RFQ's counterparty can be a seller, a PPD, or GoX (transx) — not
          // always a seller. Pick whichever id is actually present so the chat
          // opens with the correct user instead of defaulting to a wrong one.
          let counterpartyType: 'seller' | 'ppd' | 'transx' | null = null;
          let counterpartyId: string | null = null;
          if (rfq?.sellerId) {
            counterpartyType = 'seller';
            counterpartyId = rfq.sellerId;
          } else if (rfq?.ppdId) {
            counterpartyType = 'ppd';
            counterpartyId = rfq.ppdId;
          } else if (rfq?.transxId) {
            counterpartyType = 'transx';
            counterpartyId = rfq.transxId;
          }

          const userInfo = {
            sellerId: rfq?.sellerId,
            ppdId: rfq?.ppdId,
            transxId: rfq?.transxId,
            name: rfq?.sellerName,
          };
          // No counterparty assigned yet (open RFQ not picked up by anyone) - nothing to select.
          const hasCounterparty = !!counterpartyId;
          console.log("1 counterpartyType", counterpartyType);
          console.log("1 counterpartyId", counterpartyId);

          return {
            title: 'RFQ ID:',
            title_value: rfq.id,
            subtitle1: rfq.productName || rfq.title || 'N/A',
            disabled: !hasCounterparty,
            items: [
              {
                key: 'Quantity: ',
                value: rfq.quantity && rfq.unit
                        ? `${rfq.quantity} ${rfq.unit}`
                        : rfq.deliveryData?.length > 0
                        ? `${rfq.deliveryData.reduce((sum: number, d: any) => sum + (d.PackageDimesions?.boxCount || 0), 0)} boxes`
                        : '0 boxes',
                index: 0,
              },
              {
                key: 'Created On: ',
                value: formatDate(rfq.createdAt || rfq.updatedAt, 'D-MMM-YY, HH:mm'),
                index: 1,
              },
            ],
            actions: [
              {
                type: 'outlined',
                name: 'Select',
                handler: () => {
                  if (!hasCounterparty || !counterpartyType) return;
                  onSelect({
                    type: 'rfq',
                    data: {
                      ...rfq,
                      userType: counterpartyType,
                      userId: counterpartyId,
                      userName: userInfo?.name,
                      userImage: null,
                      userInfo
                    }
                  });
                },
              },
            ],
            labels: [
              {
                name: (rfq.status || 'RFQ').replace(/_/g, ' '),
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
    fetchBuyerRFQsForTab(tabType, searchTerm, rfqCurrentPage);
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
    fetchBuyerRFQsForTab(tabType, rfqSearchTerm, selectedPage);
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
      fetchBuyerRFQsForTab(tabType, searchTerm, 0);
    }, 1000),
    [tabType]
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

  return (
    <>
    <RightSidebarModal
      open={isOpen}
      onClose={onClose}
      title="Select RFQ or Order"
      width={800}
      ariaLabel="Select RFQ or Order for New Chat"
      showCloseButton={true}
      closeLabel="Close"
      // contentClassName="p-0"
    >
      {/* Tab Navigation */}
      <div className="border-bottom" style={{ margin: '-24px -24px 0 -24px' }}>
        <ul className="nav nav-tabs border-0 px-3 pt-3" id="rfqOrdersTabs" role="tablist" style={{ marginBottom: '-1px' }}>
          <li className="nav-item" role="presentation">
            <button
              className={`nav-link ${activeTab === 'rfq' ? 'active' : ''}`}
              onClick={() => handleTabChange('rfq')}
              type="button"
              style={{ 
                border: 'none', 
                borderBottom: activeTab === 'rfq' ? '2px solid #0d6efd' : 'none',
                background: 'transparent',
                color: activeTab === 'rfq' ? '#0d6efd' : '#6c757d',
                fontWeight: activeTab === 'rfq' ? '600' : '400'
              }}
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
              style={{ 
                border: 'none', 
                borderBottom: activeTab === 'orders' ? '2px solid #0d6efd' : 'none',
                background: 'transparent',
                color: activeTab === 'orders' ? '#0d6efd' : '#6c757d',
                fontWeight: activeTab === 'orders' ? '600' : '400'
              }}
            >
              <i className="bi bi-box me-2"></i>
              Orders
            </button>
          </li>
        </ul>
      </div>

      <div className="p-4">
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
        <div className="tab-content" style={{ maxHeight: 'calc(100vh - 350px)' }}>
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
                      <CommonInfoCard
                        title="RFQ ID"
                        titleValue={item.title_value}
                        badges={item.labels?.map((label: any) => ({
                          name: label.name,
                          variant: 'info'
                        }))}
                        items={[
                          { key: 'Product', value: item.subtitle1 },
                          ...item.items.map((i: any) => ({
                            key: i.key,
                            value: i.value
                          }))
                        ]}
                        onViewDetails={item.actions?.[0]?.handler}
                        viewButtonLabel="Select"
                        showViewButton={true}
                        disabled={item.disabled}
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
                      <CommonInfoCard
                        title="Order ID"
                        titleValue={item.title_value}
                        badges={item.labels?.map((label: any) => ({
                          name: label.name,
                          variant: 'success'
                        }))}
                        items={[
                          { key: 'Product', value: item.subtitle1 },
                          ...item.items.map((i: any) => ({
                            key: i.key,
                            value: i.value
                          }))
                        ]}
                        onViewDetails={item.actions?.[0]?.handler}
                        viewButtonLabel="Select"
                        showViewButton={true}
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
    </RightSidebarModal>

    {/* Order Users Modal */}
    <OrderUsersModal
      isOpen={showOrderUsersModal}
      onClose={() => {
        setShowOrderUsersModal(false);
        setSelectedOrderId('');
      }}
      orderId={selectedOrderId}
      onUserSelect={(user) => {
        if (onChatSelect) {
          onChatSelect({
            userId: user.id,
            userName: user.name,
            userImage: user.image || null,
            userType: user.userType,
            orderData: { orderId: selectedOrderId },
            isOnline: user.isOnline,
          });
        }
        setShowOrderUsersModal(false);
        setSelectedOrderId('');
      }}
    />
    </>
  );
};

// Order Users Modal - Shows participants available for chat from an order
export const OrderUsersModal: React.FC<OrderUsersModalProps> = ({
  isOpen,
  onClose,
  orderId,
  onUserSelect
}) => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch participants for the order
  useEffect(() => {
    if (!isOpen || !orderId) return;

    const fetchOrderUsers = async () => {
      setLoading(true);
      setError(null);

      try {
        const authToken = Cookies.get('accessToken') || '';

        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_SOCKET_URL}/orderData`,
          {
            params: {
              orderId: orderId,
              userType: 'Buyer'
            },
            headers: {
              Authorization: `Bearer ${authToken}`,
              'ngrok-skip-browser-warning': 'true'
            },
          }
        );

        // Transform the data to user list format
        if (response.data && response.data.success) {
          const { items, participants } = response.data;

          // If participants exist and have items, use those instead of receiverUser
          if (participants && participants.length > 0) {
            setUsers(participants);
          } else {
            setUsers(items || []);
          }
        } else {
          setError(response.data.message || 'Failed to fetch users');
        }
      } catch (err: any) {
        console.error('Error fetching order users:', err);
        setError(err.response?.data?.message || err.message || 'Failed to fetch users');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderUsers();
  }, [isOpen, orderId]);

  if (!isOpen) return null;

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: '#00000080', zIndex: 100000 }}
        role="dialog"
        aria-labelledby="orderUsersModalTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="orderUsersModalTitle">
                Select User to Chat
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label="Close"
              ></button>
            </div>

            <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              {loading ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="text-muted mt-2">Loading users...</p>
                </div>
              ) : error ? (
                <div className="alert alert-danger" role="alert">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {error}
                </div>
              ) : users.length > 0 ? (
                <div className="list-group">
                  {users.map((user: any, index: number) => {
                    // Check if this is from participants (direct properties) or items (nested receiverUser)
                    const isParticipantFormat = user.userId && user.userType;
                    const fullName = isParticipantFormat
                      ? (user.fullName || user.name || 'Unknown User')
                      : (user.receiverUser?.fullName || user.receiverUser?.name || 'Unknown User');
                    const image = isParticipantFormat
                      ? (user.image || null)
                      : (user.receiverUser?.image || null);
                    const isOnline = isParticipantFormat
                      ? (user.isOnline || false)
                      : (user.receiverUser?.isOnline || false);
                    const lastSeen = isParticipantFormat
                      ? (user.lastSeen || null)
                      : (user.receiverUser?.lastSeen || null);
                    const userId = isParticipantFormat
                      ? user.userId
                      : (user.sellerId || user.SellerId || user.ppdId || user.PPDId || user.transxId || user.TransxId);
                    const userType = isParticipantFormat
                      ? user.userType
                      : (user.sellerId || user.SellerId ? 'seller' : user.ppdId || user.PPDId ? 'ppd' : user.transxId || user.TransxId ? 'transx' : 'User');

                    // Map userType to display name and colors
                    const typeDisplayMap: Record<string, { name: string; bgColor: string; textColor: string }> = {
                      buyer: { name: 'Buyer', bgColor: '#d1ecf1', textColor: '#0c5460' },
                      seller: { name: 'Seller', bgColor: '#d4edda', textColor: '#155724' },
                      ppd: { name: 'PPD', bgColor: '#cce5ff', textColor: '#004085' },
                      transx: { name: 'GoX', bgColor: '#e2e3f0', textColor: '#383d41' },
                    };
                    const typeInfo = typeDisplayMap[userType] || { name: 'User', bgColor: '#f8f9fa', textColor: '#6c757d' };

                    // Generate initials for avatar
                    const initials = fullName
                      .split(' ')
                      .map((name: string) => name.charAt(0))
                      .join('')
                      .toUpperCase()
                      .slice(0, 2);

                    return (
                      <div
                        key={index}
                        className="user-item d-flex align-items-center justify-content-between p-3 border-bottom"
                        style={{ cursor: 'pointer', transition: 'background-color 0.2s' }}
                        onClick={() => onUserSelect({
                          id: userId,
                          name: fullName,
                          image: image,
                          isOnline: isOnline,
                          lastSeen: lastSeen,
                          userType: typeInfo.name
                        })}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <div className="d-flex align-items-center flex-grow-1">
                          <div
                            className="user-avatar me-3 d-flex align-items-center justify-content-center"
                            style={{
                              width: '50px',
                              height: '50px',
                              borderRadius: '50%',
                              backgroundColor: '#e9ecef',
                              overflow: 'hidden'
                            }}
                          >
                            {image ? (
                              <img
                                src={image}
                                alt={fullName}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover'
                                }}
                              />
                            ) : (
                              <span
                                className="avatar-initials"
                                style={{
                                  fontSize: '18px',
                                  fontWeight: '600',
                                  color: '#6c757d'
                                }}
                              >
                                {initials}
                              </span>
                            )}
                          </div>

                          <div className="flex-grow-1">
                            <div className="d-flex align-items-center mb-1">
                              <h6 className="mb-0 me-2" translate="no" style={{ fontSize: '16px', fontWeight: '500' }}>
                                {fullName}
                              </h6>
                              <span
                                className="user-role-tag"
                                style={{
                                  backgroundColor: typeInfo.bgColor,
                                  color: typeInfo.textColor,
                                  fontSize: '12px',
                                  padding: '2px 8px',
                                  borderRadius: '12px',
                                  fontWeight: '500'
                                }}
                              >
                                {typeInfo.name}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="user-status d-flex align-items-center">
                          <span
                            className={`status-dot me-2`}
                            style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              backgroundColor: isOnline ? '#28a745' : '#6c757d'
                            }}
                          ></span>
                          <span
                            className="status-text"
                            style={{
                              fontSize: '14px',
                              color: isOnline ? '#28a745' : '#6c757d',
                              fontWeight: '500'
                            }}
                          >
                            {isOnline ? 'Online' : 'Offline'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-5">
                  <i className="bi bi-person-x display-4 text-muted"></i>
                  <p className="text-muted mt-3">No users found for this order</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
