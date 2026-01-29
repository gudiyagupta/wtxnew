'use client';

import React, { useState, useEffect } from 'react';
import RightSidebarModal from '../modal/RightSidebarModal';
import { getUserData, slugify } from '../../utils/functions';

interface BuyerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userType?: string;
}

const BuyerProfileModal: React.FC<BuyerProfileModalProps> = ({ 
  isOpen, 
  onClose, 
  userId,
  userType = 'buyer'
}) => {
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && userId) {
      fetchUserData();
    } else {
      setUserData(null);
    }
  }, [isOpen, userId]);

  const fetchUserData = async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const data = await getUserData(userId, userType);
      setUserData(data);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setUserData(null);
    } finally {
      setLoading(false);
    }
  };

  // Extract data from API response
  const rawUserData =
    userData?.data?.getBuyer?.data ||
    userData?.data?.getSeller?.data ||
    userData?.data?.getPpd?.data ||
    userData?.data?.getTransx?.data ||
    userData?.items ||
    userData ||
    {};
  const primaryStep1Address = rawUserData.step1Data?.addresses?.[0];
  const step1Address = rawUserData.step1Data?.address || primaryStep1Address;

  // Helper function to format address
  const formatAddress = (addressObj: any) => {
    if (!addressObj) return "Not specified";
    const parts = [
      addressObj.addressLine1 || addressObj.addressLine,
      addressObj.addressLine2,
      addressObj.city,
      addressObj.state || addressObj.provinceState,
      addressObj.zipCode || addressObj.zipPostalCode,
      addressObj.country
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : "Not specified";
  };

  // Map backend data to display format
  const getAddressText = (value: any) => {
    if (!value) return "";
    if (typeof value === "string") return value;
    return formatAddress(value);
  };

  const userInfo = {
    name: rawUserData.fullName || rawUserData.businessName || rawUserData.step2Data?.businessName || "Unknown User",
    companyName:
      rawUserData.registeredBusinessName ||
      rawUserData.basicInfo?.registeredBusinessName ||
      rawUserData.businessName ||
      rawUserData.step1Data?.registeredBusinessName ||
      rawUserData.step2Data?.businessName ||
      "Unknown",
    location: rawUserData.country || primaryStep1Address?.country || "Unknown",
    joinedDate: rawUserData.createdAt ? new Date(rawUserData.createdAt).toLocaleDateString() : "Unknown",
    email: rawUserData.email || rawUserData.registeredEmail || rawUserData.step2Data?.businessEmailId || "Not specified",
    phone: rawUserData.phone || rawUserData.step2Data?.businessPhoneNumber || rawUserData.phoneNo || "Not specified",
    businessType: rawUserData.businessType || rawUserData.step2Data?.typeOfBusiness || "Not specified",
    businessDescription: rawUserData.businessDescription || rawUserData.step2Data?.aboutCompany || "No description available",
    businessAddress:
      getAddressText(rawUserData.registeredBusinessAddress) ||
      getAddressText(rawUserData.businessAddress) ||
      getAddressText(rawUserData.basicInfo?.registeredBusinessAddress) ||
      getAddressText(rawUserData.address) ||
      getAddressText(rawUserData.step1Data) ||
      getAddressText(step1Address) ||
      getAddressText(primaryStep1Address) ||
      "Not specified",
    companyLogo: rawUserData.image || rawUserData.step3Data?.companyLogo?.url || null,
    mainMarket: rawUserData.mainMarket || [],
    categories: rawUserData.categories || [],
    companyWebsite: rawUserData.step2Data?.companyWebsite || "Not specified",
    isStoreFrontEnabled: rawUserData.isStoreFrontEnabled || false,
  };
  console.log('User Info:', rawUserData);

  return (
    <RightSidebarModal
      open={isOpen}
      onClose={onClose}
      title="User Profile"
      width={700}
      ariaLabel="User Profile"
      showCloseButton={true}
      closeLabel="Close Profile"
    >
      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <div className="profile-content">
          {/* Profile Card */}
          <div className="card bg-light mb-4">
            <div className="card-body d-flex align-items-center">
              <div className="avatar-large me-3">
                {userInfo.companyLogo ? (
                  <img
                    src={userInfo.companyLogo}
                    alt={userInfo.name}
                    className="rounded"
                    style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                  />
                ) : (
                  <div className="bg-primary text-white d-flex align-items-center justify-content-center rounded" 
                       style={{ width: '80px', height: '80px', fontSize: '2rem', fontWeight: 'bold' }}>
                    {userInfo.name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                  </div>
                )}
              </div>
              <div>
                <h5 className="card-title mb-1">{userInfo.name || 'Unknown User'}</h5>
                {userInfo.isStoreFrontEnabled && (
                  <button 
                    className="btn btn-sm btn-outline-dark mt-2"
                    onClick={() => {
                      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL_SELLER || '';
                      const storefrontUrl = userInfo.companyName
                        ? `${baseUrl}/seller-storefront/${slugify(userInfo.companyName)}?userType=${userType}`
                        : '';

                      if (storefrontUrl) {
                        window.open(storefrontUrl, '_blank', 'noopener,noreferrer');
                      } else {
                        console.error('Storefront URL could not be generated');
                      }
                    }}
                  >
                    <i className="bi bi-shop me-1"></i>
                    View Storefront
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* User Details */}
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
                  <small className="text-muted d-block">User Type</small>
                  <span>{userInfo.businessType || 'Not specified'}</span>
                </div>
              </div>
              {userInfo.companyWebsite && userInfo.companyWebsite !== 'Not specified' && (
                <div className="d-flex align-items-center mb-3">
                  <i className="bi bi-globe text-primary me-2"></i>
                  <div>
                    <small className="text-muted d-block">Company Website</small>
                    <span>
                      <a href={`https://${userInfo.companyWebsite}`} target="_blank" rel="noopener noreferrer" className="text-decoration-none">
                        {userInfo.companyWebsite}
                      </a>
                    </span>
                  </div>
                </div>
              )}
              <div className="d-flex align-items-center">
                <i className="bi bi-calendar text-primary me-2"></i>
                <div>
                  <small className="text-muted d-block">Joined Date</small>
                  <span>{userInfo.joinedDate || 'Not specified'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Information Section */}
          {(userInfo.mainMarket?.length > 0 || userInfo.categories?.length > 0) && (
            <div className="row mb-4">
              {userInfo.mainMarket?.length > 0 && (
                <div className="col-md-6">
                  <div className="d-flex align-items-start mb-3">
                    <i className="bi bi-globe2 text-primary me-2 mt-1"></i>
                    <div>
                      <small className="text-muted d-block">Main Market</small>
                      <div className="d-flex flex-wrap gap-2 mt-1">
                        {userInfo.mainMarket.map((market: string, index: number) => (
                          <span key={index} className="badge bg-primary">{market}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {userInfo.categories?.length > 0 && userInfo.categories[0] !== '' && (
                <div className="col-md-6">
                  <div className="d-flex align-items-start mb-3">
                    <i className="bi bi-tags text-primary me-2 mt-1"></i>
                    <div>
                      <small className="text-muted d-block">Categories</small>
                      <div className="d-flex flex-wrap gap-2 mt-1">
                        {userInfo.categories.filter((cat: string) => cat).map((category: string, index: number) => (
                          <span key={index} className="badge bg-info">{category}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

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
          </div>
        </div>
      )}
    </RightSidebarModal>
  );
};

export default BuyerProfileModal;

