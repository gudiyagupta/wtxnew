/* eslint-disable */
"use client"
import styles from './page.module.css';
import Header from '../../../../libs/shared/ui/src/components/header/header'
import Layout from '../../components/layout/layout';
import TableHeader from 'apps/admin/components/table-header/table-header';
import { useEffect, useState } from "react";
import { API, Amplify } from 'aws-amplify';
import awsExports from '../../../../src/aws-exports';
import Image from "next/image";
import noimage from '../../../../libs/shared/noimage.jpg'
import moment from 'moment';
import { GraphQLQuery } from '@aws-amplify/api';

interface CustomersProps { }

const searchBuyers = `
  query SearchBuyers(
    $limit: Int
    $nextToken: String
    $from: Int
  ) {
    searchBuyers(
      limit: $limit
      nextToken: $nextToken
      from: $from
    ) {
      items {
        id
        name
        image
        active
        phone
        email
        createdAt
      }
      total
    }
  }
`;
interface Buyer  {
  id: string,
  name?: string | null,
  image?: string | null,
  active?: boolean | null,
  phone?: string | null,
  email?: string | null,
  createdAt: string,
}

interface SearchBuyersQuery {
  searchBuyers?:  {
    items:  Array< Buyer >,
    total?: number | null,
  } | null,
};

function Customers(props: CustomersProps) {
  const column = ['Image', 'Name', 'Email', 'Phone Number', 'Status', 'Registered On'];
  const options = ["Active", "Deactive", "On Hold"]

  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [totalBuyers, setTotalBuyers] = useState<number>(0); 
  const [buyers, setBuyers] = useState<Array<Buyer>>()

  useEffect(() => {
    Amplify.configure(awsExports);
    fetchCustomer();
  }, [])

  useEffect(() => {
    fetchCustomer()
  }, [from])

  const fetchCustomer = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<SearchBuyersQuery>>({
        query: searchBuyers,
        variables: { limit, from }
      })

      res.data?.searchBuyers?.items.forEach((item:Buyer) => {
        if(item?.createdAt){
          item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
        }
      })
      
      setBuyers(res.data?.searchBuyers?.items ?? []);

      setTotalBuyers(res.data?.searchBuyers?.total ?? 0)
    } catch (error) {
      console.log("error", error)
    }
  }

  const prevPage = () => {
    if (from - limit > 0) {
      setFrom(from - limit)
    } else {
      setFrom(0)
    }
  }

  const nextPage = () => {
    if (from + limit < totalBuyers) {
      setFrom(from + limit)
    }
  }

  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Customer Management' />
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            {/* card */}
            <div className="card h-100 card-lg">
              <TableHeader statusOptions={options} searchPlaceholder='Search Buyers' />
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
                        buyers?.map((buyer: Buyer) => (
              
                            <tr key={buyer.id}>
                              <td>
                                {buyer.image ? <Image src={buyer.image} width={40} height={40} alt="Seller Image" /> : <Image src={noimage.src} width={40} height={40} alt="Seller Image" />}
                              </td>
                              <td>{buyer.name}</td>
                              <td>{buyer.email}</td>
                              <td>{buyer.phone?buyer.phone:<>No Phone Number</>}</td>
                              <td>{buyer.createdAt}</td>
                            </tr>
             
                        ))
                      }
                    </tbody>
                  </table>
                </div>
              </div>
              <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                <span>Showing {from + 1} to {from + limit} of {totalBuyers} entries</span>
                <nav className="mt-2 mt-md-0">
                  <ul className="pagination mb-0 ">
                    <li onClick={prevPage} className={`btn btn-primary ${from - limit < 0 ? "disabled" : ""}`}><a className="text-light">Previous</a></li>
                    <li onClick={nextPage} className={`btn btn-primary ms-2 ${from + limit > totalBuyers ? "disabled" : ""}`}><a className="text-light">Next</a></li>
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

export default Customers;