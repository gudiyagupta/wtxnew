import { getIn, useField } from 'formik';
import { CustomFileInputProps, customInputProp } from './interface';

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
    <>
      <div className="row mt-3 ">
        {showLabel && (
          <div className="col-4">
            <label className="form-label-custom" htmlFor={name}>
              <span className="form-label-custom">
                {label} <span className="text-danger">*</span>
              </span>
            </label>
          </div>
        )}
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
      </div>
    </>
  );
};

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
    <>
      <div className="row mt-3 ">
        {showLabel && (
          <div className="col-4">
            <label className="form-label-custom" htmlFor={name}>
              <span className="form-label-custom">
                {label} <span className="text-danger">*</span>
              </span>
            </label>
          </div>
        )}
        <div className="col-8">
          <textarea id={name} placeholder={placeHolder} {...field} {...props} />
          {showError && error && touch && (
            <p className="text-danger">{error}</p>
          )}
        </div>
      </div>
    </>
  );
};

export const CustomDropdown: React.FC<CustomDropdownProps> = ({
  label = '',
  name,
  value,
  options,
  placeHolder = 'Select',
  field,
  form: { touched, errors },
  showLabel = false,
  showError = true,
  isRequired = true,
  showSelect = true,
  handleChange,
  ...props
}) => {
  const touch = getIn(touched, field?.name);
  const error = getIn(errors, field?.name);

  return (
    <div className="row mt-3">
      {showLabel && (
        <div className="col-4">
          <label className="form-label-custom mb-0" htmlFor={name}>
            <span className="form-label-custom">
              {label} {isRequired && <span className="text-danger">*</span>}
            </span>
          </label>
        </div>
      )}
      <div className="col-8">
        <div className="custom-select-dropdown">
          <select
            id={name}
            className="form-control custom-input"
            {...field}
            {...props}
            onChange={handleChange}
          >
            {showSelect && <option value="">{placeHolder}</option>}
            {options?.map((item: any) => (
              <option key={item.id} value={item.name}>
                {item?.label}
              </option>
            ))}
          </select>
        </div>
        {showError && error && touch && (
          <p className="text-danger mb-2">{error}</p>
        )}
      </div>
    </div>
  );
};

// custom file input
export const CustomFileInput: React.FC<CustomFileInputProps> = ({
  label = '',
  name,
  field,
  acceptance,
  form: { touched, errors },
  showLabel = false,
  showError = true,
  setFieldValue,
  handleChange,
  handleUploadCSV,
  ...props
}) => {
  const touch = getIn(touched, field?.name);
  const error = getIn(errors, field?.name);

  return (
    <div className="row mt-3">
      {showLabel && (
        <div className="col-4">
          <label className="form-label-custom" htmlFor={name}>
            <span className="form-label-custom">
              {label} <span className="text-danger">*</span>
            </span>
          </label>
        </div>
      )}
      <div className="col-8">
        <input
          // style={{ display: 'none' }}
          className="form-control"
          accept={acceptance}
          type="file"
          id={name}
          // onChange={(e:any) => handleUploadCSV(e, setFieldValue)}
          // {...field}
          {...props}
        />
        {/* <label
          htmlFor={name}
          style={{
            height: 60,
            width: 60,
            borderRadius: '50%',
            boxShadow: '0px 4px 4px 0px #00000012',
            border: '1px solid #00000012',
            cursor: 'pointer',
          }}
          className="bg-white d-flex justify-content-center align-items-center"
        >
          <strong>
            <i className="fs-5 pe-1 bi bi-upload" />
          </strong>
        </label>
        <label
          htmlFor={name}
          style={{ cursor: 'pointer' }}
          className="bg-white d-block w-100"
        >
          <p className="upload-text">Upload</p>
        </label> */}

        {showError && error && touch && <p className="text-danger">{error}</p>}
      </div>
    </div>
  );
};
