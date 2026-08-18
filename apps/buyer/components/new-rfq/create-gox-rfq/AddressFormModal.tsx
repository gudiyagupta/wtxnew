'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import type { Address } from './AddressSelector'

const COUNTRY_API_ENDPOINT = 'https://countriesnow.space/api/v0.1/countries'

type LocationOption = { label: string; value: string }
type CountryOption = LocationOption & {
  states?: Array<{ name?: string; state_code?: string }>
}

interface AddressFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (address: Omit<Address, 'id'>) => Promise<void>
  loading?: boolean
}

const EMPTY_ADDRESS = {
  addressLableName: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  country: '',
  zipCode: '',
  contactName: '',
  contactPhone: '',
  latitude: null as number | null,
  longitude: null as number | null,
  email: '',
}

type EditableField = Exclude<keyof typeof EMPTY_ADDRESS, 'latitude' | 'longitude'>

const LOCATION_FIELDS: readonly string[] = [
  'addressLine1',
  'city',
  'state',
  'country',
  'zipCode',
]

const ensureSelectedOption = (options: LocationOption[], selected?: string) => {
  if (!selected) return options
  if (options.some((o) => o.value === selected)) return options
  return [{ label: selected, value: selected }, ...options]
}

const parseAddressComponents = (components: any[]) => {
  let country = '', state = '', city = '', postalCode = ''
  const line1Parts: string[] = [], line2Parts: string[] = []

  for (const item of components) {
    switch (item.types?.[0]) {
      case 'street_number':
      case 'route':
        line1Parts.push(item.long_name); break
      case 'floor': case 'neighborhood': case 'premise': case 'room':
      case 'subpremise': case 'intersection': case 'landmark':
      case 'sublocality': case 'sublocality_level_1': case 'sublocality_level_2':
      case 'sublocality_level_3': case 'sublocality_level_4': case 'sublocality_level_5':
        line2Parts.push(item.long_name); break
      case 'administrative_area_level_1': state = item.long_name || ''; break
      case 'country': country = item.long_name || ''; break
      case 'locality': city = item.long_name || ''; break
      case 'postal_code': postalCode = item.long_name || ''; break
    }
  }

  return {
    addressLine1: line1Parts.join(' '),
    addressLine2: line2Parts.join(' '),
    city, state, country, zipCode: postalCode,
  }
}

