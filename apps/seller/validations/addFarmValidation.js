/* eslint-disable no-useless-escape */
import * as yup from 'yup';

const addFarmValidation = yup.object({
  farmNumber: yup
    .string()
    .max(50, 'Must be of maximum 50 letters')
    .trim()
    .required('Farm Number is required'),
  farmName: yup
    .string()
    .max(100, 'Must be of maximum 100 letters')
    .trim()
    .required('Farm Name is required'),
  location: yup
    .object().shape({
    long: yup.string(),
    lat: yup.string(),
    addressLine1: yup.string().max(100, 'Must be of maximum 100 letters')
    .trim().required('Address Line 1 is required'),
    addressLine2: yup.string().max(100, 'Must be of maximum 100 letters')
    .trim().required('Address Line 2 is required'),
    country: yup.string().required('Country is required'),
    city: yup.string().required('City is required'),
    state: yup.string().required('State is required'),
    zipCode: yup.string().max(15, 'Must be of maximum 15 letters')
    .trim().required('Zip code is required'),
  }),
});

export default addFarmValidation;
