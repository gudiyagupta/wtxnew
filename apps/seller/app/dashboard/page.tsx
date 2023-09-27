/* eslint-disable */
'use client';
import Layout from 'apps/seller/components/layout/layout';
import { useState, useEffect } from 'react';
import { GraphQLQuery } from '@aws-amplify/api';
import dynamic from 'next/dynamic'
import { API } from 'aws-amplify';
import Spinner from 'apps/seller/components/spinner';
import { isOwner } from 'apps/seller/components/helpers';
// const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

const customOrdersBySellerId = /* GraphQL */ `
  query OrdersBySellerId(
    $sellerId: ID!
    $filter: ModelOrderFilterInput
    $limit: Int
    $nextToken: String
  ) {
    ordersBySellerId(
      sellerId: $sellerId
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
      }
      nextToken
    }
  }
`;

const customProductsBySellerId = /* GraphQL */ `
  query ProductsBySellerId(
    $sellerId: ID!
    $filter: ModelProductFilterInput
    $limit: Int
    $nextToken: String
  ) {
    productsBySellerId(
      sellerId: $sellerId
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
      }
      nextToken
      __typename
    }
  }
`;

interface OrdersBySellerIdProps {
  ordersBySellerId: {
    items: {
      id: string
    }[]
    nextToken: string | null
  }
}

interface ProductsBySellerIdProps {
  productsBySellerId: {
    items: {
      id: string
    }[]
    nextToken: string | null
  }
}

