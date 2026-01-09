'use client'
import { ThemeProvider } from '../theme-context';
import StorefrontCustomizer from './Customize';
import '../seller-storefront.tailwind.min.css';

export default function Page() {
  return (
    <ThemeProvider>
      <div style={{overflow:"hidden"}}>
        <StorefrontCustomizer/>
      </div>
    </ThemeProvider>
  );
}