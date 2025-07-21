'use client';
import React, { useState } from 'react';
import './investor.css';

const menuItems: string[] = [
  'Annual reports, proxies and shareholder letters',
  'Quarterly results',
  'SEC filings',
  'Press releases',
  'FAQs',
  'Officers and directors',
  'Corporate governance',
  'Contact us and request documents',
  'Events',
];

interface ContentPanelProps {
  activeIndex: number;
}

const ContentPanel: React.FC<ContentPanelProps> = ({ activeIndex }) => {
  const renderContent = () => {
    switch (activeIndex) {
      case 0:
        return (
          <div>
            <h3 className="content-heading">
              Annual reports, proxies and shareholder letters
            </h3>
            <div className="accordion" id="accordionExample">
              <div className="accordion-item">
                <h2 className="accordion-header" id="heading2025">
                  <button
                    className="accordion-button"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#collapse2025"
                    aria-expanded="true"
                    aria-controls="collapse2025"
                  >
                    2025
                  </button>
                </h2>
                <div
                  id="collapse2025"
                  className="accordion-collapse collapse show"
                  aria-labelledby="heading2025"
                  data-bs-parent="#accordionExample"
                >
                  <div className="accordion-body">
                    <ul>
                      <li>
                        <a href="#">2025 Proxy Statement</a>
                      </li>
                      <li>
                        <a href="#">2024 Annual Report</a>
                      </li>
                      <li>
                        <a href="#">2024 Letter to Shareholders</a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              {/* Additional accordion items for 2024, 2023, etc. */}
            </div>
          </div>
        );
      default:
        return <h3 className="content-heading">{menuItems[activeIndex]}</h3>;
    }
  };

  return <div className="p-4">{renderContent()}</div>;
};

const Investor: React.FC = () => {
  const [activeTab, setActiveTab] = useState<number>(0);

  return (
    <div className="container-fluid investor-section container">
      <div className="breadcrumb-bar">
        <span>INVESTOR RELATION</span> &gt;{' '}
        <strong>{menuItems[activeTab]}</strong>
      </div>
      <div className="row mt-3">
        <div className="col-md-3 sidebar-custom">
          <h5 className="investor-title">Investor Relation</h5>
          <ul className="nav flex-column">
            {menuItems.map((item, index) => (
              <li
                key={index}
                className={`nav-link sidebar-item ${
                  activeTab === index ? 'active' : ''
                }`}
                onClick={() => setActiveTab(index)}
              >
                {`${index + 1}`.padStart(2, '0')} {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="col-md-9 content-custom">
          <ContentPanel activeIndex={activeTab} />
        </div>
      </div>
    </div>
  );
};

export default Investor;
