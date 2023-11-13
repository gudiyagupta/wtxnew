import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import SavingspotLightProducts from './SavingspotLightProducts';

export const metadata: Metadata = {
  title: `Savings Spotlight - ${PAGE_TITLE}`,
  description: '',
};

function SavingsSpotlight() {
  return (
    <SavingspotLightProducts />
  );
}

export default SavingsSpotlight;