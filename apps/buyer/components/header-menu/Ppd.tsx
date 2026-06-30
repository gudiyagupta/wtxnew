'use client';

import { PPD_URL } from 'apps/buyer/constants/env';

interface Props {
  isOpen: boolean;
}

const Ppd = ({ isOpen }: Props) => {
  return (
    <div>
      <button
        onClick={() => window.open(PPD_URL, '_blank', 'noopener')}
        className={`btn ${
          isOpen ? 'btn-dark' : 'text-dark'
        } dropdown-toggle px-2 py-1 fw-bold fs-6`}
        type="button"
      >
        PPD
      </button>
    </div>
  );
};

export default Ppd;
