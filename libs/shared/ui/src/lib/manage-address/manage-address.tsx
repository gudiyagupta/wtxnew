/* global google */
import React from 'react';
import styles from './manage-address.module.css';
import { ConfirmationDialog } from '../confirmation-dialog/confirmation-dialog';

const COUNTRY_API_ENDPOINT = 'https://countriesnow.space/api/v0.1/countries';
const GOOGLE_MAPS_API_KEY = 'AIzaSyC1U6s_cNHlar4BQQP17PDbwx93m8kRkp4';

const loadGoogleMapsScript = (() => {
  let promise: Promise<void> | null = null;
  return () => {
    if (promise) return promise;
    promise = new Promise<void>((resolve) => {
      if (
        typeof window !== 'undefined' &&
        typeof google !== 'undefined' &&
        google.maps?.places
      ) {
        resolve();
        return;
      }
      const existing = document.querySelector(
        `script[src*="maps.googleapis.com"]`
      );
      if (existing) {
        existing.addEventListener('load', () => resolve());
        return;
      }
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      document.head.appendChild(script);
    });
    return promise;
  };
})();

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
}

interface ManageAddressProps {
  items: ManageAddressItem[];
  pageTitle?: string;
  onBack?: () => void;
  title?: string;
  addButtonLabel?: string;
  isLoading?: boolean;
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

type DraftErrors = Partial<Record<keyof ManageAddressItem, string>>;

const validateDraft = (draft: ManageAddressItem): DraftErrors => {
  const errors: DraftErrors = {};
  if (!draft.addressLine1?.trim()) errors.addressLine1 = 'Address is required.';
  if (!draft.country?.trim()) errors.country = 'Country is required.';
  if (!draft.state?.trim()) errors.state = 'State is required.';
  if (!draft.city?.trim()) errors.city = 'City is required.';
  if (!draft.zipCode?.trim()) errors.zipCode = 'Zip/postal code is required.';
  return errors;
};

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
  const [draftErrors, setDraftErrors] = React.useState<Partial<Record<keyof ManageAddressItem, string>>>({});
  const [draftTouched, setDraftTouched] = React.useState<Partial<Record<keyof ManageAddressItem, boolean>>>({});
  const wrapperRef = React.useRef<HTMLElement | null>(null);
  const addressLine1Ref = React.useRef<HTMLInputElement | null>(null);
  const isEditingAny = isCreating || Boolean(editingId);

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

  // Init Google Places Autocomplete on Address Line 1 when editor opens
  React.useEffect(() => {
    if (!isEditingAny) return;
    let autocomplete: google.maps.places.Autocomplete | null = null;
    loadGoogleMapsScript().then(() => {
      if (!addressLine1Ref.current) return;
      autocomplete = new google.maps.places.Autocomplete(
        addressLine1Ref.current,
        { types: ['address'] }
      );
      autocomplete.addListener('place_changed', async () => {
        if (!autocomplete) return;
        const place = autocomplete.getPlace();
        const components = place?.address_components || [];

        const addressLineParts: string[] = [];
        let country = '';
        let state = '';
        let city = '';
        let postalCode = '';

        for (const item of components) {
          const type = item.types[0];
          switch (type) {
            case 'street_number':
            case 'route':
            case 'premise':
            case 'subpremise':
            case 'neighborhood':
            case 'sublocality':
            case 'sublocality_level_1':
            case 'sublocality_level_2':
            case 'sublocality_level_3':
              addressLineParts.push(item.long_name);
              break;
            case 'locality':
              city = item.long_name;
              break;
            case 'administrative_area_level_1':
              state = item.long_name;
              break;
            case 'country':
              country = item.long_name;
              break;
            case 'postal_code':
              postalCode = item.long_name;
              break;
          }
        }

        const addressLine = addressLineParts.join(' ');

        setDraft((prev) => ({
          ...prev,
          addressLine1: addressLine || prev.addressLine1,
          country,
          state,
          city,
          zipCode: postalCode,
        }));

        // Cascade dropdowns
        if (country) {
          await handleCountryChange(country);
          if (state) {
            await fetchCitiesByState(country, state);
            setDraft((prev) => ({ ...prev, state, city }));
          }
        }

        // Clear errors for auto-filled fields
        setDraftErrors((prev) => {
          const next = { ...prev };
          if (addressLine) delete next.addressLine1;
          if (country) delete next.country;
          if (state) delete next.state;
          if (city) delete next.city;
          if (postalCode) delete next.zipCode;
          return next;
        });
      });
    });
  }, [isEditingAny]);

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

