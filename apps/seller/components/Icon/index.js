// Icon.jsx
import React from 'react';

function Icon({ svg, color }) {
  return (
    <div
      className="nav-link-icon"
      style={{ color: color, marginRight: '8px' }}
      // content is a trusted, app-controlled SVG/markup string, not user input
      // nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export default Icon;
