import React from 'react';
import styles from './manage-address.module.css';
import { ConfirmationDialog } from '../confirmation-dialog/confirmation-dialog';

const COUNTRY_API_ENDPOINT = 'https://countriesnow.space/api/v0.1/countries';

type LocationOption = {
  label: string;
  value: string;
};

type CountryOption = LocationOption & {
  states?: Array<{
    name?: string;
    state_code?: string;
  }>;
};

type ParsedAddress = {
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
};

const ensureSelectedOption = (
  options: LocationOption[],
  selectedValue?: string
) => {
  if (!selectedValue) return options;
  if (options.some((option) => option.value === selectedValue)) return options;
  return [{ label: selectedValue, value: selectedValue }, ...options];
};

export interface ManageAddressItem {
  id: string;
  index?: number;
  userId?: string;
  createdAt?: string;
  label?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  latitude?: number | null;
  longitude?: number | null;
}

interface ManageAddressProps {
  items: ManageAddressItem[];
  pageTitle?: string;
  onBack?: () => void;
  title?: string;
  addButtonLabel?: string;
  isLoading?: boolean;
  enableAddressAutocomplete?: boolean;
  allowContactNameEdit?: boolean;
  onSaveAddress?: (
    item: ManageAddressItem,
    mode: 'add' | 'edit'
  ) => void | Promise<void>;
  onDeleteAddress?: (item: ManageAddressItem) => void | Promise<void>;
}

const toAddressString = (item: ManageAddressItem) => {
  const values = [
    item.addressLine1,
    item.addressLine2,
    item.city,
    item.state,
    item.country,
    item.zipCode,
  ].filter(Boolean);
  return values.length ? values.join(', ') : 'N/A';
};

const parseAddressComponents = (addressComponents: any[]): ParsedAddress => {
  let country = '';
  let state = '';
  let city = '';
  let postalCode = '';
  const addressLineParts: string[] = [];
  const addressLine2Parts: string[] = [];

  for (const item of addressComponents) {
    const type = item.types?.[0];
    switch (type) {
      case 'street_number':
      case 'route':
        addressLineParts.push(item.long_name);
        break;
      case 'floor':
      case 'neighborhood':
      case 'premise':
      case 'room':
      case 'subpremise':
      case 'intersection':
      case 'landmark':
      case 'sublocality':
      case 'sublocality_level_1':
      case 'sublocality_level_2':
      case 'sublocality_level_3':
      case 'sublocality_level_4':
      case 'sublocality_level_5':
        addressLine2Parts.push(item.long_name);
        break;
      case 'administrative_area_level_1':
        state = item.long_name || '';
        break;
      case 'country':
        country = item.long_name || '';
        break;
      case 'locality':
        city = item.long_name || '';
        break;
      case 'postal_code':
        postalCode = item.long_name || '';
        break;
    }
  }

  return {
    addressLine1: addressLineParts.join(' ') || '',
    addressLine2: addressLine2Parts.join(' '),
    city,
    state,
    country,
    zipCode: postalCode,
  };
};

const normalizeItems = (items: ManageAddressItem[]) =>
  items.map((item, index) => ({
    ...item,
    id: item.id || `address-${index + 1}`,
    index: typeof item.index === 'number' ? item.index : index,
    label: item.label || `Address ${index + 1}`,
    addressLine1: item.addressLine1 || '',
    addressLine2: item.addressLine2 || '',
    city: item.city || '',
    state: item.state || '',
    country: item.country || '',
    zipCode: item.zipCode || '',
    contactName: item.contactName || '',
    contactEmail: item.contactEmail || '',
    contactPhone: item.contactPhone || '',
    latitude: item.latitude ?? null,
    longitude: item.longitude ?? null,
  }));

const blankDraft = (): ManageAddressItem => ({
  id: `new-${Date.now()}`,
  label: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  country: '',
  zipCode: '',
  contactName: '',
  contactEmail: '',
  contactPhone: '',
  latitude: null,
  longitude: null,
});

