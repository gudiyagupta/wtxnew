import React from 'react';
import wtxIcon from '../../assets/blackLogo.png';
import './analyzingIndicator.css';

const AnalyzingIndicator: React.FC = () => (
  <div className="ai-analyzing">
    <span className="ai-analyzing-logo" aria-hidden="true">
      <img src={wtxIcon.src} alt="" />
    </span>
    <span className="ai-analyzing-text">Analyzing</span>
    <span className="ai-analyzing-dots" aria-hidden="true">
      <span className="ad-dot" />
      <span className="ad-dot" />
      <span className="ad-dot" />
    </span>
  </div>
);

export default AnalyzingIndicator;
