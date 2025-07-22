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
    PoId: yup.string().trim().required('PO ID is a required field'),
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

  const deliveryAddr = [
    {
      deliveryAddress: {
        addressLine1: null,
        addressLine2: null,
        city: null,
        state: null,
        country: null,
        zipCode: null,
      },
      PackageDimesions: {
        boxCount: null,
        height: null,
        length: null,
        weight: null,
        width: null,
        measurementUnit: null,
        unit: null,
      },
    },
  ];

  const pickupAddr = {
    addressLine1: null,
    addressLine2: null,
    city: null,
    state: null,
    country: null,
    zipCode: null,
  };

  return {
    rfqValidation,
    fedExLogo,
    DHLlogo,
    UPSLogo,
    deliveryAddr,
    pickupAddr,
  };
};

export default useShipment;
