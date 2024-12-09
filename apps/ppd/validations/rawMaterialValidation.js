import * as yup from "yup";

const rawMaterialValidation = yup.object().shape({
  name: yup.string().required("Raw material is required"),
  unit: yup.string().required("Unit is required"),
  quantity: yup
    .number()
    .required("Quantity must be a valid number")
});

export default rawMaterialValidation;
