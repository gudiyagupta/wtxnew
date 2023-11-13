'use client'
import AdminLayout from "apps/seller/components/admin-layout/admin-layout"
import { useEffect, useState } from "react"
import { useGlobalContext } from "../../context/store"
import { API } from "aws-amplify";
import { GraphQLQuery } from "@aws-amplify/api";
import { Modal } from 'react-bootstrap';
import StarRatings from 'react-star-ratings';
import AdminPageHeader from './../../../../../libs/shared/ui/src/lib/admin-page-header/admin-page-header';

const ReviewPageLayout = () => {
    const { presentSeller } = useGlobalContext()

    const [modal, showModal] = useState<boolean>(false)
    const [nextArr, setNextArr] = useState<string[]>([])
    const [feedback, setFeedback] = useState<any>()
    const [productDetails, setProductDetails] = useState<any>([])
    const [modalProductName, setModalProductName] = useState<string>('')

    useEffect(() => {
        handleGetFeedback(null, true)
    }, [])

    const handleGetFeedback = async (token: string | null, prev: boolean) => {
        try {
            const feedBack = await API.graphql<GraphQLQuery<any>>({
                query: customSearchProducts,
                variables: {
                    filter: { sellerId: { eq: presentSeller?.id } },
                    sort: { direction: 'desc', field: 'createdAt' },
                    limit: 7,
                    nextToken: token
                }
            })
            if (feedBack?.data?.searchProducts?.items?.length) {
                if (feedBack?.data?.searchProducts?.nextToken && prev) {
                    let newFeedback = feedBack?.data?.searchProducts?.nextToken
                    setNextArr((prev: string[]) => ([...prev, newFeedback]))
                }
                setFeedback(feedBack?.data?.searchProducts?.items)
            }
        } catch (err) {
            console.log(err)
        }
    }

    const nextPage = () => {
        if (nextArr[nextArr.length - 1] !== null) {
            handleGetFeedback(nextArr[nextArr.length - 1], true)
        }
    }

    const prevPage = () => {
        if (nextArr.length <= 3) {
            handleGetFeedback(null, false)
            if (nextArr.length === 3) {
                setNextArr(nextArr.slice(0, -1))
            }
        } else {
            handleGetFeedback(nextArr[nextArr.length - 3], false)
            setNextArr(nextArr.slice(0, -1))
        }
    }

    const handleGetProductFeedback = (data: any) => {
        setProductDetails([])
        data?.feedbacks?.items?.forEach((feedback: any) => {
            if (feedback?.isVerified === true) {
                setProductDetails((prev: any) => ([...prev, feedback]))
            }
        })
        setModalProductName(data?.name || '')
        showModal(true)
    }

    return (
        <AdminLayout>
            <AdminPageHeader name='Ratings & Reviews' />

            <div className={'container p-0 m-0'}>
                <div className="row ">
                    <div className="col-xl-12 col-12 mb-5">
                        <div className="card h-100 card-lg">
                            <div className="px-6 py-6 ">
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table table-centered table-hover text-nowrap table-borderless mb-0">
                                            <thead className="bg-light">
                                                <tr>
                                                    <th>Image</th>
                                                    <th>Product Name</th>
                                                    <th className='text-center'>Status</th>
                                                    <th className='text-center'>Average Rating</th>
                                                    <th className='text-center'>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {
                                                    feedback?.map((data: any, index: number) => (
                                                        <tr key={index} className="cursor-pointer">
                                                            <td><img src={data?.image ? data?.image : ''} className="icon-shape icon-md" /></td>
                                                            <td>{data?.name}</td>
                                                            <td className='text-center'>
                                                                {data?.active ? <span className='text-success'>Active</span> : <span className='text-danger'>Deactive</span>}
                                                            </td>
                                                            <td className='text-center'>
                                                                <StarRatings rating={data?.rating || 0} starRatedColor='#FFCD3C' starDimension='14px' starSpacing='1px' />
                                                            </td>
                                                            <td className='text-center'>
                                                                <div className="dropdown">
                                                                    <a className="text-reset" data-bs-toggle="dropdown" aria-expanded="false" onClick={() => handleGetProductFeedback(data)}>
                                                                        <i className="bi bi-eye" />
                                                                    </a>
                                                                    <ul className="dropdown-menu" >
                                                                        <li className="dropdown-item"><i className="bi bi-eye me-3" />View</li>
                                                                    </ul>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))
                                                }
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                                    <nav className="mt-2 mt-md-0">
                                        <ul className="pagination mb-0 ">
                                            <li onClick={prevPage} className={`btn btn-primary`}><a className="text-light">Previous</a></li>
                                            <li onClick={nextPage} className={`btn btn-primary ms-2`}><a className="text-light">Next</a></li>
                                        </ul>
                                    </nav>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Modal show={modal}>
                <Modal.Header>
                    <h2>{modalProductName}</h2>
                </Modal.Header>
                {
                    productDetails?.length ? productDetails?.map((data: any, index: number) => (
                        <div key={index}>
                            {data?.isVerified &&
                                <>
                                    <section className='p-3'>
                                        <p className='m-0'>{data?.buyerUser?.buyer?.name}</p>
                                        <p className='my-1'>{data?.comment}</p>
                                        <StarRatings rating={data?.rating || 0} starRatedColor='#FFCD3C' starDimension='14px' starSpacing='1px' />
                                    </section>
                                    <hr className='p-0 m-0' />
                                </>
                            }
                        </div>
                    )) : <p className='text-center m-1 fs-5'>No Ratings</p>
                }
                <Modal.Footer>
                    <button onClick={() => { showModal(false); }}
                        className="btn bg-primary text-white">
                        Close
                    </button>
                </Modal.Footer>
            </Modal>
        </AdminLayout>
    )
}

export default ReviewPageLayout

const customSearchProducts = /* GraphQL */ `
  query SearchProducts(
    $filter: SearchableProductFilterInput
    $sort: [SearchableProductSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableProductAggregationInput]
  ) {
    searchProducts(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        name
        description
        image
        images
        documents
        listPrice
        unitPrice
        tierPrice
        unitType
        taxCategoryId
        attributes
        weight
        active
        verified
        taxExempt
        keywords
        leadTime
        rating
        stock
        sellerId
        productCategoryId
        productSubCategoryId
          feedbacks {
        items {
          id
          comment
          createdAt
          rating
          productId
          updatedAt
          media
          isVerified
          product {
            name
          }
          buyerUser {
            buyer {
              name
              email
            }
          }
        }
      }
        __typename
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
              __typename
            }
          }
        }
        __typename
      }
      __typename
    }
  }
`;