  "use client"
  /* eslint-disable */
import Layout from 'apps/admin/components/layout/layout';
import styles from './page.module.css';
import Header from 'apps/admin/components/header/header';
import Link from 'next/link';
import { useState } from 'react';


export interface IdProps { }

export function Id(props: IdProps) {
  const [tab, setTab] = useState();
  return (
    <Layout>
      <Header heading='Seller Name' activePage='Sellers' btnClass='btn-primary' />
      <div className='container'>
        <ul className="nav nav-tabs nav-overflow header-tabs">
          <li className="nav-item">
            <div className="nav-link active" aria-current="page" >Details</div>
          </li>
          <li className="nav-item">
            <div className="nav-link" >Products</div>
          </li>
        </ul>


      </div>
    </Layout>
  );
}

export default Id;
