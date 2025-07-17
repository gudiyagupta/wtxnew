'use client';
// third party
import { useEffect, useRef } from 'react';
import { Field, useFormikContext } from 'formik';
// custom
import { CountryOption } from 'apps/seller/utils';
import { CustomInput } from 'apps/seller/components';

interface CustomAddressInputProps {
  label: string;
  name: string;
  id?: string;
  placeHolder?: string;
  className?: string;
  type?: string;
  showLabel?: boolean;
  showInputBelow?: boolean;
  innerRef?: React.RefObject<HTMLInputElement>;
  countryOptions: CountryOption[];
  handleCountryChange: (country: string) => Promise<void>;
  handleStateChange: (state: string, country: string) => Promise<void>;
}

const CustomAddressInput: React.FC<CustomAddressInputProps> = ({
  label,
  name,
  id,
  placeHolder,
  className,
  type = 'text',
  showLabel = true,
  showInputBelow = false,
  innerRef,
  countryOptions,
  handleCountryChange,
  handleStateChange,
}) => {
  const { setFieldValue } = useFormikContext<any>();

  const parsedCountryRef = useRef<string | null>(null);
  const parsedStateRef = useRef<string | null>(null);

  useEffect(() => {
    const initAutocomplete = async () => {
      if (!innerRef || !innerRef.current) return;

      const autocomplete = new google.maps.places.Autocomplete(
        innerRef.current
      );

      autocomplete.addListener('place_changed', async () => {
        const place = autocomplete.getPlace();
        const address = place?.address_components || [];

        let addressLineParts: string[] = [];
        let country = '';
        let state = '';
        let city = '';
        let postalCode = '';

        for (const item of address) {
          const type = item.types[0];
          switch (type) {
            case 'floor':
            case 'neighborhood':
            case 'premise':
            case 'room':
            case 'route':
            case 'street_number':
            case 'subpremise':
            case 'intersection':
            case 'landmark':
            case 'sublocality':
            case 'sublocality_level_1':
            case 'sublocality_level_2':
            case 'sublocality_level_3':
            case 'sublocality_level_4':
            case 'sublocality_level_5':
              addressLineParts.push(item.long_name);
              break;
            case 'administrative_area_level_1':
              state = item.long_name;
              break;
            case 'country':
              country = item.long_name;
              break;
            case 'locality':
              city = item.long_name;
              break;
            case 'postal_code':
              postalCode = item.long_name;
              break;
          }
        }

        const line = addressLineParts.join(' ');

        setFieldValue('addressLine', line);
        setFieldValue('country', country);
        setFieldValue('provinceState', state);
        setFieldValue('city', city);
        setFieldValue('zipPostalCode', postalCode);

        parsedCountryRef.current = country;
        parsedStateRef.current = state;
      });
    };

    setTimeout(() => {
      initAutocomplete();
    }, 1000);
  }, []);

  useEffect(() => {
    const country = parsedCountryRef?.current;
    const state = parsedStateRef?.current;

    if (!country || countryOptions?.length === 0) {
      return;
    }

    const fetchDropdowns = async () => {
      await handleCountryChange(country);
      if (state) await handleStateChange(state, country);
      parsedCountryRef.current = null;
      parsedStateRef.current = null;
    };

    fetchDropdowns();
  }, [countryOptions, parsedCountryRef?.current, parsedStateRef?.current]);

  return (
    <Field
      component={CustomInput}
      label={label}
      name={name}
      id={id}
      placeHolder={placeHolder}
      className={className}
      type={type}
      showLabel={showLabel}
      showInputBelow={showInputBelow}
      innerRef={innerRef}
    />
  );
};

export default CustomAddressInput;
