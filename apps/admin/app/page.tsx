"use client"
import PublicFooter from 'apps/seller/components/public-footer/public-footer';
import AdminHeader from '../components/admin-header/AdminHeader';
import LoginPage from './(auth)/login/page';
/* eslint-disable */

export default async function Index() {

  return (
    <>
      <AdminHeader />
      <LoginPage />
      <PublicFooter/>
    </>
  );
}