/* eslint-disable */
"use client"
import styles from './page.module.css';
import Header from '../../../../libs/shared/ui/src/components/header/header'
import Layout from '../../components/layout/layout';
import TableHeader from 'apps/admin/components/table-header/table-header';
import Link from 'next/link';
import rows from "../../public/data/Table/buyers.json";
import { useEffect, useState } from "react";
import { API, Amplify } from 'aws-amplify';
import awsExports from '../../../../src/aws-exports';
import Image from "next/image";
import noimage from '../../../../libs/shared/noimage.jpg'
import moment from 'moment';


export interface CustomersProps { }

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


export function Customers(props: CustomersProps) {
  const column = ['Image', 'Name', 'Email', 'Phone Number', 'Status', 'Registered On'];
  const options = ["Active", "Deactive", "On Hold"]

  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [totalBuyers, setTotalBuyers] = useState(0);
  const [buyers, setBuyers] = useState<any>()

  useEffect(() => {
    Amplify.configure(awsExports);
    fetchCustomer();
  }, [])

  useEffect(() => {
    fetchCustomer()
  }, [from])

  const fetchCustomer = async () => {
    try {
      const res: any = await API.graphql({
        query: searchBuyers,
        variables: { limit, from }
      })

      res.data?.searchBuyers?.items.forEach((item:any) => {
        if(item?.createdAt){
          item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
        }
      })
      
      setBuyers(res.data.searchBuyers.items);
      setTotalBuyers(res.data.searchBuyers.total)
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
                        <th>
                          <div className="form-check">
                            <input className="form-check-input" type="checkbox" id="checkAll" />
                            <label className="form-check-label" htmlFor="checkAll"></label>
                          </div>
                        </th>
                        {column.map((column) => (
                          <th key={column}>
                            {column}
                          </th>))}
                      </tr>
                    </thead>
                    <tbody>
                      {
                        buyers?.map((buyer: any) => (
                          <>
                            <tr>
                              <td>
                                <div className="form-check">
                                  <input className="form-check-input" type="checkbox" id="productOne" />
                                  <label className="form-check-label" htmlFor="productOne">
                                  </label>
                                </div>
                              </td>
                              <td>
                                {buyer.image ? <Image src={buyer.image} width={40} height={40} alt="Seller Image" /> : <Image src={noimage.src} width={40} height={40} alt="Seller Image" />}
                              </td>
                              <td>{buyer.name}</td>
                              <td>{buyer.email}</td>
                              <td>{buyer.phone}</td>
                              <td>
                                <span className={buyer.statusClass}>{buyer.status}</span>
                              </td>
                              <td>{buyer.createdAt}</td>
                            </tr>
                          </>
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
