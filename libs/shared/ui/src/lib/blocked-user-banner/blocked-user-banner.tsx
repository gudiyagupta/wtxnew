import React from 'react';

export interface BlockedUserBannerProps {
  onUnblock?: () => void;
  title?: string;
  description?: string;
  buttonLabel?: string;
  // When false, the banner is informational only (e.g. the other user blocked
  // you) and the Unblock action is hidden.
  showAction?: boolean;
}

export const BlockedUserBanner: React.FC<BlockedUserBannerProps> = ({
  onUnblock,
  title = 'You blocked this user',
  description = "You can't send or receive messages until you unblock them.",
  buttonLabel = 'Unblock',
  showAction = true,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fde8e8',
        borderRadius: '12px',
        padding: '12px 16px',
        margin: '8px 0',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: '#f8d7d7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <i className="bi bi-person-slash" style={{ color: '#e05555', fontSize: '20px' }}></i>
        </div>
        <div>
          <p style={{ margin: 0, fontWeight: 600, color: '#1a1a1a', fontSize: '14px' }}>
            {title}
          </p>
          <p style={{ margin: 0, color: '#6c757d', fontSize: '12px' }}>
            {description}
          </p>
        </div>
      </div>
      {showAction && (
      <button
        onClick={onUnblock}
        style={{
          backgroundColor: '#1a2e5a',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          padding: '8px 16px',
          fontSize: '14px',
          fontWeight: 500,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          whiteSpace: 'nowrap',
        }}
      >
        <i className="bi bi-shield-check"></i>
        {buttonLabel}
      </button>
      )}
    </div>
  );
};

export default BlockedUserBanner;
