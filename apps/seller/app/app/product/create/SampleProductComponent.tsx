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
}

const SampleProductComponent: React.FC<SampleProductProps> = ({
  disableForm = false,
  formData,
  setFormData,
  values,
  errors,
  touched,
}) => {
  return (
    <>
      <div className="col-lg-12 mt-5">
        {/* Sample Product Available checkbox */}
        <div className="col-lg-12">
          <div className="d-flex justify-content-between align-items-center">
            <h4 className="mb-0">Sample Product Details</h4>
            <div className="form-check form-switch ms-auto">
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
          </div>
        </div>

        {values?.sampleAvailability && (
          <div>
            {/* Sample Per Piece Price */}
            <div className="col-lg-12 mb-3">
              <label className="form-label">
                Sample Price (Per Unit) <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                value={formData?.samplePricePerPiece}
                onChange={(e) => {
                  console.log('🚀 ~ samplePricePerPiece:', e?.target?.value);
                  setFormData((prev: any) => ({
                    ...prev,
                    samplePricePerPiece: e?.target?.value,
                  }));
                }}
                disabled={disableForm}
              />
              {errors.samplePricePerPiece && touched.samplePricePerPiece && (
                <p className="text-danger">{errors.samplePricePerPiece}</p>
              )}
            </div>

            {/* Sample Maximum Number of Quantity */}
            <div className="col-lg-12 mt-3 mb-3">
              <label className="form-label">
                Maximum Order Quantity <span className="text-danger">*</span>
              </label>
              <input
                step={1}
                type="number"
                className="form-control"
                value={formData?.sampleQuantityMax}
                onChange={(e) => {
                  console.log('🚀 ~ sampleQuantityMax:', e?.target?.value);
                  setFormData((prev: any) => ({
                    ...prev,
                    sampleQuantityMax: e?.target?.value,
                  }));
                }}
                disabled={disableForm}
              />
              {errors.sampleQuantityMax && touched.sampleQuantityMax && (
                <p className="text-danger">{errors.sampleQuantityMax}</p>
              )}
            </div>

            <div className="col-lg-12 mb-3">
              <label className="form-label">
                Sample Unit
                <span className="text-danger">*</span>
              </label>
              <div className="custom-select-dropdown">
                <select
                  className="form-control"
                  name="sampleUnit"
                  onChange={(e) => {
                    console.log('🚀 ~ sampleUnit:', e?.target?.value);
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
              {errors.sampleUnit && touched.sampleUnit && (
                <p className="text-danger">{errors.sampleUnit}</p>
              )}
            </div>

            {/* About Sample Description */}
            <div className="col-lg-12 mb-3">
              <label className="form-label">
                Description <span className="text-danger">*</span>
              </label>
              <textarea
                className="form-control"
                rows={3}
                value={formData?.sampleDescription}
                onChange={(e) => {
                  console.log('🚀 ~ sampleDescription:', e?.target?.value);
                  setFormData((prev: any) => ({
                    ...prev,
                    sampleDescription: e?.target?.value,
                  }));
                }}
                disabled={disableForm}
              />
              {errors.sampleDescription && touched.sampleDescription && (
                <p className="text-danger">{errors.sampleDescription}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default SampleProductComponent;
