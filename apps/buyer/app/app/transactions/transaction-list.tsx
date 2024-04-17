/* eslint-disable*/
'use client';
import { GraphQLQuery } from '@aws-amplify/api';
import { API, Auth } from 'aws-amplify';
import { useState, useEffect } from 'react';
import { paymentsByBuyerId } from 'src/graphql/queries';
import { jwtDecode } from 'jwt-decode';
import { useQuery } from '@apollo/client';
import { GET_TRANSACTION } from '../../../graphql/queries';

interface TransactionInput {
  buyerId: any;
  limit: number;
  status?: string; // Make status property optional
}

let index = 1;

const TransactionList = () => {
  const [buyerid, setBuyerId] = useState(null);
  const [listTransactions, setListTransactions] = useState([]);
  const [selectFilter, setSelectFilter] = useState<any>('ALL');
  const [loading, setLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<any>(null);

  // useEffect(() => {
  //   const buyerUser = JSON.parse(
  //     JSON.stringify(window.localStorage.getItem('buyer') || '')
  //   );
  //   if (buyerUser) {
  //     setBuyerId(buyerUser?.buyerId);
  //   }
  // }, [buyerid, selectFilter]);

  // useEffect(() => {
  //   if (buyerid) {
  //     getTransaction();
  //   }
  // }, [buyerid, selectFilter]);

  // const getTransaction = async () => {
  //   setLoading(true);
  //   try {
  //     let filter: any = {};
  //     if (selectFilter !== 'ALL') {
  //       filter = { ...filter, status: { eq: selectFilter } };
  //     }
  //     const response = await API.graphql<GraphQLQuery<any>>({
  //       query: paymentsByBuyerId,
  //       variables: {
  //         buyerId: buyerid,
  //         filter: filter,
  //       },
  //     });
  //     setLoading(false);
  //     setListTransactions(response?.data?.paymentsByBuyerId?.items);
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  useEffect(() => {
    // Decode the JWT token when the component mounts
    var getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setUserDetails(decoded);
    }
  }, []);

  // let filter: any = {};

  const variables: { input: TransactionInput } = {
    input: {
      buyerId: userDetails?.userId ? userDetails.userId : userDetails?.user_id,
      limit: 50,
    },
  };

  if (selectFilter !== "ALL") {
    variables.input.status = selectFilter;
  }

  const { data } = useQuery(GET_TRANSACTION, {
    variables,
  });

  const getData = data?.paymentsByBuyerId?.items;

  useEffect(() => {
    if (getData) {
      setListTransactions(getData);
    }
  }, [getData, selectFilter]);

  return (
    <>
      <div className="row mb-5">
        <div className="col-6">
          <h2>List Transactions</h2>
        </div>
        <div className="col-6">
          <select
            className="form-select w-50 ms-auto"
            value={selectFilter}
            onChange={(e) => setSelectFilter(e.target.value)}
          >
            <option value="ALL">ALL</option>
            <option value="INITIATED">INITIATED</option>
            <option value="PENDING">PENDING</option>
            <option value="PROCESSING">PROCESSING</option>
            <option value="REFUND_PROCESSING">REFUND_PROCESSING</option>
            <option value="REFUNDED">REFUNDED</option>
            <option value="SUCCEEDED">SUCCEEDED</option>
            <option value="FAILED">FAILED</option>
          </select>
        </div>
      </div>

      {loading ? (
        <h2>Loading...</h2>
      ) : (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th scope="col">#Id</th>
              <th scope="col">Currency</th>
              <th scope="col">Amount</th>
              <th scope="col">Status</th>
              <th scope="col">CreatedAt</th>
            </tr>
          </thead>
          {listTransactions.length !== 0 ? (
            <tbody>
              {listTransactions?.map((listTransaction: any, i: number) => {
                return (
                  <tr key={i}>
                    <th scope="row">{index++}</th>
                    <td>{listTransaction?.currency}</td>
                    <td>{listTransaction?.amount}</td>
                    <td>{listTransaction?.status}</td>
                    <td>{listTransaction?.createdAt.slice(0, 10)}</td>
                  </tr>
                );
              })}
            </tbody>
          ) : (
            <>
              <tbody>
                <tr>
                  <td>
                    <h2 className="mt-4">No Transactions</h2>
                  </td>
                </tr>
              </tbody>
            </>
          )}
        </table>
      )}
    </>
  );
};

export default TransactionList;
