'use client'

import React from 'react'

export const FIELD_KEY_MAP: Record<string, string> = {
  weightPerItem: 'weight',
  itemCount: 'numberOfBoxes',
}

const DIMENSION_KEYS = new Set(['dimensionUnit', 'length', 'width', 'height', 'diameter'])
const WEIGHT_KEYS = new Set(['weightUnit', 'weightPerItem', 'itemCount'])

export interface PackageTypeField {
  key: string
  label: string
  fieldType: 'dropdown' | 'number'
  required: boolean
  options: string[] | null
}

export interface PackageType {
  id: string
  name: string
  label: string
  fields: PackageTypeField[]
  isActive: boolean
}

export interface Package {
  id: number
  packageTypeId: string
  packageTypeName: string
  dimensionUnit: string
  length: string
  width: string
  height: string
  diameter: string
  weightUnit: string
  weight: string
  numberOfBoxes: string
}

interface PackageDimensionsFormProps {
  packages: Package[]
  packageTypes: PackageType[]
  packageTypesLoading?: boolean
  onChange: (index: number, field: keyof Package, value: string) => void
  onTypeChange: (index: number, packageTypeId: string, packageTypeName: string) => void
  onAdd: () => void
  onRemove: (index: number) => void
  error?: string
  packageErrors?: Record<number, Partial<Record<keyof Package, string>>>
  orderDropdown?: React.ReactNode
}

