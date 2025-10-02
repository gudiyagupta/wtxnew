import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import AIManagement from './prompt-setting';

export const metadata: Metadata = {
  title: ``,
  description: '',
};

export default function Page() {
  return (
   <AIManagement/>
  );
}