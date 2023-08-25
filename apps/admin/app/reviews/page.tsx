/* eslint-disable */
"use client"
import Layout from '../../components/layout/layout';
import Header from '../../../../libs/shared/ui/src/components/header/header';
import TableHeader from 'apps/admin/components/table-header/table-header';
import rows from "../../public/data/Table/review.json"
import styles from './page.module.css';
import Link from 'next/link';
import { API } from 'aws-amplify';
import {useEffect} from 'react'

export const searchOrders = /* GraphQL */ `
  query SearchOrders(
    $limit: Int
    $from: Int
  ) {
    searchOrders(
      limit: $limit
      from: $from
    ) {
      items {
        id
        buyer {
          name
        }
        orderDate
        orderStatus
        total
      }
      total
    }
  }
`;

/* eslint-disable-next-line */
export interface ReviewsProps { }

export function Reviews(props: ReviewsProps) {
  const column = ['Product Name', 'Category', 'Comment', 'Rating', 'Created At', "Status", ""];
  const options = ["Active", "Deactive", "On Hold"]

  useEffect(() =>{
    fetchOrders()    
  },[])

  const fetchOrders = async() =>{
    try {
      const orders = await API.graphql({
        query: searchOrders,
      })
      console.log("orders", orders)
      
    } catch (error) {
        console.log("error", error)
    }
  }
  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Reviews' />
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            {/* card */}
            <div className="card h-100 card-lg">
              <TableHeader statusOptions={options} searchPlaceholder='Search Reviews' />
              {/* card body */}
              <div className="card-body p-0">
                {/* table */}
                <div className="table-responsive">
                  <table className="table table-centered table-hover table-borderless mb-0 table-with-checkbox text-nowrap">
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
                        rows.map((row) => (
                          <>
                            <tr>
                              <td><a href="#" className="text-reset">{row.product}</a></td>
                              <td><a href="#" className="text-reset">{row.category}</a></td>
                              <td>{row.comment}</td>
                              <td>
                              {Array.from({ length: row.rating }, (_, index) => (
                                  <span><i className="bi bi-star-fill text-warning" /></span>
                              ))                              
                              }
                              </td>
                              <td>{row.date}</td>
                              <td><span className={row.statusClass}>{row.status}</span></td>
                            </tr>
                          </>

                        ))
                      }
                    </tbody>
                  </table>
                </div>
                <div className="border-top d-md-flex justify-content-between align-items-center p-6">
                  <span>Showing 1 to 8 of 12 entries</span>
                  <nav className="mt-2 mt-md-0">
                    <ul className="pagination mb-0 ">
                      <li className="page-item disabled"><a className="page-link " href="#!">Previous</a></li>
                      <li className="page-item"><a className="page-link active" href="#!">1</a></li>
                      <li className="page-item"><a className="page-link" href="#!">2</a></li>
                      <li className="page-item"><a className="page-link" href="#!">3</a></li>
                      <li className="page-item"><a className="page-link" href="#!">Next</a></li>
                    </ul>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Reviews;
