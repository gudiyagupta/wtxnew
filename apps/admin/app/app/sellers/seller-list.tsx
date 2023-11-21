"use client"
import Pagination from 'apps/admin/components/pagination';
import { handleNext, handlePrev, selectColor } from 'apps/admin/components/utils/utils';
import { API } from 'aws-amplify';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Select from 'react-select';


const SellerList = () => {
  const [sellers, setSellers] = useState<any>([])
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchParam, setSearchParam] = useState<string>("");
  const [selectFilter, setSelectFilter] = useState<any>(null);
  const [token, setToken] = useState(null);
  const [tokens, setTokens] = useState<[]>([]);
  const [nextToken, setNextToken] = useState(null);


  const fetchSellers = async () => {
    let filter: any = {}
    if (searchParam) {
      filter = { name: { matchPhrasePrefix: `${searchParam}*` } }
    }
    if (selectFilter !== null) {
      filter = { active : {eq : selectFilter} }
    }
    if (searchParam && (selectFilter !== null)) {
      filter = { name: { matchPhrasePrefix: `${searchParam}*` } , active : {eq : selectFilter} }
    }

    try {
      const res = await API.graphql<any>({
        query: searchSellers,
        variables: { limit: 10 ,filter:filter,nextToken},
      });

      setToken(res.data.searchSellers.nextToken);
      setTokens((prev):any => [...prev!, res.data.searchSellers.nextToken]);

      setSellers(res?.data?.searchSellers?.items)
      setIsLoading(false)
    } catch (error) {
      console.log(error);
    }
  }

  const toggleSellerStatus = async(sellerId:any,verified:any)=>{
    try {
      await API.graphql({query : updateSeller,variables :{ input :{ id : sellerId,verified : !verified ,active : !verified }}})
      toast.success(`Seller status has been updated.`)
      let temp = structuredClone(sellers)
      const idx = temp.findIndex((item:any) =>item.id === sellerId)
      temp[idx].verified = !verified
      temp[idx].active = !verified
      setSellers(temp)
    } catch (error) {
      console.log(error)
    }
  }


useEffect(() => {
  setIsLoading(true)
  setTokens([])
  setToken(null)
  let timer = setTimeout(()=>{
    fetchSellers();
  },600)

  return ()=>clearTimeout(timer)
}, [searchParam,nextToken,selectFilter]);

return (
    <div className="row ">
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg">
          <div>
            <div className="p-6">
              <div className="row justify-content-between">
                <div className='input-group w-md-25 col-lg-3 col-md-4 col-12'>
                    <input className='form-control rounded' type='search' onChange={(e) => setSearchParam(e.target.value)} placeholder='Search' />
                    <span className='input-group-append'>
                        <button className='btn bg-white border border-start-0 ms-n10' type='button'>
                          <i className='bi bi-x'></i>
                        </button>
                    </span>
                </div>
                <div className="col-lg-3 col-md-4 col-12">
                    <Select
                      isClearable
                      placeholder="Select status"
                      options={[{label:"Active",value : true},{label:"Inactive",value : false}]}
                      onChange={(e)=>setSelectFilter(e?.value)}
                      theme={selectColor}
                    />
                </div>
              </div>
            </div>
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
                  <table className="table table-centered table-hover text-nowrap table-borderless mb-0 table-with-checkbox">
                    <thead className="bg-light">
                      <tr>
                        <th>Photo</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Current Status</th>
                        <th className='text-center'>Verified</th>
                        <th className='text-center'>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sellers?.length > 0 ? sellers?.map((seller:any) => (
                        <tr key={seller?.id}>
                          <td><img src={seller?.image || "https://wtx-cdn.s3.amazonaws.com/img/profile.png"} alt='seller_img' height={40} width={40} style={{objectFit:"cover"}}/></td>
                          <td>{seller?.name}</td>
                          <td>{seller?.email}</td>
                          <td className={`${seller?.active ? 'text-success' : 'text-danger'}`}>{seller?.active ? "Active" : "Inactive"}</td>
                          <td className={`${seller?.verified ? 'text-success' : 'text-danger'} fs-3`} align="center">{seller?.verified ? <i className="bi bi-patch-check-fill"></i> : <i className="bi bi-exclamation-circle-fill"></i>}</td>
                          <td align='center'>
                              <div className="dropdown">
                                <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                  <i className="feather-icon icon-more-vertical fs-5"></i>
                                </a>
                                <ul className="dropdown-menu">
                                  <li>
                                    <button className="dropdown-item" onClick={()=>toggleSellerStatus(seller?.id,seller?.verified)}>
                                      {/* <i className="bi bi-trash me-3"></i> */}
                                      {!seller?.verified ? "Verify" : "Block"}
                                    </button>
                                  </li>
                                </ul>
                              </div>
                            </td>
                        </tr>
                      )) :
                        <tr className='text-center py-3'>
                          <td colSpan={8}>
                            <h3 className='m-0 text-muted py-4'>
                              <i className="fa fa-warning me-2" />
                              No Sellers Found
                            </h3>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>)
          }
           <Pagination
            handleNext={()=> handleNext(setNextToken,setToken,token)}
            handlePrev={()=> handlePrev(setNextToken,setTokens,tokens)}
            length={tokens.length}
            token={token}
          />
        </div>
      </div>
    </div>
)}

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