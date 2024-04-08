/* eslint-disable no-useless-escape */
import * as yup from "yup";

const changeRequestValidation = yup.object({
    product_name: yup.string().max(256, "Must be of maximum 10 letters").trim().required("Product Name is required"),
    // type: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Vehicle Type is required"),
    // maker: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Vehicle Maker is required"),
    // model: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Vehicle Model is required"),
    // number: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Vehicle Number is required"),
    // fuel_type: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Fuel Type is required"),
    // // reg_date: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Registration Date is required"),
    // capacity: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Capacity is required"),
    // rate: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Rate/KM is required"),
});

export default changeRequestValidation;

