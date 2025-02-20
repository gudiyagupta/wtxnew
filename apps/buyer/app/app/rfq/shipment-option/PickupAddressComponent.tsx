'use client';

interface Props {
  editPickup: boolean;
  pickupData: any;
  handleBlur: any;
  setPickupData: any;
  touched: any;
  errors: any;
  handleChange: any;
  handleCountryChange: any;
  countries: any;
  pickupCities: any;
  setPickupCities: any;
}
const PickupAddressComponent: React.FC<Props> = ({
  editPickup = false,
  pickupData,
  handleBlur,
  setPickupData,
  touched,
  errors,
  handleChange,
  countries,
  pickupCities,
  setPickupCities,
}) => {
  // function to handle country change
  const handleCountryChange = (value: string | null) => {
    setPickupData((prevData: any) => ({
      ...prevData,
      country: value,
    }));

    const selectedCountryData = countries?.find(
      (country: any) => country.name === value
    );
    const states = selectedCountryData ? selectedCountryData.states : [];

    // setPickupStates(states);
  };

  // function to handle state change
  const handleStateChange = (value: string | null, country?: string) => {
    setPickupData((prevData: any) => ({
      ...prevData,
      state: value,
    }));

    if (value && country) {
      getCities(value, country);
    } else if (value && pickupData?.country) {
      getCities(value, pickupData.country);
    }
  };

  // function to handle city change
  const getCities = async (state: string, country: string) => {
    const raw = { country, state };

    const requestOptions: any = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(raw),
    };

    try {
      const response = await fetch(
        'https://countriesnow.space/api/v0.1/countries/state/cities',
        requestOptions
      );
      const result = await response.json();

      setPickupCities(result?.data);
    } catch (error) {
      console.log('Error fetching cities:', error);
    }
  };

  // Initialize autocomplete for the pickup address
  const initializeAutocomplete = () => {
    const autocomplete = new google.maps.places.Autocomplete(
      document.getElementById('pickupAddress') as HTMLInputElement
    );

    google.maps.event.addListener(autocomplete, 'place_changed', async () => {
      const place = autocomplete.getPlace();
      if (!place.address_components) return;

      const addressComponents: any = {
        country: '',
        state: '',
        city: '',
        zipCode: '',
      };
      const newAdd: string[] = [];
      const newAdd1: string[] = [];

      for (const component of place.address_components) {
        const componentType = component.types[0];
        if (componentType === 'country') {
          addressComponents.country = component.long_name;
        } else if (componentType === 'administrative_area_level_1') {
          addressComponents.state = component.long_name;
        } else if (
          componentType === 'locality' ||
          componentType === 'sublocality'
        ) {
          addressComponents.city = component.long_name;
        } else if (componentType === 'postal_code') {
          addressComponents.zipCode = component.long_name;
        } else {
          if (
            ['street_number', 'route', 'neighborhood', 'premise'].includes(
              componentType
            )
          ) {
            newAdd.push(component.long_name);
          } else if (
            ['subpremise', 'intersection', 'landmark', 'sublocality'].includes(
              componentType
            )
          ) {
            newAdd1.push(component.long_name);
          }
        }
      }
      
      setPickupData((prevData: any) => ({
        ...prevData,
        addressLine1:
          newAdd.length > 0 ? newAdd.join(' ') : place.formatted_address,
        addressLine2: newAdd1.join(' '),
        country: addressComponents.country,
        state: addressComponents.state,
        city: addressComponents.city,
        zipCode: addressComponents.zipCode,
      }));

      handleCountryChange(addressComponents.country);
      handleStateChange(addressComponents.state);
      getCities(addressComponents.state, addressComponents.country);
    });
  };

  return (
    <>
      <div className="mt-5">
        <div className="row  w-50">
          <h5>
            Pick Up Address <span className="form-label-required">*</span>
          </h5>
          {/* Address Line 1 */}
          <div className=" col-12 ">
            <input
              type="text"
              id="pickupAddress"
              className="form-control custom-input-1"
              placeholder="Address Line 1"
              name="addressLine1"
              disabled={editPickup}
              value={pickupData?.addressLine1}
              onChange={(e: any) => {
                setPickupData((prev: any) => ({
                  ...prev,
                  addressLine1: e.target.value,
                }));
              }}
              onBlur={handleBlur}
              onFocus={() => initializeAutocomplete()} // Initialize autocomplete on focus
            />
            {touched.addressLine1 && errors.addressLine1 && (
              <div className="text-danger">{errors.addressLine1}</div>
            )}
          </div>
          {/* Address Line 2 */}
          <div className="col-12 mt-2">
            <input
              type="text"
              id="addressLine2"
              className="form-control custom-input-1"
              placeholder="Address Line 2"
              name="addressLine2"
              value={pickupData?.addressLine2}
              disabled={editPickup}
              onChange={(e: any) => {
                setPickupData((prev: any) => ({
                  ...prev,
                  addressLine2: e.target.value,
                }));
              }}
            />
          </div>
          {/* country */}
          <div className="col-12 mt-2">
            <div className="custom-select-dropdown">
              <select
                className="form-control custom-input-1"
                name="country"
                onChange={(e: any) => {
                  handleChange(e);
                  handleCountryChange(e);

                  setPickupData((prev: any) => ({
                    ...prev,
                    country: e.target.value,
                  }));
                }}
                value={pickupData?.country}
                disabled={editPickup}
              >
                <option value="">Select</option>
                {countries?.length > 0
                  ? countries?.map((item: any, index: number) => (
                      <option key={index} value={item?.name}>
                        {item?.name}
                      </option>
                    ))
                  : []}
              </select>
            </div>

            {touched.country && errors.country && (
              <div className="text-danger">{errors.country}</div>
            )}
          </div>

          {/* state */}
          <div className="col-12 mt-2">
            <div className="custom-select-dropdown">
              <select
                className="form-control custom-input-1"
                name="state"
                onChange={async (e: any) => {
                  handleChange(e);
                  await getCities(e.target.value, pickupData?.country);
                  setPickupData((prev: any) => ({
                    ...prev,
                    state: e.target.value,
                    city: ''
                  }));
                }}
                value={pickupData?.state}
                disabled={editPickup}
              >
                <option value="">Select</option>
                {countries
                  ?.find((item1: any) => item1.name === pickupData?.country)
                  ?.states?.map((item: any) => (
                    <option key={item?.id} value={item?.name}>
                      {item?.name}
                    </option>
                  ))}
              </select>
            </div>

            {touched.state && errors.state && (
              <div className="text-danger">{errors.state}</div>
            )}
          </div>

          {/* city */}
          <div className="col-12 mt-2">
            <div className="custom-select-dropdown">
              <select
                className="form-control custom-input-1"
                name="city"
                value={pickupData?.city}
                onChange={(e: any) => {
                  setPickupData((prev: any) => ({
                    ...prev,
                    city: e.target.value,
                  }));
                }}
                disabled={editPickup}
              >
                <option value="">Select</option>
                {pickupCities?.length > 0
                  ? pickupCities?.map((item: any, index: number) => (
                      <option key={index} value={item}>
                        {item}
                      </option>
                    ))
                  : []}
              </select>
            </div>

            {touched.city && errors.city && (
              <div className="text-danger">{errors.city}</div>
            )}
          </div>

          {/* zip code */}
          <div className="col-12 mt-2">
            <input
              type="text"
              id="zipCode"
              className="form-control custom-input-1"
              placeholder="Zip Code"
              value={pickupData?.zipCode}
              name="zipCode"
              onChange={(e: any) => {
                setPickupData((prev: any) => ({
                  ...prev,
                  zipCode: e.target.value,
                }));
              }}
              onBlur={handleBlur}
              disabled={editPickup}
            />
            {touched.zipCode && errors.zipCode && (
              <div className="text-danger">{errors.zipCode}</div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PickupAddressComponent;
