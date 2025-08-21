'use client'
import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import SellerProfile from './Profile';
import { ThemeProvider } from '../theme-context';
import '../seller-storefront.tailwind.min.css';

export const metadata: Metadata = {
  title: `Store Front - ${PAGE_TITLE}`,
  description: '',
};

export default function Page() {
  return (
    <ThemeProvider>
      <SellerProfile />
    </ThemeProvider>
  );
}