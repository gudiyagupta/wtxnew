/* eslint-disable no-useless-escape */
import * as yup from 'yup';

const sendQuoteValidation = yup.object({
  material_by: yup.string().trim().required('Packaging material is required'),
  expected_packaging: yup.string().trim().required('Product Name is required'),
  insurance_by: yup.string().trim().required('Insurance by is required'),
  expected_delivery_vehicle: yup
    .string()
    .trim()
    .required('Expected delivery vehicle is required'),
  expected_start_date: yup
    .string()
    .trim()
    .required('Expected start date is required'),
  delivery_date: yup.string().trim().required('Delivery date is required'),
  payment_terms: yup.string().trim().required('Payment Terms is required'),
  payment_method: yup.string().trim().required('Payment Method is required'),
  packaging_processing_charges: yup
    .string()
    .trim()
    .required('Packaging and processing charges is required'),
  distribution_charges: yup
    .string()
    .trim()
    .required('Distribution Charges is required'),
  insurance_charges: yup
    .string()
    .trim()
    .required('Insurance Charges is required'),
  gst_charges: yup.string().trim().required('Gst Charges is required'),
  total_amount: yup.string().trim().required('Total Amount is required'),
  before_po_acceptance: yup
    .string()
    .trim()
    .required('Before po acceptance is required'),
  before_packaging_starts: yup
    .string()
    .trim()
    .required('Before packaging starts is required'),
  before_pickup: yup.string().trim().required('Before pickup is required'),
  before_delivery: yup.string().trim().required('Before delivery is required'),
  other_instruction: yup
    .string()
    .trim()
    .required('Other instruction is required'),
  images: yup
    .array()
    .min(1, 'Please select at least 1')
    .required('Image is required'),
});

export default sendQuoteValidation;
