import * as yup from "yup";

const raiseRfqValidation = yup.object().shape({
    delivery_address: yup.array().of(
        yup.object().shape({
            address_line1: yup.string().required('Address Line 1 is required'),
            address_line2: yup.string(),
            country: yup.string().required('Country is required'),
            state: yup.string().required('State is required'),
            city: yup.string().required('City is required'),
            zipcode: yup.string().required('Zipcode is required'),
        })
    ),
    details: yup.string().required('Additional notes is required'),
    expected_price: yup.string().required('Expected Price is required'),
    expected_delivery_time: yup.string().required('Expected Delivery Time (Days) is required'),
    rfq_expiry_date: yup.string().required('RFQ Expiry Date is required'),
});

export default raiseRfqValidation;

