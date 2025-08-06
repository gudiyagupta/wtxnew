"use client"
import RequestData from 'apps/buyer/components/modal/gdpr/RequestYourData';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: `Request Your Data`,
  description: '',
};


const page = () => {
  return <RequestData />;
};

export default page;