const PackageDimensionsForm: React.FC<PackageDimensionsFormProps> = ({
  packages,
  packageTypes,
  packageTypesLoading = false,
  onChange,
  onTypeChange,
  onAdd,
  onRemove,
  error,
  packageErrors = {},
  orderDropdown,
}) => {
  const fk = (apiKey: string) => (FIELD_KEY_MAP[apiKey] || apiKey) as keyof Package

  return (
    <div className='rfq-form-field package-dimensions-form'>
      <div className='create-gox-card-heading mb-4 d-flex align-items-center package-heading-row'>
        <h5 className='mb-0 package-heading-title'>Package Dimensions & Weight</h5>
        {orderDropdown && (
          <div className='package-order-dropdown-wrap'>{orderDropdown}</div>
        )}
      </div>

      {error && (
        <div className='rfq-error-message mb-3'>
          <i className='bi bi-exclamation-triangle-fill'></i>
          <span>{error}</span>
        </div>
      )}

      {packages.map((pkg, index) => {
        const packageType = packageTypes.find(t => t.id === pkg.packageTypeId)
        const dimensionFields = packageType?.fields.filter(f => DIMENSION_KEYS.has(f.key)) ?? []
        const weightFields = packageType?.fields.filter(f => WEIGHT_KEYS.has(f.key)) ?? []
        const hasDimErrors = dimensionFields.some(f => !!packageErrors[index]?.[fk(f.key)])
        const hasWtErrors = weightFields.some(f => !!packageErrors[index]?.[fk(f.key)])

        return (
          <div key={pkg.id} className='pkg-card'>
            {/* Card Header */}
            <div className='pkg-card-header'>
              <div className='pkg-card-header-left'>
                <span className='pkg-card-index'>{index + 1}</span>
                <span className='pkg-card-title'>Package {index + 1}</span>
              </div>
              <button
                type='button'
                className='pkg-remove-btn'
                onClick={() => onRemove(index)}
                disabled={packages.length <= 1}
                aria-label={`Remove package ${index + 1}`}
              >
                <i className='bi bi-x'></i>
              </button>
            </div>

            <div className='pkg-card-body'>
              {/* Package Type selector */}
              <div className='pkg-type-field'>
                <label className='pkg-field-label'>
                  Package Type <span className='text-danger'>*</span>
                </label>
                <div className='pkg-select-wrap'>
                  <select
                    className={`pkg-select${packageErrors[index]?.packageTypeId ? ' pkg-select-error' : ''}`}
                    value={pkg.packageTypeId}
                    onChange={e => {
                      const selected = packageTypes.find(t => t.id === e.target.value)
                      onTypeChange(index, selected?.id ?? '', selected?.name ?? '')
                    }}
                    disabled={packageTypesLoading}
                  >
                    <option value=''>Select package type</option>
                    {packageTypes.map(pt => (
                      <option key={pt.id} value={pt.id}>{pt.label}</option>
                    ))}
                  </select>
                  <i className='bi bi-chevron-down pkg-select-icon'></i>
                </div>
                {packageErrors[index]?.packageTypeId && (
                  <span className='pkg-field-error-msg'>{packageErrors[index].packageTypeId}</span>
                )}
              </div>

              {/* Dynamic fields or hint */}
              {!pkg.packageTypeId ? (
                <div className='pkg-type-hint'>
                  <i className='bi bi-info-circle'></i>
                  <span>Select a package type to see dimension fields.</span>
                </div>
              ) : (
                <div className='pkg-fields-row'>
                  {/* Dimension group */}
                  {dimensionFields.length > 0 && (
                    <div className='pkg-field-group'>
                      <span className='pkg-group-label'>Dimensions</span>
                      <div className={`pkg-input-group${hasDimErrors ? ' pkg-input-group-error' : ''}`}>
                        {dimensionFields.map((field, fi) => {
                          if (field.fieldType === 'dropdown' && field.options) {
                            const val = (pkg[fk(field.key)] as string) || field.options[0] || ''
                            return (
                              <div key={field.key} className='pkg-unit-wrap'>
                                <select
                                  className='pkg-unit-select'
                                  value={val}
                                  onChange={e => onChange(index, fk(field.key), e.target.value)}
                                >
                                  {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                </select>
                                <i className='bi bi-chevron-down pkg-unit-icon'></i>
                              </div>
                            )
                          }
                          if (field.fieldType === 'number') {
                            const val = (pkg[fk(field.key)] as string) || ''
                            const hasErr = !!packageErrors[index]?.[fk(field.key)]
                            return (
                              <React.Fragment key={field.key}>
                                {fi > 0 && <div className='pkg-divider' />}
                                <input
                                  type='number'
                                  className={`pkg-num-input${hasErr ? ' pkg-num-input-error' : ''}`}
                                  placeholder={field.label}
                                  value={val}
                                  onChange={e => onChange(index, fk(field.key), e.target.value)}
                                  min={0}
                                />
                              </React.Fragment>
                            )
                          }
                          return null
                        })}
                      </div>
                    </div>
                  )}

                  {/* Weight group */}
                  {weightFields.length > 0 && (
                    <div className='pkg-field-group'>
                      <span className='pkg-group-label'>Weight</span>
                      <div className={`pkg-input-group${hasWtErrors ? ' pkg-input-group-error' : ''}`}>
                        {weightFields.map((field, fi) => {
                          if (field.fieldType === 'dropdown' && field.options) {
                            const val = (pkg[fk(field.key)] as string) || field.options[0] || ''
                            return (
                              <div key={field.key} className='pkg-unit-wrap'>
                                <select
                                  className='pkg-unit-select'
                                  value={val}
                                  onChange={e => onChange(index, fk(field.key), e.target.value)}
                                >
                                  {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                </select>
                                <i className='bi bi-chevron-down pkg-unit-icon'></i>
                              </div>
                            )
                          }
                          if (field.fieldType === 'number') {
                            const val = (pkg[fk(field.key)] as string) || ''
                            const hasErr = !!packageErrors[index]?.[fk(field.key)]
                            return (
                              <React.Fragment key={field.key}>
                                {fi > 0 && <div className='pkg-divider' />}
                                <input
                                  type='number'
                                  className={`pkg-num-input${hasErr ? ' pkg-num-input-error' : ''}`}
                                  placeholder={field.label}
                                  value={val}
                                  onChange={e => onChange(index, fk(field.key), e.target.value)}
                                  min={0}
                                />
                              </React.Fragment>
                            )
                          }
                          return null
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Field-level errors */}
              {packageType && (
                <div className='pkg-errors'>
                  {packageType.fields.map(field => {
                    const pk = fk(field.key)
                    const err = packageErrors[index]?.[pk]
                    if (!err) return null
                    return (
                      <div key={field.key} className='rfq-error-message'>
                        <i className='bi bi-exclamation-triangle-fill'></i>
                        <span>{err}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )
      })}

      <button type='button' className='package-add-button' onClick={onAdd}>
        + Add another package
      </button>
    </div>
  )
}

export default PackageDimensionsForm