  const validateDraft = (data: ManageAddressItem) => {
    const errors: Partial<Record<keyof ManageAddressItem, string>> = {};
    if (!data.addressLine1?.trim()) errors.addressLine1 = 'Address Line 1 is required';
    if (!data.country?.trim()) errors.country = 'Country is required';
    if (!data.state?.trim()) errors.state = 'State is required';
    if (!data.city?.trim()) errors.city = 'City is required';
    if (!data.zipCode?.trim()) errors.zipCode = 'Zip Code is required';
    return errors;
  };

  const handleFieldChange = (field: keyof ManageAddressItem, value: string) => {
    setDraft((prev) => ({
      ...prev,
      [field]: value,
    }));
    setDraftTouched((prev) => ({ ...prev, [field]: true }));
    setDraftErrors((prev) => {
      const updated = { ...prev };
      if (value.trim()) {
        delete updated[field];
      } else if (['addressLine1', 'country', 'state', 'city', 'zipCode'].includes(field as string)) {
        const messages: Partial<Record<keyof ManageAddressItem, string>> = {
          addressLine1: 'Address Line 1 is required',
          country: 'Country is required',
          state: 'State is required',
          city: 'City is required',
          zipCode: 'Zip Code is required',
        };
        updated[field] = messages[field];
      }
      return updated;
    });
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
    setDraftTouched((prev) => ({ ...prev, country: true }));
    setDraftErrors((prev) => {
      const updated = { ...prev };
      if (selectedCountry.trim()) delete updated.country;
      else updated.country = 'Country is required';
      delete updated.state;
      delete updated.city;
      return updated;
    });
  };

