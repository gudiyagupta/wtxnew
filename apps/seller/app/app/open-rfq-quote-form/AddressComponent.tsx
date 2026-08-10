'use client';

import {
  FormikErrors,
  FormikTouched,
  FormikValues,
  //   useFormikContext,
} from 'formik';

interface AddressComponentProps {
  values: FormikValues;
  errors: FormikErrors<FormikValues>;
  touched: FormikTouched<FormikValues>;
  handleChange: (e: React.ChangeEvent<any>) => void;
  handleCountryChange: (e: string) => void;
  countriesAndStates: any[];
  getCities: (state: string, country: string) => Promise<void>;
  states: any[];
  cities: any[];
  setFormData?: any;
}
const AddressComponent: React.FC<AddressComponentProps> = ({
  values,
  errors,
  touched,
  handleChange,
  handleCountryChange,
  countriesAndStates,
  getCities,
  states,
  cities,
  setFormData,
}) => {
  return (
    <>
      <div className="row mb-2">
        <div className="col-md-12">
          {/* addressLableName */}
          <div className="row  mt-3">
            <div className="col-6">
              <label className="form-label-custom mb-0" htmlFor="addressLableName">
                <span className="form-label-custom">Label Name</span>
              </label>
            </div>
            <div className="">
              <input
                type="text"
                id="addressLableName"
                placeholder="e.g. Home, Office"
                className="form-control custom-input"
                name="addressLableName"
                value={values?.addressLableName}
                onChange={(e) => {
                  handleChange(e);
                  setFormData((prev: any) => ({
                    ...prev,
                    addressLableName: e.target.value,
                  }));
                }}
              />
            </div>
          </div>
          {errors.addressLableName && touched.addressLableName && (
            <p className="text-danger">{errors.addressLableName as string}</p>
          )}

          {/* addressLine1 */}
          <div className="row  mt-3">
            <div className="col-6">
              <label className="form-label-custom mb-0" htmlFor="name">
                <span className="form-label-custom">Address Line 1</span>
              </label>
            </div>
            <div className="">
              <input
                type="text"
                id="addressLine1"
                placeholder="Search a location"
                className="form-control custom-input"
                name="addressLine1"
                value={values?.addressLine1}
                onChange={(e) => {
                  handleChange(e);
                  setFormData((prev: any) => ({
                    ...prev,
                    addressLine1: e.target.value,
                  }));
                }}
              />
            </div>
          </div>
          {errors.addressLine1 && touched.addressLine1 && (
            <p className="text-danger">{errors.addressLine1 as string}</p>
          )}

          {/* addressLine2 */}
          <div className="row  mt-3">
            <div className="col-6">
              <label className="form-label-custom mb-0" htmlFor="name">
                <span className="form-label-custom">Address Line 2</span>
              </label>
            </div>
            <div className="">
              <input
                type="text"
                id="addressLine2"
                name="addressLine2"
                className="form-control custom-input"
                value={values?.addressLine2}
                onChange={(e) => {
                  handleChange(e);
                  setFormData((prev: any) => ({
                    ...prev,
                    addressLine2: e.target.value,
                  }));
                }}
              />
            </div>
          </div>
          {errors.addressLine2 && touched.addressLine2 && (
            <p className="text-danger">{errors.addressLine2 as string}</p>
          )}

          {/* country */}
          <div className="row mt-3">
            <div className="col-6">
              <label className="form-label-custom mb-0" htmlFor="name">
                <span className="form-label-custom">Country</span>
              </label>
            </div>
            <div className="">
              <div className="custom-select-dropdown">
                <select
                  placeholder="Country"
                  className="form-control custom-input"
                  name="country"
                  value={values?.country}
                  onChange={(e: any) => {
                    handleChange(e);
                    handleCountryChange(e.target.value);
                    setFormData((prev: any) => ({
                      ...prev,
                      country: e.target.value,
                    }));
                  }}
                >
                  <option value="">Select</option>
                  {countriesAndStates?.map((item: any) => (
                    <option key={item?.id} value={item?.name}>
                      {item?.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          {errors.country && touched.country && (
            <p className="text-danger">{errors.country as string}</p>
          )}

          {/* state */}
          <div className="row  mt-3">
            <div className="col-6">
              <label className="form-label-custom mb-0" htmlFor="name">
                <span className="form-label-custom">State</span>
              </label>
            </div>
            <div className="">
              <div className="custom-select-dropdown">
                <select
                  placeholder="Select State"
                  className="form-control custom-input"
                  name="state"
                  value={values?.state}
                  onChange={(e) => {
                    handleChange(e);
                    getCities(e.target.value, values.country);
                    setFormData((prev: any) => ({
                      ...prev,
                      state: e.target.value,
                    }));
                  }}
                >
                  <option value="">Select</option>

                  {states?.map((item: any) => (
                    <option key={item?.id} value={item?.name}>
                      {item?.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          {errors.state && touched.state && (
            <p className="text-danger">{errors.state as string}</p>
          )}

          {/* city */}
          <div className="row  mt-3">
            <div className="col-6">
              <label className="form-label-custom mb-0" htmlFor="name">
                <span className="form-label-custom">City</span>
              </label>
            </div>
            <div className="">
              <div className="custom-select-dropdown">
                <select
                  placeholder="Select City"
                  className="form-control custom-input"
                  name="city"
                  value={values?.city}
                  onChange={(e) => {
                    handleChange(e);
                    setFormData((prev: any) => ({
                      ...prev,
                      city: e.target.value,
                    }));
                  }}
                >
                  <option value="">Select</option>
                  {cities?.map((item: any) => (
                    <option key={item?.id} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          {errors.city && touched.city && (
            <p className="text-danger">{errors.city as string}</p>
          )}

          {/* zipCode */}
          <div className="row  mt-3">
            <div className="col-6">
              <label className="form-label-custom mb-0" htmlFor="name">
                <span className="form-label-custom">Zip Code</span>
              </label>
            </div>
            <div className="">
              <input
                type="text"
                id="zipcode"
                className="form-control custom-input"
                name="zipCode"
                value={values?.zipCode}
                onChange={(e) => {
                  handleChange(e);
                  setFormData((prev: any) => ({
                    ...prev,
                    zipCode: e.target.value,
                  }));
                }}
                onWheel={(e) => e.currentTarget.blur()}
              />
            </div>
          </div>
          {errors.zipCode && touched.zipCode && (
            <p className="text-danger">{errors.zipCode as string}</p>
          )}

          {/* contactName */}
          <div className="row  mt-3">
            <div className="col-6">
              <label className="form-label-custom mb-0" htmlFor="contactName">
                <span className="form-label-custom">Contact Name</span>
              </label>
            </div>
            <div className="">
              <input
                type="text"
                id="contactName"
                className="form-control custom-input"
                name="contactName"
                value={values?.contactName}
                onChange={(e) => {
                  handleChange(e);
                  setFormData((prev: any) => ({
                    ...prev,
                    contactName: e.target.value,
                  }));
                }}
              />
            </div>
          </div>
          {errors.contactName && touched.contactName && (
            <p className="text-danger">{errors.contactName as string}</p>
          )}

          {/* phone */}
          <div className="row  mt-3">
            <div className="col-6">
              <label className="form-label-custom mb-0" htmlFor="phone">
                <span className="form-label-custom">Phone Number</span>
              </label>
            </div>
            <div className="">
              <input
                type="tel"
                id="phone"
                className="form-control custom-input"
                name="phone"
                value={values?.phone}
                onChange={(e) => {
                  handleChange(e);
                  setFormData((prev: any) => ({
                    ...prev,
                    phone: e.target.value,
                  }));
                }}
              />
            </div>
          </div>
          {errors.phone && touched.phone && (
            <p className="text-danger">{errors.phone as string}</p>
          )}

          {/* email */}
          <div className="row  mt-3">
            <div className="col-6">
              <label className="form-label-custom mb-0" htmlFor="email">
                <span className="form-label-custom">Email</span>
              </label>
            </div>
            <div className="">
              <input
                type="email"
                id="email"
                className="form-control custom-input"
                name="email"
                value={values?.email}
                onChange={(e) => {
                  handleChange(e);
                  setFormData((prev: any) => ({
                    ...prev,
                    email: e.target.value,
                  }));
                }}
              />
            </div>
          </div>
          {errors.email && touched.email && (
            <p className="text-danger">{errors.email as string}</p>
          )}
        </div>
      </div>
    </>
  );
};

export default AddressComponent;
