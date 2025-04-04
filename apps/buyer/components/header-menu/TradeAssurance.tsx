'use client';

interface TradeAssuranceProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function TradeAssurance({ isOpen, onToggle }: TradeAssuranceProps) {
  return (
    <div className="dropdown">
      <button
        onClick={onToggle}
        className={`btn ${
          isOpen ? 'btn-dark' : 'text-dark'
        } dropdown-toggle fw-normal fs-6 px-2 py-1`}
        type="button"
        data-bs-toggle="dropdown"
        aria-expanded={isOpen ? 'true' : 'false'}
      >
        Trade Assurance
      </button>

      <div
        className={`dropdown-menu ${isOpen ? 'show' : ''}`}
        style={{ minWidth: '300px' }}
      >
        <div className="container-fluid p-3">
          <div className="row">
            <div className="col-12 mb-4">
              <div className="d-flex align-items-center mb-2">
                <img
                  src="https://cdn.worldtradex.com/img/trade-assurance-fill.png"
                  width="40"
                  alt="Trade Assurance"
                  className="me-2"
                />
                <h5 className="mb-0">Trade Assurance</h5>
              </div>
              <p className="mb-3">Enjoy protection from payment to delivery.</p>
              <a href="/trade-assurance/learn-more" className="btn btn-dark btn-sm">
                Learn More
              </a>
            </div>

            <div className="col-12">
              <div className="row g-2">
                <div className="col-12 col-md-6">
                  <a href="/safe-and-easy-payments" className="text-decoration-none">
                    <div className="card bg-light mb-2">
                      <div className="card-body p-2 d-flex align-items-center">
                        <img
                          src="https://cdn.worldtradex.com/img/Safe-and-easy-payments.svg"
                          width="30"
                          alt="Safe Payments"
                          className="me-2"
                        />
                        <span className="small fw-bold">Safe payments</span>
                      </div>
                    </div>
                  </a>
                </div>

                <div className="col-12 col-md-6">
                  <a href="/register" className="text-decoration-none">
                    <div className="card bg-light mb-2">
                      <div className="card-body p-2 d-flex align-items-center">
                        <img
                          src="https://cdn.worldtradex.com/img/Money-back-policy.svg"
                          width="30"
                          alt="Money Back"
                          className="me-2"
                        />
                        <span className="small fw-bold">Money back</span>
                      </div>
                    </div>
                  </a>
                </div>

                <div className="col-12 col-md-6">
                  <a href="/trade-assurance/shipping" className="text-decoration-none">
                    <div className="card bg-light mb-2">
                      <div className="card-body p-2 d-flex align-items-center">
                        <img
                          src="https://cdn.worldtradex.com/img/After-sales-protection.svg"
                          width="30"
                          alt="Shipping"
                          className="me-2"
                        />
                        <span className="small fw-bold">Shipping</span>
                      </div>
                    </div>
                  </a>
                </div>

                <div className="col-12 col-md-6">
                  <a href="/register" className="text-decoration-none">
                    <div className="card bg-light mb-2">
                      <div className="card-body p-2 d-flex align-items-center">
                        <img
                          src="https://cdn.worldtradex.com/img/Shipping-logisitcs.svg"
                          width="30"
                          alt="Protection"
                          className="me-2"
                        />
                        <span className="small fw-bold">Protection</span>
                      </div>
                    </div>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
