import * as yup from 'yup';

const useShipment = () => {

  const rfqValidation = yup.object({
    productName: yup
      .string()
      .trim()
      .required('Product Name is a required field'),
    PoId: yup.string().trim().required('Po Id is a required field'),
    transportedBy: yup
      .string()
      .trim()
      .required('Transported By is a required field'),
    exceptedAmount: yup
      .string()
      .trim()
      .required('Expected Price  is a required field'),
    estimateTime: yup
      .string()
      .trim()
      .required('Expected Time  is a required field'),
    expiryDate: yup.string().trim().required('Expiry Date is a required field'),
  });
  
  return { rfqValidation };
};

export default useShipment;
