import * as Yup from 'yup';

const listOrderValidationSchema = Yup.object({
  orderId: Yup.string().required('Order is required'),
  shelfLife: Yup.number()
    .typeError('Must be a numeric value')
    .positive('Must be greater than 0'),
  orderType: Yup.string().required('Please select a listing method'),
  description: Yup.string().max(
    5000,
    'Description should not exceed 5000 characters'
  ),
});

export default listOrderValidationSchema;
