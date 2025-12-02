import React from 'react';

interface CenteredLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
  minHeight?: string;
}

const CenteredLoader: React.FC<CenteredLoaderProps> = ({
  size = 'md',
  message,
  minHeight = '400px',
}) => {
  const sizeMap = {
    sm: '2rem',
    md: '3rem',
    lg: '4rem',
  };

  const spinnerSize = sizeMap[size];

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight,
        flexDirection: 'column',
        gap: '1rem',
      }}
    >
      <div
        className="spinner-border text-primary"
        role="status"
        style={{ width: spinnerSize, height: spinnerSize }}
      >
        <span className="visually-hidden">Loading...</span>
      </div>
      {message && (
        <p style={{ color: '#6c757d', margin: 0 }}>{message}</p>
      )}
    </div>
  );
};

export default CenteredLoader;

