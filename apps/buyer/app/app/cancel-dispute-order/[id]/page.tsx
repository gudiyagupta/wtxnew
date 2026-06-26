'use client';

import OrderDetailsPage from '../../active-order/[id]/page';
import styles from './page.module.css';

interface CancelDisputeOrderDetailsPageProps {
  params: { id: string };
}

export default function CancelDisputeOrderDetailsPage({ params }: CancelDisputeOrderDetailsPageProps) {
  return (
    <div className={styles.wrapper}>
      <OrderDetailsPage params={params} hideWorkflowSection={true} />
    </div>
  );
}
