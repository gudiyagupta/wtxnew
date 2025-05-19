import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import LandingPage from './LandingPage';

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: '',
};

export default async function Index() {
  return (
    <section>
      <LandingPage />
    </section>
  );
}
