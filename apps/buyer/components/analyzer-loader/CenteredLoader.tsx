import React from 'react';
import { Loader2 } from 'lucide-react';

interface CenteredLoaderProps {
  message?: string;
}

const CenteredLoader: React.FC<CenteredLoaderProps> = ({
  message = 'Loading data...',
}) => {
  return (
    <div className="container text-center py-5 my-5">
      <div className="spinner-container mb-4">
        <Loader2
          className="spinner-border text-primary"
          style={{ width: '3rem', height: '3rem' }}
        />
      </div>
      {message && <p className="text-muted fs-5 mt-3">{message}</p>}
    </div>
  );
};

export default CenteredLoader;
