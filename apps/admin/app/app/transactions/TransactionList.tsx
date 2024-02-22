"use client"
import Pagination from 'apps/admin/components/pagination';
import { handleNext, handlePrev } from 'apps/admin/components/utils/utils';
import { API } from 'aws-amplify';
import moment from 'moment';
import { useEffect, useState } from 'react';
import Categories from "../../../data/transactions.json"



const Transactions = () => {
  const [transactions, setTransactions] = useState<any>([])
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [selectFilter, setSelectFilter] = useState<any>(null);
  const [token, setToken] = useState(null);
  const [tokens, setTokens] = useState<[]>([]);
  const [nextToken, setNextToken] = useState(null);
  const [total, setTotal] = useState(0)
  const [sortingParam, setSortingParam] = useState<any>({
    direction: "desc",
    field: "createdAt"
})
const [page, setPage] = useState(1);
const LIMIT = 10;

const sortTable = (keyName: string) => {
  const params = {
      direction: sortingParam?.direction === "asc" ? "desc" : "asc",
      field: keyName
  }
  setSortingParam(params);
  fetchTransactions(params, null)
}

const gotoNextPage = (index:number) => {
  setPage(index);
  fetchTransactions(null, index);
}



  const fetchTransactions = async (params:any,  pageCount: any) => {
    setIsLoading(true)
    let filter: any = {}
    if (search) {
      filter = { paymentIntentId: { matchPhrasePrefix: `${search}` } }
    }

    try {
      const res = await API.graphql<any>({
        query: searchPayments,
        variables: { limit: LIMIT ,from: (pageCount ? pageCount-1 : page-1)*LIMIT, filter: filter, nextToken, sort: params ? params : sortingParam },
      });

      setToken(res.data.searchPayments.nextToken);
      setTokens((prev):any => [...prev!, res.data.searchPayments.nextToken]);
      setTransactions(res?.data?.searchPayments?.items)
      setTotal(res.data.searchPayments.total)
      setIsLoading(false)
    } catch (error) {
      console.log(error);
    }
  }


  useEffect(() => {
    setToken(null)
    let timer = setTimeout(()=>{
      fetchTransactions(null, null);
    },600)

    return ()=>clearTimeout(timer)
  }, [search,nextToken,selectFilter]);

return (
    <div className="row ">
      <h3 className='my-3'>Transactions</h3>
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg">
                <div className='input-group w-md-25 col-lg-3 col-md-4 col-12 p-6'>
                    <input className='form-control search rounded' type='search' value={search} onChange={(e) => {
                        setTokens([])
                        setSearch(e.target.value)
                    }} placeholder='Search by Payment ID' />
                </div>
          {isLoading ?
            (
              <div className="d-flex justify-content-center align-items-lg-center" style={{ height: "30rem" }}>
                <div className="spinner-border primary" role="status">
                </div>
              </div>
            ) :
            (
              <div className="card-body p-0">
                <div className="table-responsive">
                <table className="table table-striped  table-hover text-nowrap table-borderless ">
                    <thead className="bg-primary-subtle">
                      <tr>
                      {Categories?.data[Categories?.data?.length - 1].tableColumn?.map((column:any) => (
                        <th key={column?.name}>
                            <span>
                            {column?.name}
                            </span>
                            <span className={`${!column?.status && 'd-none'} cursor-pointer`} style={{ marginLeft: "5px"}} onClick={() => sortTable(column?.key)}>
                                <i className="fa fa-fw fa-sort"></i>
                            </span>
                        </th>))}
                      </tr>
                    </thead>
                    <tbody>
                      {transactions?.length > 0 ? transactions?.map((item:any) => (
                        <tr key={item?.id}>
                         <td>{item?.paymentIntentId}</td>
                         <td>{item?.buyer?.name}</td>
                         <td>{new Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: "USD",
                          }).format(item?.amount/100)}</td>
                         <td>{moment(item?.createdAt).local().format("D-MMM-YY, HH:mm").toString()}</td>
                         <td align='center'>{item?.status}</td>
                        </tr>
                      )) :
                        <tr className='text-center py-3'>
                          <td colSpan={8}>
                            <h4 className='m-0 text-muted py-4'>
                              No Transactions Found
                            </h4>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>)
          }
         <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
          {total !== 0 && !isLoading && <>
            <span>Showing {((page-1) *LIMIT) + 1} to {(page === (Math.ceil(total / LIMIT)) ? total : page*LIMIT)} of {total} entries</span>
              { total > LIMIT && <nav aria-label="Page navigation example">
              <ul className="pagination pagination-sm">
              <li onClick={() => page !== 1 && gotoNextPage(page-1)} className={`page-item ${page === 1 && 'disabled'} cursor-pointer`}><a className="page-link">Prev</a></li>
              {Array(Math.ceil(total / LIMIT))?.fill(0).map((item: any, i:number) => {
              return <li onClick={() => gotoNextPage(i+1)} key={i} className={`page-item ${page === i+1 && 'active'} cursor-pointer`}><a className="page-link" >{i+1}</a></li>
          })}
              <li onClick={() => page !== Math.ceil(total / LIMIT) && gotoNextPage(page+1)} className={`page-item ${page >=  Math.ceil(total / LIMIT) && 'disabled'} cursor-pointer`}><a className="page-link">Next</a></li>
              </ul> 
              </nav> }
              </>}
          </div>
        </div>
      </div>
    </div>
)}

export default Transactions;

const searchPayments = /* GraphQL */ `query SearchPayments(
    $filter: SearchablePaymentFilterInput
    $sort: [SearchablePaymentSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchablePaymentAggregationInput]
  ) {
    searchPayments(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        buyerId
        userId
        amount
        currency
        status
        paymentIntentId
        paymentIntent
        createdAt
        buyer{
            name
        }
      }
      nextToken
      total
    }
  }
  `;