'use client'

import React from 'react'

export interface Package {
  id: number
  dimensionUnit: string
  length: string
  width: string
  height: string
  weightUnit: string
  weight: string
  numberOfBoxes: string
}

interface PackageDimensionsFormProps {
  packages: Package[]
  onChange: (index: number, field: keyof Package, value: string) => void
  onAdd: () => void
  onRemove: (index: number) => void
  error?: string
  packageErrors?: Record<number, Partial<Record<keyof Package, string>>>
  orderDropdown?: React.ReactNode
}

const PackageDimensionsForm: React.FC<PackageDimensionsFormProps> = ({
  packages,
  onChange,
  onAdd,
  onRemove,
  error,
  packageErrors = {},
  orderDropdown
}) => {
  return (
    <div className='rfq-form-field package-dimensions-form'>
      {/* <div className='package-dimensions-header'> */}
        {/* <h6 className='package-dimensions-title'>Package Dimensions & Weight</h6> */}
        <div className='create-gox-card-heading mb-4 d-flex align-items-center package-heading-row'>
          <h5 className='mb-0 package-heading-title'>Package Dimensions & Weight</h5>
          {orderDropdown && (
            <div className='package-order-dropdown-wrap'>
              {orderDropdown}
            </div>
          )}
        </div>
      {/* </div> */}
      {error && (
        <div className='rfq-error-message mb-3'>
          <i className='bi bi-exclamation-triangle-fill'></i>
          <span>{error}</span>
        </div>
      )}
      {packages.map((pkg, index) => (
        <div key={pkg.id} className='package-dimensions-container mb-3'>
          {index > 0 && (
            <div className='d-flex justify-content-between align-items-center mb-3'>
              <h6 className='mb-0'>Package {index + 1}</h6>
              <button
                type='button'
                className='btn btn-sm btn-outline-danger'
                onClick={() => onRemove(index)}
              >
                <i className='bi bi-trash me-1'></i>Remove
              </button>
            </div>
          )}
          <div className='package-dimensions-row'>
            {/* Dimensions Group: Unit + Length + Width + Height */}
            <div className={`package-input-group package-dimensions-group ${packageErrors[index]?.length || packageErrors[index]?.width || packageErrors[index]?.height ? 'package-input-group-error' : ''}`}>
              <div className='package-group-field package-unit-field'>
                <select
                  className='package-unit-select'
                  value={pkg.dimensionUnit}
                  onChange={e => onChange(index, 'dimensionUnit', e.target.value)}
                >
                  <option value='CM'>CM</option>
                  <option value='IN'>IN</option>
                  <option value='FT'>FT</option>
                </select>
                <i className='bi bi-chevron-down package-dropdown-icon'></i>
              </div>
              <div className='package-group-divider'></div>
              <div className='package-group-field'>
                <input
                  type='text'
                  className={`package-dimension-input ${packageErrors[index]?.length ? 'package-field-error' : ''}`}
                  placeholder='Length'
                  value={pkg.length}
                  onChange={e => onChange(index, 'length', e.target.value)}
                />
              </div>
              <div className='package-group-divider'></div>
              <div className='package-group-field'>
                <input
                  type='text'
                  className={`package-dimension-input ${packageErrors[index]?.width ? 'package-field-error' : ''}`}
                  placeholder='Width'
                  value={pkg.width}
                  onChange={e => onChange(index, 'width', e.target.value)}
                />
              </div>
              <div className='package-group-divider'></div>
              <div className='package-group-field'>
                <input
                  type='text'
                  className={`package-dimension-input ${packageErrors[index]?.height ? 'package-field-error' : ''}`}
                  placeholder='Height'
                  value={pkg.height}
                  onChange={e => onChange(index, 'height', e.target.value)}
                />
              </div>
            </div>

            {/* Weight & Boxes Group: Unit + Weight + No. of Box */}
            <div className={`package-input-group package-weight-group ${packageErrors[index]?.weight || packageErrors[index]?.numberOfBoxes ? 'package-input-group-error' : ''}`}>
              <div className='package-group-field package-unit-field'>
                <select
                  className='package-unit-select'
                  value={pkg.weightUnit}
                  onChange={e => onChange(index, 'weightUnit', e.target.value)}
                >
                  <option value='KG'>KG</option>
                  <option value='LB'>LB</option>
                  <option value='OZ'>OZ</option>
                </select>
                <i className='bi bi-chevron-down package-dropdown-icon'></i>
              </div>
              <div className='package-group-divider'></div>
              <div className='package-group-field'>
                <input
                  type='text'
                  className={`package-weight-input ${packageErrors[index]?.weight ? 'package-field-error' : ''}`}
                  placeholder='Weight'
                  value={pkg.weight}
                  onChange={e => onChange(index, 'weight', e.target.value)}
                />
              </div>
              <div className='package-group-divider'></div>
              <div className='package-group-field'>
                <input
                  type='text'
                  className={`package-box-input ${packageErrors[index]?.numberOfBoxes ? 'package-field-error' : ''}`}
                  placeholder='No. of Box'
                  value={pkg.numberOfBoxes}
                  onChange={e =>
                    onChange(index, 'numberOfBoxes', e.target.value)
                  }
                />
              </div>
            </div>
          </div>
          
          {/* Error messages below the groups */}
          <div className='package-errors-container'>
            {packageErrors[index]?.length && (
              <div className='rfq-error-message'>
                <i className='bi bi-exclamation-triangle-fill'></i>
                <span>{packageErrors[index].length}</span>
              </div>
            )}
            {packageErrors[index]?.width && (
              <div className='rfq-error-message'>
                <i className='bi bi-exclamation-triangle-fill'></i>
                <span>{packageErrors[index].width}</span>
              </div>
            )}
            {packageErrors[index]?.height && (
              <div className='rfq-error-message'>
                <i className='bi bi-exclamation-triangle-fill'></i>
                <span>{packageErrors[index].height}</span>
              </div>
            )}
            {packageErrors[index]?.weight && (
              <div className='rfq-error-message'>
                <i className='bi bi-exclamation-triangle-fill'></i>
                <span>{packageErrors[index].weight}</span>
              </div>
            )}
            {packageErrors[index]?.numberOfBoxes && (
              <div className='rfq-error-message'>
                <i className='bi bi-exclamation-triangle-fill'></i>
                <span>{packageErrors[index].numberOfBoxes}</span>
              </div>
            )}
          </div>
        </div>
      ))}
      <button
        type='button'
        className='package-add-button'
        onClick={onAdd}
      >
        + Add another package
      </button>
    </div>
  )
}

export default PackageDimensionsForm

