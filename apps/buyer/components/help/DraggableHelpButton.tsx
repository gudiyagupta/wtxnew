'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useHelp } from '../../contexts/HelpContext';
import { LearnItem } from '../../types/help';
import './draggableHelpButton.css';

export const DraggableHelpButton: React.FC = () => {
  const { helpData, openHelpModal, loading } = useHelp();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  // Handle click to toggle menu
  const handleClick = () => {
    if (helpData?.learnList && helpData.learnList.length > 0) {
      setShowMenu(!showMenu);
    }
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setShowMenu(false);
      }
    };

    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showMenu]);

  const handleLearnItemClick = (item: LearnItem) => {
    openHelpModal(item);
    setShowMenu(false);
  };

  // Don't show button if no help content available
  if (loading || !helpData || (!helpData.learnList || helpData.learnList.length === 0)) {
    return null;
  }

  const tutorialCount = helpData.learnList?.length || 0;

  return (
    <>
      {/* Fixed Help Button */}
      <div
        ref={buttonRef}
        className="help-draggable-button"
        onClick={handleClick}
        role="button"
        aria-label="Help & Tutorials"
        tabIndex={0}
      >
        <div className="help-button-content">
          <span className="help-button-text">Learn</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="help-button-icon"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
        </div>
      </div>

      {/* Menu for learn items */}
      {showMenu && (
        <div
          ref={menuRef}
          className="help-button-menu"
        >
          <div className="help-menu-header">
            <div className="help-menu-title">
              <span className="help-menu-route">HELP FOR {helpData.route.toUpperCase()}</span>
              <span className="help-menu-count">{tutorialCount} Article{tutorialCount > 1 ? 's' : ''}</span>
            </div>
          </div>

          <div className="help-menu-items">
            {helpData.learnList.map((item) => (
              <button
                key={item._id}
                className="help-button-menu-item"
                onClick={() => handleLearnItemClick(item)}
              >
                <div className="help-menu-item-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                  </svg>
                </div>
                <div className="help-menu-item-content">
                  <span className="help-menu-item-title">{item.title}</span>
                  <span className="help-menu-item-source">{item.source}</span>
                </div>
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
                  className="help-menu-item-arrow"
                >
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default DraggableHelpButton;


