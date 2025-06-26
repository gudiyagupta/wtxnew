'use client';
import { useRef } from 'react';
import { getIn } from 'formik';
import {
  CustomFileInputProps,
  CustomFileUploaderProps,
  customInputProp,
} from './interface';

// custom input
export const CustomInput: React.FC<customInputProp> = ({
  label = '',
  name = '',
  value = '',
  placeHolder = '',
  inputClassName = '',
  field,
  form: { touched, errors },
  showLabel = false,
  showError = true,
  showInputBelow = false,
  isRequired = true,
  handleChange,
  ...props
}) => {
  const touch = getIn(touched, field?.name);
  const error = getIn(errors, field?.name);

  return (
    <>
      <div
        className={`row mt-3 ${inputClassName} ${
          showInputBelow ? 'flex-column' : ''
        }`}
      >
        {showLabel && (
          <div className={showInputBelow ? 'col-12 mb-1' : 'col-4'}>
            <label className="form-label-custom " htmlFor={name}>
              <span className="form-label-custom fw-semibold">
                {label} {isRequired && <span className="text-danger">*</span>}
              </span>
            </label>
          </div>
        )}
        <div
          className={
            showLabel ? (showInputBelow ? 'col-12' : 'col-8') : 'col-12'
          }
        >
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
            <label className="form-label-custom " htmlFor={name}>
              <span className="form-label-custom fw-semibold">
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

export const CustomDropdown: React.FC<any> = ({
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
  showInputBelow = false,
  handleChange,
  ...props
}) => {
  const touch = getIn(touched, field?.name);
  const error = getIn(errors, field?.name);

  return (
    <div className={`row mt-3 ${showInputBelow ? 'flex-column' : ''}`}>      
      {showLabel && (
          <div className={showInputBelow ? 'col-12 mb-1' : 'col-4'}>
            <label className="form-label-custom " htmlFor={name}>
              <span className="form-label-custom fw-semibold">
                {label} {isRequired && <span className="text-danger">*</span>}
              </span>
            </label>
          </div>
        )}
      <div
        className={showLabel ? (showInputBelow ? 'col-12' : 'col-8') : 'col-12'}
      >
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
          <p className="text-danger">{error}</p>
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
          <label className="form-label-custom " htmlFor={name}>
            <span className="form-label-custom fw-semibold">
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

const CustomFileUploader: React.FC<CustomFileUploaderProps> = ({
  label,
  field,
  form: { setFieldValue, errors, touched },
  accept = '.png,.jpeg,.pdf',
  placeholder = 'Drop your file here or click to browse',
  isRequired = true,
  multiple = false,
  maxFiles = 3,
  maxSizeMB = 5,
  text = '',
  btnName = '',
  customLogoClass = 'bi-upload'
}) => {
  const { name, value } = field;

  const touch = getIn(touched, field?.name);
  const error = getIn(errors, field?.name);

  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileList = Array.from(files);

    const oversized = fileList.some(
      (file) => file.size > maxSizeMB * 1024 * 1024
    );
    if (oversized) {
      alert(`Each file must be smaller than ${maxSizeMB}MB.`);
      return;
    }

    if (multiple) {
      setFieldValue(name, [...(value || []), ...fileList]);
    } else {
      setFieldValue(name, fileList[0]);
    }
  };

  return (
    <div className="mb-3">
      {label && (
        <label className="form-label-custom fw-semibold" htmlFor={name}>
          {label} {isRequired && <span className="form-label-required">*</span>}
        </label>
      )}

      {text && <h5 className="title-disclaimer">{text}</h5>}

      <div
        className={`border-dashed border-2 rounded py-4 px-3 text-center position-relative ${
          !label && !text ? 'mt-3' : ''
        }`}
      >
        <label htmlFor={name} className="d-block w-100">
          <div>
            <i className={`bi ${customLogoClass} fs-4 d-block`} />
            <p className="mb-2">{placeholder}</p>
            <button
              className="border-0 btn-light mt-0 px-5 py-1 rounded fw-normal"
              type="button"
              onClick={() => inputRef.current?.click()}
            >
              {btnName ? btnName : 'Choose File'}
            </button>
          </div>
        </label>
        <input
          ref={inputRef}
          type="file"
          hidden
          accept={accept}
          multiple={multiple}
          onChange={handleFileChange}
        />
      </div>

      {touch && error && <p className="text-danger mt-2 mb-0">{error}</p>}
    </div>
  );
};

export default CustomFileUploader;
