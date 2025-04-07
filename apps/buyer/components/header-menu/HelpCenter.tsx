'use client';
import { useState } from 'react';

interface HelpCenterProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function HelpCenter({ isOpen, onToggle }: HelpCenterProps) {
  return (
    <div className="dropdown">
      <button
        onClick={onToggle}
        className={`btn ${
          isOpen ? 'btn-dark' : 'text-dark'
        } dropdown-toggle px-2 py-1 fw-normal fs-6`}
        type="button"
        data-bs-toggle="dropdown"
        aria-expanded={isOpen ? 'true' : 'false'}
      >
        Help Center
      </button>

      <div
        className={`dropdown-menu ${isOpen ? 'show' : ''}`}
        style={{ minWidth: '300px' }}
      >
        <div className="container-fluid p-3">
          <div className="row g-3">
            {/* <div className="col-6 col-md-4">
              <a href="/register" className="text-decoration-none">
                <div className="card text-center p-2 h-100">
                  <div className="d-flex justify-content-center mb-2">
                    <img
                      src="https://www.pngitem.com/pimgs/m/23-233139_farmer-remove-volume-vector-icons-farmer-png-vector.png"
                      className="rounded-circle"
                      width="40"
                      alt="For Sellers"
                    />
                  </div>
                  <h6 className="mb-0 small">For Sellers</h6>
                </div>
              </a>
            </div> */}

            {/* <div className="col-6 col-md-4">
              <a href="/register" className="text-decoration-none">
                <div className="card text-center p-2 h-100">
                  <div className="d-flex justify-content-center mb-2">
                    <img
                      src="https://cdn.worldtradex.com/img/Buyers.svg"
                      className="rounded-circle"
                      width="40"
                      alt="For Buyers"
                    />
                  </div>
                  <h6 className="mb-0 small">For Buyers</h6>
                </div>
              </a>
            </div> */}

            {/* <div className="col-6 col-md-4">
              <a href="/register" className="text-decoration-none">
                <div className="card text-center p-2 h-100">
                  <div className="d-flex justify-content-center mb-2">
                    <img
                      src="https://cdn.worldtradex.com/img/suppliers.svg"
                      className="rounded-circle"
                      width="40"
                      alt="For Investors"
                    />
                  </div>
                  <h6 className="mb-0 small">For Investors</h6>
                </div>
              </a>
            </div> */}

            {/* <div className="col-12 col-md-6 mx-auto">
              <a href="/register" className="text-decoration-none">
                <div className="card text-center p-2">
                  <div className="d-flex justify-content-center mb-2">
                    <img
                      src="https://w7.pngwing.com/pngs/321/987/png-transparent-computer-icons-sport-winners-podium-text-sport-logo.png"
                      className="rounded-circle"
                      width="40"
                      alt="Packers"
                    />
                  </div>
                  <h6 className="mb-0 small">Packers & Distributors</h6>
                </div>
              </a>
            </div> */}

            <div className="col-12 mt-1">
              <div className="pt-2">
                <div className="d-flex flex-column">
                  <a href="/app/disputes" className="dropdown-item py-1 small">
                    Open a dispute
                  </a>
                  {/* <a href="/register" className="dropdown-item py-1 small">
                    Report IPR infringement
                  </a>
                  <a href="/register" className="dropdown-item py-1 small">
                    Report Abuse
                  </a> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