export interface DashboardProps { }
function Dashboard(props: DashboardProps) {
  const initialUser: any = localStorage.getItem('present_seller')
  const allSellers: any = localStorage.getItem('all_sellers')
  const [spinner, showSpinner] = useState<boolean>(false)
  const [ordersCount, setOrdersCount] = useState<number | null>(null)
  const [productsCount, setProductsCount] = useState<number | null>(null)
  // let apexData = {
  //   options: {
  //     chart: {
  //       id: "basic-bar"
  //     },
  //     xaxis: {
  //       categories: [1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999]
  //     }
  //   },
  //   series: [
  //     {
  //       name: "series-1",
  //       data: [30, 40, 45, 50, 49, 60, 70, 91]
  //     }
  //   ]
  // };
  // let doughnutData: any = {
  //   options: {
  //     labels: ["Category 1", "Category 2", "Category 3", "Category 4", "Category 5"],
  //     colors: ['#F44336', '#E91E63', '#9C27B0', '#2196F3', '#4CAF50'],
  //     legend: {
  //       show: true,
  //       position: 'bottom'
  //     },
  //     responsive: [{
  //       breakpoint: 480,
  //       options: {
  //         chart: {
  //           width: 200
  //         },
  //         legend: {
  //           position: 'bottom'
  //         }
  //       }
  //     }]
  //   },
  //   series: [44, 55, 13, 43, 22] // Replace this with your actual data
  // };
  // const [selectedOption, setSelectedOption] = useState<string>('Seller');
  // const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
  //   setSelectedOption(event.target.value);
  // };

  useEffect(() => {
    handelGetAllOrders(null)
    handelGetAllProducts(null)
  }, [])

  const handelGetAllOrders = async (nextToken: string | null = null) => {
    showSpinner(true)
    let count = 0;
    do {
      const result: any = await numberOfOrders(nextToken);
      count += result?.count;
      nextToken = result?.nextToken;
    } while (nextToken);
    setOrdersCount(count);
  }

  const numberOfOrders = async (token: string | null) => {
    const response = await API.graphql<GraphQLQuery<OrdersBySellerIdProps>>({
      query: customOrdersBySellerId,
      variables: {
        sellerId: JSON.parse(initialUser)?.id,
        limit: 1000,
        nextToken: token,
      },
    });
    return { count: response?.data?.ordersBySellerId?.items?.length, nextToken: response?.data?.ordersBySellerId?.nextToken };
  }

  const handelGetAllProducts = async (nextToken: string | null = null) => {
    let count = 0;
    do {
      const result: any = await numberOfProducts(nextToken);
      count += result?.count;
      nextToken = result?.nextToken;
    } while (nextToken);
    setProductsCount(count);
    showSpinner(false)
  }

  const numberOfProducts = async (token: string | null) => {
    const response = await API.graphql<GraphQLQuery<ProductsBySellerIdProps>>({
      query: customProductsBySellerId,
      variables: {
        sellerId: JSON.parse(initialUser)?.id,
        limit: 1000,
        nextToken: token,
      },
    });
    return { count: response?.data?.productsBySellerId?.items?.length, nextToken: response?.data?.productsBySellerId?.nextToken };
  }

  return (
    <Layout>
      <Spinner show={spinner}>
        <div className="row mb-8">
          <div className="col-md-12">
            <div className="card bg-light border-0 rounded-4" style={{ backgroundImage: 'url(https://freshcart.codescandy.com/assets/images/slider/slider-image-1.jpg', backgroundRepeat: 'no-repeat', backgroundSize: 'cover', backgroundPosition: 'right' }}>
              <div className="card-body p-lg-12">
                <h1>Welcome to World Trade X
                </h1>
                <h4>"The Future Of Food"</h4>
                {isOwner(((JSON.parse(allSellers))?.filter((x: { sellerId: string }) => (x.sellerId === JSON.parse(initialUser)?.id))[0]?.role)) &&
                  <a href="/products/create" className="btn btn-primary mt-2 ms-1">
                    Post Product
                  </a>
                }
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          {/* <div className="col-lg-4 col-12 mb-6">
          <div className="card h-100 card-lg">
            <div className="card-body p-6">
              <div className="d-flex justify-content-between align-items-center mb-6">
                <div>
                  <h4 className="mb-0 fs-5">Earnings</h4>
                </div>
                <div className="icon-shape icon-md bg-light-danger text-dark-danger rounded-circle">
                  <i className="bi bi-currency-dollar fs-5" />
                </div>
              </div>
              <div className="lh-1">
                <h1 className=" mb-2 fw-bold fs-2">$93,438.78</h1>
                <span>Monthly revenue</span>
              </div>
            </div>
          </div>
        </div> */}
          <div className="col-lg-4 col-12 mb-6">
            <div className="card h-100 card-lg">
              <div className="card-body p-6">
                <div className="d-flex justify-content-between align-items-center mb-6">
                  <div>
                    <h4 className="mb-0 fs-5">Total Orders</h4>
                  </div>
                  <div className="icon-shape icon-md bg-light-warning text-dark-warning rounded-circle">
                    <i className="bi bi-bag fs-5" />
                  </div>
                </div>
                <div className="lh-1">
                  <h1 className=" mb-2 fw-bold fs-2">{ordersCount ? ordersCount : 0}</h1>
                  {/* <span><span className="text-dark me-1">35+</span>New Sales</span> */}
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-4 col-12 mb-6">
            <div className="card h-100 card-lg">
              <div className="card-body p-6">
                <div className="d-flex justify-content-between align-items-center mb-6">
                  <div>
                    <h4 className="mb-0 fs-5">Total Products</h4>
                  </div>
                  <div className="icon-shape icon-md bg-light-info text-dark-info rounded-circle">
                    <i className="bi bi-cart fs-5" />
                  </div>
                </div>
                <div className="lh-1">
                  <h1 className=" mb-2 fw-bold fs-2">{productsCount ? productsCount : 0}</h1>
                  {/* <span><span className="text-dark me-1">30+</span>new in 2 days</span> */}
                </div>
              </div>
            </div>
          </div>

        </div>
        {/* <div className="row">
          <div className="col-xl-8 col-lg-6 col-md-12 col-12 mb-6">
            <div className="card h-100 card-lg">
              <div className="card-body p-6">
                <div className="d-flex justify-content-between">
                  <div>
                    <h3 className="mb-1 fs-5">{selectedOption} </h3>
                    <small>(+63%) than last year)</small>
                  </div>
                  <div>
                    <select className="form-select " onChange={handleChange}>
                      <option value="Seller">Orders</option>
                      <option value="Products">Products</option>
                      <option value="Refund Request">Refund Request</option>
                      <option value="Cancelled Orders">Cancelled Orders</option>
                      <option value="Return Request">Return Request</option>
                      <option value="Support">Support</option>
                    </select>
                  </div>
                </div>
                <div className='d-flex mt-4'>
                  <button className='btn btn-primary me-3'>Daily</button>
                  <button className='btn btn-primary me-3'>Weekly</button>
                  <button className='btn btn-primary me-3'>Monthly</button>
                  <button className='btn btn-primary me-3'>Yearly</button>
                </div>
                <Chart
                  options={apexData.options}
                  series={apexData.series}
                  type="line"
                  width="100%"
               className="mt-5" />
              </div>
            </div>
          </div>
          <div className="col-xl-4 col-lg-6 col-12 mb-6">
            <div className="card h-100 card-lg">
              <div className="card-body p-6">
                <h3 className="mb-0 fs-5">Total Sales </h3>
                <Chart
              options={doughnutData.options}
              series={doughnutData.series}
              type="donut"
              width="100%"
              height={600}
            />
              </div>
            </div>
          </div>
        </div> */}
        {/* CARD TABLE */}
        {/* <div className="p-6">
          <h3 className="mb-0 fs-5">Recent Order</h3>
        </div> */}


        {/* <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-centered table-borderless text-nowrap table-hover">
              <thead className="bg-light">
                <tr>
                  <th scope="col">Order Number</th>
                  <th scope="col">Product Name</th>
                  <th scope="col">Order Date</th>
                  <th scope="col">Price</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>#FC0005</td>
                  <td>Haldiram Sev Bhujia</td>
                  <td>28 March 2023</td>
                  <td>$18.00</td>
                  <td>
                    <span className="badge bg-light-primary text-dark-primary">Shipped</span>
                  </td>
                </tr>
                <tr>
                  <td>#FC0004</td>
                  <td>NutriChoice Digestive</td>
                  <td>24 March 2023</td>
                  <td>$24.00</td>
                  <td>
                    <span className="badge bg-light-warning text-dark-warning">Pending</span>
                  </td>
                </tr>
                <tr>
                  <td>#FC0003</td>
                  <td>Onion Flavour Potato</td>
                  <td>8 Feb 2023</td>
                  <td>$9.00</td>
                  <td>
                    <span className="badge bg-light-danger text-dark-danger">Cancel</span>
                  </td>
                </tr>
                <tr>
                  <td>#FC0002</td>
                  <td>Blueberry Greek Yogurt</td>
                  <td>20 Jan 2023</td>
                  <td>$12.00</td>
                  <td>
                    <span className="badge bg-light-warning text-dark-warning">Pending</span>
                  </td>
                </tr>
                <tr>
                  <td>#FC0001</td>
                  <td>Slurrp Millet Chocolate</td>
                  <td>14 Jan 2023</td>
                  <td>$8.00</td>
                  <td>
                    <span className="badge bg-light-info text-dark-info">Processing</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div> */}
      </Spinner>
    </Layout>
  );
}

export default Dashboard;
