'use client';

import { OrderDetailsContent } from '../../active-order/[id]/OrderDetailsContent';
import styles from './page.module.css';

interface CancelDisputeOrderDetailsPageProps {
  params: { id: string };
}

export default function CancelDisputeOrderDetailsPage({ params }: CancelDisputeOrderDetailsPageProps) {
  return (
    <div className={styles.wrapper}>
      <OrderDetailsContent params={params} hideWorkflowSection={true} />
    </div>
  );
}
