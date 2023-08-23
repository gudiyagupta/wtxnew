/* eslint-disable*/
import Layout from 'apps/seller/components/layout/layout';
import Header from '../../../../libs/shared/ui/src/components/header/header'
import styles from './page.module.css';


export interface ProductsProps {}

export function Products(props: ProductsProps) {
  return (
    <Layout>
<Header heading='Products' btnName='Add Product' btnClass='primary'></Header>
    </Layout>
  );
}

export default Products;
