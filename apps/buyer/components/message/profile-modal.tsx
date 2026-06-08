import React, { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@apollo/client';
import { formatDate, slugify } from 'apps/buyer/utils/functions';
import { rfqProfileQuery, ChatUser } from 'apps/buyer/utils/rfqProfileQuery';
import { debounce } from 'apps/buyer/utils/elasticsearch';
import CommonInfoCard from '../cards/common-info-card';
import CustomPagination from '../pagination/CustomPagination';
import { GET_ORDERS } from 'apps/buyer/graphql/queries';
import Cookies from 'js-cookie';
import RightSidebarModal from '../modal/RightSidebarModal';
import './profile-modal.css';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData?: any;
  loading?: boolean;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, userData, loading = false }) => {
  const [activeTab, setActiveTab] = useState<'basic' | 'rfqs' | 'orders'>('basic');
  const [rfqsData, setRfqsData] = useState<any[]>([]);
  const [rfqsLoading, setRfqsLoading] = useState(false);
  const [ordersData, setOrdersData] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  
  // Pagination states
  const [rfqCurrentPage, setRfqCurrentPage] = useState(0);
  const [rfqTotalItems, setRfqTotalItems] = useState(0);
  const [ordersCurrentPage, setOrdersCurrentPage] = useState(0);
  const [ordersTotalItems, setOrdersTotalItems] = useState(0);
  const pageSize = 10;
  
  // Search states
  const [rfqSearchTerm, setRfqSearchTerm] = useState('');
  const [ordersSearchTerm, setOrdersSearchTerm] = useState('');
  
  // console.log('userdata', userData);
  
  // Use actual user data or fallback to mock data
  const displayUserData = userData?.items || {
    basicInfo: {
      name: "Unknown User",
      image: null,
      userType: "Unknown"
    }
  };

  // Fetch RFQs when RFQs tab is selected
  useEffect(() => {
    if (activeTab === 'rfqs' && userData?.chatUser && !rfqsLoading) {
      setRfqCurrentPage(0);
      setRfqSearchTerm('');
      fetchRFQs();
    }
  }, [activeTab, userData?.chatUser]);

  // Fetch Orders when Orders tab is selected
  useEffect(() => {
    if (activeTab === 'orders' && userData?.chatUser && !ordersLoading) {
      setOrdersCurrentPage(0);
      setOrdersSearchTerm('');
      fetchOrders();
    }
  }, [activeTab, userData?.chatUser]);

  const fetchRFQs = async (searchOverride?: string) => {
    if (!userData?.chatUser) return;
    
    setRfqsLoading(true);
    try {
      // Fetch RFQs for all user types in this chat
      const promises = [];
      
      // If there's a seller, fetch seller RFQs
      if (userData.chatUser.sellerId) {
        promises.push(rfqProfileQuery.fetchRFQs({
          chatUser: userData.chatUser,
          tabType: 'seller',
          pageSize: pageSize,
          currentPage: rfqCurrentPage,
          searchTerm: searchOverride !== undefined ? searchOverride : rfqSearchTerm
        }));
      }
      
      // If there's a PPD, fetch PPD RFQs
      if (userData.chatUser.ppdId) {
        promises.push(rfqProfileQuery.fetchRFQs({
          chatUser: userData.chatUser,
          tabType: 'ppd',
          pageSize: pageSize,
          currentPage: rfqCurrentPage,
          searchTerm: searchOverride !== undefined ? searchOverride : rfqSearchTerm
        }));
      }
      
      // If there's a GoX/Transx, fetch transx RFQs
      if (userData.chatUser.transxId) {
        promises.push(rfqProfileQuery.fetchRFQs({
          chatUser: userData.chatUser,
          tabType: 'transx',
          pageSize: pageSize,
          currentPage: rfqCurrentPage,
          searchTerm: searchOverride !== undefined ? searchOverride : rfqSearchTerm
        }));
      }
      
      const results = await Promise.all(promises);
      const allRFQs = results
        .filter(result => result.success)
        .flatMap(result => result.data);
      
      // Calculate total items from all results
      const totalItems = results
        .filter(result => result.success)
        .reduce((sum, result) => sum + (result.total || 0), 0);
      
      setRfqsData(allRFQs);
      setRfqTotalItems(totalItems);
    } catch (error) {
      console.error('Error fetching RFQs:', error);
    } finally {
      setRfqsLoading(false);
    }
  };

  // Use GraphQL query for orders
  const { data: ordersResponse, loading: ordersQueryLoading, refetch: refetchOrders } = useQuery(GET_ORDERS, {
    variables: {
      input: {
        skip: ordersCurrentPage * pageSize,
        buyerId: Cookies.get('userId'),
        asc: false, // false for latest orders (descending order)
        limit: pageSize,
        search: ordersSearchTerm || null,
        // Add user-specific filters based on chat user
        sellerId: userData?.chatUser?.sellerId || null,
        ppdId: userData?.chatUser?.ppdId || null,
        transxId: userData?.chatUser?.transxId || null
      }
    },
    skip: activeTab !== 'orders' || !userData?.chatUser,
    onCompleted: (data) => {
      if (data?.searchOrders?.items) {
        setOrdersData(data.searchOrders.items);
        setOrdersTotalItems(data.searchOrders.pagination?.totalCount || 0);
      }
    }
  });

  const fetchOrders = async () => {
    if (activeTab === 'orders') {
      setOrdersLoading(true);
      try {
        await refetchOrders();
      } catch (error) {
        console.error('Error fetching Orders:', error);
      } finally {
        setOrdersLoading(false);
      }
    }
  };

  // Handle RFQ pagination
  const handleRfqPageChange = (selectedPage: number) => {
    setRfqCurrentPage(selectedPage);
    fetchRFQs(rfqSearchTerm);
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
        search: ordersSearchTerm || null,
        // Add user-specific filters based on chat user
        sellerId: userData?.chatUser?.sellerId || null,
        ppdId: userData?.chatUser?.ppdId || null,
        transxId: userData?.chatUser?.transxId || null
      }
    });
  };

  // Debounced search functions
  const debouncedRfqSearch = useCallback(
    debounce((searchTerm: string) => {
      setRfqCurrentPage(0);
      fetchRFQs(searchTerm);
    }, 500),
    [userData?.chatUser]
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
          search: searchTerm || null,
          // Add user-specific filters based on chat user
          sellerId: userData?.chatUser?.sellerId || null,
          ppdId: userData?.chatUser?.ppdId || null,
          transxId: userData?.chatUser?.transxId || null
        }
      });
    }, 500),
    [userData?.chatUser]
  );

  // Handle RFQ search
  const handleRfqSearch = (searchTerm: string) => {
    setRfqSearchTerm(searchTerm);
    debouncedRfqSearch(searchTerm);
  };

  // Handle Orders search
  const handleOrdersSearch = (searchTerm: string) => {
    setOrdersSearchTerm(searchTerm);
    debouncedOrdersSearch(searchTerm);
  };

  // Extract data from API response or use fallback
  const rawUserData = displayUserData.basicInfo || displayUserData || {};
  
  // Determine user type from chat context since API doesn't return it
  const getUserType = () => {
    if (!userData?.chatUser) return rawUserData.userType || "Unknown";
    
    const chatUser = userData.chatUser;
    if (chatUser.sellerId) return 'seller';
    if (chatUser.ppdId) return 'ppd';
    if (chatUser.transxId) return 'transx';
    if (chatUser.buyerId) return 'buyer';
    
    return rawUserData.userType || "Unknown";
  };
  
  // Map backend data to display format
  const userInfo = {
    name: rawUserData.fullName || "Unknown User",
    location: rawUserData.step1Data ? 
      `${rawUserData.step1Data.city}, ${rawUserData.step1Data.provinceState}, ${rawUserData.step1Data.country}` : 
      "Unknown Location",
    companyName: rawUserData.step1Data?.registeredBusinessName || "Unknown",
    joinedDate: rawUserData.createdAt ? new Date(rawUserData.createdAt).toLocaleDateString() : "Unknown",
    userType: getUserType(),
    mainProducts: rawUserData.step2Data?.typeOfIndustry ? [rawUserData.step2Data.typeOfIndustry] : [],
    email: rawUserData.step2Data?.businessEmailId || rawUserData.email || "Unknown",
    phone: rawUserData.step2Data?.businessPhoneNumber || rawUserData.phoneNo || "Unknown",
    businessDescription: rawUserData.step2Data?.aboutCompany || "No description available",
    businessAddress: rawUserData.step1Data ? 
      `${rawUserData.step1Data.addressLine}, ${rawUserData.step1Data.city}, ${rawUserData.step1Data.provinceState} ${rawUserData.step1Data.zipPostalCode}, ${rawUserData.step1Data.country}` :
      "Unknown",
    companyLogo: rawUserData.step3Data?.companyLogo?.url || rawUserData.image || null,
    usdaNumber: rawUserData.step1Data?.usdaNumber || null,
    typeOfBusiness: rawUserData.step2Data?.typeOfBusiness || "Unknown",
    typeOfIndustry: rawUserData.step2Data?.typeOfIndustry || "Unknown",
    companyWebsite: rawUserData.step2Data?.companyWebsite || "Unknown",
    isStoreFrontEnabled: rawUserData.isStoreFrontEnabled || false,
    businessRegistrationNumber: rawUserData.step2Data?.businessRegistrationNumber || null,
    additionalCertifications: rawUserData.step3Data?.additionalCertifications || null,
    companyImagesVideos: rawUserData.step3Data?.companyImagesVideos || [],
    businessRegistrationCertificate: rawUserData.step3Data?.businessRegistrationCertificate || [],
    awardsRecognition: rawUserData.step3Data?.awardsRecognition || [],
    servicesProvided: rawUserData.step2Data?.servicesProvided || "Not specified", 
    serviceProvidedIn: rawUserData.step1Data?.serviceProvidedIn || [], 
    rfqs: [],
    orders: []
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open':
      case 'shipped':
      case 'delivered':
      case 'paid':
      case 'verified':
        return 'success';
      case 'in progress':
      case 'processing':
        return 'primary';
      case 'awarded':
        return 'info';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'danger';
      case 'closed':
      case 'refunded':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const renderBasicInformation = () => (
    <div className="profile-content">
      {/* User Profile Header */}
      <div className="d-flex align-items-center mb-4">
        <h4 className="mb-0 me-3">User Profile</h4>
      </div>

      {/* Profile Card */}
      <div className="card mb-4" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <div className="card-body d-flex align-items-center justify-content-between" style={{ padding: '1rem 1.5rem' }}>
          <div className="d-flex align-items-center">
            <div className="me-3">
              {userInfo.companyLogo ? (
                <img
                  src={userInfo.companyLogo}
                  alt={userInfo.name}
                  style={{ 
                    width: '48px', 
                    height: '48px', 
                    objectFit: 'cover',
                    borderRadius: '8px'
                  }}
                />
              ) : (
                <div 
                  className="d-flex align-items-center justify-content-center" 
                  style={{ 
                    width: '48px', 
                    height: '48px', 
                    backgroundColor: '#1e3a8a',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '1.25rem',
                    fontWeight: 'bold'
                  }}
                >
                  {userInfo.name?.split(' ').map((n: string) => n[0]).join('').substring(0, 2) || 'U'}
                </div>
              )}
            </div>
            <div>
              <h5 className="mb-0" style={{ fontSize: '1rem', fontWeight: '500', color: '#495057' }}>
                {userInfo.companyName || userInfo.name || 'Unknown User'}
              </h5>
            </div>
          </div>
          {userInfo.isStoreFrontEnabled && (
            <button 
              className="btn btn-custom-radius"
              onClick={() => {
                const baseUrl = process.env.NEXT_PUBLIC_BASE_URL_SELLER || '';
                const storefrontUrl = userInfo.companyName
                  ? `${baseUrl}/seller-storefront/${slugify(userInfo.companyName)}?userType=SELLER`
                  : '';
                
                if (storefrontUrl) {
                  window.open(storefrontUrl, '_blank', 'noopener,noreferrer');
                } else {
                  console.error('Storefront URL could not be generated');
                }
              }}
              style={{
                backgroundColor: 'white',
                border: '1px solid #dee2e6',
                borderRadius: '6px',
                color: '#495057',
                fontSize: '0.875rem',
                fontWeight: '500',
                padding: '0.5rem 1rem',
                whiteSpace: 'nowrap'
              }}
            >
              View Storefront
            </button>
          )}
        </div>
      </div>

      {/* User Details - Conditional based on user type */}
      <div className="row mb-4">
        <div className="col-md-6">
          <div className="d-flex align-items-center mb-3">
            <i className="bi bi-building text-primary me-2"></i>
            <div>
              <small className="text-muted d-block">Registered Business Name</small>
              <span>{userInfo.companyName || 'Not specified'}</span>
            </div>
          </div>
          <div className="d-flex align-items-center mb-3">
            <i className="bi bi-envelope text-primary me-2"></i>
            <div>
              <small className="text-muted d-block">Business Email ID</small>
              <span>{userInfo.email || 'Not specified'}</span>
            </div>
          </div>
          <div className="d-flex align-items-center mb-3">
            <i className="bi bi-telephone text-primary me-2"></i>
            <div>
              <small className="text-muted d-block">Business Phone Number</small>
              <span>{userInfo.phone || 'Not specified'}</span>
            </div>
          </div>
          <div className="d-flex align-items-center mb-3">
            <i className="bi bi-geo-alt-fill text-primary me-2"></i>
            <div>
              <small className="text-muted d-block">Country</small>
              <span>{userInfo.location || 'Not specified'}</span>
            </div>
          </div>
          {/* USDA Farm Number - Only for Seller */}
          {userInfo.userType === 'seller' && userInfo.usdaNumber && (
            <div className="d-flex align-items-center mb-3">
              <i className="bi bi-award text-primary me-2"></i>
              <div>
                <small className="text-muted d-block">USDA Farm Number</small>
                <span>{userInfo.usdaNumber}</span>
              </div>
            </div>
          )}
          {/* Service Provided In - Only for TransX/GoX/Hub Owner */}
          {(userInfo.userType === 'transx' || userInfo.userType === 'HUB_OWNER') && userInfo.serviceProvidedIn && userInfo.serviceProvidedIn.length > 0 && (
            <div className="d-flex align-items-center mb-3">
              <i className="bi bi-globe-americas text-primary me-2"></i>
              <div>
                <small className="text-muted d-block">Service Provided In</small>
                <span>{userInfo.serviceProvidedIn.join(', ')}</span>
              </div>
            </div>
          )}
        </div>
        <div className="col-md-6">
          <div className="d-flex align-items-center mb-3">
            <i className="bi bi-geo-alt text-primary me-2"></i>
            <div>
              <small className="text-muted d-block">Registered Business Address</small>
              <span>{userInfo.businessAddress || 'Not specified'}</span>
            </div>
          </div>
          <div className="d-flex align-items-center mb-3">
            <i className="bi bi-shop text-primary me-2"></i>
            <div>
              <small className="text-muted d-block">{userInfo.userType === 'buyer' ? 'User Type' : 'Type of Business'}</small>
              <span>{userInfo.typeOfBusiness || 'Not specified'}</span>
            </div>
          </div>
          {/* Type of Industry - Hide for Buyer */}
          {userInfo.userType !== 'buyer' && (
            <div className="d-flex align-items-center mb-3">
              <i className="bi bi-box-seam text-primary me-2"></i>
              <div>
                <small className="text-muted d-block">Type of Industry</small>
                <span>{userInfo.typeOfIndustry || 'Not specified'}</span>
              </div>
            </div>
          )}
          <div className="d-flex align-items-center">
            <i className="bi bi-globe text-primary me-2"></i>
            <div>
              <small className="text-muted d-block">Company Website</small>
              <span>
                {userInfo.companyWebsite !== 'Unknown' ? (
                  <a href={`https://${userInfo.companyWebsite}`} target="_blank" rel="noopener noreferrer" className="text-decoration-none">
                    {userInfo.companyWebsite}
                  </a>
                ) : 'Not specified'}
              </span>
            </div>
          </div>
        </div>
      </div>


      {/* KYC Status */}
      {/* <div className="row mb-4">
        <div className="col-md-6">
          <h6 className="mb-3">KYC Status</h6>
          <span className={`badge bg-${getStatusColor(userInfo.kycStatus || 'Unknown')}`}>
            <i className="bi bi-check-circle me-1"></i>
            {userInfo.kycStatus || 'Unknown'}
          </span>
        </div>
      </div> */}

      {/* Company Information */}
      <div>
        <h6 className="mb-3">Company Information</h6>
        {userInfo.businessDescription && (
          <div className="d-flex align-items-start mb-3">
            <i className="bi bi-building text-primary me-2 mt-1"></i>
            <div>
              <small className="text-muted d-block">About Company</small>
              <span>{userInfo.businessDescription}</span>
            </div>
          </div>
        )}
        {/* Services Provided - Only for GoX */}
        {userInfo.userType === 'gox' && userInfo.servicesProvided && (
          <div className="d-flex align-items-start mb-3">
            <i className="bi bi-gear text-primary me-2 mt-1"></i>
            <div>
              <small className="text-muted d-block">Services Provided</small>
              <span>{userInfo.servicesProvided}</span>
            </div>
          </div>
        )}
      </div>

    </div>
  );

  const renderRFQs = () => {
    // Transform RFQ data to match RFQCard component structure
    const transformRFQData = (rfq: any) => {
      const statusMap: { [key: string]: string } = {
        'Raised': 'Raised',
        'Ongoing_Discussion': 'Ongoing',
        'Accepted': 'Accepted',
        'Cancelled': 'Cancelled'
      };

      return {
        title: 'RFQ ID',
        title_value: rfq.id,
        subtitle1: rfq.productName || 'RFQ Name',
        labels: [
          {
            type: 'basic',
            name: statusMap[rfq.status] || rfq.status
          }
        ],
        items: [
          {
            index: 0,
            key: 'RFQ Name: ',
            value: rfq.productName || 'N/A'
          },
          {
            index: 1,
            key: 'RFQ Date & Time: ',
            value: rfq.createdAt ? formatDate(rfq.createdAt, 'MM/DD/YYYY h:mm A') : 'N/A'
          }
        ],
        actions: [
          {
            type: 'outlined',
            name: 'View Details',
            handler: () => {
              // Determine user type from createdFor field in Elasticsearch response
              const currentUserType = rfq.createdFor?.toLowerCase();
              const isOpenRFQ = rfq.__typename === 'OpenRFQ';
              const rfqType = isOpenRFQ ? 'open' : 'invited';
              
              // Route based on user type and status
              if (currentUserType === 'seller') {
                // SELLER routes
                if (rfq.status === 'Raised') {
                  window.location.href = `/app/rfq/view-details/raised/${rfqType}/${rfq.id}`;
                } else if (rfq.status === 'Ongoing_Discussion') {
                  window.location.href = `/app/rfq/view-details/ongoing/${rfqType}/${rfq.id}`;
                } else if (rfq.status === 'Accepted') {
                  window.location.href = `/app/rfq/view-details/accepted/seller/${rfq.id}`;
                } else {
                  window.location.href = `/app/rfq/view-details/ongoing/${rfqType}/${rfq.id}`;
                }
              } else if (currentUserType === 'ppd') {
                // PPD routes
                if (rfq.status === 'Raised') {
                  window.location.href = `/app/rfq/raise-rfq-ppd?id=${rfq.id}`;
                } else if (rfq.status === 'Ongoing_Discussion') {
                  window.location.href = `/app/rfq/view-details/ppd/quotes/${rfq.id}`;
                } else if (rfq.status === 'Accepted') {
                  window.location.href = `/app/rfq/view-details/accepted/ppd/received/${rfq.id}`;
                } else {
                  window.location.href = `/app/rfq/view-details/ppd/quotes/${rfq.id}`;
                }
              } else if (currentUserType === 'transx' || currentUserType === 'gox') {
                // TRANSX/GOX routes
                if (rfq.status === 'Raised') {
                  window.location.href = `/app/rfq/raise-rfq-transx?id=${rfq.id}`;
                } else if (rfq.status === 'Ongoing_Discussion') {
                  window.location.href = `/app/rfq/view-details/transx/quotes/${rfq.id}`;
                } else if (rfq.status === 'Accepted') {
                  window.location.href = `/app/rfq/view-details/accepted/transx/${rfq.id}`;
                } else {
                  window.location.href = `/app/rfq/view-details/transx/quotes/${rfq.id}`;
                }
              } else {
                // Fallback for unknown user types
                window.location.href = `/app/rfq/view-details/ongoing/${rfqType}/${rfq.id}`;
              }
            }
          }
        ]
      };
    };

    return (
      <div className="profile-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="mb-0">Quote</h4>
          {/* <span className="text-muted">{rfqsData.length} Total</span> */}
        </div>

        {/* Search Bar */}
        <div className="mb-3">
          <div className="input-group">
            <span className="input-group-text">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search RFQs..."
              value={rfqSearchTerm}
              onChange={(e) => handleRfqSearch(e.target.value)}
            />
          </div>
        </div>

        {rfqsLoading ? (
          <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading RFQs...</span>
            </div>
          </div>
        ) : (
          <div>
            {rfqsData && rfqsData.length > 0 ? (
              <>
                {rfqsData.map((rfq: any, index: number) => {
                  const transformedData = transformRFQData(rfq);
                  const statusMap: { [key: string]: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary' } = {
                    'Raised': 'success',
                    'Ongoing': 'warning',
                    'Accepted': 'info',
                    'Cancelled': 'danger'
                  };
                  
                  return (
                    <div key={index} className="mb-3">
                      <CommonInfoCard
                        title="RFQ ID"
                        titleValue={transformedData.title_value}
                        badges={transformedData.labels?.map((label: any) => ({
                          name: label.name,
                          variant: (statusMap[label.name] || 'secondary') as 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary'
                        }))}
                        items={transformedData.items?.map((item: any) => ({
                          key: item.key,
                          value: item.value
                        })) || []}
                        onViewDetails={transformedData.actions?.[0]?.handler}
                        viewButtonLabel="View Details"
                        showViewButton={true}
                      />
                    </div>
                  );
                })}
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
                <i className="bi bi-inbox text-muted" style={{ fontSize: '3rem' }}></i>
                <p className="text-muted mt-3">No RFQs found</p>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderOrders = () => {
    // Transform orders data to RFQ card format
    const transformedOrders = ordersData.map((order: any) => ({
      title: 'Order ID:',
      title_value: order.id,
      subtitle1: order.productName || order.item?.name || 'N/A',
      subtitle2: 'Quantity: ',
      subtitle2_value: `${order.item?.quantity || 0} ${order.item?.unit || ''}`,
      items: [

        {
          key: 'Total Amount: ',
          value: `$${order.total || 0}`,
          index: 1,
        },
        {
          key: 'Created On: ',
          value: formatDate(order.createdAt, 'D-MMM-YY, HH:mm'),
          index: 2,
        },
        {
          key: 'Service Type: ',
          value: order.serviceType ?? order.transportedBy ?? order.poType ?? 'N/A',
          index: 3,
        },
      ],
      actions: [
        {
          type: 'outlined',
          name: 'View Details',
          handler: () => {
            // Determine PoType based on order data
            let poType = '';
            if (order.sellerId) {
              poType = 'Seller';
            } else if (order.ppdId) {
              poType = 'Ppd';
            } else if (order.transxId) {
              poType = 'Transx';
            }
            
            // Redirect to order details page with PoType parameter
            if (poType) {
              window.location.href = `/app/orders/${order.id}?PoType=${poType}`;
            } else {
              // Fallback without PoType if type cannot be determined
              window.location.href = `/app/orders/${order.id}`;
            }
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

    return (
      <div className="profile-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="mb-0">Orders</h4>
          {/* <span className="text-muted">{ordersData.length} Total</span> */}
        </div>

        {/* Search Bar */}
        <div className="mb-3">
          <div className="input-group">
            <span className="input-group-text">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search Orders..."
              value={ordersSearchTerm}
              onChange={(e) => handleOrdersSearch(e.target.value)}
            />
          </div>
        </div>

        {ordersQueryLoading || ordersLoading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted mt-2">Loading orders...</p>
          </div>
        ) : transformedOrders.length > 0 ? (
          <>
            <div className="row">
              {transformedOrders.map((order: any, index: number) => (
                <div key={index} className="col-12 mb-3">
                  <CommonInfoCard
                    title="Order ID"
                    titleValue={order.title_value}
                    badges={order.labels?.map((label: any) => ({
                      name: label.name,
                      variant: 'info'
                    }))}
                    items={[
                      { key: 'Product', value: order.subtitle1 },
                      ...order.items.map((item: any) => ({
                        key: item.key,
                        value: item.value
                      }))
                    ]}
                    onViewDetails={order.actions?.[0]?.handler}
                    viewButtonLabel="View Details"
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
            <i className="bi bi-inbox display-1 text-muted"></i>
            <p className="text-muted mt-3">No Orders found</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <RightSidebarModal
      open={isOpen}
      onClose={onClose}
      title="Profile"
      width={700}
      ariaLabel="User Profile"
      showCloseButton={true}
      closeLabel="Close Profile"
      // contentClassName="p-0"
    >
      {/* Tab Navigation */}
      <div className="border-bottom" style={{ margin: '-24px -24px 0 -24px' }}>
        <ul className="nav nav-tabs border-0 px-3 pt-4" id="profileTabs" style={{ marginBottom: '-1px' }}>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'basic' ? 'active' : ''}`}
              onClick={() => setActiveTab('basic')}
              style={{ 
                border: 'none', 
                borderBottom: activeTab === 'basic' ? '2px solid #0d6efd' : 'none',
                background: 'transparent',
                color: activeTab === 'basic' ? '#0d6efd' : '#6c757d',
                fontWeight: activeTab === 'basic' ? '600' : '400'
              }}
            >
              Basic Information
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'rfqs' ? 'active' : ''}`}
              onClick={() => setActiveTab('rfqs')}
              style={{ 
                border: 'none', 
                borderBottom: activeTab === 'rfqs' ? '2px solid #0d6efd' : 'none',
                background: 'transparent',
                color: activeTab === 'rfqs' ? '#0d6efd' : '#6c757d',
                fontWeight: activeTab === 'rfqs' ? '600' : '400'
              }}
            >
              Quote
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
              style={{ 
                border: 'none', 
                borderBottom: activeTab === 'orders' ? '2px solid #0d6efd' : 'none',
                background: 'transparent',
                color: activeTab === 'orders' ? '#0d6efd' : '#6c757d',
                fontWeight: activeTab === 'orders' ? '600' : '400'
              }}
            >
              Orders
            </button>
          </li>
        </ul>
      </div>

      {/* Tab Content */}
      <div className="pt-4">
        {loading ? (
          <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'basic' && renderBasicInformation()}
            {activeTab === 'rfqs' && renderRFQs()}
            {activeTab === 'orders' && renderOrders()}
          </>
        )}
      </div>
    </RightSidebarModal>
  );
};

export default ProfileModal;
