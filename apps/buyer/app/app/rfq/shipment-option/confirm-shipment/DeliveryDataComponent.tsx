import React from 'react';
// custom
import trash from '../../../../../assets/trash.png';
import RecommendedDimensions from 'apps/buyer/components/RecommendedDimensions';
import Tooltip from 'apps/buyer/components/tooltip/DynamicTooltip';

interface DeliveryDataProps {
  index: number;
  data: any;
  countries: { name: string }[];
  states: string[];
  // selectedStates: { name: string }[];
  // selectedCities: string[];
  cities: string[];
  poSelectionType: string;
  handleAddressChange: (index: number, field: any, value: string) => void;
  handleCountryChange: (index: number, value: string) => void;
  handleStateChange: (index: number, value: string) => void;
  handleDimensionChange: (
    index: number,
    field: any,
    value: string | number
  ) => void;
  removeDeliveryData: (index: number) => void;
  initializeAutocomplete: (index: number) => void;
}

const DeliveryDataComponent: React.FC<DeliveryDataProps> = ({
  index,
  data,
  countries,
  // selectedStates,
  states,
  cities,
  // selectedCities,
  poSelectionType,
  handleAddressChange,
  handleCountryChange,
  handleStateChange,
  handleDimensionChange,
  removeDeliveryData,
  initializeAutocomplete,
}) => {
  return (
    <div key={index}>
      {/* addressLine1 */}
    <div className='w-100 w-md-50 '>
      <div className="mb-3 ">
        <input
          type="text"
          className="form-control custom-input-1"
          id={`addressLine1-${index}`} // Unique ID for each input field
          placeholder="Address Line 1"
          value={data.deliveryAddress.addressLine1 || ''}
          onChange={(e) =>
            handleAddressChange(index, 'addressLine1', e.target.value)
          }
          onFocus={() => initializeAutocomplete(index)} // Initialize autocomplete on focus
        />
      </div>
      {/* addressLine2 */}
      <div className="mb-3 custom-select-dropdown">
        <input
          type="text"
          className="form-control custom-input-1"
          placeholder="Address Line 2"
          value={data.deliveryAddress.addressLine2 || ''}
          onChange={(e) =>
            handleAddressChange(index, 'addressLine2', e.target.value)
          }
        />
      </div>
      {/* Country */}
      <div className="mb-3 custom-select-dropdown">
        <select
          className="form-control custom-input-1"
          value={data.deliveryAddress.country || ''}
          onChange={(e) => handleCountryChange(index, e.target.value)}
        >
          <option value="">Select Country</option>
          {countries?.map((country, idx) => (
            <option key={idx} value={country.name}>
              {country.name}
            </option>
          ))}
        </select>
      </div>

      {/* State */}
      <div className="mb-3 custom-select-dropdown">
        <select
          className="form-control custom-input-1"
          value={data?.deliveryAddress?.state || ''}
          onChange={(e) => handleStateChange(index, e.target.value)}
        >
          <option value="">Select State</option>
          {states &&
            states?.map((state: any, idx) => (
              <option key={idx} value={state?.name}>
                {state?.name}
              </option>
            ))}
        </select>
      </div>

      {/* City */}
      <div className="mb-3">
        <select
          className="form-control custom-input-1"
          value={data.deliveryAddress.city || ''}
          onChange={(e) => handleAddressChange(index, 'city', e.target.value)}
        >
          <option value="">Select City</option>
          {cities &&
            cities?.map((city: any, idx) => (
              <option key={idx} value={city}>
                {city}
              </option>
            ))}
        </select>
      </div>

      {/* zipCode */}
      <div className="mb-3">
        <input
          type="text"
          className="form-control custom-input-1"
          placeholder="Zip Code"
          value={data.deliveryAddress.zipCode || ''}
          onChange={(e) =>
            handleAddressChange(index, 'zipCode', e.target.value)
          }
        />
      </div>
    </div>
      {/* Package Dimensions Inputs */}
      <div className="row align-items-center mb-3 dimensions_section position-relative">
        <div className="col-md-6">
          <label htmlFor="dimension" className="py-2">
            Dimension (L x W x H Per Box)
            <Tooltip>
              <RecommendedDimensions />
            </Tooltip>
          </label>
          <div className="d-flex ">
            {/* Length */}
            <div className="d-flex align-items-center input-group me-1">
              <label htmlFor="length" className="me-2">
                Length
              </label>
              <input
                type="number"
                id="length"
                className="form-control "
                placeholder="Length"
                min={1}
                step={1}
                value={data.PackageDimesions.length || ''}
                onChange={(e) =>
                  handleDimensionChange(
                    index,
                    'length',
                    parseFloat(e.target.value)
                  )
                }
              />
            </div>
            {/* Width */}
            <div className="d-flex align-items-center input-group me-1">
              <label htmlFor="width" className="me-2">
                Width
              </label>
              <input
                type="number"
                id="width"
                className="form-control"
                placeholder="Width"
                min={1}
                step={1}
                value={data.PackageDimesions.width || ''}
                onChange={(e) =>
                  handleDimensionChange(
                    index,
                    'width',
                    parseFloat(e.target.value)
                  )
                }
              />
            </div>
            {/* Height */}
            <div className="d-flex align-items-center input-group me-1">
              <label htmlFor="height" className="me-2">
                Height
              </label>
              <input
                type="number"
                id="height"
                className="form-control"
                placeholder="Height"
                min={1}
                step={1}
                value={data.PackageDimesions.height || ''}
                onChange={(e) =>
                  handleDimensionChange(
                    index,
                    'height',
                    parseFloat(e.target.value)
                  )
                }
              />
            </div>
            {/* measurementUnit */}
            <select
              className="input-group-text dropdown_small_screen"
              id="measurementUnit"
              value={data.PackageDimesions.measurementUnit || ''}
              onChange={(e) =>
                handleDimensionChange(index, 'measurementUnit', e.target.value)
              }
            >
              <option value="">Select</option>
              <option value="centimeter">CM</option>
              <option value="inch">INCH</option>
            </select>
          </div>
        </div>
        <div className="col-md-5 d-flex justify-items-evenly">
          {/* Weight (Per Box) */}
          <div className="col-lg-6 mb-md-0 mb-2 d-flex flex-column justify-content-between  text-start me-2">
            <label htmlFor="weight-div" className="py-2">
              Weight (Per Box)
            </label>
            <div id="weight-div" className="d-flex flex-row">
              <input
                type="number"
                id="weight"
                className="form-control me-2 w-50"
                placeholder=""
                min={1}
                step={1}
                value={data.PackageDimesions.weight || ''}
                onChange={(e) =>
                  handleDimensionChange(
                    index,
                    'weight',
                    parseFloat(e.target.value)
                  )
                }
              />
              <select
                className="input-group-text dropdown_small_screen"
                id="unit"
                value={data.PackageDimesions.unit || ''}
                onChange={(e) =>
                  handleDimensionChange(index, 'unit', e.target.value)
                }
              >
                <option value="">Select</option>
                <option value="ounce">OUNCE</option>
                <option value="pound">POUND</option>
                <option value="gram">GRAM</option>
                <option value="kilogram">KG</option>
              </select>
            </div>
          </div>
          {/* # No. of Boxes */}
          <div className="col-lg-6">
            <label htmlFor="boxes" className="py-2">
              No. of Boxes
            </label>
            <input
              type="number"
              id="boxes"
              className="form-control"
              min={1}
              step={1}
              value={data.PackageDimesions.boxCount || ''}
              onChange={(e) =>
                handleDimensionChange(
                  index,
                  'boxCount',
                  parseFloat(e.target.value)
                )
              }
            />
          </div>
          {/* remove Delivery Data */}
          {poSelectionType !== 'Seller' && index > 0 && (
            <div className="col-md-1 mt-8 d-none d-md-flex align-items-start justify-content-start p-0 m-0 ms-3">
              <img
                src={trash.src}
                alt="del icon"
                onClick={() => removeDeliveryData(index)}
                className="cursor-pointer mt-3 ml-7"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeliveryDataComponent;