const AddressFormModal: React.FC<AddressFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  loading = false,
}) => {
  const [address, setAddress] = useState<Omit<Address, 'id'>>(EMPTY_ADDRESS)
  const [errors, setErrors] = useState<Partial<Record<EditableField, string>>>({})
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([])
  const [stateOptions, setStateOptions] = useState<LocationOption[]>([])
  const [cityOptions, setCityOptions] = useState<LocationOption[]>([])
  const addressLine1Ref = useRef<HTMLInputElement>(null)

  // Fetch countries on mount
  useEffect(() => {
    fetch(`${COUNTRY_API_ENDPOINT}/states`)
      .then((r) => r.json())
      .then((result) => {
        const mapped: CountryOption[] = Array.isArray(result?.data)
          ? result.data
              .map((c: any) => ({ label: c?.name || '', value: c?.name || '', states: c?.states || [] }))
              .filter((c: CountryOption) => c.value)
          : []
        setCountryOptions(mapped)
      })
      .catch(() => setCountryOptions([]))
  }, [])

  const mapStatesByCountry = useCallback(
    (countryName: string) => {
      const found = countryOptions.find((c) => c.value === countryName)
      return (found?.states || [])
        .map((s) => ({ label: s?.name || '', value: s?.name || '' }))
        .filter((s) => s.value)
    },
    [countryOptions]
  )

  const fetchCitiesByState = useCallback(async (country: string, state: string) => {
    if (!country || !state) { setCityOptions([]); return }
    try {
      const res = await fetch(`${COUNTRY_API_ENDPOINT}/state/cities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country, state }),
      })
      const result = await res.json()
      setCityOptions(
        Array.isArray(result?.data)
          ? result.data.map((c: string) => ({ label: c, value: c })).filter((c: LocationOption) => c.value)
          : []
      )
    } catch {
      setCityOptions([])
    }
  }, [])

  // Sync states when country changes externally (e.g. via autocomplete)
  useEffect(() => {
    if (!address.country || countryOptions.length === 0) return
    setStateOptions(mapStatesByCountry(address.country))
  }, [address.country, countryOptions, mapStatesByCountry])

  // Sync cities when state changes externally
  useEffect(() => {
    if (!address.country || !address.state) { setCityOptions([]); return }
    fetchCitiesByState(address.country, address.state)
  }, [address.country, address.state, fetchCitiesByState])

  // Google Places autocomplete
  useEffect(() => {
    if (!isOpen || !addressLine1Ref.current) return

    let clearAutocomplete: (() => void) | null = null
    const checkGoogle = setInterval(() => {
      const googlePlaces = (window as any).google?.maps?.places
      if (!googlePlaces || !addressLine1Ref.current) return
      clearInterval(checkGoogle)

      const autocomplete = new googlePlaces.Autocomplete(addressLine1Ref.current, {
        fields: ['address_components', 'formatted_address', 'geometry'],
      })

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace()
        if (!place?.address_components) return

        const parsed = parseAddressComponents(place.address_components)
        const addressLine1 = parsed.addressLine1 || place.formatted_address || ''

        const location = place.geometry?.location
        const latitude = typeof location?.lat === 'function' ? location.lat() : null
        const longitude = typeof location?.lng === 'function' ? location.lng() : null

        setAddress((prev) => ({
          ...prev,
          addressLine1,
          addressLine2: parsed.addressLine2,
          city: parsed.city,
          state: parsed.state,
          country: parsed.country,
          zipCode: parsed.zipCode,
          latitude: Number.isFinite(latitude) ? latitude : null,
          longitude: Number.isFinite(longitude) ? longitude : null,
        }))
        setErrors({})
      })

      clearAutocomplete = () => {
        if ((window as any).google?.maps?.event) {
          ;(window as any).google.maps.event.clearInstanceListeners(autocomplete)
        }
      }
    }, 100)

    return () => {
      clearInterval(checkGoogle)
      clearAutocomplete?.()
    }
  }, [isOpen])

  // Reset on close
  useEffect(() => {
    if (!isOpen) {
      setAddress(EMPTY_ADDRESS)
      setErrors({})
      setStateOptions([])
      setCityOptions([])
    }
  }, [isOpen])

  const handleFieldChange = (field: EditableField, value: string) => {
    setAddress((prev) => ({
      ...prev,
      [field]: value,
      ...(LOCATION_FIELDS.includes(field) ? { latitude: null, longitude: null } : {}),
    }))
    if (errors[field]) {
      setErrors((prev) => { const u = { ...prev }; delete u[field]; return u })
    }
  }

  const handleCountryChange = (selected: string) => {
    setStateOptions(mapStatesByCountry(selected))
    setCityOptions([])
    setAddress((prev) => ({
      ...prev,
      country: selected,
      state: '',
      city: '',
      latitude: null,
      longitude: null,
    }))
    if (errors.country) setErrors((prev) => { const u = { ...prev }; delete u.country; return u })
  }

  const handleStateChange = (selected: string) => {
    setAddress((prev) => ({
      ...prev,
      state: selected,
      city: '',
      latitude: null,
      longitude: null,
    }))
    fetchCitiesByState(address.country, selected)
    if (errors.state) setErrors((prev) => { const u = { ...prev }; delete u.state; return u })
  }

  const handleSave = async () => {
    const requiredFields: (keyof typeof EMPTY_ADDRESS)[] = ['addressLableName', 'addressLine1', 'city', 'state', 'country', 'zipCode']
    const validationErrors: Partial<Record<keyof typeof EMPTY_ADDRESS, string>> = {}
    requiredFields.forEach((field) => {
      const value = address[field]
      if (!value || (typeof value === 'string' && !value.trim())) validationErrors[field] = 'This field is required.'
    })
    if (Object.keys(validationErrors).length) { setErrors(validationErrors); return }

    try {
      await onSave(address)
      onClose()
    } catch (error) {
      console.error('Error saving address:', error)
    }
  }

  if (!isOpen) return null

  return (
    <div className='address-modal-overlay' onClick={onClose}>
      <div className='address-modal-content' onClick={(e) => e.stopPropagation()}>
        <div className='address-modal-header'>
          <h3 className='address-modal-title'>Add New Address</h3>
          <button type='button' className='address-modal-close' onClick={onClose}>
            <i className='bi bi-x'></i>
          </button>
        </div>

        <div className='address-modal-body'>
          <div className='address-form-row'>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='addressLableName'>
                Label Name <span className='required'>*</span>
              </label>
              <input
                id='addressLableName'
                type='text'
                className='address-form-input'
                value={address.addressLableName}
                onChange={(e) => handleFieldChange('addressLableName', e.target.value)}
                placeholder='e.g. Home, Office'
              />
              {errors.addressLableName && <p className='address-form-error'>{errors.addressLableName}</p>}
            </div>
          </div>

          <div className='address-form-row'>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='addressLine1'>
                Address Line 1 <span className='required'>*</span>
              </label>
              <input
                ref={addressLine1Ref}
                id='addressLine1'
                type='text'
                className='address-form-input'
                value={address.addressLine1}
                onChange={(e) => handleFieldChange('addressLine1', e.target.value)}
                placeholder='Start typing address...'
              />
              {errors.addressLine1 && <p className='address-form-error'>{errors.addressLine1}</p>}
            </div>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='addressLine2'>
                Address Line 2
              </label>
              <input
                id='addressLine2'
                type='text'
                className='address-form-input'
                value={address.addressLine2}
                onChange={(e) => handleFieldChange('addressLine2', e.target.value)}
              />
            </div>
          </div>

          <div className='address-form-row'>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='country'>
                Country <span className='required'>*</span>
              </label>
              <select
                id='country'
                className='address-form-input'
                value={address.country}
                onChange={(e) => handleCountryChange(e.target.value)}
              >
                <option value=''>Select country</option>
                {ensureSelectedOption(countryOptions, address.country).map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {errors.country && <p className='address-form-error'>{errors.country}</p>}
            </div>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='state'>
                State / Province <span className='required'>*</span>
              </label>
              <select
                id='state'
                className='address-form-input'
                value={address.state}
                onChange={(e) => handleStateChange(e.target.value)}
                disabled={!address.country}
              >
                <option value=''>Select state</option>
                {ensureSelectedOption(stateOptions, address.state).map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {errors.state && <p className='address-form-error'>{errors.state}</p>}
            </div>
          </div>

          <div className='address-form-row'>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='city'>
                City <span className='required'>*</span>
              </label>
              <select
                id='city'
                className='address-form-input'
                value={address.city}
                onChange={(e) => handleFieldChange('city', e.target.value)}
                disabled={!address.state}
              >
                <option value=''>Select city</option>
                {ensureSelectedOption(cityOptions, address.city).map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {errors.city && <p className='address-form-error'>{errors.city}</p>}
            </div>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='zipCode'>
                Zip / Postal Code <span className='required'>*</span>
              </label>
              <input
                id='zipCode'
                type='text'
                className='address-form-input'
                value={address.zipCode}
                onChange={(e) => handleFieldChange('zipCode', e.target.value)}
              />
              {errors.zipCode && <p className='address-form-error'>{errors.zipCode}</p>}
            </div>
          </div>

          <div className='address-form-row'>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='contactName'>
                Contact Name
              </label>
              <input
                id='contactName'
                type='text'
                className='address-form-input'
                value={address.contactName}
                onChange={(e) => handleFieldChange('contactName', e.target.value)}
              />
            </div>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='contactPhone'>
                Contact Phone
              </label>
              <input
                id='contactPhone'
                type='text'
                className='address-form-input'
                value={address.contactPhone}
                onChange={(e) => handleFieldChange('contactPhone', e.target.value)}
              />
            </div>
          </div>

          <div className='address-form-row'>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='email'>
                Email
              </label>
              <input
                id='email'
                type='email'
                className='address-form-input'
                value={address.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className='address-modal-footer'>
          <button type='button' className='address-modal-cancel' onClick={onClose}>
            Cancel
          </button>
          <button type='button' className='address-modal-save' onClick={handleSave} disabled={loading}>
            {loading ? 'Saving...' : 'Save Address'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AddressFormModal
