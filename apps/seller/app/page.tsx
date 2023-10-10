'use client'

import PublicLayout from '../components/public-layout/public-layout';

export default async function Index() {
  console.log('Index')
  return (
    <PublicLayout>
      <div>
        Content
      </div>
    </PublicLayout>
  );
}