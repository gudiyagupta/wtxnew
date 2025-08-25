import React from 'react';
import GLOBAL_1 from '../../assets/ppd_global-1.jpeg';
import GLOBAL_2 from '../../assets/ppd_global-2.jpeg';
import GLOBAL_3 from '../../assets/ppd_global-3.jpeg';

const WorldTradeXIntro = () => {
  return (
    <div className="py-8 py-md-14 bg-white">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-6 mb-4 mb-lg-0">
            <div className="text-start mb-4">
              <span className="badge bg-primary-subtle text-primary mb-2">
                Global B2B Ecosystem
              </span>
              <h2 className="display-6 fw-bold">
                World TradeX & PPD: Streamlining Global Trade
              </h2>
              <div
                className="border-bottom border-primary my-3"
                style={{ width: '80px', borderWidth: '3px' }}
              ></div>
              <p className="lead">
                World TradeX is revolutionizing B2B commerce by connecting
                buyers, sellers, processors, and logistics providers in one
                seamless platform.
              </p>
            </div>

            <div className="relationship-diagram mb-4 p-4 bg-light rounded">
              <h4 className="h5 fw-bold mb-3">
                How PPD Fits in the World TradeX Ecosystem:
              </h4>
              <div className="d-flex align-items-center mb-3">
                <div
                  className="relationship-icon bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3"
                  style={{ width: '48px', height: '48px' }}
                >
                  <svg
                    width="24"
                    height="24"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <div>
                  <h5 className="h6 fw-bold mb-1">Platform Integration</h5>
                  <p className="mb-0 small">
                    PPDs are registered partners on World TradeX, selected by
                    buyers to process raw materials.
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-center mb-3">
                <div
                  className="relationship-icon bg-success text-white rounded-circle d-flex align-items-center justify-content-center me-3"
                  style={{ width: '48px', height: '48px' }}
                >
                  <svg
                    width="24"
                    height="24"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                </div>
                <div>
                  <h5 className="h6 fw-bold mb-1">Buyer-Picked Role</h5>
                  <p className="mb-0 small">
                    Buyers can raise RFQs directly to PPDs for custom processing
                    of sourced materials.
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-center mb-3">
                <div
                  className="relationship-icon bg-info text-white rounded-circle d-flex align-items-center justify-content-center me-3"
                  style={{ width: '48px', height: '48px' }}
                >
                  <svg
                    width="24"
                    height="24"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                </div>
                <div>
                  <h5 className="h6 fw-bold mb-1">Supply Chain Coordination</h5>
                  <p className="mb-0 small">
                    World TradeX coordinates the entire chain between seller,
                    PPD, and logistics providers.
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-center">
                <div
                  className="relationship-icon bg-warning text-dark rounded-circle d-flex align-items-center justify-content-center me-3"
                  style={{ width: '48px', height: '48px' }}
                >
                  <svg
                    width="24"
                    height="24"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <div>
                  <h5 className="h6 fw-bold mb-1">Visibility & Management</h5>
                  <p className="mb-0 small">
                    PPDs manage orders and update processing status through
                    dedicated World TradeX dashboards.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="position-relative">
              <img
                src={GLOBAL_1.src}
                alt="World TradeX Global Network"
                className="img-fluid rounded-4 shadow"
              />
              <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center">
                <div
                  className="ecosystem-overlay p-4 bg-white bg-opacity-90 rounded shadow-sm"
                  style={{ maxWidth: '300px' }}
                >
                  <div className="d-flex justify-content-center mb-3">
                    <div
                      className="ecosystem-node bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                      style={{ width: '50px', height: '50px' }}
                    >
                      <span className="fw-bold">WTX</span>
                    </div>
                    <div
                      className="ecosystem-connector bg-primary"
                      style={{
                        width: '40px',
                        height: '2px',
                        margin: '25px 10px',
                      }}
                    ></div>
                    <div
                      className="ecosystem-node bg-success text-white rounded-circle d-flex align-items-center justify-content-center"
                      style={{ width: '50px', height: '50px' }}
                    >
                      <span className="fw-bold">PPD</span>
                    </div>
                  </div>
                  <p className="text-center mb-0 small">
                    <strong>PPD</strong> acts as the manufacturing arm within
                    the <strong>World TradeX</strong> ecosystem, turning raw
                    materials into finished products ready for market.
                  </p>
                </div>
              </div>
            </div>

            <div className="row mt-4 g-3">
              <div className="col-6">
                <img
                  src={GLOBAL_2.src}
                  alt="Supply Chain Connectivity"
                  className="img-fluid rounded-3 shadow-sm h-100 object-fit-cover"
                />
              </div>
              <div className="col-6">
                <img
                  src={GLOBAL_3.src}
                  alt="Digital Trade Platform"
                  className="img-fluid rounded-3 shadow-sm h-100 object-fit-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorldTradeXIntro;
