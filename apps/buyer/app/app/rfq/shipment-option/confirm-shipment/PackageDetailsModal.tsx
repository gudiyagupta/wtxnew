'use client';
// third party
import { Field, Formik } from 'formik';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
// custom
import {
  CustomDropdown,
  CustomInput,
  ModalHeader,
  PrimaryButton,
} from 'apps/buyer/components';
import packageDetailValidationSchema from 'apps/buyer/validations/packageDetailValidation';
import {
  quantityUnitsDropdownOption,
  weightDropdownOption,
} from 'apps/buyer/utils/constants';
import useConfirmShipment from './useConfirmShipment';
// api
import { SET_PACKAGE_DETAILS_DATA } from 'apps/buyer/app/(store)/constant';

interface Props {
  uuid: string;
  handleClose: () => void;
  currencyType: string;
}

const PackageDetailsModal: React.FC<Props> = ({
  uuid = '',
  handleClose,
  currencyType = 'USD',
}) => {
  const dispatch = useDispatch();

  const { defaultInitialValues } = useConfirmShipment();

  // extract additional package details stored in redux
  const { packageDetailsData } = useSelector((state: any) => state);

  // define package initial values using useMemo
  const packageInitialValues = useMemo(() => {
    return packageDetailsData?.[uuid as any] || defaultInitialValues;
  }, [packageDetailsData, uuid]);

  // list of countries
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);

  // fetching countries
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

  // useEffect(() => {
  //   console.log('reducer packageDetailsData ', packageDetailsData);
  // }, [packageDetailsData]);

  // function to store details in redux store
  const handlePackageDetails = (uuid: string, values: any, resetForm: any) => {
    if (!uuid) {
      toast.error('no uuid');
      return;
    }
    dispatch({
      type: SET_PACKAGE_DETAILS_DATA,
      payload: { uuid, values },
    });
    handleClose();
    resetForm();
  };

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
                initialValues={packageInitialValues}
                enableReinitialize
                validationSchema={packageDetailValidationSchema}
                onSubmit={(values, { resetForm }) => {
                  console.log(uuid, values);
                  handlePackageDetails(uuid, values, resetForm);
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
                        handleChange={handleChange}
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
                        handleChange={handleChange}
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
                        name="weight"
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
                        handleChange={handleChange}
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
