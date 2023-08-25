import styles from './page.module.css';

/* eslint-disable-next-line */
export interface ProductsProps {}

export function Products(props: ProductsProps) {
  return (
    <div className={styles['container']}>
      <h1>Post a product here</h1>
    </div>
  );
}

export default Products;
