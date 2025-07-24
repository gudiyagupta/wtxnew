// components/CorporateGovernance.tsx
import React from 'react';
import './investor.css';
import { useCMSData } from 'apps/buyer/hooks/useCmsData';

const CorporateGovernance: React.FC = () => {
  const { data:reports, loading } = useCMSData<any>('governance-documents');
  
  return (
    <div className="container py-5">
      <h2 className="mb-3 fw-bold">Corporate governance</h2>

      {/* Navigation Links */}
      <div className="mb-4 text-uppercase fw-semibold small d-flex flex-wrap gap-3">
        <a href="#" className="amazon-link">
          Documents and Charters
        </a>
        <a href="#" className="amazon-link">
          Letters to Shareholders
        </a>
        <a href="#" className="amazon-link">
          Most Recent Proxy
        </a>
        <a href="#" className="amazon-link">
          Conflict Minerals Report
        </a>
        <a href="#" className="amazon-link">
          1997 Stock Incentive Plan
        </a>
        <a href="#" className="amazon-link">
          Political Engagement
        </a>
        <a href="#" className="amazon-link">
          Sustainable Bond Framework
        </a>
        <a href="#" className="amazon-link">
          Sustainability Bond Allocation Report
        </a>
        <a href="#" className="amazon-link">
          Tax
        </a>
      </div>

      {/* Message Section */}
      <h5 className="mb-3 text-muted fw-semibold">
        A Message to Our Shareowners
      </h5>
      <p>
        As we stated in our{' '}
        <a href="#" className="text-decoration-none text-primary">
          1997 Letter to Shareholders
        </a>
        , “A fundamental measure of our success will be the shareholder value we
        create over the long term.” From the very beginning, our emphasis has
        been on the long term and as a result, we may make decisions and weigh
        tradeoffs differently than some other companies.
      </p>
      <p>
        Accordingly, it is important for you, our shareholders, to understand
        our fundamental management and decision-making approach so that you may
        ensure that it is consistent with your own investment philosophy. We
        will continue to:
      </p>

      <ul>
        <li>Focus relentlessly on our customers.</li>
        <li>
          Make bold investment decisions in light of long-term leadership
          considerations rather than short-term profitability considerations.
        </li>
        <li>
          Focus on cash. When forced to choose between optimizing the appearance
          of our GAAP accounting and maximizing the present value of future cash
          flows, we’ll take the cash flows.
        </li>
        <li>
          Work hard to spend wisely and maintain our lean culture. We understand
          the importance of continually reinforcing a cost-conscious culture.
        </li>
        <li>
          Focus on hiring and retaining versatile and talented employees, and
          weight their compensation to significant stock ownership rather than
          cash.
        </li>
      </ul>

      <p>
        We are firm believers that the long-term interests of shareholders are
        tightly linked to the interests of our customers. If we do our jobs
        right, today’s customers will buy more tomorrow, we’ll add more
        customers in the process, and it will all add up to more cash flow and
        more long-term value for our shareholders.
      </p>

      <p className="fw-medium">
        As Amazonians, we thank you, our owners, for your support, your
        encouragement, and for joining us on this adventure. If you’re a
        customer, we thank you again!
      </p>
    </div>
  );
};

export default CorporateGovernance;
