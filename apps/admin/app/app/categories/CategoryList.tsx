"use client"
import Pagination from 'apps/admin/components/pagination';
import { LIMIT, handleNext, handlePrev, selectColor } from 'apps/admin/components/utils/utils';
import { API } from 'aws-amplify';
import { useEffect, useState } from 'react';
import Select from 'react-select';


const CategoryList = () => {
  const [categories, setcategories] = useState<any>([])
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchParam, setSearchParam] = useState<string>("");
  const [selectFilter, setSelectFilter] = useState<any>(null);
  const [token, setToken] = useState(null);
  const [tokens, setTokens] = useState<[]>([]);
  const [nextToken, setNextToken] = useState(null);
  const [total,setTotal] = useState(0)


  const fetchCategories = async () => {
    let filter: any = {}
    if (searchParam) {
      filter = { name: { matchPhrasePrefix: `${searchParam}` } }
    }
    if (selectFilter !== null && selectFilter !== undefined) {
      filter = { active : {eq : selectFilter} }
    }
    if (searchParam && (selectFilter !== null)) {
      filter = { name: { matchPhrasePrefix: `${searchParam}` } , active : {eq : selectFilter} }
    }

    try {
      const res = await API.graphql<any>({
        query: searchProductCategories,
        variables: { limit: LIMIT ,filter:filter,nextToken,sort : {direction: "desc", field: "createdAt"} },
      });
      setTotal(res.data.searchProductCategories.total)
      setToken(res.data.searchProductCategories.nextToken);
      setTokens((prev):any => [...prev!, res.data.searchProductCategories.nextToken]);

      setcategories(res?.data?.searchProductCategories?.items)
      setIsLoading(false)
    } catch (error) {
      console.log(error);
    }
  }

useEffect(() => {
  setIsLoading(true)
  setTokens([])
  setToken(null)
  let timer = setTimeout(()=>{
    fetchCategories();
  },600)

  return ()=>clearTimeout(timer)
}, [searchParam,nextToken,selectFilter]);

return (
    <div className="row ">
        <div className='d-flex justify-content-between my-3'>
            <h3>Categories</h3>
            <button className='btn btn-primary' onClick={()=>window.location.href = "/app/categories/create"}>Create Category</button>
        </div>
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg">
            <div className="p-6">
              <div className="row justify-content-between">
                <div className='input-group w-md-25 col-lg-3 col-md-4 col-12'>
                    <input className='form-control search rounded' type='search' onChange={(e) => setSearchParam(e.target.value)} placeholder='Search by Category Name' />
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
                  <table className="table table-centered  table-hover text-nowrap table-borderless ">
                    <thead className="bg-light">
                      <tr>
                        <th>Photo</th>
                        <th>Name</th>
                        <th className='text-center'>Subcategories</th>
                        <th className='text-center'>Current Status</th>
                        <th className='text-center'>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories?.length > 0 ? categories?.map((category:any) => (
                        <tr key={category?.id}>
                          <td><img src={category?.image || "https://wtx-cdn.s3.amazonaws.com/img/profile.png"} alt='category_img' height={40} width={40} style={{objectFit:"cover",borderRadius:7}}/></td>
                          <td>{category?.name}</td>
                          <td align='center'>{category?.productSubCategories?.items?.length}</td>
                          <td align='center' className={`${category?.active ? 'text-success' : 'text-danger'}`}>{category?.active ? "Active" : "Inactive"}</td>
                          <td align='center'>
                              <div className="dropdown">
                                <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                  <i className="feather-icon icon-more-vertical fs-5"></i>
                                </a>
                                <ul className="dropdown-menu">
                                  <li>
                                    <button className="dropdown-item" onClick={()=>window.location.href = `/app/categories/edit/${category?.id}`}>Edit</button>
                                  </li>
                                </ul>
                              </div>
                            </td>
                        </tr>
                      )) :
                        <tr className='text-center py-3'>
                          <td colSpan={8}>
                            <h4 className='m-0 text-muted py-4'>
                              No category Found
                            </h4>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>)
          }
            {total > LIMIT && (
                <Pagination
                    handleNext={() => handleNext(setNextToken, setToken, token)}
                    handlePrev={() => handlePrev(setNextToken, setTokens, tokens)}
                    length={tokens.length}
                    token={token}
                />
            )}
        </div>
      </div>
    </div>
)}

export default CategoryList;

const searchProductCategories = /* GraphQL */ `query SearchProductCategories(
    $filter: SearchableProductCategoryFilterInput
    $sort: [SearchableProductCategorySortInput]
    $limit: Int
    $nextToken: String
  ) {
    searchProductCategories(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        name
        image
        active
        productSubCategories {
            items {
              id
            }
          }
      }
      nextToken
      total
    }
  }
  ` ;
