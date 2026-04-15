'use client';

import { FormikErrors, FormikTouched } from 'formik';

import { unitsDropdownOption } from 'apps/seller/utils';
import { ProductFormData } from '../interface';

interface SampleProductProps {
  disableForm: boolean;
  formData: ProductFormData;
  setFormData: any;
  values?: Partial<ProductFormData>;
  errors: FormikErrors<ProductFormData>;
  touched: FormikTouched<ProductFormData>;
  submitAttempted?: boolean;
}


const SampleProductComponent: React.FC<SampleProductProps> = ({
  disableForm = false,
  formData,
  setFormData,
  values,
  errors,
  touched,
  submitAttempted = false,
}) => {
    const samplePriceInvalid = Boolean(
    values?.sampleAvailability &&
      submitAttempted &&
      !formData?.samplePricePerPiece
  );
  const sampleQuantityInvalid = Boolean(
    values?.sampleAvailability && submitAttempted && !formData?.sampleQuantityMax
  );
  const sampleUnitInvalid = Boolean(
    values?.sampleAvailability && submitAttempted && !formData?.sampleUnit
  );
  const sampleDescriptionInvalid = Boolean(
    values?.sampleAvailability &&
      submitAttempted &&
      !formData?.sampleDescription?.trim()
  );

  return (
    <>
      <div className="col-lg-12 mt-5">
        {/* Sample Product Available */}
        <div className="col-lg-12">
          <div className="sample-toggle-row">
            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                id="sampleAvailable"
                checked={values?.sampleAvailability}
                onChange={(e) => {
                  setFormData((prev: any) => ({
                    ...prev,
                    sampleAvailability: e?.target?.checked,
                  }));
                }}
                disabled={disableForm}
              />
            </div>
            <h4 className="mb-0 sample-toggle-title">Sample Product Details</h4>
          </div>
        </div>

        {values?.sampleAvailability && (
          <div className="mt-3">
            {/* Sample Price (Per Unit) */}
            <div className="col-lg-12 mb-3">
              <label className="form-label">
                Sample Price (Per Unit) <span className="text-danger">*</span>
              </label>
              <input
                name="samplePricePerPiece"
                step={0.01}
                type="number"
                className={`form-control ${samplePriceInvalid ? 'field-invalid' : ''}`}
                value={formData?.samplePricePerPiece}
                onChange={(e) => {
                  setFormData((prev: any) => ({
                    ...prev,
                    samplePricePerPiece: e?.target?.value,
                  }));
                }}
                disabled={disableForm}
              />
              {samplePriceInvalid ? (
                <p className="text-danger">Sample price is required</p>
              ) : errors.samplePricePerPiece && touched.samplePricePerPiece ? (
                <p className="text-danger">{errors.samplePricePerPiece}</p>
              ) : null}
            </div>

            {/* Maximum Order Quantity */}
            <div className="col-lg-12 mt-3 mb-3">
              <label className="form-label">
                Maximum Order Quantity <span className="text-danger">*</span>
              </label>
              <input
                name="sampleQuantityMax"
                step={1}
                type="number"
                className={`form-control ${sampleQuantityInvalid ? 'field-invalid' : ''}`}                
                value={formData?.sampleQuantityMax}
                onChange={(e) => {
                  setFormData((prev: any) => ({
                    ...prev,
                    sampleQuantityMax: e?.target?.value,
                  }));
                }}
                disabled={disableForm}
              />
              {sampleQuantityInvalid ? (
                <p className="text-danger">Maximum order quantity is required</p>
              ) : errors.sampleQuantityMax && touched.sampleQuantityMax ? (
                <p className="text-danger">{errors.sampleQuantityMax}</p>
              ) : null}
            </div>

            {/* Sample Unit */}
            <div className="col-lg-12 mb-3">
              <label className="form-label">
                Sample Unit <span className="text-danger">*</span>
              </label>
              <div className="custom-select-dropdown">
                <select
                  className={`form-control ${sampleUnitInvalid ? 'field-invalid' : ''}`}                  
                  name="sampleUnit"
                  value={values?.sampleUnit}
                  onChange={(e) => {
                    setFormData((prev: any) => ({
                      ...prev,
                      sampleUnit: e.target.value,
                    }));
                  }}
                  disabled={disableForm}
                >
                  <option value="">Select Unit</option>
                  {unitsDropdownOption?.map((item: any, index: number) => (
                    <option value={item.value} key={index}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              {sampleUnitInvalid ? (
                <p className="text-danger">Sample unit is required</p>
              ) : errors.sampleUnit && touched.sampleUnit ? (
                <p className="text-danger">{errors.sampleUnit}</p>
              ) : null}
            </div>

            {/* Description */}
            <div className="col-lg-12 mb-3">
              <label className="form-label">
                Description <span className="text-danger">*</span>
              </label>
              <textarea
                className={`form-control ${sampleDescriptionInvalid ? 'field-invalid' : ''}`}                
                rows={3}
                value={formData?.sampleDescription}
                onChange={(e) => {
                  setFormData((prev: any) => ({
                    ...prev,
                    sampleDescription: e?.target?.value,
                  }));
                }}
                disabled={disableForm}
              />
              {sampleDescriptionInvalid ? (
                <p className="text-danger">Description is required</p>
              ) : errors.sampleDescription && touched.sampleDescription ? (
                <p className="text-danger">{errors.sampleDescription}</p>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default SampleProductComponent;