export const ManageAddress: React.FC<ManageAddressProps> = ({
  items,
  pageTitle = 'Manage Address',
  onBack,
  title = 'Address',
  addButtonLabel = 'Add new address',
  isLoading = false,
  enableAddressAutocomplete = false,
  allowContactNameEdit = false,
  onSaveAddress,
  onDeleteAddress,
}) => {
  const [addressList, setAddressList] = React.useState<ManageAddressItem[]>(
    normalizeItems(items)
  );
  const [activeMenuId, setActiveMenuId] = React.useState<string | null>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [isCreating, setIsCreating] = React.useState(false);
  const [draft, setDraft] = React.useState<ManageAddressItem>(blankDraft());
  const [pendingDeleteItem, setPendingDeleteItem] =
    React.useState<ManageAddressItem | null>(null);
  const [countryOptions, setCountryOptions] = React.useState<CountryOption[]>(
    []
  );
  const [stateOptions, setStateOptions] = React.useState<LocationOption[]>([]);
  const [cityOptions, setCityOptions] = React.useState<LocationOption[]>([]);
  const wrapperRef = React.useRef<HTMLElement | null>(null);
  const addressLine1Ref = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    setAddressList(normalizeItems(items));
  }, [items]);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isEditingAny = isCreating || Boolean(editingId);
  const defaultContact = React.useMemo(() => {
    const firstWithContact = addressList.find(
      (item) => item.contactName || item.contactEmail || item.contactPhone
    );
    return {
      contactName: firstWithContact?.contactName || '',
      contactEmail: firstWithContact?.contactEmail || '',
      contactPhone: firstWithContact?.contactPhone || '',
    };
  }, [addressList]);

  const handleFieldChange = (field: keyof ManageAddressItem, value: string) => {
    setDraft((prev) => ({
      ...prev,
      [field]: value,
      ...(enableAddressAutocomplete &&
      (field === 'addressLine1' ||
      field === 'city' ||
      field === 'state' ||
      field === 'country' ||
      field === 'zipCode')
        ? {
            latitude: null,
            longitude: null,
          }
        : {}),
    }));
  };

  const mapStatesByCountry = React.useCallback(
    (countryName: string) => {
      const selectedCountry = countryOptions.find(
        (country) => country.value === countryName
      );
      return (selectedCountry?.states || [])
        .map((state) => ({
          label: state?.name || '',
          value: state?.name || '',
        }))
        .filter((state) => state.value);
    },
    [countryOptions]
  );

  const fetchCitiesByState = React.useCallback(
    async (country: string, state: string) => {
      if (!country || !state) {
        setCityOptions([]);
        return;
      }

      try {
        const response = await fetch(`${COUNTRY_API_ENDPOINT}/state/cities`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            country,
            state,
          }),
        });
        const result = await response.json();
        const mappedCities = Array.isArray(result?.data)
          ? result.data
              .map((city: string) => ({
                label: city,
                value: city,
              }))
              .filter((city: LocationOption) => city.value)
          : [];
        setCityOptions(mappedCities);
      } catch (error) {
        console.error('Failed to fetch cities', error);
        setCityOptions([]);
      }
    },
    []
  );

  const handleCountryChange = async (selectedCountry: string) => {
    const nextStates = mapStatesByCountry(selectedCountry);
    setStateOptions(nextStates);
    setCityOptions([]);
    setDraft((prev) => ({
      ...prev,
      country: selectedCountry,
      state: '',
      city: '',
      ...(enableAddressAutocomplete
        ? {
            latitude: null,
            longitude: null,
          }
        : {}),
    }));
  };

  const handleStateChange = async (selectedState: string) => {
    const selectedCountry = draft.country || '';
    setDraft((prev) => ({
      ...prev,
      state: selectedState,
      city: '',
      ...(enableAddressAutocomplete
        ? {
            latitude: null,
            longitude: null,
          }
        : {}),
    }));
    await fetchCitiesByState(selectedCountry, selectedState);
  };

  React.useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await fetch(`${COUNTRY_API_ENDPOINT}/states`, {
          method: 'GET',
        });
        const result = await response.json();
        const mappedCountries = Array.isArray(result?.data)
          ? result.data
              .map((country: any) => ({
                label: country?.name || '',
                value: country?.name || '',
                states: country?.states || [],
              }))
              .filter((country: CountryOption) => country.value)
          : [];
        setCountryOptions(mappedCountries);
      } catch (error) {
        console.error('Failed to fetch countries', error);
        setCountryOptions([]);
      }
    };

    fetchCountries();
  }, []);

  React.useEffect(() => {
    if (!draft.country || countryOptions.length === 0) return;
    const nextStates = mapStatesByCountry(draft.country);
    setStateOptions(nextStates);
  }, [draft.country, countryOptions, mapStatesByCountry]);

  React.useEffect(() => {
    if (!draft.country || !draft.state) {
      setCityOptions([]);
      return;
    }
    fetchCitiesByState(draft.country, draft.state);
  }, [draft.country, draft.state, fetchCitiesByState]);

  React.useEffect(() => {
    if (!enableAddressAutocomplete || !isEditingAny || !addressLine1Ref.current)
      return;

    let clearAutocomplete: (() => void) | null = null;
    const checkGoogle = window.setInterval(() => {
      const googlePlaces = (window as any).google?.maps?.places;
      if (!googlePlaces || !addressLine1Ref.current) return;

      window.clearInterval(checkGoogle);
      const autocomplete = new googlePlaces.Autocomplete(addressLine1Ref.current, {
        fields: ['address_components', 'formatted_address', 'geometry'],
      });

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place?.address_components) return;

        const parsedAddress = parseAddressComponents(place.address_components);
        const nextAddressLine1 =
          parsedAddress.addressLine1 || place.formatted_address || '';
        const latitude =
          typeof place?.geometry?.location?.lat === 'function'
            ? place.geometry.location.lat()
            : null;
        const longitude =
          typeof place?.geometry?.location?.lng === 'function'
            ? place.geometry.location.lng()
            : null;

        setDraft((prev) => ({
          ...prev,
          addressLine1: nextAddressLine1,
          addressLine2: parsedAddress.addressLine2,
          city: parsedAddress.city,
          state: parsedAddress.state,
          country: parsedAddress.country,
          zipCode: parsedAddress.zipCode,
          latitude,
          longitude,
        }));
      });

      clearAutocomplete = () => {
        if ((window as any).google?.maps?.event) {
          (window as any).google.maps.event.clearInstanceListeners(autocomplete);
        }
      };
    }, 100);

    return () => {
      window.clearInterval(checkGoogle);
      clearAutocomplete?.();
    };
  }, [enableAddressAutocomplete, isEditingAny]);

  const handleStartCreate = () => {
    if (isLoading) return;
    setIsCreating(true);
    setEditingId(null);
    setActiveMenuId(null);
    setDraft({
      ...blankDraft(),
      label: `Address ${addressList.length + 1}`,
      contactName: defaultContact.contactName,
      contactEmail: defaultContact.contactEmail,
      contactPhone: defaultContact.contactPhone,
    });
  };

  const handleStartEdit = (item: ManageAddressItem) => {
    if (isLoading) return;
    setEditingId(item.id);
    setIsCreating(false);
    setActiveMenuId(null);
    setDraft({ ...item });
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingId(null);
    setDraft(blankDraft());
  };

  const handleSave = async () => {
    const nextItem: ManageAddressItem = {
      ...draft,
      id: draft.id || `address-${Date.now()}`,
      label:
        draft.label || `Address ${isCreating ? addressList.length + 1 : 1}`,
    };
    const hasExternalSave = Boolean(onSaveAddress);

    try {
      if (onSaveAddress) {
        await onSaveAddress(nextItem, isCreating ? 'add' : 'edit');
      }
    } catch {
      return;
    }

    // If parent handles save via API + refetch, avoid duplicating local optimistic insert/update.
    if (!hasExternalSave) {
      if (isCreating) {
        setAddressList((prev) => [...prev, nextItem]);
      } else {
        setAddressList((prev) =>
          prev.map((item) => (item.id === nextItem.id ? nextItem : item))
        );
      }
    }

    handleCancel();
  };

  const handleDelete = async (item: ManageAddressItem) => {
    if (isLoading) return;
    setPendingDeleteItem(item);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteItem || isLoading) return;
    const hasExternalDelete = Boolean(onDeleteAddress);
    if (onDeleteAddress) {
      try {
        await onDeleteAddress(pendingDeleteItem);
      } catch {
        return;
      }
    }

    // If parent handles delete via API + refetch, avoid local filtering
    // because index-based ids can be re-assigned after refetch.
    if (!hasExternalDelete) {
      setAddressList((prev) =>
        prev.filter((address) => address.id !== pendingDeleteItem.id)
      );
    }
    setPendingDeleteItem(null);
    setActiveMenuId(null);
  };

  const renderEditor = (label: string) => (
    <article className={`${styles.row} ${styles.editorRow}`}>
      <p className={styles.label}>{label}</p>
      <div className={styles.editorContent}>
        <div className={styles.fieldGrid}>
          <input
            ref={addressLine1Ref}
            className={styles.input}
            value={draft.addressLine1 || ''}
            onChange={(event) =>
              handleFieldChange('addressLine1', event.target.value)
            }
            placeholder="Address line 1"
          />
          <input
            className={styles.input}
            value={draft.addressLine2 || ''}
            onChange={(event) =>
              handleFieldChange('addressLine2', event.target.value)
            }
            placeholder="Address line 2"
          />
          <select
            className={styles.select}
            value={draft.country || ''}
            onChange={(event) => handleCountryChange(event.target.value)}
          >
            <option value="">Select country</option>
            {ensureSelectedOption(countryOptions, draft.country).map(
              (option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              )
            )}
          </select>
          <select
            className={styles.select}
            value={draft.state || ''}
            onChange={(event) => handleStateChange(event.target.value)}
            disabled={!draft.country}
          >
            <option value="">Select state</option>
            {ensureSelectedOption(stateOptions, draft.state).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            className={styles.select}
            value={draft.city || ''}
            onChange={(event) => handleFieldChange('city', event.target.value)}
            disabled={!draft.state}
          >
            <option value="">Select city</option>
            {ensureSelectedOption(cityOptions, draft.city).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <input
            className={styles.input}
            value={draft.zipCode || ''}
            onChange={(event) =>
              handleFieldChange('zipCode', event.target.value)
            }
            placeholder="Zip code"
          />
          <input
            className={
              allowContactNameEdit
                ? styles.input
                : `${styles.input} ${styles.readonlyInput}`
            }
            value={draft.contactName || ''}
            onChange={(event) =>
              handleFieldChange('contactName', event.target.value)
            }
            placeholder="Contact name"
            disabled={!allowContactNameEdit}
            readOnly={!allowContactNameEdit}
          />
          <input
            className={`${styles.input} ${styles.readonlyInput}`}
            value={draft.contactEmail || ''}
            onChange={(event) =>
              handleFieldChange('contactEmail', event.target.value)
            }
            placeholder="Email"
            disabled
            readOnly
          />
          <input
            className={`${styles.input} ${styles.readonlyInput}`}
            value={draft.contactPhone || ''}
            onChange={(event) =>
              handleFieldChange('contactPhone', event.target.value)
            }
            placeholder="Phone number"
            disabled
            readOnly
          />
        </div>
        <div className={styles.editorActions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={handleCancel}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.saveButton}
            onClick={handleSave}
            disabled={isLoading}
          >
            {isLoading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <section ref={wrapperRef}>
      <div className={styles.pageHeader}>
        <button
          type="button"
          className={styles.backButton}
          onClick={onBack}
          disabled={!onBack}
          aria-label="Back"
        >
          {'\u2190'}
        </button>
        <h2 className={styles.pageTitle}>{pageTitle}</h2>
      </div>

      <div className={styles.wrapper}>
        <div className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
          <button
            type="button"
            className={styles.addButton}
            disabled={isEditingAny || isLoading}
            onClick={handleStartCreate}
          >
            {addButtonLabel}
          </button>
        </div>

        <div className={styles.body}>
          {isCreating && renderEditor('Address')}

          {!isCreating && addressList.length === 0 ? (
            <p className={styles.emptyState}>No address found.</p>
          ) : (
            addressList.map((item) =>
              editingId === item.id ? (
                <React.Fragment key={item.id}>
                  {renderEditor(item.label || 'Address')}
                </React.Fragment>
              ) : (
                <article key={item.id} className={styles.row}>
                  <p className={styles.label}>{item.label}</p>
                  <div>
                    <p className={styles.addressLine}>
                      {toAddressString(item)}
                    </p>
                    {(item.contactName ||
                      item.contactEmail ||
                      item.contactPhone) && (
                      <p className={styles.metaLine}>
                        {[
                          item.contactName,
                          item.contactEmail,
                          item.contactPhone,
                        ]
                          .filter(Boolean)
                          .join('  |  ')}
                      </p>
                    )}
                  </div>
                  <div className={styles.menuWrapper}>
                    <button
                      type="button"
                      className={styles.menuTrigger}
                      disabled={isLoading}
                      onClick={() =>
                        setActiveMenuId((prev) =>
                          prev === item.id ? null : item.id
                        )
                      }
                      aria-label="More"
                    >
                      <span className={styles.dot} />
                      <span className={styles.dot} />
                      <span className={styles.dot} />
                    </button>
                    {activeMenuId === item.id && (
                      <div className={styles.menuDropdown}>
                        <button
                          type="button"
                          className={styles.menuItem}
                          disabled={isLoading}
                          onClick={() => handleStartEdit(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={`${styles.menuItem} ${styles.dangerButton}`}
                          disabled={isLoading}
                          onClick={() => handleDelete(item)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )
            )
          )}
        </div>
      </div>
      <ConfirmationDialog
        open={Boolean(pendingDeleteItem)}
        title="Are you sure?"
        message="Do you want to delete this address."
        cancelLabel="No"
        confirmLabel="Yes"
        loading={isLoading}
        onCancel={() => setPendingDeleteItem(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
};

export default ManageAddress;
