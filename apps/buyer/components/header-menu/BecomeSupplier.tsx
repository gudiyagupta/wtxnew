'use client';

interface BecomeSupplierProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function BecomeSupplier({ isOpen, onToggle }: BecomeSupplierProps) {
  return (
    <div className="dropdown">
      <button
        onClick={() =>
          (window.location.href = 'https://devseller.worldtradex.com')
        }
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
