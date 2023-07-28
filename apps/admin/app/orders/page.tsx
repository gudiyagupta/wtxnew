/* eslint-disable */
import styles from './page.module.css';


export interface OrdersProps {}

export function Orders(props: OrdersProps) {
  return (
    <div className={styles['container']}>
      <h1>Welcome to Orders!</h1>
    </div>
  );
}

export default Orders;
