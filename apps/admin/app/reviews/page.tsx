/* eslint-disable */
"use client"
import Layout from '../../components/layout/layout';
import Header from '../../../../libs/shared/ui/src/components/header/header';
import TableHeader from 'apps/admin/components/table-header/table-header';
import rows from "../../public/data/Table/review.json"
import styles from './page.module.css';
import Link from 'next/link';
import { API, Amplify } from 'aws-amplify';
import { useEffect, useState } from 'react'
import awsExports from 'src/aws-exports';
import Image from 'next/image';
import noimage from '../../../../libs/shared/noimage.jpg'
import moment from 'moment';
import { GraphQLQuery } from '@aws-amplify/api';
import React from 'react';


const searchProductFeedbacks = `
  query SearchProductFeedbacks(
    $limit: Int
    $from: Int
  ) {
    searchProductFeedbacks(
      limit: $limit
      from: $from
    ) {
      items {
        comment
        createdAt
        id
        rating
        product {
          image
          name
          productCategory {
            name
          }
        }
      }
      total
    }
  }
`;

interface SearchProductFeedbacksQuery {
  searchProductFeedbacks?:  {
    items:  Array<Review>,
    total?: number | null,
  } | null,
};

interface Review {
  id : string,
  comment : string,
  createdAt: string,
  rating: number
  product :{
    image : string,
    name: string,
    productCategory : {
      name : string
    }
  }
} 

/* eslint-disable-next-line */
export interface ReviewsProps { }

function Reviews(props: ReviewsProps) {
  const column = ['Image', 'Product Name', 'Category', 'Comment', 'Rating', 'Created At', "Action"];
  const options = ["Active", "Deactive", "On Hold"]
  const [limit, setLimit] = useState(10);
  const [from, setFrom] = useState(0);
  const [reviews, setReviews] = useState<Review[]>();
  const [totalReviews, setTotalReviews] = useState<number>(0);

  useEffect(() => {
    Amplify.configure(awsExports);
    fetchReviews()
  }, [])

  useEffect(() => {
    fetchReviews()
  }, [from])


  const fetchReviews = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<SearchProductFeedbacksQuery>>({
        query: searchProductFeedbacks,
        variables: { limit, from }
      })
      res.data?.searchProductFeedbacks?.items.forEach((item:Review) => {
        if(item?.createdAt){
          item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
        }
      })

      setReviews(res.data?.searchProductFeedbacks?.items);
      setTotalReviews(res.data?.searchProductFeedbacks?.total ?? 0)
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
    if (from + limit < totalReviews) {
      setFrom(from + limit)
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
                        reviews && reviews?.map((review: Review) => (
                          <React.Fragment key={review.id}>
                            <tr key={review.id}>
                              <td>
                                {review?.product?.image ? <Image src={review.product.image} width={40} height={40} alt="Product Image" /> : <Image src={noimage.src} width={40} height={40} alt="Product Image" />}
                              </td>
                              <td><a href="#" className="text-reset">{review.product?.name}</a></td>
                              <td><a href="#" className="text-reset">{review.product?.productCategory?.name}</a></td>
                              <td>{review.comment.substr(0, 40)}...</td>
                              <td>
                                {
                                  Array.from({ length: review.rating }, (_, index) => (
                                    <span><i className="bi bi-star-fill text-warning" /></span>
                                  ))
                                }{
                                  Array.from({ length: 5 - review.rating }, (_, index) => (
                                    <span><i className="bi bi-star text-warning" /></span>
                                  ))
                                }
                              </td>
                              <td>{review.createdAt}</td>
                              <td>
                                <div className="dropdown">
                                  <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                    <i className="feather-icon icon-more-vertical fs-5" />
                                  </a>
                                  <ul className="dropdown-menu">
                                    <li className="dropdown-item" data-bs-toggle="modal" data-bs-target={`#${review.id}`}><i className="bi bi-eye me-3" />View</li>
                                  </ul>
                                </div>
                              </td>
                            </tr>
                            {/* DELETE CATEGORY */}
                            <div className="modal fade" id={`${review.id}`} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                              <div className="modal-dialog modal-dialog-centered" role="document">
                                <div className="modal-content">
                                  <div className="modal-body">
                                    <div className="row">
                                      <div className="col-lg-12 col-12 d-flex flex-column justify-content-center">
                                        <div className='d-flex flex-row gap-5 m-5'>
                                          {review?.product?.image ? <Image src={review.product?.image} width={40} height={40} alt="Product Image" /> : <Image src={noimage.src} width={40} height={40} alt="Product Image" />}
                                          <div>
                                            <h6>{review.product?.name}</h6>
                                            <div>
                                              {Array.from({ length: review.rating }, (_, index) => (
                                                <span><i className="bi bi-star-fill text-warning" /></span>
                                              ))
                                              }
                                            </div>
                                          </div>
                                        </div>
                                        <p className='text-wrap'>{review.comment}</p>
                                      </div>
                                    </div>
                                  </div>
                                  <div className='d-flex justify-content-center m-3'>
                                    <button type="button" className="btn btn-danger" data-bs-dismiss="modal">Close</button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </React.Fragment>
                        ))
                      }
                    </tbody>
                  </table>
                </div>
                <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                  <span>Showing {from + 1} to {from + limit} of {totalReviews} entries</span>
                  <nav className="mt-2 mt-md-0">
                    <ul className="pagination mb-0 ">
                      <li onClick={prevPage} className={`btn btn-primary ${from - limit < 0 ? "disabled" : ""}`}><a className="text-light">Previous</a></li>
                      <li onClick={nextPage} className={`btn btn-primary ms-2 ${from + limit > totalReviews ? "disabled" : ""}`}><a className="text-light">Next</a></li>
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
