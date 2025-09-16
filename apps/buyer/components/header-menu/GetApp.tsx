'use client';
import { APP_STORE_ICON, GOOGLE_PLAY_ICON } from 'apps/buyer/assets';
import {
  APPLE_STORE_URL,
  GOOGLE_PLAY_STORE_URL,
} from 'apps/buyer/constants/env';

interface GetAppProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function GetApp({ isOpen, onToggle }: GetAppProps) {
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
        Get App
      </button>

      <div
        className={`dropdown-menu ${isOpen ? 'show' : ''}`}
        style={{ minWidth: '320px' }}
      >
        <div className="container-fluid p-3">
          <div className="row">
            <div className="col-12 col-md-6 mb-3 mb-md-0">
              <h5 className="mb-3">Get the World TradeX app</h5>
              <p className="small mb-3">
                Find products, communicate with suppliers, and manage and pay
                for your orders with the World TradeX app anytime, anywhere.
              </p>
              <a href="/register" className="text-primary small">
                See more
              </a>
            </div>

            <div className="col-12 col-md-6 d-flex flex-column justify-content-center align-items-center">
              <div className="d-flex flex-column gap-3">
                <a
                  href={APPLE_STORE_URL}
                  className="text-decoration-none"
                  target="_blank"
                >
                  <img
                    src={APP_STORE_ICON}
                    alt="App Store"
                    className="img-fluid"
                    style={{ maxWidth: '140px' }}
                  />
                </a>
                <a
                  href={GOOGLE_PLAY_STORE_URL}
                  className="text-decoration-none"
                  target="_blank"
                >
                  <img
                    src={GOOGLE_PLAY_ICON}
                    alt="Google Play"
                    className="img-fluid"
                    style={{ maxWidth: '140px' }}
                  />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
