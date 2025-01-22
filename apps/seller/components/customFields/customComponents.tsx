import { getIn } from "formik";
import { customInputProp } from "./interface";

// custom input
export const CustomInput: React.FC<customInputProp> = ({
  label = '',
  name = '',
  value = '',
  placeHolder = '',
  field,
  form: { touched, errors },
  showLabel = false,
  showError = true,
  handleChange,
  ...props
}) => {
  const touch = getIn(touched, field?.name);
  const error = getIn(errors, field?.name);

  return (
    <><div className="row mt-3 ">
      {showLabel && <div className="col-4">
        <label className="form-label-custom" htmlFor={name}>
          <span className="form-label-custom">
            {label} <span className="text-danger">*</span>
          </span>
        </label>
      </div>}
      <div className="col-8">
        <input
          type="text"
          id={name}
          placeholder={placeHolder}
          {...field}
          {...props}
        />
        {showError && error && touch && (
          <p className="text-danger">{error}</p>
        )}
      </div>
    </div></>
  )
}


// custom text-area
export const CustomTextArea: React.FC<customInputProp> = ({
  label = '',
  name = '',
  value = '',
  placeHolder = '',
  field,
  form: { touched, errors },
  showLabel = false,
  showError = true,
  handleChange,
  ...props
}) => {
  const touch = getIn(touched, field?.name);
  const error = getIn(errors, field?.name);

  return (
    <><div className="row mt-3 ">
      {showLabel && <div className="col-4">
        <label className="form-label-custom" htmlFor={name}>
          <span className="form-label-custom">
            {label} <span className="text-danger">*</span>
          </span>
        </label>
      </div>}
      <div className="col-8">
        <textarea
          id={name}
          placeholder={placeHolder}
          {...field}
          {...props}
        />
        {showError && error && touch && (
          <p className="text-danger">{error}</p>
        )}
      </div>
    </div></>
  )
}