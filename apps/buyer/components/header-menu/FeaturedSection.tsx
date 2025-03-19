'use client';
import { useState } from 'react';

interface FeaturedSectionProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function FeaturedSection({ isOpen, onToggle }: FeaturedSectionProps) {
  return (
    <div className="dropdown">
      <button
        onClick={onToggle}
        className={`btn ${
          isOpen ? 'btn-dark' : 'text-dark'
        } dropdown-toggle fw-normal fs-6 px-3 py-1 fs-6`}
        type="button"
        data-bs-toggle="dropdown"
        aria-expanded={isOpen ? 'true' : 'false'}
      >
        Featured
      </button>

      <div
        className={`dropdown-menu ${isOpen ? 'show' : ''}`}
        style={{ minWidth: '280px' }}
      >
        <div className="container-fluid p-2">
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <a href="/top-ranking" className="text-decoration-none">
                <div className="card h-100 text-center p-3">
                  <div className="d-flex justify-content-center mb-3">
                    <img
                      src="https://cdn.worldtradex.com/img/Top-Ranking.svg"
                      className="rounded-circle"
                      width="64"
                      alt="Top Ranking"
                    />
                  </div>
                  <h6 className="mb-0">Top Ranking</h6>
                </div>
              </a>
            </div>
            <div className="col-12 col-md-6">
              <a href="/new-arrivals" className="text-decoration-none">
                <div className="card h-100 text-center p-3">
                  <div className="d-flex justify-content-center mb-3">
                    <img
                      src="https://cdn.worldtradex.com/img/New-Arrivals.svg"
                      className="rounded-circle"
                      width="64"
                      alt="New Arrivals"
                    />
                  </div>
                  <h6 className="mb-0">New Arrivals</h6>
                </div>
              </a>
            </div>
          </div>

          <div className="row mt-3">
            <div className="col-12">
              <div className="border-top pt-2">
                <div className="d-flex flex-column">
                  <a href="/register" className="dropdown-item py-2">
                    Sample Centers
                  </a>
                  <a href="/register" className="dropdown-item py-2">
                    Trade Shows
                  </a>
                  <a href="/register" className="dropdown-item py-2">
                    Tips
                  </a>
                  <a href="/register" className="dropdown-item py-2">
                    Live
                  </a>
                  <a href="/register" className="dropdown-item py-2">
                    Global Suppliers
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
