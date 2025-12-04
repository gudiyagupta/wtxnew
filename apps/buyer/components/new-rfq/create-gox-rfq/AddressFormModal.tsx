'use client'

import React, { useState, useRef, useEffect } from 'react'
import type { Address } from './AddressSelector'

interface AddressFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (address: Omit<Address, 'id'>) => Promise<void>
  loading?: boolean
}

const EMPTY_ADDRESS = {
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  country: '',
  zipCode: '',
  contactName: '',
  contactPhone: ''
}

const AddressFormModal: React.FC<AddressFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  loading = false
}) => {
  const [address, setAddress] = useState<Omit<Address, 'id'>>(EMPTY_ADDRESS)
  const [errors, setErrors] = useState<Partial<Record<keyof typeof EMPTY_ADDRESS, string>>>({})
  const addressLine1Ref = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen && addressLine1Ref.current) {
      // Initialize Google Places Autocomplete
      const checkGoogle = setInterval(() => {
        if (
          typeof window !== 'undefined' &&
          (window as any).google?.maps?.places
        ) {
          clearInterval(checkGoogle)
          initializeAddressAutocomplete()
        }
      }, 100)

      function initializeAddressAutocomplete() {
        if (!addressLine1Ref.current) return

        const autocomplete = new (window as any).google.maps.places.Autocomplete(
          addressLine1Ref.current,
          {
            fields: ['address_components', 'formatted_address'],
          }
        )

        autocomplete.addListener('place_changed', () => {
          const place = autocomplete.getPlace()
          if (place && place.address_components) {
            const addressComponents = place.address_components
            let country = ''
            let state = ''
            let city = ''
            let postalCode = ''
            const addressLineParts: string[] = []
            const addressLine2Parts: string[] = []

            for (const item of addressComponents) {
              const type = item.types[0]
              switch (type) {
                case 'street_number':
                case 'route':
                  addressLineParts.push(item.long_name)
                  break
                case 'floor':
                case 'neighborhood':
                case 'premise':
                case 'room':
                case 'subpremise':
                case 'intersection':
                case 'landmark':
                  addressLine2Parts.push(item.long_name)
                  break
                case 'sublocality':
                case 'sublocality_level_1':
                case 'sublocality_level_2':
                case 'sublocality_level_3':
                case 'sublocality_level_4':
                case 'sublocality_level_5':
                  addressLine2Parts.push(item.long_name)
                  break
                case 'administrative_area_level_1':
                  state = item.long_name
                  break
                case 'country':
                  country = item.long_name
                  break
                case 'locality':
                  city = item.long_name
                  break
                case 'postal_code':
                  postalCode = item.long_name
                  break
              }
            }

            const addressLine1 = addressLineParts.join(' ') || place.formatted_address || ''
            const addressLine2 = addressLine2Parts.join(' ')

            setAddress(prev => ({
              ...prev,
              addressLine1,
              addressLine2,
              city,
              state,
              country,
              zipCode: postalCode
            }))
          }
        })

        return () => {
          if ((window as any).google?.maps?.event) {
            ;(window as any).google.maps.event.clearInstanceListeners(autocomplete)
          }
        }
      }

      return () => {
        clearInterval(checkGoogle)
      }
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) {
      setAddress(EMPTY_ADDRESS)
      setErrors({})
    }
  }, [isOpen])

  const handleFieldChange = (field: keyof typeof EMPTY_ADDRESS, value: string) => {
    setAddress(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => {
        const updated = { ...prev }
        delete updated[field]
        return updated
      })
    }
  }

  const handleSave = async () => {
    const requiredFields: (keyof typeof EMPTY_ADDRESS)[] = [
      'addressLine1',
      'city',
      'state',
      'country',
      'zipCode'
    ]
    const validationErrors: Partial<Record<keyof typeof EMPTY_ADDRESS, string>> = {}

    requiredFields.forEach(field => {
      if (!address[field] || !address[field]?.trim()) {
        validationErrors[field] = 'This field is required.'
      }
    })

    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors)
      return
    }

    try {
      await onSave(address)
      onClose()
    } catch (error) {
      console.error('Error saving address:', error)
    }
  }

  if (!isOpen) return null

  return (
    <div
      className='address-modal-overlay'
      onClick={onClose}
    >
      <div
        className='address-modal-content'
        onClick={e => e.stopPropagation()}
      >
        <div className='address-modal-header'>
          <h3 className='address-modal-title'>Add New Address</h3>
          <button
            type='button'
            className='address-modal-close'
            onClick={onClose}
          >
            <i className='bi bi-x'></i>
          </button>
        </div>
        <div className='address-modal-body'>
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
                onChange={e => handleFieldChange('addressLine1', e.target.value)}
                placeholder='Start typing address...'
              />
              {errors.addressLine1 && (
                <p className='address-form-error'>{errors.addressLine1}</p>
              )}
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
                onChange={e => handleFieldChange('addressLine2', e.target.value)}
              />
            </div>
          </div>

          <div className='address-form-row'>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='city'>
                City <span className='required'>*</span>
              </label>
              <input
                id='city'
                type='text'
                className='address-form-input'
                value={address.city}
                onChange={e => handleFieldChange('city', e.target.value)}
              />
              {errors.city && (
                <p className='address-form-error'>{errors.city}</p>
              )}
            </div>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='state'>
                State / Province <span className='required'>*</span>
              </label>
              <input
                id='state'
                type='text'
                className='address-form-input'
                value={address.state}
                onChange={e => handleFieldChange('state', e.target.value)}
              />
              {errors.state && (
                <p className='address-form-error'>{errors.state}</p>
              )}
            </div>
          </div>

          <div className='address-form-row'>
            <div className='address-form-field'>
              <label className='address-form-label' htmlFor='country'>
                Country <span className='required'>*</span>
              </label>
              <input
                id='country'
                type='text'
                className='address-form-input'
                value={address.country}
                onChange={e => handleFieldChange('country', e.target.value)}
              />
              {errors.country && (
                <p className='address-form-error'>{errors.country}</p>
              )}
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
                onChange={e => handleFieldChange('zipCode', e.target.value)}
              />
              {errors.zipCode && (
                <p className='address-form-error'>{errors.zipCode}</p>
              )}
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
                onChange={e => handleFieldChange('contactName', e.target.value)}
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
                onChange={e => handleFieldChange('contactPhone', e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className='address-modal-footer'>
          <button
            type='button'
            className='address-modal-cancel'
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type='button'
            className='address-modal-save'
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Address'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AddressFormModal

