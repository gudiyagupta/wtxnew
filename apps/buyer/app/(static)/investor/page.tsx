'use client';
import React, { useState } from 'react';
import './investor.css';
import AnnualReports from './annual-report';
import QuarterlyResults from './quarterly-report';
import Section16Filings from './sec-filling';
import Officers from './officer-director';
import CorporateGovernance from './corporate-governance';
import ContactForm from './contact';

const menuItems: string[] = [
  'Annual reports, proxies and shareholder letters',
  'Quarterly results',
  'SEC filings',
  // 'Press releases',
  // 'FAQs',
  'Officers and directors',
  'Corporate governance',
  'Contact us and request documents',
  // 'Events',
];

interface ContentPanelProps {
  activeIndex: number;
}

const ContentPanel: React.FC<ContentPanelProps> = ({ activeIndex }) => {
  const renderContent = () => {
    switch (activeIndex) {
      case 0:
        return <AnnualReports />;
      case 1:
        return <QuarterlyResults />;
           case 2:
        return <Section16Filings />;
        case 3:
        return <Officers />;
           case 4:
        return <CorporateGovernance />;
         case 5:
        return <ContactForm/>;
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
