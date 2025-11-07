'use client';

import React, { useState } from 'react';
import { useHelp } from '../../contexts/HelpContext';
import './helpModal.css';

export const HelpModal: React.FC = () => {
  const {
    helpData,
    isModalOpen,
    showAutoPopup,
    selectedLearnItem,
    closeHelpModal,
    dismissAutoPopup,
    handlePreference,
  } = useHelp();
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isModalOpen || !helpData) {
    return null;
  }

  // Determine what content to show
  const content = selectedLearnItem || helpData.popup;

  if (!content) {
    return null;
  }

  const handleClose = () => {
    if (showAutoPopup && !selectedLearnItem) {
      dismissAutoPopup();
    } else {
      closeHelpModal();
    }
  };

  const handlePreferenceClick = async (action: 'later' | 'dont_show') => {
    setIsSubmitting(true);
    try {
      await handlePreference(action);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div className="help-modal-backdrop" onClick={handleClose}></div>

      {/* Modal */}
      <div className="help-modal">
        <div className="help-modal-header">
          <h3 className="help-modal-title">{content.title}</h3>
          <button
            className="help-modal-close"
            onClick={handleClose}
            aria-label="Close"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="help-modal-body">
          {/* Description with HTML content */}
          <div
            className="help-modal-description"
            dangerouslySetInnerHTML={{ __html: content.description }}
          />

          {/* URL if available */}
          {content.url && (
            <div className="help-modal-url">
              <a
                href={content.url}
                target="_blank"
                rel="noopener noreferrer"
                className="help-modal-link"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ marginRight: '8px' }}
                >
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                  <polyline points="15 3 21 3 21 9"></polyline>
                  <line x1="10" y1="14" x2="21" y2="3"></line>
                </svg>
                Learn more in detail
              </a>
            </div>
          )}
        </div>

        {/* Preference buttons - only show for auto-popup */}
        {showAutoPopup && !selectedLearnItem && (
          <div className="help-modal-footer">
            <button
              className="help-preference-button help-later-button"
              onClick={() => handlePreferenceClick('later')}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Processing...' : 'Later'}
            </button>
            <button
              className="help-preference-button help-dont-show-button"
              onClick={() => handlePreferenceClick('dont_show')}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Processing...' : "Don't Show Again"}
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default HelpModal;


