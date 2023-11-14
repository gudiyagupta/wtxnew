import AdminLayout from 'apps/seller/components/admin-layout/admin-layout'
import React from 'react'
import EditSeller from './EditSeller'
import { AdminPageHeader } from '@wtx/shared/ui'

export default function page() {
  return (
    <>
        <AdminPageHeader name="Edit Seller Profile"/>
        <EditSeller/>
    </>
  )
}