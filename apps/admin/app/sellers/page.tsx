import styles from './page.module.css';

/* eslint-disable-next-line */
export interface SellersProps {}

export function Sellers(props: SellersProps) {
  return (
    <div className={styles['container']}>
      <h1>Welcome to Sellers!</h1>
    </div>
  );
}

export default Sellers;