  const handleStateChange = async (selectedState: string) => {
    const selectedCountry = draft.country || '';
    setDraft((prev) => ({
      ...prev,
      state: selectedState,
      city: '',
    }));
    setDraftTouched((prev) => ({ ...prev, state: true }));
    setDraftErrors((prev) => {
      const updated = { ...prev };
      if (selectedState.trim()) delete updated.state;
      else updated.state = 'State is required';
      delete updated.city;
      return updated;
    });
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

  // Attach Google Autocomplete to addressLine1 when the editor form becomes visible
  React.useEffect(() => {
    if (!isCreating && !editingId) return;
    const timer = setTimeout(() => {
      const input = document.getElementById('manage-address-line1') as HTMLInputElement;
      if (!input || typeof google === 'undefined') return;
      const autocomplete = new google.maps.places.Autocomplete(input);
      google.maps.event.addListener(autocomplete, 'place_changed', async () => {
        const place = autocomplete.getPlace();
        if (!place?.address_components) return;
        const newAdd: string[] = [];
        const newAdd1: string[] = [];
        let detectedCountry = '';
        let detectedState = '';
        let detectedCity = '';
        let detectedZip = '';

        for (const component of place.address_components) {
          switch (component.types[0]) {
            case 'floor':
            case 'neighborhood':
            case 'premise':
            case 'room':
            case 'route':
            case 'street_number':
            case 'subpremise':
              newAdd.push(component.long_name);
              break;
            case 'intersection':
            case 'landmark':
            case 'sublocality':
            case 'sublocality_level_1':
            case 'sublocality_level_2':
            case 'sublocality_level_3':
            case 'sublocality_level_4':
            case 'sublocality_level_5':
              newAdd1.push(component.long_name);
              break;
            case 'country':
              detectedCountry = component.long_name;
              break;
            case 'administrative_area_level_1':
              detectedState = component.long_name;
              break;
            case 'locality':
              detectedCity = component.long_name;
              break;
            case 'postal_code':
              detectedZip = component.long_name;
              break;
            default:
              break;
          }
        }

        const line1 = newAdd.length > 0 ? newAdd.join(' ') : (place.address_components[0]?.long_name || '');
        const line2 = newAdd1.join(' ');

        setDraft((prev) => ({
          ...prev,
          addressLine1: line1,
          addressLine2: line2,
          zipCode: detectedZip,
        }));

        if (detectedCountry) {
          await handleCountryChange(detectedCountry);
          if (detectedState) {
            await handleStateChange(detectedState);
          }
        }
        if (detectedCity) {
          setDraft((prev) => ({ ...prev, city: detectedCity }));
        }
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [isCreating, editingId]);

  const handleStartCreate = () => {
    if (isLoading) return;
    setIsCreating(true);
    setEditingId(null);
    setActiveMenuId(null);
    setDraftErrors({});
    setDraftTouched({});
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
    setDraftErrors({});
    setDraftTouched({});
    setDraft({ ...item });
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingId(null);
    setDraftErrors({});
    setDraftTouched({});
    setDraft(blankDraft());
  };

  const handleSave = async () => {
    const errors = validateDraft(draft);
    if (Object.keys(errors).length > 0) {
      setDraftErrors(errors);
      setDraftTouched({ addressLine1: true, country: true, state: true, city: true, zipCode: true });
      return;
    }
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
          <div>
            <input
              id="manage-address-line1"
              className={styles.input}
              value={draft.addressLine1 || ''}
              onChange={(event) =>
                handleFieldChange('addressLine1', event.target.value)
              }
              placeholder="Address line 1"
            />
            {draftErrors.addressLine1 && draftTouched.addressLine1 && (
              <p className="text-danger" style={{ fontSize: '12px', marginTop: '4px', marginBottom: 0 }}>{draftErrors.addressLine1}</p>
            )}
          </div>
          <input
            className={styles.input}
            value={draft.addressLine2 || ''}
            onChange={(event) =>
              handleFieldChange('addressLine2', event.target.value)
            }
            placeholder="Address line 2"
          />
          <div>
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
            {draftErrors.country && draftTouched.country && (
              <p className="text-danger" style={{ fontSize: '12px', marginTop: '4px', marginBottom: 0 }}>{draftErrors.country}</p>
            )}
          </div>
          <div>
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
            {draftErrors.state && draftTouched.state && (
              <p className="text-danger" style={{ fontSize: '12px', marginTop: '4px', marginBottom: 0 }}>{draftErrors.state}</p>
            )}
          </div>
          <div>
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
            {draftErrors.city && draftTouched.city && (
              <p className="text-danger" style={{ fontSize: '12px', marginTop: '4px', marginBottom: 0 }}>{draftErrors.city}</p>
            )}
          </div>
          <div>
            <input
              className={styles.input}
              value={draft.zipCode || ''}
              onChange={(event) =>
                handleFieldChange('zipCode', event.target.value)
              }
              placeholder="Zip code"
            />
            {draftErrors.zipCode && draftTouched.zipCode && (
              <p className="text-danger" style={{ fontSize: '12px', marginTop: '4px', marginBottom: 0 }}>{draftErrors.zipCode}</p>
            )}
          </div>
          <input
            className={`${styles.input} ${styles.readonlyInput}`}
            value={draft.contactName || ''}
            onChange={(event) =>
              handleFieldChange('contactName', event.target.value)
            }
            placeholder="Contact name"
            disabled
            readOnly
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
