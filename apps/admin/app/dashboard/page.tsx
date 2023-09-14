'use client';

/* eslint-disable */
import Layout from '../../components/layout/layout';
import styles from './page.module.css';
import { useState, useEffect } from 'react';
// import Chart from "react-apexcharts";
import dynamic from 'next/dynamic'
import { API, Amplify } from 'aws-amplify';
import awsExports from '../../../../src/aws-exports';
import moment from 'moment';
// QUERIES START
const searchProducts = /* GraphQL */ `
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
      }
      total
    }
  }
`;
const searchSellers = `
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
      }
      total
    }
  }
`;
const searchOrders = /* GraphQL */ `
  query SearchOrders(
    $limit: Int
    $from: Int
    $filter: SearchableOrderFilterInput

  ) {
    searchOrders(
      limit: $limit
      from: $from
      filter: $filter
    ) {
      items {
        id
        code
        items
        createdAt
        orderStatus
        buyer {
          name
        }
        seller {
          name
        }
      }
      total
    }
  }
`;
const searchProductCategories = /* GraphQL */ `
query SearchProductCategories(
  $filter: SearchableProductCategoryFilterInput
  $sort: [SearchableProductCategorySortInput]
  $limit: Int
  $nextToken: String
  $from: Int
  $aggregates: [SearchableProductCategoryAggregationInput]
) {
  searchProductCategories(
    filter: $filter
    sort: $sort
    limit: $limit
    nextToken: $nextToken
    from: $from
    aggregates: $aggregates
  ) {
    items {
      name
      image
      productType
      productSubCategories {
        items {
          name
        }
      }
      id
      products {
        items {
          name
        }
      }
      createdAt
      active
    }
    total
  }
}
`;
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
      }
      total
    }
  }
