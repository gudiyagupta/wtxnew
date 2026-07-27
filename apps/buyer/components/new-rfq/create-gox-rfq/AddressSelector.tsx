'use client'

import React, { useState, useRef, useEffect } from 'react'

export interface Address {
  id: string
  title?: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  country: string
  zipCode: string
  phone?: string
  email?: string
  contactName?: string
  contactPhone?: string
  addressLableName?: string
  isDefault?: boolean
  latitude?: number | null
  longitude?: number | null
}

interface AddressSelectorProps {
  addresses: Address[]
  selectedAddress: string | null
  onSelect: (addressId: string) => void
  onAddNew: () => void
  label?: string
  radioGroupName?: string
  error?: string
  loading?: boolean
  onRemoveAddress?: (addressId: string) => void
  showMyAddressButton?: boolean
  onMyAddressClick?: () => void
}

const AddressSelector: React.FC<AddressSelectorProps> = ({
  addresses,
  selectedAddress,
  onSelect,
  onAddNew,
  label,
  radioGroupName,
  error,
  loading = false,
  onRemoveAddress,
  showMyAddressButton = false,
  onMyAddressClick
}) => {
  const [showMyAddressDropdown, setShowMyAddressDropdown] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

  const filteredAddresses = addresses.filter(
    address =>
      address.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      address.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      address.addressLine1?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowMyAddressDropdown(false)
      }
    }

    if (showMyAddressDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showMyAddressDropdown])

  const handleSelectAddress = (address: Address) => {
    onSelect(address.id)
    setShowMyAddressDropdown(false)
  }

  const handleMyAddressClick = () => {
    setShowMyAddressDropdown(false)
    if (onMyAddressClick) {
      onMyAddressClick()
    } else {
      onAddNew()
    }
  }

  const handleRemove = (
    e: React.MouseEvent<HTMLButtonElement>,
    addressId: string
  ) => {
    e.stopPropagation()
    if (onRemoveAddress) {
      onRemoveAddress(addressId)
    }
  }

  return (
    <div className='rfq-form-field address-selector-wrapper'>
      <div className='address-selector-header'>
        {label && (
          <div className='address-selector-label-wrapper'>
            <label className='rfq-field-label address-selector-label'>
              {label}
            </label>
            {showMyAddressButton && (
              <div className='my-address-dropdown-wrapper' ref={dropdownRef}>
                <button
                  type='button'
                  className='my-address-button-inline'
                  onClick={() => setShowMyAddressDropdown(!showMyAddressDropdown)}
                >
                  My Address
                  <i className={`bi bi-chevron-${showMyAddressDropdown ? 'up' : 'down'}`}></i>
                </button>
                {showMyAddressDropdown && (
                  <div className='my-address-dropdown'>
                    <div className='my-address-search'>
                      <i className='bi bi-search'></i>
                      <input
                        type='text'
                        placeholder='Search by Id or Title'
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className='my-address-search-input'
                      />
                    </div>
                    <div className='my-address-list'>
                      {filteredAddresses.length > 0 ? (
                        filteredAddresses.map((address, index) => (
                          <div
                            key={`${address.id}-${index}`}
                            className='my-address-item'
                            onClick={() => handleSelectAddress(address)}
                          >
                            <div className='my-address-item-id'>{address.id}</div>
                            <div className='my-address-item-title'>
                              {address.title || address.addressLine1}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className='my-address-empty'>No addresses found</div>
                      )}
                      <div
                        className='my-address-item my-address-item-footer'
                        onClick={handleMyAddressClick}
                      >
                        My Address
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      {error && (
        <div className='rfq-error-message mb-3'>
          <i className='bi bi-exclamation-triangle-fill'></i>
          <span>{error}</span>
        </div>
      )}
      <div className='address-list'>
        {loading ? (
          <div className='address-empty-state'>
            <p>Loading addresses...</p>
          </div>
        ) : addresses.length > 0 ? (
          addresses.map(address => {
            const contactLine = [
              address.contactName,
              address.contactPhone
            ]
              .filter(Boolean)
              .join(' | ')
            const regionLine = [
              address.city,
              address.state,
              address.country
            ]
              .filter(Boolean)
              .join(', ')

            const radioId = `address-${address.id}`
            return (
              <div
                key={address.id}
                className={`address-card ${
                  selectedAddress === address.id ? 'address-card-selected' : ''
                }`}
                role='button'
                tabIndex={0}
                onClick={() => onSelect(address.id)}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onSelect(address.id)
                  }
                }}
              >
                <label htmlFor={radioId} className='address-content' onClick={(e) => e.stopPropagation()}>
                  {address.addressLableName && (
                    <p className='address-title'>{address.addressLableName}</p>
                  )}
                  <p className='address-line'>
                    {address.addressLine1}
                    {address.addressLine2 ? `, ${address.addressLine2}` : ''}
                  </p>
                  <p className='address-line'>
                    {regionLine}
                    {address.zipCode ? `, ${address.zipCode}` : ''}
                  </p>
                  {contactLine && <p className='address-line'>{contactLine}</p>}
                  {address.email && (
                    <p className='address-line'>{address.email}</p>
                  )}
                  {onRemoveAddress &&
                    !address.id.startsWith('buyer-address-') &&
                    !address.id.startsWith('temp-address-') && (
                      <button
                        type='button'
                        className='address-remove-link'
                        onClick={e => handleRemove(e, address.id)}
                      >
                        Remove
                      </button>
                    )}
                </label>
                <div className='address-radio'>
                  {address.isDefault && (
                    <span className='address-default-badge'>Default Address</span>
                  )}
                  <input
                    type='radio'
                    name={`address-${radioGroupName || label || 'default'}`}
                    id={radioId}
                    checked={selectedAddress === address.id}
                    onChange={() => onSelect(address.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <span></span>
                </div>
              </div>
            )
          })
        ) : (
          <div className='address-empty-state'>
            <p>No addresses added yet.</p>
          </div>
        )}
      </div>
      <button
        type='button'
        className='address-add-button'
        onClick={onAddNew}
      >
        + Add New Address
      </button>
    </div>
  )
}

export default AddressSelector
