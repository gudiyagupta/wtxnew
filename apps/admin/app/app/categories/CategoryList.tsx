"use client"

import Pagination from 'apps/admin/components/pagination';
import TableHeader from 'apps/admin/components/table-header/TableHeader';
import { LIMIT, checkAuthStatus, handleNext, handlePrev } from 'apps/admin/components/utils/utils';
import { API } from 'aws-amplify';
import Categories from "../../../data/category.json"
import Link from 'next/link';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';


const CategoryList = () => {
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [categories, setcategories] = useState<any>([])
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [selectFilter, setSelectFilter] = useState<any>(null);
  const [token, setToken] = useState(null);
  const [tokens, setTokens] = useState<[]>([]);
  const [nextToken, setNextToken] = useState(null);
  const [total, setTotal] = useState(0)
  const [updating,setUpdating] = useState(false)
  const [sortingParam, setSortingParam] = useState<any>({
    direction: "desc",
    field: "createdAt"
})

const sortTable = (keyName: string) => {
  const params = {
    direction: sortingParam?.field === keyName ? sortingParam?.direction === "asc" ? "desc" : "asc" : "asc",
    field: keyName
  }
  setSortingParam(params);
  fetchCategories(params, null)
}

const gotoNextPage = (index:number) => {
  setPage(index);
  fetchCategories(null, index);
}


  const fetchCategories = async (params:any,  pageCount: any) => {
    setIsLoading(true)
    let filter: any = {}
    if (search) {
      filter = { name: { matchPhrasePrefix: `${search}` } }
    }
    if (selectFilter !== null && selectFilter !== undefined) {
      filter = { active: { eq: selectFilter } }
    }
    if (search && (selectFilter !== null)) {
      filter = { name: { matchPhrasePrefix: `${search}` }, active: { eq: selectFilter } }
    }

    try {
      const res = await API.graphql<any>({
        query: searchProductCategories,
        variables: { limit,from: (pageCount ? pageCount-1 : page-1)*limit, filter: filter, nextToken,  sort: params ? params : sortingParam,},
      });
      setTotal(res.data.searchProductCategories.total)
      setToken(res.data.searchProductCategories.nextToken);
      setTokens((prev): any => [...prev!, res.data.searchProductCategories.nextToken]);

      setcategories(res?.data?.searchProductCategories?.items)
      setIsLoading(false)
    } catch (error) {
      console.log(error);
    }
  }

  const toggleStatus = async (id: any, status: boolean,subcategories:any) => {
    if(checkAuthStatus() === false) return toast.error("User doesn't have access !")
    setUpdating(true)
    const loading = toast.loading("Loading...")
    try {
      await API.graphql({ query: updateProductCategory, variables: { input: { id, active: !status } } })
      for(const item of subcategories){
        await API.graphql({query: updateProductSubCategory, variables: { input: { id:item?.id, active: !status } } })
      }
      const temp = structuredClone(categories)
      const idx = temp.findIndex((item: any) => item.id === id)
      temp[idx].active = !status
      setcategories(temp)
      toast.success("Category status updated.")
    } catch (error) {
      console.log(error)
      toast.error("Something went wrong !")
    }finally{
      setUpdating(false)
      toast.dismiss(loading)}
  }
  

  const handleDelete = async (id: any, products:any, subcategories:any ) => {
    if(!checkAuthStatus()) return toast.error("User doesn't have access !")
    if(products?.length > 0){
      return toast.error("Unable to Delete. Some products are associated with this category !")
    }
    const loading = toast.loading("Loading...")
    try {
      await API.graphql({ query: deleteProductCategory, variables: { input: { id }} })

      for(const item of subcategories){
        await API.graphql({query: deleteProductSubCategory, variables: { input: { id:item?.id} } })
      }

      setcategories((prev:any)=>prev.filter((item:any)=>item?.id !== id))
      toast.success("Category Deleted Successfully.")
    } catch (error) {
      console.log(error)
      toast.error("Something went wrong !")
    }finally{toast.dismiss(loading)}
  }

  useEffect(() => {
    setToken(null)
    const timer = setTimeout(() => {
      fetchCategories(null, null);
    }, 600)

    return () => clearTimeout(timer)
  }, [search, nextToken, selectFilter]);

  return (
    <div className="row ">
      <div className='d-flex justify-content-between my-3'>
        <h3>Categories</h3>
        <Link className='btn btn-primary' href = "/app/categories/create">Create Category</Link>
      </div>
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg">
          <TableHeader setSelectFilter={setSelectFilter} setSearch={setSearch} setTokens={setTokens} search={search}/>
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
                      {categories?.length > 0 ? categories?.map((category: any) => (
                        <tr key={category?.id}>
                          <td><img src={category?.image || "https://wtx-cdn.s3.amazonaws.com/img/profile.png"} alt='category_img' height={40} width={40} style={{ objectFit: "cover", borderRadius: 7 }} /> <span className='ms-2'>{category?.name}</span></td>

                          <td align='center'><a target='_blank' href={`/app/subcategories?categoryId=${category?.id}&value=${category?.name}`}><u>{category?.productSubCategories?.items?.length}</u></a></td>

                          <td align='center'><a target='_blank' href={`/app/products?categoryId=${category?.id}&value=${category?.name}`}><u>{category?.products?.items?.length}</u></a></td>

                          <td className='d-flex justify-content-center align-items-center' onClick={(e) => e.stopPropagation()}>
                            <div className="form-check form-switch" style={{ height: "3rem" }}>
                              <input disabled={updating} className="form-check-input" type="checkbox" id="flexSwitchCheckDefault" checked={category?.active}
                                onChange={() => toggleStatus(category?.id, category?.active,category?.productSubCategories?.items)}
                              />
                              <label className="form-check-label" htmlFor="flexSwitchCheckDefault" />
                            </div>
                          </td>
                          
                          <td align='center'>
                            <div className='dropdown'>
                              <a className='ps-5 nav-link' role='button' data-bs-toggle='dropdown' aria-haspopup='true' aria-expanded='true'>
                              <i className="bi bi-three-dots-vertical"></i>
                              </a>
                              <div className='dropdown-menu'>
                              <Link href={`/app/categories/edit/${category?.id}`} className="nav-link">
                                  <div className='dropdown-item cursor-pointer'>
                                    Edit
                                  </div>
                              </Link>
                              <div className="nav-link" >
                                <button className="dropdown-item" onClick={() => toggleStatus(category?.id, category?.active,category?.productSubCategories?.items)}>Make {category?.active ? "Inactive" : "Active"}</button>
                                </div>
                                <div className="nav-link"> 
                                <button className="dropdown-item" onClick={() => handleDelete(category?.id,category?.products?.items,category?.productSubCategories?.items)}>Delete</button>
                                </div>

                              </div>
                            </div>
                            {/* <Menu trigger={
                                  <MenuButton variation="link" size="small" width="40%">
                                    <i className="feather-icon icon-more-vertical fs-5"></i>
                                  </MenuButton>}>
                                <MenuItem backgroundColor={"#fbfbfb"}><a target='_blank' href={`/app/categories/edit/${category?.id}`} className="dropdown-item">Edit</a></MenuItem>
                                <MenuItem backgroundColor={"#fbfbfb"}><button className="dropdown-item" onClick={() => toggleStatus(category?.id, category?.active,category?.productSubCategories?.items)}>Make {category?.active ? "Inactive" : "Active"}</button></MenuItem>
                                <MenuItem backgroundColor={"#fbfbfb"}> <button className="dropdown-item" onClick={() => handleDelete(category?.id,category?.products?.items,category?.productSubCategories?.items)}>Delete</button></MenuItem>
                              </Menu> */}
                          </td>
                        </tr>
                      )) :
                        <tr className='text-center py-3'>
                          <td colSpan={8}>
                            <h4 className='m-0 text-muted py-4'>
                              No Category Found
                            </h4>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>)
          }
          {total > limit && (
            <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
            {total !== 0 && !isLoading && <>
                <span>Showing {((page-1) *limit) + 1} to {(page === (Math.ceil(total / limit)) ? total : page*limit)} of {total} entries</span>
                { total > limit && <nav aria-label="Page navigation example">
                <ul className="pagination">
                <li onClick={() => page !== 1 && gotoNextPage(page-1)} className={`page-item ${page === 1 && 'disabled'} cursor-pointer`}><a className="page-link">Prev</a></li>
                {Array(Math.ceil(total / limit))?.fill(0).map((item: any, i:number) => {
                return <li onClick={() => gotoNextPage(i+1)} key={i} className={`page-item ${page === i+1 && 'active'} cursor-pointer`}><a className="page-link" >{i+1}</a></li>
              })}
                <li onClick={() => page !== Math.ceil(total / limit) && gotoNextPage(page+1)} className={`page-item ${page >=  Math.ceil(total / limit) && 'disabled'} cursor-pointer`}><a className="page-link">Next</a></li>
                </ul> 
                </nav> }
            </>
            }
        </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CategoryList;

const searchProductCategories = /* GraphQL */ `query SearchProductCategories(
    $filter: SearchableProductCategoryFilterInput
    $sort: [SearchableProductCategorySortInput]
    $limit: Int
    $from: Int
    $nextToken: String
  ) {
    searchProductCategories(
      from: $from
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
        products{
          items{
            id
          }
        }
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
const updateProductCategory = /* GraphQL */ `mutation UpdateProductCategory(
    $input: UpdateProductCategoryInput!
  ) {
    updateProductCategory(input: $input) {
      id
    }
  }
  `
const deleteProductCategory = /* GraphQL */ `mutation DeleteProductCategory(
    $input: DeleteProductCategoryInput!
  ) {
    deleteProductCategory(input: $input) {
      id
    }
  }
  `
  const updateProductSubCategory = /* GraphQL */ `mutation UpdateProductSubCategory(
    $input: UpdateProductSubCategoryInput!
  ) {
    updateProductSubCategory(input: $input) {
      id
    }
  }
  `;
  const deleteProductSubCategory = /* GraphQL */ `mutation DeleteProductSubCategory(
    $input: DeleteProductSubCategoryInput!
    $condition: ModelProductSubCategoryConditionInput
  ) {
    deleteProductSubCategory(input: $input, condition: $condition) {
      id
    }
  }
  ` ;