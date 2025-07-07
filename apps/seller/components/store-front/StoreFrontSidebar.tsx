import React, { useState } from 'react';
import './storefront.css';

interface SidebarNavigationProps {
  activeSection: string;
  onSectionChange: (section: string, itemIndex?: number) => void;
  sections: {
    id: string;
    title: string;
    items: string[];
  }[];
}

export const StoreFrontSidebar: React.FC<SidebarNavigationProps> = ({
  activeSection,
  onSectionChange,
  sections,
}) => {
  const [activeItemIndex, setActiveItemIndex] = useState<number | null>(0);

  const handleItemClick = (sectionId: string, itemIndex: number) => {
    setActiveItemIndex(itemIndex);
    onSectionChange(sectionId, itemIndex);
  };

  return (
    <div className="sidebar-navigation">
      {sections.map((section) => (
        <div key={section.id} className="sidebar-section">
          <div
            className="text-prim fs-3 fw-semibold	cursor-pointer"
            onClick={() => onSectionChange(section.id)}
          >
            {section.title}
          </div>
          <div className="sidebar-items">
            <div className="sidebar-item-container">
              {section.items.map((item, index) => (
                <div
                  key={`${section.id}-${index}`}
                  className={`sidebar-item ${
                    activeSection === section.id && activeItemIndex === index
                      ? 'active'
                      : ''
                  }`}
                  onClick={() => handleItemClick(section.id, index)}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
