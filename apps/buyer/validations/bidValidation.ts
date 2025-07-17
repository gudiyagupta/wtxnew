import * as Yup from 'yup';

// Function to create the bid validation schema
export const bidValidationSchema = (currentBid: string) =>
  Yup.string()
    .matches(/^\d{1,6}$/, 'Please enter a valid number')
    .required('Bid amount is required')
    .test(
      'greater-than-current-bid',
      'Your bid must be greater than the current highest bid',
      (value) =>
        value !== undefined && parseFloat(value) > parseFloat(currentBid)
    );
