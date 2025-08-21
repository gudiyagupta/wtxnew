'use client'
import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import StorefrontCustomizer from './Customize';
import { ThemeProvider } from '../theme-context';
import '../storefront.tailwind.min.css';

export const metadata: Metadata = {
  title: `Customize Store Front - ${PAGE_TITLE}`,
  description: '',
};

export default function Page() {
  return (
    <ThemeProvider>
    <StorefrontCustomizer/>
    </ThemeProvider>
  );
}