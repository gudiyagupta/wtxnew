import * as yup from 'yup';
import { getMinRfqExpiryDate } from '@wtx/helper';

export const createValidationSchema = (isLivestock: boolean) => {
  return yup.object({
    details: yup
      .string()
      .required('Requirement Details is required')
      .max(250, 'Must be of maximum 250 letters'),
    expectedDeliveryDate: yup
      .date()
      .nullable()
      .typeError('This is a required field')
      .required('This is a required field'),
    integrity_tracker: yup.string().test(
      'integrity_tracker_required',
      'Integrity Tracker selection is required',
      function (value) {
        if (isLivestock) return true;
        if (!value || value === '') return false;
        return value === 'Yes' || value === 'No';
      }
    ),
    date: yup
      .date()
      .nullable()
      .typeError('RFQ Expiry Date is required')
      .required('RFQ Expiry Date is required')
      .test(
        'expiry-date-not-current-date',
        'RFQ Expiry Date must be a future date',
        (value) =>
          !value || value.getTime() >= getMinRfqExpiryDate().getTime()
      ),
  });
};

const requestProductQuoteValidationSchema = createValidationSchema(false);

export default requestProductQuoteValidationSchema;
