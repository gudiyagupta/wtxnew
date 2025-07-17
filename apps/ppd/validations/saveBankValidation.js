import * as yup from 'yup';

const saveBankValidation = yup.object({
  name: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required('Name of the Recipient is required'),
  address: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required('Address of the Recipient is required'),
  bank_name: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required('Name of the Bank is required'),
  bank_bic: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required('Bank BIC/SWIFT Code is required'),
  branch_name: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required('Branch Name is required'),
  account_type: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required('Account Type is required'),
  account_number: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required('Account Number is required'),
});

export default saveBankValidation;
