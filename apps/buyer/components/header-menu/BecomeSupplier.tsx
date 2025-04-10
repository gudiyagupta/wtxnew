'use client';

interface BecomeSupplierProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function BecomeSupplier({ isOpen, onToggle }: BecomeSupplierProps) {
  return (
    <div className="dropdown">
      <button
        onClick={onToggle}
        className={`btn ${
          isOpen ? 'btn-dark' : 'text-dark'
        } dropdown-toggle fw-normal px-2 py-1 fs-6`}
        type="button"
        data-bs-toggle="dropdown"
        aria-expanded={isOpen ? 'true' : 'false'}
      >
        Supplier
      </button>

      <div
        className={`dropdown-menu ${isOpen ? 'show' : ''}`}
        style={{ minWidth: '300px' }}
      >
        <div className="container-fluid p-3">
          <div className="row g-3 justify-content-center">
            <div className="col-12 col-md-5">
              <a href="/register" className="text-decoration-none">
                <div className="card text-center p-3 h-100">
                  <div className="d-flex justify-content-center mb-3">
                    <img
                      src="https://cdn.worldtradex.com/img/Partner-program.svg"
                      className="rounded-circle"
                      width="48"
                      alt="Partner Program"
                    />
                  </div>
                  <h6 className="mb-0 small">Partner program</h6>
                </div>
              </a>
            </div>

            {/* <div className="col-12 col-md-5">
              <a href="/register" className="text-decoration-none">
                <div className="card text-center p-3 h-100">
                  <div className="d-flex justify-content-center mb-3">
                    <img
                      src="https://cdn.worldtradex.com/img/outside-china.svg"
                      className="rounded-circle"
                      width="48"
                      alt="Outside USA"
                    />
                  </div>
                  <h6 className="mb-0 small">For suppliers outside USA</h6>
                </div>
              </a>
            </div> */}

            {/* <div className="col-12 col-md-5">
              <a href="/register" className="text-decoration-none">
                <div className="card text-center p-3 h-100">
                  <div className="d-flex justify-content-center mb-3">
                    <img
                      src="https://cdn.worldtradex.com/img/inside-china.svg"
                      className="rounded-circle"
                      width="48"
                      alt="Inside USA"
                    />
                  </div>
                  <h6 className="mb-0 small">For USA suppliers</h6>
                </div>
              </a>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
}
