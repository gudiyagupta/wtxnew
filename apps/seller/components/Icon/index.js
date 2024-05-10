// Icon.jsx
import React from 'react';

function Icon({ svg, color }) {
  return (
    <div
      className="nav-link-icon"
      style={{ color: color, marginRight: '8px' }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export default Icon;
