"use client"
import Layout from 'apps/seller/components/layout/layout';
import { GraphQLQuery } from '@aws-amplify/api';
import Header from 'libs/shared/ui/src/components/header/header';
import { useEffect, useState } from 'react';
import { orderStatusBadge, orderPaymentBadge } from '../../../components/helpers/index'
import { isOwner, isViewer } from 'apps/seller/components/helpers';
import { useRouter } from "next/navigation";
import { API } from 'aws-amplify';

const customSearchOrders = /* GraphQL */ `
  query SearchOrders(
    $filter: SearchableOrderFilterInput
    $sort: [SearchableOrderSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableOrderAggregationInput]
  ) {
    searchOrders(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        code
        items
        rating
        buyerId
        sellerId
        userId
        taxTotal
        deliveryTotal
        subTotal
        total
        pickupAddress
        billingAddress
        deliveryAddress
        orderStatus
        paymentStatus
        changeLog
        shipmentDetails
        payments
        paymentIntentId
        orderDate
        specialInstructions
        deliveryInstructions
        createdAt
        updatedAt
        buyer {
        age
        active
        address
        email
        name
      }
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

/* eslint-disable-next-line */

interface SearchOrdersProps {
  searchOrders: {
    items: {
      id: string | null
      code: string | null
      items: string | null
      rating: number | null
      buyerId: string | null
      sellerId: string | null
      userId: string | null
      taxTotal: number | null
      deliveryTotal: number | null
      subTotal: number | null
      total: number | null
      pickupAddress: string | null
      billingAddress: string | null
      deliveryAddress: string | null
      orderStatus: string | null
      paymentStatus: string | null
      changeLog: string | null
      shipmentDetails: string | null
      payments: string | null
      paymentIntentId: string | null
      orderDate: string | null
      specialInstructions: string | null
      deliveryInstructions: string | null
      buyer: {
        age: number | null
        active: boolean | null
        address: string | null
        email: string | null
        name: string | null
      }
    }[]
    nextToken: string | null
  }
}

interface OrdersProps {
  id: string | null
  code: string | null
  items: string | null
  rating: number | null
  buyerId: string | null
  sellerId: string | null
  userId: string | null
  taxTotal: number | null
  deliveryTotal: number | null
  subTotal: number | null
  total: number | null
  pickupAddress: string | null
  billingAddress: string | null
  deliveryAddress: string | null
  orderStatus: string | null
  paymentStatus: string | null
  changeLog: string | null
  shipmentDetails: string | null
  payments: string | null
  paymentIntentId: string | null
  orderDate: string | null
  specialInstructions: string | null
  deliveryInstructions: string | null
  buyer: {
    age: number | null
    active: boolean | null
    address: string | null
    email: string | null
    name: string | null
  }
}

function Orders() {
  const router = useRouter()
  // const presentSeller: any = JSON.parse(localStorage.getItem('present_seller') || '')
  // const allSellers: any = JSON.parse(localStorage.getItem('all_sellers') || '')

  const [filterArr, setFilterArray] = useState<any>([])
  const [filter, setFilter] = useState<string>('')
  const [orders, setOrders] = useState<any>()
  const [search, setSearch] = useState<string>("");
  const [nextArr, setNextArr] = useState<any>([])

  useEffect(() => {
    handleGetOrders(null, true)
  }, [])

  useEffect(() => {
    if (filter)
      setOrders([])
  }, [filter])

  const handleGetOrders = async (token: string | null, prev: boolean) => {
    try {
      // const ordersData = await API.graphql<GraphQLQuery<SearchOrdersProps>>({
      //   query: customSearchOrders,
      //   variables: {
      //     filter: { sellerId: { eq: presentSeller?.id } },
      //     sort: { direction: 'desc', field: 'createdAt' },
      //     limit: 7,
      //     nextToken: token
      //   }
      // })
      // if (ordersData?.data?.searchOrders?.items?.length) {
      //   if (ordersData?.data?.searchOrders?.nextToken && prev) {
      //     const newOrders = ordersData?.data?.searchOrders?.nextToken
      //     setNextArr((prev: string) => ([...prev, newOrders]))
      //   }
      //   setOrders(ordersData?.data?.searchOrders?.items)
      // }
    } catch (err) {
      console.log(err)
    }
  }

  const nextPage = () => {
    if (!filter) {
      if (nextArr[nextArr.length - 1] !== null) {
        handleGetOrders(nextArr[nextArr.length - 1], true)
      }
    } else {
      if (filterArr[filterArr.length - 1] !== null) {
        handelSearchFilter(search, filter, filterArr[filterArr.length - 1], true)
      }
    }
  }

  const prevPage = () => {
    if (!filter) {
      if (nextArr.length <= 3) {
        handleGetOrders(null, false)
        if (nextArr.length === 3) {
          setNextArr(nextArr.slice(0, -1))
        }
      } else {
        handleGetOrders(nextArr[nextArr.length - 3], false)
        setNextArr(nextArr.slice(0, -1))
      }
    } else {
      if (filterArr.length <= 3) {
        handelSearchFilter(search, filter, null, false)
        if (filterArr.length === 3) {
          setFilterArray(filterArr.slice(0, -1))
        }
      } else {
        handelSearchFilter(search, filter, filterArr[filterArr.length - 3], false)
        setFilterArray(filterArr.slice(0, -1))
      }
    }
  }

  const handelSearchFilter = async (search: string, status: string, token: string | null, prev: boolean) => {
    if (status && search) {
      try {
        // const searchData = await API.graphql<GraphQLQuery<SearchOrdersProps>>({
        //   query: customSearchOrders,
        //   variables: {
        //     filter: { sellerId: { eq: presentSeller?.id }, active: { eq: status }, code: { matchPhrasePrefix: search } },
        //     sort: { direction: 'desc', field: 'createdAt' },
        //     limit: 7,
        //     nextToken: token
        //   }
        // })
        // if (searchData?.data?.searchOrders?.items?.length) {
        //   if (searchData?.data?.searchOrders?.nextToken && prev) {
        //     const newProducts = searchData?.data?.searchOrders?.nextToken
        //     setFilterArray((prev: string) => ([...prev, newProducts]))
        //   }
        //   setOrders(searchData?.data?.searchOrders?.items)
        // }
      } catch (err) {
        console.log(err)
      }
    } else if (status) {
      try {
        // const searchData = await API.graphql<GraphQLQuery<SearchOrdersProps>>({
        //   query: customSearchOrders,
        //   variables: {
        //     filter: { sellerId: { eq: presentSeller?.id }, orderStatus: { eq: status } },
        //     sort: { direction: 'desc', field: 'createdAt' },
        //     limit: 7,
        //     nextToken: token
        //   }
        // })
        // if (searchData?.data?.searchOrders?.items?.length) {
        //   if (searchData?.data?.searchOrders?.nextToken && prev) {
        //     const newProducts = searchData?.data?.searchOrders?.nextToken
        //     setFilterArray((prev: string) => ([...prev, newProducts]))
        //   }
        //   setOrders(searchData?.data?.searchOrders?.items)
        // }
      } catch (err) {
        console.log(err)
      }
    }
    else {
      setSearch('')
      handleGetOrders(nextArr[nextArr.length - 2], false)
    }
  }

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      // setSearch(e.target.value)
      // try {
      //   const searchData = await API.graphql<GraphQLQuery<SearchOrdersProps>>({
      //     query: customSearchOrders,
      //     variables: {
      //       filter: { sellerId: { eq: presentSeller?.id }, code: { matchPhrasePrefix: e.target.value } },
      //       sort: { direction: 'desc', field: 'createdAt' },
      //     }
      //   })
      //   setOrders(searchData?.data?.searchOrders?.items)
      // } catch (err) {
      //   console.log(err)
      // }
    } else {
      setSearch('')
      handleGetOrders(nextArr[nextArr.length - 2], false)
    }
  }

  const handleRowClick = (data: any) => {
    router.push(`/orders/${data?.id}`)
  }

  return (
    <Layout>
      <div className={'container p-0 m-0'}>
        {/* <Header heading='Orders' btnName={isOwner((allSellers?.filter((x: { sellerId: string }) => (x.sellerId === presentSeller?.id))[0]?.role)) ? `Add Product` : ``} btnClass='primary' /> */}
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            <div className="card h-100 card-lg">
              <div className="px-6 py-6 ">
                <div className="d-flex justify-content-between" role="search">
                  <div className="col-lg-4 col-md-6 col-12 mb-2 mb-lg-0">
                    <input className="form-control" type="search" placeholder='Search Order By Order Number' aria-label="Search" value={search} onChange={(e) => { handleSearch(e) }} />
                  </div>
                  <div className='dropdown'>
                    <a className='dropdown-ellipses' role='button' data-bs-toggle='dropdown' aria-haspopup='true' aria-expanded='true'>
                      <button className='btn btn-gray border dropdown-toggle'>{filter ? <>Status: {filter}</> : <>Select Status</>}</button>
                    </a>
                    <div className='dropdown-menu' aria-labelledby='dropdownMenuLink'>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'OPEN', null, true); setFilter('Open') }}>
                        Open
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'READY_FOR_PICKUP', null, true); setFilter('Ready For Pickup') }}>
                        Ready For Pickup
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'IN_TRANSIT', null, true); setFilter('In Transit') }}>
                        In Transit
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'DELIVERED', null, true); setFilter('Delivered') }}>
                        Delivered
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'RETURN_REQUESTED', null, true); setFilter('Return Request') }}>
                        Return Request
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'RETURN_ACCEPTED', null, true); setFilter('Return Accepted') }}>
                        Return Accepted
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'RETURN_REJECTED', null, true); setFilter('Return Rejected') }}>
                        Return Rejected
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'RETURNED', null, true); setFilter('Returned') }}>
                        Returned
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'CLOSED', null, true); setFilter('Closed') }}>
                        Closed
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'CANCELLED', null, true); setFilter('Cancelled') }}>
                        Cancelled
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, '', null, true); setFilter('') }}>
                        Clear Filter
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-centered table-hover text-nowrap table-borderless mb-0">
                    <thead className="bg-light">
                      <tr>
                        <th>Order Number</th>
                        <th>Buyer Name</th>
                        <th className='text-center'>Order Status</th>
                        <th className='text-center'>Payment Status</th>
                        <th className='text-center'>Amount</th>
                        {/* {!isViewer((allSellers?.filter((x: { sellerId: string }) => (x.sellerId === presentSeller?.id))[0]?.role)) &&
                          <th className='text-center'>Actions</th>
                        } */}
                      </tr>
                    </thead>
                    <tbody>
                      {orders?.map((data: OrdersProps, index: number) => (
                        <tr key={index} onClick={() => handleRowClick(data?.id)}>
                          <td><a href="#" className="text-reset">{data.code}</a></td>
                          <td>{data.buyer?.name}</td>
                          <td className='text-center'>
                            <span className={`${data?.orderStatus && orderStatusBadge[data?.orderStatus]?.orderCSS}`}>{data?.orderStatus && orderStatusBadge[data?.orderStatus]?.name}</span>
                          </td>
                          <td className='text-center'>
                            <span className={`${data?.paymentStatus && orderPaymentBadge[data?.paymentStatus]?.orderCSS}`}>{data?.paymentStatus && orderPaymentBadge[data?.paymentStatus]?.name}</span>
                          </td>
                          <td className='text-center'>$ {data?.total ? Number(data?.total)?.toFixed(2) : 0}</td>
                          {/* {!isViewer((allSellers?.filter((x: { sellerId: string }) => (x.sellerId === presentSeller?.id))[0]?.role)) &&
                            <td className='text-center' onClick={(e) => e.stopPropagation()}>
                              <div className="dropdown">
                                <a className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                  <i className="feather-icon icon-more-vertical fs-5" />
                                </a>
                                <ul className="dropdown-menu" >
                                  <li><button type="button" className="dropdown-item"><i className="bi bi-pencil me-3" />Edit</button></li>
                                </ul>
                              </div>
                            </td>
                          } */}
                        </tr>
                      ))
                      }
                    </tbody>
                  </table>
                </div>
              </div>
              {!search &&
                <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                  <nav className="mt-2 mt-md-0">
                    <ul className="pagination mb-0 ">
                      <li onClick={prevPage} className={`btn btn-primary`}><a className="text-light">Previous</a></li>
                      <li onClick={nextPage} className={`btn btn-primary ms-2`}><a className="text-light">Next</a></li>
                    </ul>
                  </nav>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Orders;
