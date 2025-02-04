'use client';
// third party
import { Field, Formik } from 'formik';
import { useEffect, useState } from 'react';
// custom
import {
  CustomDropdown,
  CustomInput,
  ModalHeader,
  PrimaryButton,
} from 'apps/buyer/components';
import packageDetailValidationSchema from 'apps/buyer/validations/packageDetailValidation';
import { quantityUnitsDropdownOption, weightDropdownOption } from 'apps/buyer/utils/constants';

interface Props {
  handleClose: () => void;
  currencyType: string;
}

const PackageDetailsModal: React.FC<Props> = ({
  handleClose,
  currencyType = 'USD',
}) => {
  // initial values for form
  const initialValues = {
    unitPrice: '',
    additionalMeasures: '',
    numberOfPieces: '',
    quantity: '',
    quantityUnits: '',
    customsValue: '',
    countryOfManufacture: '',
    cIMarksAndNumbers: '',
    harmonizedCode: '',
    description: '',
    name: '',
    weight: '',
    partNumber: '',
    purpose: '',
    originCriterion: '',
    totalCustomsValue: '',
  };

  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);

  const fetchData = async () => {
    const requestOptions = {
      method: 'GET',
      redirect: 'follow' as RequestRedirect,
    };

    try {
      const response = await fetch(
        'https://countriesnow.space/api/v0.1/countries/states',
        requestOptions
      );
      const result = await response.json();

      const formattedCountries = result?.data?.map((item: any) => ({
        id: item?.iso2,
        label: item?.name,
        value: item?.name,
        states: item?.states,
      }));
      setCountriesAndStates(formattedCountries);
    } catch (error) {
      console.log('error', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <>
      <div>
        <div
          className="modal show d-block"
          id="exampleModalCenter"
          role="dialog"
          aria-labelledby="exampleModalCenterTitle"
          aria-hidden="true"
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content position-relative">
              {/* modal header */}
              <ModalHeader
                title="Additional Package Details"
                handleClose={handleClose}
              />

              {/* form */}
              <Formik
                initialValues={initialValues}
                enableReinitialize
                validationSchema={packageDetailValidationSchema}
                onSubmit={(values, { resetForm }) => {
                  // handleSubmitRequest(values, resetForm);
                  console.log(values);
                }}
              >
                {({ values, errors, touched, handleChange, handleSubmit }) => (
                  <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                      {/* unitPrice - Unit Price */}
                      <Field
                        component={CustomInput}
                        label={`Unit Price (${currencyType})`}
                        name="unitPrice"
                        className="form-control"
                        type="number"
                        showLabel
                      />

                      {/* additionalMeasures - Additional Measurements */}
                      <Field
                        component={CustomInput}
                        label="Additional Measurements"
                        name="additionalMeasures"
                        className="form-control"
                        type="text"
                        showLabel
                      />

                      {/* numberOfPieces - Number of pieces of the commodity */}
                      <Field
                        component={CustomInput}
                        label="Number of pieces of the commodity"
                        name="numberOfPieces"
                        className="form-control"
                        type="number"
                        showLabel
                        min={1}
                        onKeyDown={(e: any) => {
                          if (e.key == '.' || e.key === '-') {
                            e.preventDefault();
                          }
                        }}
                      />

                      {/* quantity - Quantity of the item */}
                      <Field
                        component={CustomInput}
                        label="Quantity of the item"
                        name="quantity"
                        className="form-control"
                        type="number"
                        showLabel
                        min={1}
                        onKeyDown={(e: any) => {
                          if (e.key == '.' || e.key === '-') {
                            e.preventDefault();
                          }
                        }}
                      />

                      {/* quantityUnits - Unit of quantity measurement */}
                      <Field
                        component={CustomDropdown}
                        label="Unit of quantity measurement"
                        name="quantityUnits"
                        className="form-control"
                        type="number"
                        showLabel
                        options={quantityUnitsDropdownOption}
                        handleChange={(
                          e: React.ChangeEvent<HTMLSelectElement>
                        ) => {
                          console.log(e?.target?.value);
                          handleChange(e);
                        }}
                      />

                      {/* customsValue - customs value of the item */}
                      <Field
                        component={CustomInput}
                        label="Custom value of the item"
                        name="customsValue"
                        className="form-control"
                        type="number"
                        showLabel
                        min={1}
                        // max={999999}
                        onKeyDown={(e: any) => {
                          if (e.key == '.' || e.key === '-') {
                            e.preventDefault();
                          }
                        }}
                      />

                      {/* countryOfManufacture - Country Of Manufacture */}
                      <Field
                        component={CustomDropdown}
                        label="Country Of Manufacture"
                        name="countryOfManufacture"
                        className="form-control"
                        showLabel
                        options={countriesAndStates}
                        handleChange={(
                          e: React.ChangeEvent<HTMLSelectElement>
                        ) => {
                          console.log(e?.target?.value);
                          handleChange(e);
                        }}
                      />

                      {/* cIMarksAndNumbers - Commercial invoice marks and numbers */}
                      <Field
                        component={CustomInput}
                        label="Commercial invoice marks and numbers"
                        name="cIMarksAndNumbers"
                        className="form-control"
                        type="text"
                        showLabel
                      />

                      {/* harmonizedCode - Harmonized System (HS) code */}
                      <Field
                        component={CustomInput}
                        label="Harmonized System (HS) code"
                        name="harmonizedCode"
                        className="form-control"
                        type="text"
                        showLabel
                      />

                      {/* description - Description of the commodity */}
                      <Field
                        component={CustomInput}
                        label="Description of the commodity"
                        name="description"
                        className="form-control"
                        type="text"
                        showLabel
                      />

                      {/* name - Name of the item */}
                      <Field
                        component={CustomInput}
                        label="Name of the item"
                        name="name"
                        className="form-control"
                        type="text"
                        showLabel
                      />

                      {/* weight - Weight of the commodity */}
                      <Field
                        component={CustomInput}
                        label="Weight of the commodity"
                        name="weightUnit"
                        className="form-control"
                        type="number"
                        min={1}
                        showLabel
                      />
                      {/* weightUnit */}
                      <Field
                        component={CustomDropdown}
                        label="Weight Unit"
                        name="weightUnit"
                        className="form-control"
                        showLabel
                        options={weightDropdownOption}
                        handleChange={(
                          e: React.ChangeEvent<HTMLSelectElement>
                        ) => {
                          console.log(e?.target?.value);
                          handleChange(e);
                        }}
                      />

                      {/* partNumber - Manufacturer's part number */}
                      <Field
                        component={CustomInput}
                        label="Manufacturer's part number"
                        name="partNumber"
                        className="form-control"
                        type="text"
                        showLabel
                      />

                      {/* purpose - Purpose of the shipment (e.g., BUSINESS, PERSONAL). */}
                      <Field
                        component={CustomInput}
                        label="Purpose of the shipment"
                        name="purpose"
                        className="form-control"
                        type="text"
                        showLabel
                      />

                      {/* usmcaDetail.originCriterion - USMCA trade agreement origin criterion */}
                      <Field
                        component={CustomInput}
                        label="USMCA trade agreement origin criterion"
                        name="originCriterion"
                        className="form-control"
                        type="text"
                        showLabel
                      />

                      {/* totalCustomsValue - Total customs value for the shipment */}
                      <Field
                        component={CustomInput}
                        label="Total customs value for the shipment"
                        name="totalCustomsValue"
                        className="form-control"
                        type="number"
                        showLabel
                      />
                    </div>

                    {/* submit request button */}
                    <PrimaryButton
                      btnText="Submit"
                      isLoading={false}
                      mainClassName="py-5"
                    />
                  </form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PackageDetailsModal;
