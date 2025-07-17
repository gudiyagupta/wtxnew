'use client';

import { SELLER_URL } from 'apps/buyer/constants/env';

interface BecomeSupplierProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function BecomeSupplier({ isOpen, onToggle }: BecomeSupplierProps) {
  return (
    <div className="dropdown">
      <button
        onClick={() => window.open(SELLER_URL, '_blank', 'noopener')}
        className={`btn ${
          isOpen ? 'btn-dark' : 'text-dark'
        } dropdown-toggle fw-normal px-2 py-1 fs-6`}
        type="button"
        data-bs-toggle="dropdown"
        aria-expanded={isOpen ? 'true' : 'false'}
      >
        Supplier
      </button>
    </div>
  );
}