`;
// QUERIES END 

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

export interface DashboardProps { }
function Dashboard(props: DashboardProps) {
  const [buyers, setBuyers] = useState<any>()
  const [sellers, setSellers] = useState<any>()
  const [products, setProducts] = useState<any>()
  const [orders, setOrders] = useState<any>()
  const [ordersCount, setOrdersCount] = useState<any>()
  const [categories, setCategories] = useState<any>()
  const [loading, setLoading] = useState<any>()
  useEffect(() => {
    Amplify.configure(awsExports);
  }, [])
  useEffect(() => {
    fetchCategories();
  }, [])
  useEffect(() => {
    fetchOrders();
  }, [])
  useEffect(() => {
    fetchProducts();
  }, [])
  useEffect(() => {
    fetchSellers();
  }, [])
  useEffect(() => {
    fetchBuyers();
  }, [])
  const fetchCategories = async () => {
    try {
      const res = await API.graphql<any>({
        query: searchProductCategories,
      })
      console.log("CATEGORY:", res?.data?.searchProductCategories?.total);
      setCategories(res?.data?.searchProductCategories?.total)
    } catch (error) {
      console.log("error:", error)
    }
  }
  const fetchOrders = async () => {
    try {
      const res = await API.graphql<any>({
        query: searchOrders,
        variables: {
          sort: {
            direction: "desc",
            field: "createdAt"
          }
        }
      })
      console.log("ORDERS:", res?.data?.searchOrders);
      res.data?.searchOrders?.items.forEach((item: any) => {
        if (item?.createdAt) {
          item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
        }
      })
      setOrders(res?.data?.searchOrders?.items.slice(0, 5));
      setOrdersCount(res?.data?.searchOrders?.total)
    } catch (error) {
      console.log("error:", error)
    }
  }
  const fetchProducts = async () => {
    try {
      const res = await API.graphql<any>({
        query: searchProducts
      })
      console.log("Products:", res?.data?.searchProducts?.total);
      setProducts(res?.data?.searchProducts?.total)
    } catch (error) {
      console.log("error:", error)
    }
  }
  const fetchSellers = async () => {
    try {
      const res = await API.graphql<any>({
        query: searchSellers
      })
      console.log("Sellers:", res?.data?.searchSellers?.total);
      setSellers(res?.data?.searchSellers?.total)
    } catch (error) {
      console.log("error:", error)
    }
  }
  const fetchBuyers = async () => {
    try {
      const res = await API.graphql<any>({
        query: searchBuyers
      })
      console.log("Buyers", res?.data?.searchBuyers?.total);
      setBuyers(res?.data?.searchBuyers?.total)
    } catch (error) {
      console.log("error:", error)
    }
  }

  let apexData: any = {
    options: {
      chart: {
        id: "basic-bar"
      },
      xaxis: {
        categories: [1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999]
      }
    },
    series: [
      {
        name: "series-1",
        data: [30, 40, 45, 50, 49, 60, 70, 91]
      }
    ]
  };
  let doughnutData: any = {
    options: {
      labels: ["Category 1", "Category 2", "Category 3", "Category 4", "Category 5"],
      colors: ['#F44336', '#E91E63', '#9C27B0', '#2196F3', '#4CAF50'],
      legend: {
        show: true,
        position: 'bottom'
      },
      responsive: [{
        breakpoint: 480,
        options: {
          chart: {
            width: 200
          },
          legend: {
            position: 'bottom'
          }
        }
      }]
    },
    series: [44, 55, 13, 43, 22] // Replace this with your actual data
  };
  const [selectedOption, setSelectedOption] = useState<string>('Seller');
  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedOption(event.target.value);
  };
  return (
    <Layout>
      <div className={styles['container']}>
        <div className="row mb-8">
          <div className="col-md-12">
            {/* card */}
            <div className="card bg-light border-0 rounded-4" style={{ backgroundImage: 'url(https://freshcart.codescandy.com/assets/images/slider/slider-image-1.jpg', backgroundRepeat: 'no-repeat', backgroundSize: 'cover', backgroundPosition: 'right' }}>
              <div className="card-body p-lg-12">
                <h1>Welcome to World Trade X
                </h1>
                <h4 className='mt-5'>"The Future Of Food"</h4>
              </div>
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="row">
          <div className="col-lg-4 col-12 mb-6">
            {/* card */}
            <div className="card h-100 card-lg">
              {/* card body */}
              <div className="card-body p-6">
                {/* heading */}
                <div className="d-flex justify-content-between align-items-center mb-6">
                  <div>
                    <h4 className="mb-0 fs-5">Earnings</h4>
                  </div>
                  <div className="icon-shape icon-md bg-light-danger text-dark-danger rounded-circle">
                    <i className="bi bi-currency-dollar fs-5" />
                  </div>
                </div>
                {/* project number */}
                <div className="lh-1">
                  <h1 className=" mb-2 fw-bold fs-2">$93,438.78</h1>
                  <span>Monthly revenue</span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-4 col-12 mb-6">
            {/* card */}
            <div className="card h-100 card-lg">
              {/* card body */}
              <div className="card-body p-6">
                {/* heading */}
                <div className="d-flex justify-content-between align-items-center mb-6">
                  <div>
                    <h4 className="mb-0 fs-5">Orders</h4>
                  </div>
                  <div className="icon-shape icon-md bg-light-warning text-dark-warning rounded-circle">
                    <i className="bi bi-cart fs-5" />
                  </div>
                </div>
                {/* project number */}
                <div className="lh-1">
                  <h1 className=" mb-2 fw-bold fs-2">{ordersCount}</h1>
                  <span><span className="text-dark me-1">Orders and counting....</span></span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-4 col-12 mb-6">
            {/* card */}
            <div className="card h-100 card-lg">
              {/* card body */}
              <div className="card-body p-6">
                {/* heading */}
                <div className="d-flex justify-content-between align-items-center mb-6">
                  <div>
                    <h4 className="mb-0 fs-5">Buyers</h4>
                  </div>
                  <div className="icon-shape icon-md bg-light-info text-dark-info rounded-circle">
                    <i className="bi bi-people fs-5" />
                  </div>
                </div>
                {/* project number */}
                <div className="lh-1">
                  <h1 className=" mb-2 fw-bold fs-2">{buyers}</h1>
                  <span><span className="text-dark me-1">Buyers and counting...</span></span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-4 col-12 mb-6">
            {/* card */}
            <div className="card h-100 card-lg">
              {/* card body */}
              <div className="card-body p-6">
                {/* heading */}
                <div className="d-flex justify-content-between align-items-center mb-6">
                  <div>
                    <h4 className="mb-0 fs-5">Products</h4>
                  </div>
                  <div className="icon-shape icon-md bg-light-danger text-dark-danger rounded-circle">
                    <i className="bi bi-bag f5-5"></i>
                  </div>
                </div>
                {/* project number */}
                <div className="lh-1">
                  <h1 className=" mb-2 fw-bold fs-2">{products}</h1>
                  <span>Products and counting... </span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-4 col-12 mb-6">
            {/* card */}
            <div className="card h-100 card-lg">
              {/* card body */}
              <div className="card-body p-6">
                {/* heading */}
                <div className="d-flex justify-content-between align-items-center mb-6">
                  <div>
                    <h4 className="mb-0 fs-5">Seller</h4>
                  </div>
                  <div className="icon-shape icon-md bg-light-warning text-dark-warning rounded-circle">
                    <i className="bi bi-cart fs-5" />
                  </div>
                </div>
                {/* project number */}
                <div className="lh-1">
                  <h1 className=" mb-2 fw-bold fs-2">{sellers}</h1>
                  <span><span className="text-dark me-1">Sellers and counting...</span></span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-4 col-12 mb-6">
            {/* card */}
            <div className="card h-100 card-lg">
              {/* card body */}
              <div className="card-body p-6">
                {/* heading */}
                <div className="d-flex justify-content-between align-items-center mb-6">
                  <div>
                    <h4 className="mb-0 fs-5">Support</h4>
                  </div>
                  <div className="icon-shape icon-md bg-light-info text-dark-info rounded-circle">
                    <i className="bi bi-telephone fs-5" />
                  </div>
                </div>
                {/* project number */}
                <div className="lh-1">
                  <h1 className=" mb-2 fw-bold fs-2">324</h1>
                  <span><span className="text-dark me-1">12+</span>New Requests</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-xl-8 col-lg-6 col-md-12 col-12 mb-6">
            <div className="card h-100 card-lg">
              <div className="card-body p-6">
                <div className="d-flex justify-content-between">
                  <div>
                    <h3 className="mb-1 fs-5">{selectedOption} </h3>
                    <small>(+63%) than last year)</small>
                  </div>
                  <div>
                    {/* select option */}
                    <select className="form-select " onChange={handleChange}>
                      <option value="Seller">Seller</option>
                      <option value="Buyer">Buyer</option>
                      <option value="Products">Products</option>
                      <option value="Orders">Orders</option>
                      <option value="Earnings">Earnings</option>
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
        </div>
        {/* CARD TABLE */}
        <div className="p-6">
          <h3 className="mb-0 fs-5">Recent Order</h3>
        </div>


        <div className="card-body p-0">
          {/* table */}
          <div className="table-responsive">
            <table className="table table-centered table-borderless text-nowrap table-hover">
              <thead className="bg-light">
                <tr>
                  <th scope="col">Order Number</th>
                  <th scope="col">Buyer Name</th>
                  <th scope="col">Seller Name</th>
                  <th scope="col">Order Date</th>
                  <th scope="col">Order Status</th>
                </tr>
              </thead>
              <tbody>
                {
                  orders &&
                  orders.map((data: any) =>
                  (
                    <tr>
                      <td>{data?.code}</td>
                      <td>{data?.buyer?.name}</td>
                      <td>{data?.seller?.name}</td>
                      <td>{data?.createdAt}</td>
                      <td>{data?.orderStatus}</td>
                    </tr>
                  ))

                }
              </tbody>
            </table>
          </div>
        </div>


      </div>
    </Layout>
  );
}

export default Dashboard;