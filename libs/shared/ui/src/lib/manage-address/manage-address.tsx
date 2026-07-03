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
  isDefault?: boolean;
}

interface ManageAddressProps {
  items: ManageAddressItem[];
  pageTitle?: string;
  onBack?: () => void;
  title?: string;
  addButtonLabel?: string;
  isLoading?: boolean;
  enableAddressAutocomplete?:boolean;
  allowContactNameEdit?:boolean;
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
  isDefault: false,
});

export const ManageAddress: React.FC<ManageAddressProps> = ({
  items,
  pageTitle = 'Manage Address',
  onBack,
  title = 'Address',
  addButtonLabel = 'Add new address',
  isLoading = false,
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
  const [validationErrors, setValidationErrors] = React.useState<
    Partial<Record<keyof ManageAddressItem, string>>
  >({});
  const addressLine1InputRef = React.useRef<HTMLInputElement | null>(null);
  const autocompleteRef = React.useRef<any>(null);
  const wrapperRef = React.useRef<HTMLElement | null>(null);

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

  React.useEffect(() => {
    if (!addressLine1InputRef.current || typeof window === 'undefined') {
      return;
    }

    let intervalId: number | null = null;

    const initializeAutocomplete = () => {
      if (autocompleteRef.current || !(window as any).google?.maps?.places) {
        return;
      }

      const autocomplete = new (window as any).google.maps.places.Autocomplete(
        addressLine1InputRef.current,
        {
          fields: ['address_components', 'formatted_address'],
          types: ['address'],
        }
      );

      const handlePlaceSelect = () => {
        const place = autocomplete.getPlace();
        if (!place?.address_components) return;

        let streetNumber = '';
        let route = '';
        let subpremise = '';
        let city = '';
        let state = '';
        let country = '';
        let postalCode = '';

        for (const component of place.address_components) {
          const type = component.types?.[0];
          switch (type) {
            case 'street_number':
              streetNumber = component.long_name || streetNumber;
              break;
            case 'route':
              route = component.long_name || route;
              break;
            case 'subpremise':
            case 'premise':
            case 'neighborhood':
              subpremise = component.long_name || subpremise;
              break;
            case 'locality':
            case 'postal_town':
              city = component.long_name || city;
              break;
            case 'administrative_area_level_1':
              state = component.long_name || state;
              break;
            case 'country':
              country = component.long_name || country;
              break;
            case 'postal_code':
              postalCode = component.long_name || postalCode;
              break;
          }
        }

        const addressLine1 =
          [streetNumber, route].filter(Boolean).join(' ') ||
          place.formatted_address ||
          '';
        const addressLine2 = subpremise ? `Suite ${subpremise}` : draft.addressLine2;

        setDraft((prev) => ({
          ...prev,
          addressLine1,
          addressLine2,
          city: city || prev.city,
          state: state || prev.state,
          country: country || prev.country,
          zipCode: postalCode || prev.zipCode,
        }));

        setValidationErrors((prev) => {
          const next = { ...prev };
          ['addressLine1', 'city', 'state', 'country', 'zipCode'].forEach(
            (field) => {
              delete next[field as keyof ManageAddressItem];
            }
          );
          return next;
        });
      };

      autocomplete.addListener('place_changed', handlePlaceSelect);
      autocompleteRef.current = autocomplete;
    };

    if (!(window as any).google?.maps?.places) {
      intervalId = window.setInterval(() => {
        if ((window as any).google?.maps?.places) {
          initializeAutocomplete();
          if (intervalId) {
            window.clearInterval(intervalId);
          }
        }
      }, 100);
    } else {
      initializeAutocomplete();
    }

    return () => {
      if (intervalId) {
        window.clearInterval(intervalId);
      }
      if (autocompleteRef.current && (window as any).google?.maps?.event?.clearInstanceListeners) {
        (window as any).google.maps.event.clearInstanceListeners(
          autocompleteRef.current
        );
      }
      autocompleteRef.current = null;
    };
  }, [editingId, isCreating]);

  const isEditingAny = isCreating || Boolean(editingId);

  const clearValidationError = (field: keyof ManageAddressItem) => {
    setValidationErrors((prev) => {
      const next = { ...prev };
      if (next[field]) {
        delete next[field];
      }
      return next;
    });
  };

  const handleFieldChange = (field: keyof ManageAddressItem, value: string) => {
    setDraft((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (value?.trim()) {
      clearValidationError(field);
    }
  };

  const validateDraft = (item: ManageAddressItem) => {
    const errors: Partial<Record<keyof ManageAddressItem, string>> = {};

    if (!item.addressLine1?.trim()) {
      errors.addressLine1 = 'Address Line 1 is required';
    }
    if (!item.country?.trim()) {
      errors.country = 'Country is required';
    }
    if (!item.state?.trim()) {
      errors.state = 'State is required';
    }
    if (!item.city?.trim()) {
      errors.city = 'City is required';
    }
    if (!item.zipCode?.trim()) {
      errors.zipCode = 'Zip code is required';
    }
    if (!item.label?.trim()) {
      errors.label = 'This field is required.';
    }
    if (!item.contactName?.trim()) {
      errors.contactName = 'This field is required.';
    }
    if (!item.contactPhone?.trim()) {
      errors.contactPhone = 'This field is required.';
    }
    if (!item.contactEmail?.trim()) {
      errors.contactEmail = 'This field is required.';
    }

    return errors;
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
    }));
    clearValidationError('country');
    clearValidationError('state');
    clearValidationError('city');
  };

  const handleStateChange = async (selectedState: string) => {
    const selectedCountry = draft.country || '';
    setDraft((prev) => ({
      ...prev,
      state: selectedState,
      city: '',
    }));
    clearValidationError('state');
    clearValidationError('city');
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

  const handleStartCreate = () => {
    if (isLoading) return;
    setIsCreating(true);
    setEditingId(null);
    setActiveMenuId(null);
    setValidationErrors({});
    setDraft(blankDraft());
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
    setValidationErrors({});
    setDraft(blankDraft());
  };

  const handleSave = async () => {
    const nextItem: ManageAddressItem = {
      ...draft,
      id: draft.id || `address-${Date.now()}`,
      label: draft.label || '',
    };

    const errors = validateDraft(nextItem);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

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
          <div className={styles.fieldWrapper}>
            <label className={styles.fieldLabel}>Label Name <span className={styles.required}>*</span></label>
            <input
              className={`${styles.input} ${validationErrors.label ? styles.invalidField : ''}`}
              value={draft.label || ''}
              onChange={(event) =>
                handleFieldChange('label', event.target.value)
              }
              placeholder="Label name"
            />
            {validationErrors.label && (
              <p className={styles.fieldError}>{validationErrors.label}</p>
            )}
          </div>
          <div className={styles.fieldWrapper}>
            <label className={styles.fieldLabel}>Address Line 1 <span className={styles.required}>*</span></label>
            <input
              ref={addressLine1InputRef}
              className={`${styles.input} ${
                validationErrors.addressLine1 ? styles.invalidField : ''
              }`}
              value={draft.addressLine1 || ''}
              onChange={(event) =>
                handleFieldChange('addressLine1', event.target.value)
              }
              placeholder="Address line 1"
            />
            {validationErrors.addressLine1 && (
              <p className={styles.fieldError}>{validationErrors.addressLine1}</p>
            )}
          </div>
          <div className={styles.fieldWrapper}>
            <label className={styles.fieldLabel}>Address Line 2</label>
            <input
              className={styles.input}
              value={draft.addressLine2 || ''}
              onChange={(event) =>
                handleFieldChange('addressLine2', event.target.value)
              }
              placeholder="Address line 2"
            />
          </div>
          <div className={styles.fieldWrapper}>
            <label className={styles.fieldLabel}>Country <span className={styles.required}>*</span></label>
            <select
              className={`${styles.select} ${
                validationErrors.country ? styles.invalidField : ''
              }`}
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
            {validationErrors.country && (
              <p className={styles.fieldError}>{validationErrors.country}</p>
            )}
          </div>
          <div className={styles.fieldWrapper}>
            <label className={styles.fieldLabel}>State <span className={styles.required}>*</span></label>
            <select
              className={`${styles.select} ${
                validationErrors.state ? styles.invalidField : ''
              }`}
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
            {validationErrors.state && (
              <p className={styles.fieldError}>{validationErrors.state}</p>
            )}
          </div>
          <div className={styles.fieldWrapper}>
            <label className={styles.fieldLabel}>City <span className={styles.required}>*</span></label>
            <select
              className={`${styles.select} ${
                validationErrors.city ? styles.invalidField : ''
              }`}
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
            {validationErrors.city && (
              <p className={styles.fieldError}>{validationErrors.city}</p>
            )}
          </div>
          <div className={styles.fieldWrapper}>
            <label className={styles.fieldLabel}>Zip Code <span className={styles.required}>*</span></label>
            <input
              className={`${styles.input} ${
                validationErrors.zipCode ? styles.invalidField : ''
              }`}
              value={draft.zipCode || ''}
              onChange={(event) =>
                handleFieldChange('zipCode', event.target.value)
              }
              placeholder="Zip code"
            />
            {validationErrors.zipCode && (
              <p className={styles.fieldError}>{validationErrors.zipCode}</p>
            )}
          </div>
          <div className={styles.fieldWrapper}>
            <label className={styles.fieldLabel}>Contact Person <span className={styles.required}>*</span></label>
            <input
              className={`${styles.input} ${validationErrors.contactName ? styles.invalidField : ''}`}
              value={draft.contactName || ''}
              onChange={(event) =>
                handleFieldChange('contactName', event.target.value)
              }
              placeholder="Contact name"
            />
            {validationErrors.contactName && (
              <p className={styles.fieldError}>{validationErrors.contactName}</p>
            )}
          </div>
          <div className={styles.fieldWrapper}>
            <label className={styles.fieldLabel}>Contact Number <span className={styles.required}>*</span></label>
            <input
              className={`${styles.input} ${validationErrors.contactPhone ? styles.invalidField : ''}`}
              value={draft.contactPhone || ''}
              onChange={(event) =>
                handleFieldChange('contactPhone', event.target.value)
              }
              placeholder="Phone number"
            />
            {validationErrors.contactPhone && (
              <p className={styles.fieldError}>{validationErrors.contactPhone}</p>
            )}
          </div>
          <div className={styles.fieldWrapper}>
            <label className={styles.fieldLabel}>Email <span className={styles.required}>*</span></label>
            <input
              className={`${styles.input} ${validationErrors.contactEmail ? styles.invalidField : ''}`}
              value={draft.contactEmail || ''}
              onChange={(event) =>
                handleFieldChange('contactEmail', event.target.value)
              }
              placeholder="Email"
            />
            {validationErrors.contactEmail && (
              <p className={styles.fieldError}>{validationErrors.contactEmail}</p>
            )}
          </div>
        </div>
        <div className={styles.editorActions}>
          <label className={styles.defaultCheckboxLabel}>
            <input
              type="checkbox"
              className={styles.defaultCheckbox}
              checked={draft.isDefault || false}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, isDefault: event.target.checked }))
              }
            />
            Set as default
          </label>
          <div className={styles.editorActionButtons}>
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
                    {(item.contactName || item.contactPhone) && (
                      <p className={styles.metaLine}>
                        {[item.contactName, item.contactPhone]
                          .filter(Boolean)
                          .join('  |  ')}
                      </p>
                    )}
                    {item.contactEmail && (
                      <p className={styles.metaLine}>
                        {item.contactEmail}
                      </p>
                    )}
                  </div>
                  <div className={styles.menuWrapper}>
                    {item.isDefault && (
                      <span className={styles.defaultBadge}>Default Address</span>
                    )}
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