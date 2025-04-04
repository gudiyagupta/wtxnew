import React from 'react';

interface StepIndicatorProps {
  number: string;
  isLast?: boolean;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({
  number,
  isLast = false,
}) => {
  if (isLast) {
    return (
      <div
        className="fw-bold d-flex align-items-center justify-content-center"
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '24px',
          border: '2px solid #6CC358',
          color: '#6CC358',
          fontSize: '24px',
        }}
      >
        {number}
      </div>
    );
  }

  // SVG for steps with connecting line
  return (
    <div>
      <div
        dangerouslySetInnerHTML={{
          __html: `<svg width="49" height="98" viewBox="0 0 49 98" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 49px;">
            <rect x="1.5" y="1" width="46" height="46" rx="23" stroke="#6CC358" stroke-width="2"></rect>
            <text fill="#6CC358" xml:space="preserve" style="white-space: pre" font-family="Inter" font-size="24" font-weight="bold" letter-spacing="0em">
              <tspan x="10.3672" y="32.5273">${number}</tspan>
            </text>
            <path d="M24.5 98L30.2735 88L18.7265 88L24.5 98ZM23.5 48L23.5 50.0833L25.5 50.0833L25.5 48L23.5 48ZM23.5 54.25L23.5 58.4167L25.5 58.4167L25.5 54.25L23.5 54.25ZM23.5 62.5833L23.5 66.75L25.5 66.75L25.5 62.5833L23.5 62.5833ZM23.5 70.9167L23.5 75.0833L25.5 75.0833L25.5 70.9167L23.5 70.9167ZM23.5 79.25L23.5 83.4167L25.5 83.4167L25.5 79.25L23.5 79.25ZM23.5 87.5833L23.5 91.75L25.5 91.75L25.5 87.5833L23.5 87.5833Z" fill="#828282"></path>
          </svg>`,
        }}
      />
    </div>
  );
};

export default StepIndicator;
