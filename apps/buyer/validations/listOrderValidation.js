import * as Yup from 'yup';

const listOrderValidationSchema = Yup.object({
  orderId: Yup.string().required('Order is required'),
  // shelfLife: Yup.number()
  // .typeError('Shelf Life must be a number')
  // .positive('Shelf Life must be greater than 0')
  // .integer('Shelf Life must be a whole number')
  // .max(999, 'Shelf Life must not exceed 3 digits'),
  orderType: Yup.string().required('Please select a listing method'),
  description: Yup.string()
    .max(2000, 'Description should not exceed 2000 characters')
    .matches(
      /^[^\s\W\d]/,
      'Description must not start with a space, special character, or number'
    ),
  // unit: Yup.number()
  // .typeError('Unit must be a number')
  // .min(1, 'Unit must be at least 1')
  // .max(99999, 'Unit must not exceed 99999'),
  // sku: Yup.string()
  // .min(1, 'SKU must be at least 1 characters')
  // .max(150, 'SKU must not exceed 50 characters')
  // .matches(/^[a-zA-Z0-9]/, 'SKU must start with a letter or number'),
  // brand:Yup.string()
  // .min(1, 'Brand must be at least 1 characters')
  // .max(150, 'Brand must not exceed 50 characters')
  // .matches(/^[a-zA-Z0-9]/, 'Brand must start with a letter or number'),
  // productType:Yup.string()
  // .min(1, 'Product Type must be at least 1 characters')
  // .max(150, 'Product Type must not exceed 50 characters')
  // .matches(/^[a-zA-Z0-9]/, 'Product Type must start with a letter or number'), 
  // variety:Yup.string()
  // .min(1, 'Variety must be at least 1 characters')
  // .max(150, 'Variety must not exceed 50 characters')
  // .matches(/^[a-zA-Z0-9]/, 'Variety must start with a letter or number'), 
});

export default listOrderValidationSchema;
