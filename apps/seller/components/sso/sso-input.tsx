import React from 'react';
import { Info } from 'lucide-react';
import './sso.css';
import Tooltip from '../tooltip/DynamicTooltip';

interface DataSharingConsentProps {
  values: { ssoConsent: boolean };
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  errors?: { ssoConsent?: string };
  touched?: { ssoConsent?: boolean };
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
        <Tooltip><p className="fs-6 text-secondary">
          I consent to allow <strong>World TradeX</strong> to securely share my
          account information across its partner platforms to simplify onboarding and reduce data duplication. My data
          will be handled in accordance with the{' '}
          <span className="checkbox-label">
            <a href="/privacy-policy" target="_blank" className="checkbox-label ">
              Privacy Policy .
            </a>{' '}
          </span>
        </p></Tooltip>
        <h5 className="fw-bold ms-1 mb-0 fs-5">Data Sharing Consent</h5>
      </div>

      {/* Description */}
      <p className="mb-3 fs-6 text-secondary">
        I authorize WorldTradeX to securely use this account across all its services to streamline login and onboarding, in accordance with the{' '}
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
          id="ssoConsent"
          name="ssoConsent"
          checked={values.ssoConsent}
          onChange={handleChange}
        />
        <label
          className="form-check-label fw-semibold fs-6"
          htmlFor="dataSharingConsent"
        >
          I agree to data sharing across World TradeX platforms{' '}
          {/* <span className="text-danger">*</span> */}
        </label>
      </div>

      {/* Subtext */}
      {/* <div className="d-flex align-items-center text-muted fs-7">
        <Info size={14} className="me-1" />
        Required for cross-platform SSO functionality
      </div> */}

      {/* Error */}
      {/* {errors?.ssoConsent && touched?.ssoConsent && (
        <div className="text-danger mt-1 fs-7">{errors.ssoConsent}</div>
      )} */}
    </div>
  );
};

export default DataSharingConsent;
