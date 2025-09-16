'use client'
import StorefrontCustomizer from './Customize';
import { ThemeProvider } from '../theme-context';
import '../storefront.tailwind.min.css';

export default function Page() {
  return (
    <ThemeProvider>
    <StorefrontCustomizer/>
    </ThemeProvider>
  );
}