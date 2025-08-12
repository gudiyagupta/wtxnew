import React from 'react';
import { Info } from 'lucide-react';
import './sso.css';

interface DataSharingConsentProps {
  values: { dataSharingConsent: boolean };
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  errors?: { dataSharingConsent?: string };
  touched?: { dataSharingConsent?: boolean };
}

const DataSharingConsent: React.FC<DataSharingConsentProps> = ({
  values,
  handleChange,
  errors,
  touched,
}) => {
  return (
    <div className="p-4 border rounded data-sharing-bg ">
      {/* Title with Icon */}
      <div className="d-flex align-items-center mb-3">
        <Info className="text-primary me-2" size={20} />
        <h5 className="fw-bold mb-0 fs-5">Data Sharing Consent</h5>
      </div>

      {/* Description */}
      <p className="mb-3 fs-6 text-secondary">
        I consent to allow <strong>WorldTradeX</strong> to securely share my
        account information across its partner platforms (Buyer, Seller, GoX,
        PPD, PayX) to simplify onboarding and reduce data duplication. My data
        will be handled in accordance with the{' '}
        <span className="checkbox-label">
          <a href="/privacy-policy" target="_blank" className="checkbox-label ">
            Privacy Policy .
          </a>{' '}
        </span>
      </p>

      {/* Checkbox */}
      <div className="form-check mb-2">
        <input
          className="form-check-input"
          type="checkbox"
          id="dataSharingConsent"
          name="dataSharingConsent"
          checked={values.dataSharingConsent}
          onChange={handleChange}
        />
        <label
          className="form-check-label fw-semibold fs-6"
          htmlFor="dataSharingConsent"
        >
          I agree to data sharing across WorldTradeX platforms{' '}
          <span className="text-danger">*</span>
        </label>
      </div>

      {/* Subtext */}
      <div className="d-flex align-items-center text-muted fs-7">
        <Info size={14} className="me-1" />
        Required for cross-platform SSO functionality
      </div>

      {/* Error */}
      {errors?.dataSharingConsent && touched?.dataSharingConsent && (
        <div className="text-danger mt-1 fs-7">{errors.dataSharingConsent}</div>
      )}
    </div>
  );
};

export default DataSharingConsent;
