// third party
import { getIn } from 'formik';
// custom
import { CustomDropdownProps, customInputProp } from './interface';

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
  isRequired = true,
  handleChange,
  ...props
}) =>
  // ref
  {
    const touch = getIn(touched, field?.name);
    const error = getIn(errors, field?.name);

    return (
      <>
        <div className="row mt-3 ">
          {showLabel && (
            <div className="col-4">
              <label className="form-label-custom" htmlFor={name}>
                <span className="form-label-custom">
                  {label} {isRequired && <span className="text-danger">*</span>}
                </span>
              </label>
            </div>
          )}
          <div className="col-8">
            <input
              type="text"
              // ref={ref}
              id={name}
              placeholder={placeHolder}
              {...field}
              {...props}
              onWheel={(e: React.WheelEvent<HTMLInputElement>) =>
                e.currentTarget.blur()
              }
            />
            {showError && error && touch && (
              <p className="text-danger mb-2">{error}</p>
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
  isRequired = true,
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
                {label} {isRequired && <span className="text-danger">*</span>}
              </span>
            </label>
          </div>
        )}
        <div className="col-8">
          <textarea id={name} placeholder={placeHolder} {...field} {...props} />
          {showError && error && touch && (
            <p className="text-danger mb-2">{error}</p>
          )}
        </div>
      </div>
    </>
  );
};

// custom dropdown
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
