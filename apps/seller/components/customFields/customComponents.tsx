'use client';
// third party
import { useRef } from 'react';
import { getIn } from 'formik';
import toast from 'react-hot-toast';
import { Storage } from 'aws-amplify';
// custom
import {
  CustomFileInputProps,
  CustomFileUploaderProps,
  customInputProp,
} from './interface';
import RenderMedia from '../render-media/RenderMedia';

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
  innerRef,
  handleChange,
  icon,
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
                {icon && <span className="me-1">{icon}</span>}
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
            ref={innerRef}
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
  icon,
  ...props
}) => {
  const touch = getIn(touched, field?.name);
  const error = getIn(errors, field?.name);

  return (
    <>
      <div className="row mt-3 " >
        {showLabel && (
          <div className="col-4">
            <label className="form-label-custom " htmlFor={name}>
              <span className="form-label-custom fw-semibold">
                {icon && <span className="me-1">{icon}</span>}
                {label} <span className="text-danger">*</span>
              </span>
            </label>
          </div>
        )}
        <div className="col-8" style={{width:"100%"}}>
          <textarea id={name} placeholder={placeHolder} {...field} {...props} rows={10}/>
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
  icon,
  ...props
}) => {
  const touch = getIn(touched, field?.name);
  const error = getIn(errors, field?.name);
  const selectValue =
    field?.value === undefined || field?.value === null ? '' : field?.value;
  const hasSelectedValue = selectValue !== '';

  return (
    <div className={`row mt-3 ${showInputBelow ? 'flex-column' : ''}`}>
      {showLabel && label && (
        <div className={showInputBelow ? 'col-12 mb-1' : 'col-4'}>
          <label className="form-label-custom " htmlFor={name}>
            <span
              className={`form-label-custom ${isRequired ? 'fw-semibold' : 'fw-normal'}`}
            >
              {icon && <span className="me-1">{icon}</span>}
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
            value={selectValue}
            style={{ color: hasSelectedValue ? '#111322' : '#98a2b3' }}
            {...props}
            onChange={handleChange}
          >
            {showSelect && (
              <option disabled hidden value="">
                {placeHolder}
              </option>
            )}
            {options?.map((item: any) => {
              const optionValue = item?.value ?? item?.name ?? item?.label ?? '';
              const optionLabel = item?.label ?? item?.name ?? item?.value ?? '';
              const optionKey = item?.id ?? optionValue ?? optionLabel;

              return (
                <option key={optionKey} value={optionValue}>
                  {optionLabel}
                </option>
              );
            })}
          </select>
        </div>
        {showError && error && touch && <p className="text-danger">{error}</p>}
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
  icon,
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
              {icon && <span className="me-1">{icon}</span>}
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
  maxFiles,
  maxSizeMB = 5,
  text = '',
  btnName = '',
  icon,
  customLogoClass = 'bi-upload',
}) => {
  const { name, value } = field;

  const touch = getIn(touched, field?.name);
  const error = getIn(errors, field?.name);

  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e?.target?.files;
    if (!files) return;

    const toastId = toast.loading('Uploading...');

    try {
      const fileList = Array?.from(files);
      const emptyFiles = fileList?.some((file) => file?.size === 0);

      if (emptyFiles) {
        toast.error(
          'One or more files are empty (0 KB). Please upload valid files.'
        );
        return;
      }
      const oversized = fileList?.some(
        (file) => file?.size > maxSizeMB * 1024 * 1024
      );
      if (oversized) {
        toast.error(`Each file must be smaller than ${maxSizeMB}MB.`);
        return;
      }

      // Upload logic (replace this with actual upload call)
      const uploaded = await Promise.all(
        fileList?.map(async (file) => {
          const result = await Storage.put(
            `WTX-${Math?.random()?.toString(36)?.substring(2, 15)}?.${file?.name
              ?.split('.')
              ?.pop()}`,
            file,
            { contentType: file?.type }
          );
          const url = await Storage.get(result?.key, { level: 'public' });
          return {
            id: result?.key,
            name: result?.key,
            type: file?.type?.split('/')[0],
            url: url?.split('?')[0],
            desc: name,
          };
        })
      );

      const finalList = multiple
        ? [...(value || []), ...uploaded]
        : uploaded[0];

      setFieldValue(name, finalList);
      toast.success('Uploaded');
    } catch (err) {
      toast.error('Failed to upload file. Try again!');
    } finally {
      toast.dismiss(toastId);
    }
  };

  return (
    <div className="mb-3">
      {label && (
        <label className="form-label-custom fw-semibold" htmlFor={name}>
          {icon && <span className="me-1">{icon}</span>}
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
              disabled={
                Array.isArray(value) && maxFiles
                  ? value.length >= maxFiles
                  : false
              }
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

      {/* Uploaded Files */}
      {(Array?.isArray(value) || value?.url) && (
        <div className="d-flex flex-wrap gap-2 mt-3">
          {Array?.isArray(value) ? (
            value?.map((file: any, index: number) => (
              <RenderMedia
                key={file?.url || index}
                item={file}
                onRemove={() => {
                  const updated = value?.filter(
                    (_: any, i: number) => i !== index
                  );
                  setFieldValue(name, updated);
                }}
              />
            ))
          ) : (
            <RenderMedia
              item={value}
              onRemove={() => setFieldValue(name, null)}
            />
          )}
        </div>
      )}

      {touch && error && <p className="text-danger mt-2 mb-0">{error}</p>}
    </div>
  );
};

export default CustomFileUploader;
