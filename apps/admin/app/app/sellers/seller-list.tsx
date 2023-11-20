"use client"
import TableHeader from 'apps/admin/components/table-header/table-header'
import { API } from 'aws-amplify'
import React, { useEffect, useState } from 'react'
import moment from 'moment';
import toast from 'react-hot-toast';


const ProductList = () => {
  const [sellers, setSellers] = useState<any>([])
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [totalOrders, setTotalOrders] = useState<number>(0)
  const [from, setFrom] = useState(0);
  const [searchParam, setSearchParam] = useState<string>("");
  const [count, setCount] = useState<number | null>(null);
  const [selectFilter, setSelectFilter] = useState<any>('all');



  const fetchSellers = async () => {
    let filter: any = {}
    setIsLoading(true)
    if (searchParam) {
      filter = { name: { matchPhrasePrefix: `${searchParam}*` } }
    }
    try {
      const response = await API.graphql<any>({
        query: searchSellers,
        variables: { limit: 100 ,filter:filter}
      });
      response.data?.searchProducts?.items.forEach((item: any) => {
        if (item?.createdAt) {
          item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
          item.tierPrice = item?.tierPrice && JSON.parse(item?.tierPrice || '')
        }
      })

      setSellers(response?.data?.searchSellers?.items)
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
      setSellers(temp)
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    fetchSellers()
  }, [searchParam])
  

return (
  <>
    <div className="row ">
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg">
          <TableHeader searchPlaceholder='Search By Seller Name' onChange={(e) => { setSearchParam(e.target.value) }} handleChange={(e: any) => setSelectFilter(e.target.value)} />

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
                        <th>Status</th>
                        <th className='text-center'>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sellers?.length > 0 ? sellers?.map((seller:any) => (
                        <tr>
                          <td><img src={seller?.image || "https://wtx-cdn.s3.amazonaws.com/img/profile.png"} alt='seller_img' height={40} width={40} style={{objectFit:"cover"}}/></td>
                          <td>{seller?.name}</td>
                          <td>{seller?.email}</td>
                          <td className={`${seller?.verified ? 'text-success' : 'text-danger'}`}>{seller?.verified ? "Active" : "Inactive"}</td>
                          <td align='center'>
                              <div className="dropdown">
                                <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                  <i className="feather-icon icon-more-vertical fs-5"></i>
                                </a>
                                <ul className="dropdown-menu">
                                  <li>
                                    <button className="dropdown-item" onClick={()=>toggleSellerStatus(seller?.id,seller?.verified)}>
                                      {/* <i className="bi bi-trash me-3"></i> */}
                                      {seller?.active ? "Make Active" : "Make Inactive"}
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
          <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
            {/* {count !== 0 && <>
              <span>Showing {from + 1} to {(count && from + limit <= count ? from + limit : count)} of {count} entries</span>
              <nav className="mt-2 mt-md-0">
                <ul className="pagination mb-0 ">
                  <li onClick={prevPage} className={`btn btn-primary ${from - limit < 0 ? "disabled" : ""}`}><a className="text-light">Previous</a></li>
                  <li onClick={nextPage} className={`btn btn-primary ms-2 ${from + limit > totalOrders ? "disabled" : ""}`}><a className="text-light">Next</a></li>
                </ul>
              </nav>
            </>
            } */}
          </div>
        </div>
      </div>
    </div>
  </>
)
          }

export default ProductList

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