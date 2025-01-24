import * as Yup from 'yup';

const listOrderValidationSchema = Yup.object({
  orderId: Yup.string().required('Order is required'),
  shelfLife: Yup.number()
    .typeError('Must be a numeric value')
    .positive('Must be greater than 0'),
  orderType: Yup.string().required('Please select a listing method'),
  description: Yup.string()
    .max(5000, 'Description should not exceed 5000 characters')
    .matches(
      /^[^\s\W\d]/,
      'Description must not start with a space, special character, or number'
    ),
  unit: Yup.string().matches(/^[^\s\W\d]/,'Unit must not start with a space, special character, or number'),
  sku: Yup.string().matches(/^[^\s\W\d]/,'SKU must not start with a space, special character, or number'),
  brand: Yup.string().matches(/^[^\s\W\d]/,'Brand must not start with a space, special character, or number'),
  productType: Yup.string().matches(/^[^\s\W\d]/,'Product Type must not start with a space, special character, or number'),
  variety: Yup.string().matches(/^[^\s\W\d]/,'Variety must not start with a space, special character, or number'),
});

export default listOrderValidationSchema;
