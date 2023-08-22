import styles from './page.module.css';

/* eslint-disable-next-line */
export interface OrderManagementProps {}

export function OrderManagement(props: OrderManagementProps) {
  return (
    <div className={styles['container']}>
      <h1>Welcome to OrderManagement!</h1>
    </div>
  );
}

export default OrderManagement;
