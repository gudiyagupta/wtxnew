/* eslint-disable*/
'use client';
import { GraphQLQuery } from '@aws-amplify/api';
import { useEffect, useState } from 'react';
import { API, Auth } from 'aws-amplify';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';
import Link from 'next/link';
import { jwtDecode } from 'jwt-decode';
import { useQuery } from '@apollo/client';
import { SEARCH_ORDER } from '../../../graphql/queries';

const OrderList = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [spinner, setSpinner] = useState(false);
  const [selectFilter, setSelectFilter] = useState<any>('ALL');
  const [userDetails, setUserDetails] = useState<any>(null);

  useEffect(() => {
    // Decode the JWT token when the component mounts
    var getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setUserDetails(decoded);
    }
  }, []);



  let sort = { field: 'createdAt', direction: 'desc' };
  let filter: any = {
    buyerId: userDetails?.userId ? userDetails?.userId : userDetails?.user_id,
  };
  if (selectFilter !== 'ALL') {
    filter = { ...filter, orderStatus: selectFilter };
  }
  const { data, loading } = useQuery(SEARCH_ORDER, {
    variables: {
      input: {
        sort: sort,
        filter: filter,
        limit: 5,
      },
    },
  });

  const getData = data?.searchOrders?.items;

  useEffect(() => {
    if (getData) {
      setOrders(getData);
    }
  }, [getData, selectFilter]);

  useEffect(() => {
    if (loading) {
      setSpinner(true);
    } else {
      setSpinner(false);
    }
  }, [loading]);

  return (
    <Spinner show={spinner}>
      <div className="container">
        <div className="row mt-10">
          <div className="col-md-12">
            <h2>Your Orders</h2>
          </div>
        </div>
        <div className="h-100 ">
          <div className="row justify-content-between mb-5">
            {/* <div className="col-md-4 col-12 mb-2 mb-md-0">
            <form className="d-flex" role="search">
              <input className="form-control" type="search" placeholder="Search" aria-label="Search" />
            </form>
          </div> */}
            <div className="col-lg-2 col-md-4 col-12 ms-auto">
              <select
                className="form-select"
                value={selectFilter}
                onChange={(e) => setSelectFilter(e.target.value)}
              >
                <option value="ALL">ALL</option>
                <option value="DELIVERED">DELIVERED</option>
                <option value="OPEN">OPEN</option>
                <option value="IN_TRANSIT">IN_TRANSIT</option>
                <option value="READY_FOR_PICKUP">READY_FOR_PICKUP</option>
                <option value="CANCELLED">CANCELLED</option>
                <option value="CLOSED">CLOSED</option>
                <option value="RETURN_ACCEPTED">RETURN_ACCEPTED</option>
                <option value="RETURNED">RETURNED</option>
              </select>
            </div>
          </div>
          <div className="table-responsive-xxl border-0">
            <table className="table mb-0 text-nowrap table-centered ">
              <thead className="bg-light">
                <tr>
                  <th>Order Id</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>View</th>
                </tr>
              </thead>
              <tbody>
                {orders?.length ? (
                  orders?.map((item: any, index) => {
                    return (
                      <tr key={index}>
                        <td className="align-middle border-top-0">
                          <Link
                            href={`/app/orders/${item?.id}`}
                            className="text-inherit text-uppercase"
                          >
                            #{item?.id?.split('-')[0]}
                          </Link>
                        </td>
                        <td className="align-middle border-top-0">
                          {moment(item?.createdAt).format('DD-MM-yyyy')}
                        </td>
                        <td className="align-middle border-top-0">
                          {/* {JSON.parse(item?.items).length} */}
                          {(item?.items).length}
                        </td>
                        <td className="align-middle border-top-0">
                          <span className="badge bg-warning">
                            {item?.orderStatus}
                          </span>
                        </td>
                        <td className="align-middle border-top-0">
                          ${item.total}
                        </td>
                        <td className="text-muted align-middle border-top-0">
                          <Link
                            href={`/app/orders/${item?.id}`}
                            className="text-inherit"
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            data-bs-title="View"
                          >
                            <i className="feather-icon icon-eye" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td>No Orders</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {/* <div className="border-top d-md-flex justify-content-between align-items-center p-6">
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
        </div> */}
        </div>
      </div>
    </Spinner>
  );
};

export default OrderList;
