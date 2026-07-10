import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';

interface MessageDropdownProps {
  orderId: string;
  orderDetails?: any;
  className?: string;
  isOpen?: boolean;
  onToggle?: (isOpen: boolean) => void;
  hideButton?: boolean;
  triggerRef?: React.RefObject<HTMLButtonElement>;
}

interface User {
  id: string;
  name: string;
  image?: string;
  isOnline: boolean;
  userType: string;
  buyerId?: string | null;
  sellerId?: string | null;
  transxId?: string | null;
}

const MessageDropdown: React.FC<MessageDropdownProps> = ({
  orderId,
  orderDetails,
  className = '',
  isOpen: externalIsOpen,
  onToggle,
  hideButton = false,
  triggerRef
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  
  // Use external state if provided, otherwise use internal state
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  
  const setIsOpen = (value: boolean) => {
    if (externalIsOpen !== undefined && onToggle) {
      // Controlled mode - use callback
      onToggle(value);
    } else {
      // Uncontrolled mode - use internal state
      setInternalIsOpen(value);
    }
  };
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Fetch users for the order (PPD panel fetches all user types in one call)
  useEffect(() => {
    if (!isOpen || !orderId) return;

    const fetchOrderUsers = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const authToken = Cookies.get('accessToken') || '';
        
        // Fetch users with userType='PPD' - API returns all relevant users (Buyer, Seller, TransX)
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_SOCKET_URL}/orderData`,
          {
            params: { 
              orderId: orderId, 
              userType: 'PPD'
            },
            headers: { 
              Authorization: `Bearer ${authToken}`, 
              'ngrok-skip-browser-warning': 'true' 
            },
          }
        );
                
        // Transform the data to user list format
        if (response.data && response.data.success) {
          const transformedUsers = (response.data.items || []).map((user: any) => {
            const receiverUser = user.receiverUser || user;
            const buyerId = user.buyerId || user.BuyerId;
            const sellerId = user.sellerId || user.SellerId;
            const transxid = user.transxId || user.TransxId;
            const fullName = receiverUser.fullName || receiverUser.name || 'Unknown User';
            const image = receiverUser.image || null;
            const isOnline = receiverUser.isOnline || false;
            
            // Determine user type and ID based on what's available
            let detectedUserType = 'User';
            let userId = null;
            
            if (buyerId) {
              detectedUserType = 'Buyer';
              userId = buyerId;
            } else if (sellerId) {
              detectedUserType = 'Seller';
              userId = sellerId;
            } else if (transxid) {
              detectedUserType = 'GoX';
              userId = transxid;
            }
            
            return {
              id: userId || 'unknown',
              name: fullName,
              image: image,
              isOnline: isOnline,
              userType: detectedUserType,
              // Store original IDs for chat creation
              buyerId: buyerId || null,
              sellerId: sellerId || null,
              transxId: transxid || null
            };
          });
          
          setUsers(transformedUsers);
          
          if (transformedUsers.length === 0) {
            setError('No users found for this order');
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

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        // Also check if click is on trigger button
        if (triggerRef?.current && triggerRef.current.contains(event.target as Node)) {
          return;
        }
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, triggerRef]);

  // Handle user selection
  const handleUserSelect = (user: User) => {
    setIsOpen(false);
    
    // Build the data object based on user type
    const chatData: any = {
      name: user.name,
      image: user.image
    };
    
    // Add the appropriate user ID field based on user type
    if (user.buyerId) {
      chatData.buyerId = user.buyerId;
    } else if (user.sellerId) {
      chatData.sellerId = user.sellerId;
    } else if (user.transxId) {
      chatData.transxId = user.transxId;
    }
    
    // Store user details in localStorage for message page
    localStorage.setItem('mDetails', JSON.stringify(chatData));
    
    // Navigate to message page
    router.push('/app/message');
  };

  // Generate initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Get tag color based on user type
  const getTagColor = (userType: string) => {
    switch (userType) {
      case 'Buyer':
        return { bg: '#d1ecf1', text: '#0c5460' };
      case 'Seller':
        return { bg: '#d4edda', text: '#155724' };
      case 'PPD':
        return { bg: '#cce5ff', text: '#004085' };
      case 'GoX':
        return { bg: '#e2e3f0', text: '#383d41' };
      default:
        return { bg: '#d1ecf1', text: '#0c5460' };
    }
  };

  return (
    <div className={`position-relative ${className}`} ref={dropdownRef}>
      {/* Message Button with Dropdown - Hide if hideButton is true */}
      {!hideButton && (
        <div className="d-flex align-items-center">
          <button
            type="button"
            className="btn btn-dark d-flex align-items-center"
            onClick={() => setIsOpen(!isOpen)}
          >
            <span>Message</span>
            <i className={`bi bi-chevron-down ms-2 ${isOpen ? 'rotate-180' : ''}`}></i>
          </button>
        </div>
      )}

      {/* Dropdown Menu */}
      {isOpen && (
        <div 
          className="position-absolute bg-white border rounded shadow-lg"
          style={{
            top: '100%',
            right: 0,
            minWidth: '280px',
            zIndex: 1050,
            marginTop: '8px'
          }}
        >
          <div className="p-3 border-bottom">
            <h6 className="mb-0 text-dark">Choose who to message:</h6>
          </div>
          
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {loading ? (
              <div className="text-center py-4">
                <div className="spinner-border spinner-border-sm text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="text-muted mt-2 mb-0" style={{ fontSize: '14px' }}>Loading users...</p>
              </div>
            ) : error ? (
              <div className="alert alert-danger m-3" role="alert" style={{ fontSize: '14px' }}>
                <i className="bi bi-exclamation-triangle me-2"></i>
                {error}
              </div>
            ) : users.length > 0 ? (
              users.map((user, index) => {
                const tagColor = getTagColor(user.userType);
                const initials = getInitials(user.name);
                
                return (
                  <div
                    key={index}
                    className="d-flex align-items-center p-3 border-bottom"
                    style={{ cursor: 'pointer', transition: 'background-color 0.2s' }}
                    onClick={() => handleUserSelect(user)}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <div 
                      className="d-flex align-items-center justify-content-center me-3"
                      style={{ 
                        width: '40px', 
                        height: '40px', 
                        borderRadius: '50%',
                        backgroundColor: '#e9ecef',
                        overflow: 'hidden'
                      }}
                    >
                      {user.image ? (
                        <img 
                          src={user.image} 
                          alt={user.name}
                          style={{ 
                            width: '100%', 
                            height: '100%', 
                            objectFit: 'cover' 
                          }}
                        />
                      ) : (
                        <span 
                          style={{ 
                            fontSize: '14px', 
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
                        <h6 className="mb-0 me-2" translate="no" style={{ fontSize: '14px', fontWeight: '500' }}>
                          {user.name}
                        </h6>
                        <span 
                          style={{
                            backgroundColor: tagColor.bg,
                            color: tagColor.text,
                            fontSize: '10px',
                            padding: '2px 6px',
                            borderRadius: '10px',
                            fontWeight: '500'
                          }}
                        >
                          {user.userType}
                        </span>
                      </div>
                    </div>
                    
                    <div className="d-flex align-items-center">
                      <span 
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          backgroundColor: user.isOnline ? '#28a745' : '#6c757d',
                          marginRight: '6px'
                        }}
                      ></span>
                      <span 
                        style={{ 
                          fontSize: '12px',
                          color: user.isOnline ? '#28a745' : '#6c757d',
                          fontWeight: '500'
                        }}
                      >
                        {user.isOnline ? 'Online' : 'Offline'}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-4">
                <i className="bi bi-person-x display-6 text-muted"></i>
                <p className="text-muted mt-2 mb-0" style={{ fontSize: '14px' }}>No users found for this order</p>
              </div>
            )}
          </div>
        </div>
      )}
      
      <style jsx>{`
        .rotate-180 {
          transform: rotate(180deg);
          transition: transform 0.2s ease;
        }
      `}</style>
    </div>
  );
};

export default MessageDropdown;

