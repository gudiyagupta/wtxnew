import styles from './page.module.css';

/* eslint-disable-next-line */
export interface ProductManagementProps {}

export function ProductManagement(props: ProductManagementProps) {
  return (
    <div className={styles['container']}>
      <h1>Welcome to ProductManagement!</h1>
    </div>
  );
}

export default ProductManagement;
