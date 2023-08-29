/* eslint-disable */
"use client"
import Header from '../../../../libs/shared/ui/src/components/header/header';
import Layout from '../../components/layout/layout';
import TableHeader from 'apps/admin/components/table-header/table-header';
import Link from 'next/link';
import rows from "../../public/data/Table/sellers.json";
import styles from './page.module.css';
import { useEffect, useState } from 'react';
import { API } from 'aws-amplify';
import { Amplify } from 'aws-amplify';
import awsExports from '../../../../src/aws-exports';
import Image from 'next/image';
import noimage from '../../../../libs/shared/noimage.jpg'
import moment from 'moment';

const searchSellersQuery = `
  query SearchSellers(
    $filter: SearchableSellerFilterInput
    $sort: [SearchableSellerSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
  ) {
    searchSellers(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
    ) {
      items {
        id
        name
        image
        active
        email
        createdAt
        phone
      }
      total
    }
  }
`;

interface SellersProps { }
interface Seller {
  id: string
  image?: string | null;
  name?: string;
  email?: string;
  phone?: string;
  createdAt: string;
  active?: boolean | undefined;
  // Add other properties as needed
}

export function Sellers(props: SellersProps) {
  const column = ['Image', 'Name', 'Email', 'Contact no', 'Registered On', 'Status', "Action"];
  const options = ["All","New","Inactive", "Active"]

  const [sellers, setSellers] = useState<Seller[]>()
  const [totalSellers, setTotalSellers] = useState<number>(0)
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);



  useEffect(() =>{
    Amplify.configure(awsExports);
    fetchSellers();
  }, [])


  useEffect(() => {
    fetchSellers()
  }, [from])


  const fetchSellers = async() => {
    try {
      const res:any = await API.graphql({
        query: searchSellersQuery,
        variables: { limit, from }
      })

      res.data?.searchSellers?.items.forEach((item:any) => {
        if(item?.createdAt){
          item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
        }
      })

      setSellers(res?.data?.searchSellers?.items)
      setTotalSellers(res?.data?.searchSellers?.total)
    } catch (error) {
      console.log("error", error)
    }
  }

  const prevPage = () =>{
    if(from - limit > 0){
      setFrom(from - limit)
    }else{
      setFrom(0)
    }
  }

  const nextPage = () =>{
    if(from + limit < totalSellers){
      setFrom(from + limit)
    }
  }

  const sellerStatus : { [key: string]: string } = {
    true: "Active",
    false: "Inactive",
  }

  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Seller Management' activePage='Sellers' btnName='Add Seller' url='/' btnClass='primary' />
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            {/* card */}
            <div className="card h-100 card-lg">
              <TableHeader statusOptions={options} searchPlaceholder='Search Sellers' />
              {/* card body */}
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-centered table-hover text-nowrap table-borderless mb-0 table-with-checkbox">
                    <thead className="bg-light">
                      <tr>
                        {column.map((column) => (
                          <th key={column}>
                            {column}
                          </th>))}
                      </tr>
                    </thead>
                    <tbody>
                      {
                        sellers && sellers.map((rows: Seller) => (
                          <>
                            <tr>
                              <td>
                                {rows.image ? <Image src={rows.image} width={40} height={40} alt="Seller Image"/> : <Image src={noimage.src} width={40} height={40} alt="Seller Image"/>}
                              </td>
                              <td>{rows.name}</td>
                              <td>{rows.email}</td>
                              <td>{rows.phone?rows.phone:<>No Phone Number</>}</td>
                              <td>{rows.createdAt}</td>
                              <td>
                                <span>{rows?.active?.toString() ? sellerStatus?.[rows?.active.toString()] : "New"}</span>
                              </td>
                              <td>
                                <div className="dropdown">
                                  <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                    <i className="feather-icon icon-more-vertical fs-5" />
                                  </a>
                                  <ul className="dropdown-menu">
                                    <li><Link className="dropdown-item" href={`/sellers/${rows?.id}`}><i className="bi bi-eye me-3" />View</Link></li>
                                  </ul>
                                </div>

                              </td>
                            </tr>
                          </>
                        ))
                      }
                    </tbody>
                  </table>
                </div>
              </div>
              <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                <span>Showing {from + 1} to {from+limit} of {totalSellers} entries</span>
                <nav className="mt-2 mt-md-0">
                  <ul className="pagination mb-0 ">
                    <li onClick={prevPage} className={`btn btn-primary ${from - limit < 0 ? "disabled" : ""}`}><a className="text-light">Previous</a></li>
                    <li onClick={nextPage} className={`btn btn-primary ms-2 ${from + limit > totalSellers ? "disabled" : ""}`}><a className="text-light">Next</a></li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Sellers;
