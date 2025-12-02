'use client';
import './admin-page-header.css';

export interface AdminPageHeaderProps {
  name?: string;
  showTitle?: boolean;
  buttonName?: string;
  link?: string;
  subButton?: string;
  handleButton?: () => void;
  handleSubButton?: () => void;
  recordsLabel?: string;
}

export function AdminPageHeader({
  name,
  showTitle = true,
  buttonName,
  subButton,
  handleButton,
  handleSubButton,
  recordsLabel,
}: AdminPageHeaderProps) {
  const shouldShowActions = buttonName || subButton;

  return (
    <div className="admin-page-header  mb-3 mt-3" style={{marginTop:"10px"}}>
      <div className="admin-page-header__body">
        <div className="admin-page-header__meta">
          {name && showTitle && (
            <h2 className="admin-page-header__title mb-1">{name}</h2>
          )}
          {recordsLabel && (
            <p className="admin-page-header__records mb-0">
              {recordsLabel}
            </p>
          )}
        </div>
        {shouldShowActions && (
          <div className="admin-page-header__actions">
            {subButton && (
              <button
                type="button"
                className="admin-page-header__secondary"
                onClick={handleSubButton}
              >
                {subButton}
              </button>
            )}
            {buttonName && (
              <button
                type="button"
                className="admin-page-header__primary"
                onClick={handleButton}
              >
                {buttonName}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPageHeader;
