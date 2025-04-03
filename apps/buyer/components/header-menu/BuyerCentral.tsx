'use client';
import { useState } from 'react';

interface BuyerCentralProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function BuyerCentral({ isOpen, onToggle }: BuyerCentralProps) {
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
        Buyer
      </button>

      <div
        className={`dropdown-menu ${isOpen ? 'show' : ''} dropdown-menu-lg `}
      >
        <div className="container-fluid p-3">
          <div className="row g-4">
            <div className="col-6 col-md-5">
              <h6 className="text-primary fw-bold mb-3 small">Get Started</h6>
              <div className="d-flex flex-column gap-2">
                <a
                  href="/get-started"
                  className="dropdown-item py-1 small text-dark"
                >
                  Why Trade X
                </a>
              </div>
            </div>

            <div className="col-6 col-md-5">
              <h6 className="text-primary fw-bold mb-3 small">Why Us</h6>
              <div className="d-flex flex-column gap-2">
                <a
                  href="/why-us"
                  className="dropdown-item py-1 small text-dark"
                >
                  How sourcing works
                </a>
                <a
                  href="/register"
                  className="dropdown-item py-1 small text-dark"
                >
                  Membership
                </a>
              </div>
            </div>

            <div className="col-6 col-md-5">
              <h6 className="text-primary fw-bold mb-3 small">
                Trade Services
              </h6>
              <div className="d-flex flex-column gap-2">
                <a
                  href="/register"
                  className="dropdown-item py-1 small text-dark"
                >
                  Trade Assurance
                </a>
                <a
                  href="/register"
                  className="dropdown-item py-1 small text-dark"
                >
                  Logistics
                </a>
                <a
                  href="/register"
                  className="dropdown-item py-1 small text-dark"
                >
                  Letter of credit
                </a>
              </div>
            </div>

            <div className="col-6 col-md-5">
              <h6 className="text-primary fw-bold mb-3 small">Resources</h6>
              <div className="d-flex flex-column gap-2">
                <a
                  href="/register"
                  className="dropdown-item py-1 small text-dark"
                >
                  Stories
                </a>
                <a
                  href="/register"
                  className="dropdown-item py-1 small text-dark"
                >
                  Blogs
                </a>
                <a
                  href="/register"
                  className="dropdown-item py-1 small text-dark"
                >
                  Help Center
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
