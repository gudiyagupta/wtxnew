export const COUNTRY_API_ENDPOINT =
  'https://countriesnow.space/api/v0.1/countries';

// API - fetch countries
export const fetchCountriesStates = async () => {
  const requestOptions = {
    method: 'GET',
    redirect: 'follow' as RequestRedirect,
  };

  try {
    const response = await fetch(
      `${COUNTRY_API_ENDPOINT}/states`,
      requestOptions
    );
    const result = await response.json();
    const formattedCountries = result?.data
      ? result?.data?.map((country: any) => ({
          label: country?.name,
          value: country?.name,
          iso2: country?.iso2,
          iso3: country?.iso3,
          states: country?.states,
        }))
      : [];

    return formattedCountries;
  } catch (error) {
    console.log('error', error);
  }
};

// fetch states
export const fetchStates = (selectedValue: string, countryOptions: any) => {
  const tempList = countryOptions?.find((c: any) => c?.value === selectedValue);
  if (tempList?.states) {
    const formattedStates = tempList?.states?.map((state: any) => ({
      label: state?.name,
      value: state?.name,
      state_code: state.state_code,
    }));
    return formattedStates;
  } else {
    return [];
  }
};

// API - fetch cities
export const fetchCities = async (state: string, country: string) => {
  const raw = {
    country: country,
    state: state,
  };

  const requestOptions: any = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(raw),
  };

  try {
    const response = await fetch(
      `${COUNTRY_API_ENDPOINT}/state/cities`,
      requestOptions
    );
    const result = await response.json();

    const formattedCities = result?.data
      ? result?.data?.map((state: any) => ({
          label: state,
          value: state,
        }))
      : [];
    return formattedCities;
  } catch (error) {
    console.log('error', error);
  }
};
