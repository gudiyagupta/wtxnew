'use client'

import React, { useState, useEffect, useRef } from 'react'

interface LocationTagsInputProps {
  locations: string[]
  onAdd: (location: string) => void
  onRemove: (index: number) => void
  onSearch?: (query: string) => void
  label?: string
  error?: string
  placeholder?: string
  disabled?: boolean
}

const LocationTagsInput: React.FC<LocationTagsInputProps> = ({
  locations,
  onAdd,
  onRemove,
  onSearch,
  label,
  error,
  placeholder = 'Type a city, state, or country',
  disabled = false
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const locationInputRef = useRef<HTMLInputElement>(null)

  // Initialize Google Places Autocomplete
  useEffect(() => {
    if (!locationInputRef.current) return

    // Wait for Google Maps to load
    const checkGoogle = setInterval(() => {
      if (
        typeof window !== 'undefined' &&
        (window as any).google?.maps?.places
      ) {
        clearInterval(checkGoogle)
        initializeLocationAutocomplete()
      }
    }, 100)

    function initializeLocationAutocomplete() {
      if (!locationInputRef.current) return

      const autocomplete = new (window as any).google.maps.places.Autocomplete(
        locationInputRef.current,
        {
          types: ['(cities)'],
          fields: ['formatted_address', 'name'],
        }
      )

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace()
        if (place) {
          // Use formatted_address or name
          const locationText = place.formatted_address || place.name || ''
          if (locationText) {
            setSearchQuery(locationText)
            // Automatically add the location when selected from autocomplete
            const normalized = locationText.trim()
            if (normalized && !locations.some(
              (loc) => loc.toLowerCase() === normalized.toLowerCase()
            )) {
              onAdd(normalized)
              setSearchQuery('')
            }
          }
        }
      })

      return () => {
        if ((window as any).google?.maps?.event) {
          ;(window as any).google.maps.event.clearInstanceListeners(
            autocomplete
          )
        }
      }
    }

    return () => {
      clearInterval(checkGoogle)
    }
  }, [locations, onAdd])

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value
    setSearchQuery(query)
    if (onSearch) {
      onSearch(query)
    }
  }

  const addLocation = (location: string) => {
    const normalized = location.trim()
    if (!normalized) {
      return
    }
    if (
      locations.some(
        (loc) => loc.toLowerCase() === normalized.toLowerCase()
      )
    ) {
      return
    }
    onAdd(normalized)
    setSearchQuery('')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      e.preventDefault()
      addLocation(searchQuery.trim())
    }
  }

  const handleRemoveLocation = (location: string) => {
    const index = locations.indexOf(location)
    if (index !== -1) {
      onRemove(index)
    }
  }

  return (
    <div className='rfq-form-field location-tags-input'>
      {label && (
        <label className='rfq-field-label' htmlFor='locationInput'>
          {label}
        </label>
      )}
      {error && (
        <div className='rfq-error-message'>
          <i className='bi bi-exclamation-triangle-fill'></i>
          <span>{error}</span>
        </div>
      )}
      <div className='location-input-row' style={{ position: 'relative' }}>
        <i className='bi bi-search location-search-icon'></i>
        <input
          ref={locationInputRef}
          id='locationInput'
          type='text'
          className={`rfq-field-input ${error ? 'rfq-field-error' : ''}`}
          placeholder={placeholder}
          value={searchQuery}
          onChange={handleSearchChange}
          onKeyDown={handleKeyDown}
          style={{ paddingLeft: '38px' }}
          disabled={disabled}
        />
      </div>
      {locations.length > 0 && (
        <div className='location-tag-list'>
          {locations.map((location, index) => (
            <span key={`${location}-${index}`} className='location-tag'>
              <span className='location-tag-text'>{location}</span>
              <button
                type='button'
                className='location-tag-remove'
                onClick={() => handleRemoveLocation(location)}
                aria-label={`Remove ${location}`}
              >
                <i className='bi bi-x'></i>
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export default LocationTagsInput

