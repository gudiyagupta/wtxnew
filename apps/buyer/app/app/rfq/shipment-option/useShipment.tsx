import * as yup from 'yup';

import fedExLogo from '../../../../assets/fedex_logo.svg';
import DHLlogo from '../../../../assets/DHL_logo.svg';
import UPSLogo from '../../../../assets/UPS_logo.svg';

const useShipment = () => {
  const rfqValidation = yup.object({
    productName: yup
      .string()
      .trim()
      .required('Product Name is a required field'),
    PoId: yup.string().trim().required('Po Id is a required field'),
    // transportedBy: yup
    //   .string()
    //   .trim()
    //   .required('Transported By is a required field'),
    // exceptedAmount: yup
    //   .string()
    //   .trim()
    //   .required('Expected Price  is a required field'),
    // estimateTime: yup
    //   .string()
    //   .trim()
    //   .required('Expected Time  is a required field'),
    // expiryDate: yup.string().trim().required('Expiry Date is a required field'),
  });

  return { rfqValidation, fedExLogo, DHLlogo, UPSLogo };
};

export default useShipment;
