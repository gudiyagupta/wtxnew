"use client"
import { Menu, MenuButton, MenuItem } from '@aws-amplify/ui-react';
import Pagination from 'apps/admin/components/pagination';
import TableHeader from 'apps/admin/components/table-header/TableHeader';
import { checkAuthStatus, handleNext, handlePrev, toggleStatus } from 'apps/admin/components/utils/utils';
import { API } from 'aws-amplify';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import StarRatings from 'react-star-ratings';
import Categories from "../../../data/seller.json"


const SellerList = () => {
  const router = useRouter()
  const [sellers, setSellers] = useState<any>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [selectFilter, setSelectFilter] = useState<any>(null);
  const [token, setToken] = useState(null);
  const [tokens, setTokens] = useState<[]>([]);
  const [nextToken, setNextToken] = useState(null);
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
  fetchSellers(params, null)
}

const gotoNextPage = (index:number) => {
  setPage(index);
  fetchSellers(null, index);
}



  const fetchSellers = async (params:any,  pageCount: any) => {
    setIsLoading(true)
    let filter: any = {}
    if (search) {
      filter = { name: { matchPhrasePrefix: `${search}` } }
    }
    if (selectFilter !== null && selectFilter !== undefined) {
      filter = { active: { eq: selectFilter } }
      if (selectFilter === false) filter = { active: { ne: true } }
    }
    if (search && (selectFilter !== null && selectFilter !== undefined)) {
      filter = { name: { matchPhrasePrefix: `${search}` }, active: { eq: selectFilter } }
      if (selectFilter === false) filter = { name: { matchPhrasePrefix: `${search}` }, active: { ne: true } }
    }

    try {
      const res = await API.graphql<any>({
        query: searchSellers,
        variables: { limit: LIMIT,  from: (pageCount ? pageCount-1 : page-1)*LIMIT, filter: filter, nextToken, sort: params ? params : sortingParam },
      });

      setToken(res.data.searchSellers.nextToken);
      setTokens((prev): any => [...prev!, res.data.searchSellers.nextToken]);
      setSellers(res?.data?.searchSellers?.items)
      setTotal(res.data.searchSellers.total)
      setIsLoading(false)
    } catch (error) {
      console.log(error);
    }
  }

  const handleVerify = async (id: any, verified: boolean) => {
    try {
      if (checkAuthStatus() === false) return toast.error("User doesn't have access !")
      await API.graphql({ query: updateSeller, variables: { input: { id, verified: verified, active: verified } } })
      let temp = structuredClone(sellers)
      let idx = temp.findIndex((x: any) => x.id === id)
      temp[idx].verified = verified
      temp[idx].active = verified
      setSellers(temp)
      toast.success(`Seller ${verified ? "Verified" : "Rejected"}.`)
    } catch (e) {
      console.log(e)
      toast.error("Something went wrong !")
    }
  }

  useEffect(() => {
    setToken(null)
    let timer = setTimeout(() => {
      fetchSellers(null, null);
    }, 600)

    return () => clearTimeout(timer)
  }, [search, nextToken, selectFilter]);

  return (
    <div className="row ">
      <h3 className='my-3'>Sellers</h3>
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg">
          <TableHeader setSelectFilter={setSelectFilter} setSearch={setSearch} setTokens={setTokens} search={search} />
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
                      {sellers?.length > 0 ? sellers?.map((seller: any) => (
                        <tr key={seller?.id}>
                          <td><img src={seller?.image?.includes("jpg") ? seller?.image : "https://wtx-cdn.s3.amazonaws.com/img/profile.png"} alt='seller_img' height={40} width={40} style={{ objectFit: "cover", borderRadius: 7 }} /> <span className='ms-2'>{seller?.name}</span></td>
                          <td>{seller?.email}</td>
                          <td><StarRatings rating={seller?.rating || 0} starRatedColor='#FFCD3C' starDimension='14px' starSpacing='1px' /></td>
                          <td className='d-flex justify-content-center align-items-center' onClick={(e) => e.stopPropagation()}>
                            <div className="form-check form-switch" style={{ height: "3rem" }}>
                              <input className="form-check-input" type="checkbox" id="flexSwitchCheckDefault"
                                disabled={checkAuthStatus() === false}
                                checked={seller?.active}
                                onChange={() => toggleStatus(seller?.id, seller?.active, updateSeller, sellers, setSellers)}
                              />
                              <label className="form-check-label" htmlFor="flexSwitchCheckDefault" />
                            </div>
                          </td>
                          <td className={`${seller?.verified ? 'text-success' : 'text-danger'} fs-3`} align="center">
                            {seller?.verified && <i className="bi bi-patch-check-fill"></i>}
                            {seller?.verified === false && <i className="bi bi-exclamation-circle-fill"></i>}
                            {seller?.verified === null && <i className="bi bi-hourglass-bottom text-warning"></i>}

                          </td>
                          <td className='text-center'>
                            <div className='dropdown'>
                              <a className='dropdown-ellipses' role='button' data-bs-toggle='dropdown' aria-expanded='true'>
                                <i className="feather-icon icon-more-vertical  icon-more-vertical-after fs-5"></i>
                              </a>
                              <div className='dropdown-menu' aria-labelledby='dropdownMenuLink'>
                                <div className='dropdown-item cursor-pointer' onClick={() => router.push(`/app/sellers/view/${seller?.id}`)}>
                                  View Profile
                                </div>
                                <div className='dropdown-item cursor-pointer' onClick={() => { handleVerify(seller?.id, true) }}>
                                  Verify
                                </div>
                                <div className='dropdown-item cursor-pointer' onClick={() => { handleVerify(seller?.id, false) }}>
                                  Reject
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )) :
                        <tr className='text-center py-3'>
                          <td colSpan={8}>
                            <h4 className='m-0 text-muted py-4'>
                              No Sellers Found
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
  )
}

export default SellerList;

const searchSellers = /* GraphQL */ `query SearchSellers(
  $filter: SearchableSellerFilterInput
  $sort: [SearchableSellerSortInput]
  $limit: Int
  $nextToken: String
  $from: Int
  $aggregates: [SearchableSellerAggregationInput]
) {
  searchSellers(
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
      profile
      image
      taxId
      active
      verified
      phone
      email
      website
      address
      attributes
      images
      documents
      rating
      bank
      age
      gender
      createdAt
      updatedAt
      __typename
    }
    nextToken
    total
    __typename
  }
}
`

export const updateSeller = /* GraphQL */ `mutation UpdateSeller(
  $input: UpdateSellerInput!
  $condition: ModelSellerConditionInput
) {
  updateSeller(input: $input, condition: $condition) {
    id
  }
}
` 