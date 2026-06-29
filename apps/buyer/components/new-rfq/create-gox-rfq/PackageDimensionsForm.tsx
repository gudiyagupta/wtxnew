'use client'

// Re-export the shared generic component so existing imports keep working.
// The shared lib uses named exports (not default), so alias the named export as default.
export { PackageDimensionsForm as default, FIELD_KEY_MAP } from '@wtx/shared/ui'

export type {
  GoxPackage as Package,
  PackageType,
  PackageTypeField,
  PackageDimensionsFormProps,
} from '@wtx/shared/ui'
