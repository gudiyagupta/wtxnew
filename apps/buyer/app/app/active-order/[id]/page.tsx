'use client';

import { OrderDetailsContent } from './OrderDetailsContent';

export default function OrderDetailsPage({ params }: { params: { id: string } }) {
  return <OrderDetailsContent params={params} />;
}
