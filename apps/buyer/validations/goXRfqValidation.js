import * as yup from 'yup';

const goXRfqValidation = (poSelectionType) => {
    return yup.object({
      productName: yup
        .string()
        .trim()
        .required('Product Name is a required field'),
      PoId: yup.string().trim().required('PO ID is a required field'),
      transportedBy: yup
        .string()
        .trim()
        .required('Transportation is a required field'),
      exceptedAmount: yup
        .string()
        .trim()
        .max(7,'Expected Price cannnot exceed 7 digit')
        .required('Expected Price  is a required field'),
      estimateTime: yup
        .string()
        .trim()
        .required('Expected Delivery Time is a required field'),
      expiryDate: yup
        .string()
        .trim()
        .required('Expiry Date is a required field'),
      // Conditionally required fields based on poSelectionType
      addressLine1: yup.mixed().when([], {
        is: () => poSelectionType === 'Seller',
        then: (schema) => schema.required('Address Line 1 is required'),
        otherwise: (schema) => schema.notRequired(),
      }),
      country: yup.mixed().when([], {
        is: () => poSelectionType === 'Seller',
        then: (schema) => schema.required('Country is required'),
        otherwise: (schema) => schema.notRequired(),
      }),
      state: yup.mixed().when([], {
        is: () => poSelectionType === 'Seller',
        then: (schema) => schema.required('State is required'),
        otherwise: (schema) => schema.notRequired(),
      }),
      city: yup.mixed().when([], {
        is: () => poSelectionType === 'Seller',
        then: (schema) => schema.required('City is required'),
        otherwise: (schema) => schema.notRequired(),
      }),
      zipCode: yup.mixed().when([], {
        is: () => poSelectionType === 'Seller',
        then: (schema) => schema.required('Zip Code is required'),
        otherwise: (schema) => schema.notRequired(),
      }),
      deliveryAddress: yup.object({
        addressLine1: yup.mixed().when([], {
          is: () => poSelectionType === 'Seller',
          then: (schema) => schema.required('Address Line 1 is required'),
          otherwise: (schema) => schema.notRequired(),
        }),
        country: yup.mixed().when([], {
          is: () => poSelectionType === 'Seller',
          then: (schema) => schema.required('Country is required'),
          otherwise: (schema) => schema.notRequired(),
        }),
        state: yup.mixed().when([], {
          is: () => poSelectionType === 'Seller',
          then: (schema) => schema.required('State is required'),
          otherwise: (schema) => schema.notRequired(),
        }),
        city: yup.mixed().when([], {
          is: () => poSelectionType === 'Seller',
          then: (schema) => schema.required('City is required'),
          otherwise: (schema) => schema.notRequired(),
        }),
        zipCode: yup.mixed().when([], {
          is: () => poSelectionType === 'Seller',
          then: (schema) => schema.required('Zip Code is required'),
          otherwise: (schema) => schema.notRequired(),
        }),
      }),
    });
  };

export default goXRfqValidation;