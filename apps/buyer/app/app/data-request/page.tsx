"use client"
import RequestData from 'apps/buyer/components/modal/gdpr/RequestYourData';
import { Metadata } from 'next';


export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Request Your Data`,
  };
}

const page = () => {
  return <RequestData />;
};

export default page;
