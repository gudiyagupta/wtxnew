/* eslint-disable no-useless-escape */
import * as yup from 'yup';

const addVehicleValidation = yup.object({
  type: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required('Vehicle Type is required'),
  // maker: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Vehicle Maker is required"),
  // model: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Vehicle Model is required"),
  number: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required('Vehicle Number is required'),
  // fuel_type: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Fuel Type is required"),
  // reg_date: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Registration Date is required"),
  // capacity: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Capacity is required"),
  // rate: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Rate/KM is required"),
  documents: yup
    .array()
    .min(1, 'Please select at least 1')
    .required('Vehicle Documents is required'),
  images: yup
    .array()
    .min(1, 'Please select at least 1')
    .required('Vehicle Images is required'),
});

export default addVehicleValidation;
