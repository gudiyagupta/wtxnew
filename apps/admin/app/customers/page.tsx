import styles from './page.module.css';

/* eslint-disable-next-line */
export interface CustomersProps {}

export function Customers(props: CustomersProps) {
  return (
    <div className={styles['container']}>
      <h1>Welcome to Customers!</h1>
    </div>
  );
}

export default Customers;
