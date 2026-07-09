import React from 'react';
import './common-info-card.css';

interface InfoItem {
  key: string;
  value: string;
}

interface Badge {
  name: string;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary';
}

interface CommonInfoCardProps {
  title: string;
  titleValue: string;
  badges?: Badge[];
  items: InfoItem[];
  onViewDetails?: () => void;
  viewButtonLabel?: string;
  showViewButton?: boolean;
  disabled?: boolean;
}

const CommonInfoCard: React.FC<CommonInfoCardProps> = ({
  title,
  titleValue,
  badges = [],
  items = [],
  onViewDetails,
  viewButtonLabel = 'View Details',
  showViewButton = true,
  disabled = false,
}) => {
  const getBadgeClass = (variant?: string) => {
    switch (variant) {
      case 'success':
        return 'badge-success';
      case 'warning':
        return 'badge-warning';
      case 'danger':
        return 'badge-danger';
      case 'info':
        return 'badge-info';
      case 'secondary':
        return 'badge-secondary';
      case 'primary':
      default:
        return 'badge-primary';
    }
  };

  return (
    <div className="common-info-card">
      {/* Header */}
      <div className="card-header-section">
        <div className="card-title-section">
          <span className="card-title">
            {title} <span className="card-title-value">{titleValue}</span>
          </span>
          {badges.length > 0 && (
            <div className="card-badges">
              {badges.map((badge, index) => (
                <span
                  key={index}
                  className={`card-badge ${getBadgeClass(badge.variant)}`}
                >
                  {badge.name}
                </span>
              ))}
            </div>
          )}
        </div>
        {showViewButton && onViewDetails && (
          <button
            className="card-view-button"
            onClick={disabled ? undefined : onViewDetails}
            disabled={disabled}
            type="button"
          >
            {viewButtonLabel}
          </button>
        )}
      </div>

      {/* Divider */}
      <div className="card-divider"></div>

      {/* Content */}
      <div className="card-content">
        {items.map((item, index) => (
          <div key={index} className="card-info-row">
            <span className="card-info-key">{item.key}</span>
            <span className="card-info-value">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommonInfoCard;

