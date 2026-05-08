'use client';

import React from 'react';

interface HealthComplianceProps {
  disableForm: boolean;
  formData: any;
  error: any;
  setFormData: any;
  healthCertificateRef: any;
  onUploadHealthCertificate: (e: any) => void;
  onRemoveHealthCertificate: (item: any) => void;
}

const VACCINATION_STATUS_OPTIONS = [
  'Fully Vaccinated',
  'Partially Vaccinated',
  'Not Vaccinated',
];

const HealthComplianceComponent: React.FC<HealthComplianceProps> = ({
  disableForm,
  formData,
  error,
  setFormData,
  healthCertificateRef,
  onUploadHealthCertificate,
  onRemoveHealthCertificate,
}) => {
  const now = new Date();
  const todayDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;

  return (
    <div className="card product-card logistics-card">
      <div className="logistics-card__header">
        <h4>Health & Compliance</h4>
      </div>

      <div className="pi-grid-two">
        <div className="form-group pb-3 mb-0">
          <label className="form-label">
            Vaccination Status <span className="text-danger">*</span>
          </label>
          <select
            className="form-select pi-input"
            value={formData?.healthVaccinationStatus || ''}
            onChange={(e) => {
              setFormData((prev: any) => ({
                ...prev,
                healthVaccinationStatus: e.target.value,
              }));
            }}
            disabled={disableForm}
          >
            <option value="">Select status</option>
            {VACCINATION_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {error?.healthVaccinationStatus && (
            <p className="text-danger mt-2 mb-0">{error.healthVaccinationStatus}</p>
          )}
        </div>

        <div className="form-group pb-3 mb-0">
          <label className="form-label">
            Last Vet Check Date <span className="text-danger">*</span>
          </label>
          <input
            className="form-control pi-input"
            type="date"
            value={formData?.healthLastVetCheckDate || ''}
            max={todayDate}
            onChange={(e) => {
              setFormData((prev: any) => ({
                ...prev,
                healthLastVetCheckDate: e.target.value,
              }));
            }}
            disabled={disableForm}
          />
          {error?.healthLastVetCheckDate && (
            <p className="text-danger mt-2 mb-0">{error.healthLastVetCheckDate}</p>
          )}
        </div>
      </div>

      <div className="mt-2">
        <div className="form-group pb-3 mb-0">
          <label className="form-label">
            Health Condition Description <span className="text-danger">*</span>
          </label>
          <textarea
            className="form-control"
            rows={4}
            minLength={20}
            maxLength={1000}
            value={formData?.healthConditionDescription || ''}
            onChange={(e) => {
              setFormData((prev: any) => ({
                ...prev,
                healthConditionDescription: e.target.value,
              }));
            }}
            disabled={disableForm}
          />
          {error?.healthConditionDescription && (
            <p className="text-danger mt-2 mb-0">{error.healthConditionDescription}</p>
          )}
        </div>
      </div>

      <div className="trade-certificates mt-2">
        <span className="trade-certificates__label">
          Health Certificate Upload <span className="text-danger">*</span>
        </span>
        <div className={'trade-dropzone' + (disableForm ? ' disabled' : '')}>
          <input
            className="trade-file-input"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/jpg,image/png"
            multiple
            ref={healthCertificateRef}
            name="healthCertificates"
            onChange={onUploadHealthCertificate}
            disabled={disableForm}
          />
          <button
            type="button"
            className="trade-upload-btn"
            onClick={() => {
              if (!disableForm) {
                healthCertificateRef?.current?.click();
              }
            }}
            disabled={disableForm}
          >
            <i className="bi bi-cloud-arrow-up-fill" aria-hidden="true"></i>
            <span>Upload File</span>
          </button>
        </div>
        <p className="trade-upload-hint">
          Upload Limit: Min 1 file, Max 5 files, PDF/JPG/JPEG/PNG, 10MB each.
        </p>
        {error?.healthCertificates && (
          <p className="text-danger mt-2 mb-0">{error.healthCertificates}</p>
        )}

        {formData?.healthCertificates?.length > 0 && (
          <div className="trade-certificates__list">
            {formData.healthCertificates.map((item: any, index: number) => (
              <div key={index} className="position-relative">
                <a href={item?.url} target="_blank" rel="noreferrer">
                  {item?.type === 'image' ? (
                    <img
                      alt="certificate"
                      src={item?.url}
                      height={50}
                      width={80}
                      style={{
                        cursor: 'pointer',
                        objectFit: 'cover',
                        borderRadius: 7,
                      }}
                    />
                  ) : (
                    <img
                      alt="pdf"
                      src="https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png"
                      height={50}
                      width={50}
                      style={{
                        cursor: 'pointer',
                        objectFit: 'contain',
                        borderRadius: 7,
                      }}
                    />
                  )}
                </a>
                <i
                  className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                  onClick={() => onRemoveHealthCertificate(item)}
                ></i>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HealthComplianceComponent;
