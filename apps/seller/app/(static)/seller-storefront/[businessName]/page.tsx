'use client'
import SellerProfile from './Profile';
import { ThemeProvider } from '../theme-context';
import '../seller-storefront.tailwind.min.css';

export default function Page() {
  return (
    <ThemeProvider>
      <SellerProfile />
    </ThemeProvider>
  );
}