import React from 'react';

interface OrderStatusBannerProps {
  orderStatus: string;
  isGroupChat: boolean;
}

const OrderStatusBanner: React.FC<OrderStatusBannerProps> = ({
  orderStatus,
  isGroupChat,
}) => {
  if (!isGroupChat || !orderStatus) return null;

  const isTerminalState = orderStatus === 'Delivered' || orderStatus === 'Cancelled';

  return (
    <div
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        backgroundColor: '#f8f9fa',
        padding: '12px 20px',
        borderBottom: '1px solid #e0e0e0',
        borderRadius: '0',
      }}
    >
      <div className="d-flex align-items-center justify-content-between">
        <span style={{ color: '#495057', fontSize: '14px', fontWeight: 500 }}>
          Current Order Status: <span style={{ color: isTerminalState ? '#6c757d' : '#183B59', fontWeight: 600 }}>{orderStatus}</span>
        </span>
        {isTerminalState && (
          <span className="badge bg-secondary" style={{ fontSize: '11px' }}>
            Read Only
          </span>
        )}
      </div>
    </div>
  );
};

export default OrderStatusBanner;
