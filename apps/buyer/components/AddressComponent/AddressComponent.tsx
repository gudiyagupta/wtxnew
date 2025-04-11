'use client';

import { Field, FormikErrors, FormikTouched, FormikValues } from 'formik';
import { CustomDropdown, CustomInput } from '../customFields/customComponents';

interface AddressComponentProps {
  values: FormikValues;
  errors: FormikErrors<FormikValues>;
  touched: FormikTouched<FormikValues>;
  handleChange: (e: React.ChangeEvent<any>) => void;
  handleCountryChange: (e: string, prefix: string) => void;
  countriesAndStates: any[];
  getCities: (state: string, country: string, prefix: string) => Promise<void>;
  states: any[];
  cities: any[];
  setFormData?: any;
  prefix: string;
  addressRef: React.RefObject<HTMLInputElement>;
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
  prefix,
  addressRef,
}) => {
  return (
    <>
      <div className="row mb-2">
        <div className="col-md-12">
          {/* addressLine1 */}
          <Field
            ref={addressRef}
            component={CustomInput}
            label="Address Line 1"
            id={`${prefix}AddressLine1`}
            name={`${prefix}AddressLine1`}
            placeHolder="Search a location"
            className="form-control"
            showLabel
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              handleChange(e);
              setFormData((prev: any) => ({
                ...prev,
                [`${prefix}AddressLine1`]: e.target.value,
              }));
            }}
          />

          {/* addressLine2 */}
          <Field
            component={CustomInput}
            label="Address Line 2"
            name={`${prefix}AddressLine2`}
            className="form-control"
            showLabel
            isRequired={false}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              handleChange(e);
              setFormData((prev: any) => ({
                ...prev,
                [`${prefix}AddressLine2`]: e.target.value,
              }));
            }}
          />

          {/* country */}
          <Field
            component={CustomDropdown}
            label="Country"
            name={`${prefix}Country`}
            className="form-control"
            options={countriesAndStates}
            showLabel
            handleChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
              console.log(e?.target?.value);
              handleChange(e);
              handleCountryChange(e?.target?.value, prefix);
              setFormData((prev: any) => ({
                ...prev,
                [`${prefix}Country`]: e?.target?.value,
              }));
            }}
          />

          {/* state */}
          <Field
            component={CustomDropdown}
            label="State"
            name={`${prefix}State`}
            className="form-control"
            options={states}
            showLabel
            handleChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
              handleChange(e);
              getCities(e.target.value, values[`${prefix}Country`], prefix);
              setFormData((prev: any) => ({
                ...prev,
                [`${prefix}State`]: e.target.value,
              }));
            }}
          />

          {/* city */}
          <Field
            component={CustomDropdown}
            label="City"
            name={`${prefix}City`}
            className="form-control"
            options={cities}
            showLabel
            handleChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
              handleChange(e);
              setFormData((prev: any) => ({
                ...prev,
                [`${prefix}City`]: e.target.value,
              }));
            }}
          />

          {/* zipCode */}
          <Field
            component={CustomInput}
            label="Zip Code"
            name={`${prefix}ZipCode`}
            className="form-control"
            // placeHolder="Enter Zip Code"
            type="number"
            showLabel
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              handleChange(e);
              setFormData((prev: any) => ({
                ...prev,
                [`${prefix}ZipCode`]: e.target.value,
              }));
            }}
          />
        </div>
      </div>
    </>
  );
};

export default AddressComponent;
