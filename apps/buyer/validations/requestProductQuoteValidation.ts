import * as yup from 'yup';

export const createValidationSchema = (isLivestock: boolean) => {
  return yup.object({
    details: yup
      .string()
      .required('Requirement Details is required')
      .max(250, 'Must be of maximum 250 letters'),
    expectedDeliveryDate: yup
      .date()
      .required('Expected Delivery Date is required')
      .nullable()
      .typeError('Expected Delivery Date is required'),
    integrity_tracker: yup.string().test(
      'integrity_tracker_required',
      'Integrity Tracker selection is required',
      function (value) {
        if (isLivestock) return true;
        if (!value || value === '') return false;
        return value === 'Yes' || value === 'No';
      }
    ),
    date: yup.date().required('RFQ Expiry Date is required').nullable(),
  });
};

const requestProductQuoteValidationSchema = createValidationSchema(false);

export default requestProductQuoteValidationSchema;
