'use client'

import React from 'react'
import styles from './package-dimensions-form.module.css'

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

export interface PackageDimensionsFormProps {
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
  tooltipContent?: React.ReactNode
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
  tooltipContent,
}) => {
  const fk = (apiKey: string) => (FIELD_KEY_MAP[apiKey] || apiKey) as keyof Package

  return (
    <div className={`${styles.rfqFormField} ${styles.packageDimensionsForm}`}>
      <div className={styles.sectionHeading}>
        <div className={styles.packageHeadingLeft}>
          <h5 className={styles.packageHeadingTitle}>Package Dimensions &amp; Weight</h5>
          {tooltipContent && <span className={styles.packageTooltipWrap}>{tooltipContent}</span>}
        </div>
        {orderDropdown && (
          <div className={styles.packageOrderDropdownWrap}>{orderDropdown}</div>
        )}
      </div>

      {error && (
        <div className={`${styles.rfqErrorMessage} mb-3`}>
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
          <div key={pkg.id} className={styles.pkgCard}>
            {/* Card Header */}
            <div className={styles.pkgCardHeader}>
              <div className={styles.pkgCardHeaderLeft}>
                <span className={styles.pkgCardIndex}>{index + 1}</span>
                <span className={styles.pkgCardTitle}>Package {index + 1}</span>
              </div>
              <button
                type='button'
                className={styles.pkgRemoveBtn}
                onClick={() => onRemove(index)}
                disabled={packages.length <= 1}
                aria-label={`Remove package ${index + 1}`}
              >
                <i className='bi bi-x'></i>
              </button>
            </div>

            <div className={styles.pkgCardBody}>
              {/* Package Type selector */}
              <div className={styles.pkgTypeField}>
                <label className={styles.pkgFieldLabel}>
                  Package Type <span className='text-danger'>*</span>
                </label>
                <div className={styles.pkgSelectWrap}>
                  <select
                    className={[styles.pkgSelect, packageErrors[index]?.packageTypeId ? styles.pkgSelectError : ''].filter(Boolean).join(' ')}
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
                  <i className={`bi bi-chevron-down ${styles.pkgSelectIcon}`}></i>
                </div>
                {packageErrors[index]?.packageTypeId && (
                  <span className={styles.pkgFieldErrorMsg}>{packageErrors[index].packageTypeId}</span>
                )}
              </div>

              {/* Dynamic fields or hint */}
              {!pkg.packageTypeId ? (
                <div className={styles.pkgTypeHint}>
                  <i className='bi bi-info-circle'></i>
                  <span>Select a package type to see dimension fields.</span>
                </div>
              ) : (
                <div className={styles.pkgFieldsRow}>
                  {/* Dimension group */}
                  {dimensionFields.length > 0 && (
                    <div className={styles.pkgFieldGroup}>
                      <span className={styles.pkgGroupLabel}>Dimensions</span>
                      <div className={[styles.pkgInputGroup, hasDimErrors ? styles.pkgInputGroupError : ''].filter(Boolean).join(' ')}>
                        {dimensionFields.map((field, fi) => {
                          if (field.fieldType === 'dropdown' && field.options) {
                            const val = (pkg[fk(field.key)] as string) || field.options[0] || ''
                            return (
                              <div key={field.key} className={styles.pkgUnitWrap}>
                                <select
                                  className={styles.pkgUnitSelect}
                                  value={val}
                                  onChange={e => onChange(index, fk(field.key), e.target.value)}
                                >
                                  {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                </select>
                                <i className={`bi bi-chevron-down ${styles.pkgUnitIcon}`}></i>
                              </div>
                            )
                          }
                          if (field.fieldType === 'number') {
                            const val = (pkg[fk(field.key)] as string) || ''
                            const hasErr = !!packageErrors[index]?.[fk(field.key)]
                            return (
                              <React.Fragment key={field.key}>
                                {fi > 0 && <div className={styles.pkgDivider} />}
                                <input
                                  type='number'
                                  className={[styles.pkgNumInput, hasErr ? styles.pkgNumInputError : ''].filter(Boolean).join(' ')}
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
                    <div className={styles.pkgFieldGroup}>
                      <span className={styles.pkgGroupLabel}>Weight</span>
                      <div className={[styles.pkgInputGroup, hasWtErrors ? styles.pkgInputGroupError : ''].filter(Boolean).join(' ')}>
                        {weightFields.map((field, fi) => {
                          if (field.fieldType === 'dropdown' && field.options) {
                            const val = (pkg[fk(field.key)] as string) || field.options[0] || ''
                            return (
                              <div key={field.key} className={styles.pkgUnitWrap}>
                                <select
                                  className={styles.pkgUnitSelect}
                                  value={val}
                                  onChange={e => onChange(index, fk(field.key), e.target.value)}
                                >
                                  {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                </select>
                                <i className={`bi bi-chevron-down ${styles.pkgUnitIcon}`}></i>
                              </div>
                            )
                          }
                          if (field.fieldType === 'number') {
                            const val = (pkg[fk(field.key)] as string) || ''
                            const hasErr = !!packageErrors[index]?.[fk(field.key)]
                            return (
                              <React.Fragment key={field.key}>
                                {fi > 0 && <div className={styles.pkgDivider} />}
                                <input
                                  type='number'
                                  className={[styles.pkgNumInput, hasErr ? styles.pkgNumInputError : ''].filter(Boolean).join(' ')}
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
                <div className={styles.pkgErrors}>
                  {packageType.fields.map(field => {
                    const pk = fk(field.key)
                    const err = packageErrors[index]?.[pk]
                    if (!err) return null
                    return (
                      <div key={field.key} className={styles.rfqErrorMessage}>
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

      <button type='button' className={styles.packageAddButton} onClick={onAdd}>
        + Add another package
      </button>
    </div>
  )
}

export default PackageDimensionsForm
