"use client"
import { Menu, MenuButton, MenuItem, View } from '@aws-amplify/ui-react';
import Pagination from 'apps/admin/components/pagination';
import TableHeader from 'apps/admin/components/table-header/TableHeader';
import { checkAuthStatus, handleNext, handlePrev, toggleStatus } from 'apps/admin/components/utils/utils';
import { API } from 'aws-amplify';
import Categories from "../../../data/sub_category.json"
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';


const SubcategoriesList = () => {
  const LIMIT = 10;
  const router = useRouter()
  const [page, setPage] = useState(1);
  const [subcategories, setSubcategories] = useState<any>([])
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [selectFilter, setSelectFilter] = useState<any>(null);
  const [token, setToken] = useState(null);
  const [tokens, setTokens] = useState<[]>([]);
  const [nextToken, setNextToken] = useState(null);
  const [total, setTotal] = useState(0)
  const searchParams: any = useSearchParams()
  const [sortingParam, setSortingParam] = useState<any>({
    direction: "desc",
    field: "createdAt"
})

const sortTable = (keyName: string) => {
  const params = {
      direction: sortingParam?.direction === "asc" ? "desc" : "asc",
      field: keyName
  }
  setSortingParam(params);
  fetchSubcategories(params, null)
}

const gotoNextPage = (index:number) => {
  setPage(index);
  fetchSubcategories(null, index);
}

  const fetchSubcategories = async (params:any,  pageCount: any) => {
    setIsLoading(true)
    let filter: any = {}
    if (search) {
      filter = { name: { matchPhrasePrefix: `${search}` } }
    }

    if (searchParams.get("categoryId")) {
      filter = { productCategoryId: { eq: searchParams.get("categoryId") } }
    }

    if (searchParams.get("categoryId") && search) {
      filter = { productCategoryId: { eq: searchParams.get("categoryId") } ,name: { matchPhrasePrefix: `${search}` } }
    }
   
    if (searchParams.get("categoryId" && selectFilter !== null && selectFilter !== undefined)) {
      filter = { productCategoryId: { eq: searchParams.get("categoryId") }, active: { eq: selectFilter } }
    }

    if (selectFilter !== null && selectFilter !== undefined ) {
      filter = { active: { eq: selectFilter } }
    }

    if (searchParams.get("categoryId") && search && selectFilter !== null && selectFilter !== undefined) {
      filter = { productCategoryId: { eq: searchParams.get("categoryId") } ,name: { matchPhrasePrefix: `${search}` },active: { eq: selectFilter } }
    }
   

    try {
      const res = await API.graphql<any>({
        query: searchProductSubCategories,
        variables: { limit: LIMIT, from: (pageCount ? pageCount-1 : page-1)*LIMIT, filter: filter, nextToken, sort: params ? params : sortingParam },
      });
      setTotal(res.data.searchProductSubCategories.total)
      setToken(res.data.searchProductSubCategories.nextToken);
      setTokens((prev): any => [...prev!, res.data.searchProductSubCategories.nextToken]);

      setSubcategories(res?.data?.searchProductSubCategories?.items)
      setIsLoading(false)
    } catch (error) {
      console.log(error);
    }
  }

  const handleDelete = async (id: any, products:any ) => {
    if(checkAuthStatus() === false) return toast.error("User doesn't have access !")
    if(products?.length > 0){
      return toast.error("Unable to Delete. Some products are associated with the subcategory !")
    }
    const loading = toast.loading("Loading...")
    try {
      await API.graphql({ query: deleteProductSubCategory, variables: { input: { id }} })
      setSubcategories((prev:any)=>prev.filter((item:any)=>item?.id !== id))
      toast.success("Subcategory Deleted Successfully.")
    } catch (error) {
      console.log(error)
      toast.error("Something went wrong !")
    }finally{toast.dismiss(loading)}
  }


  useEffect(() => {
    setToken(null)
    let timer = setTimeout(() => {
      fetchSubcategories(null, null);
    }, 600)

    return () => clearTimeout(timer)
  }, [search, nextToken, selectFilter, searchParams.get("categoryId")]);

  return (
    <div className="row ">
      <div className='d-flex justify-content-between my-3'>
        <h3>Subcategories</h3>
        <button className='btn btn-primary' onClick={() =>router.push("/app/subcategories/create")}>Create Subcategory</button>
      </div>
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg">
          <TableHeader setSelectFilter={setSelectFilter} searchParams={searchParams} setSearch={setSearch} setTokens={setTokens} search={search}/>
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
                      {subcategories?.length > 0 ? subcategories?.map((item: any) => (
                        <tr key={item?.id}>
                          <td><img src={item?.image || "https://wtx-cdn.s3.amazonaws.com/img/profile.png"} alt='category_img' height={40} width={40} style={{ objectFit: "cover", borderRadius: 7 }} /> <span className='ms-2'>{item?.name}</span></td>

                          <td><img src={item?.productCategory?.image || "https://wtx-cdn.s3.amazonaws.com/img/profile.png"} alt='category_img' height={40} width={40} style={{ objectFit: "cover", borderRadius: 7 }} />
                            <span className='ms-2'>{item?.productCategory?.name}</span>
                          </td>

                          <td align='center'><a target='_blank' href={`/app/products?subCategoryId=${item?.id}&subvalue=${item?.name}`}>
                            <u>{item?.products?.items?.length}</u></a></td>
                          <td className='d-flex justify-content-center align-items-center' onClick={(e) => e.stopPropagation()}>
                            <div className="form-check form-switch" style={{ height: "3rem" }}>
                              <input className="form-check-input" type="checkbox" id="flexSwitchCheckDefault" checked={item?.active}
                                onChange={() => toggleStatus(item?.id, item?.active,updateProductSubCategory,subcategories,setSubcategories)}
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
                              <Link href={`/app/subcategories/edit/${item?.id}`} className="nav-link">
                                  <div className='dropdown-item cursor-pointer'>
                                    Edit
                                  </div>
                              </Link>
                              <div className="nav-link" >
                                <button className="dropdown-item" onClick={() => toggleStatus(item?.id, item?.active, updateProductSubCategory, subcategories, setSubcategories)}>Make {item?.active ? "Inactive" : "Active"}</button>
                                </div>
                                <div className="nav-link"> 
                                <button className="dropdown-item" onClick={() => handleDelete(item?.id, item?.products?.items)}>Delete</button>
                                </div>

                              </div>
                            </div>
                            
                              {/* <Menu trigger={
                                  <MenuButton variation="link" size="small" width="40%">
                                    <i className="feather-icon icon-more-vertical fs-5"></i>
                                  </MenuButton>}>
                                <MenuItem backgroundColor={"#fbfbfb"}><a target='_blank' className="dropdown-item" href={`/app/subcategories/edit/${item?.id}`}>Edit</a></MenuItem>
                                <MenuItem backgroundColor={"#fbfbfb"}><button className="dropdown-item" onClick={() => toggleStatus(item?.id, item?.active, updateProductSubCategory, subcategories, setSubcategories)}>Make {item?.active ? "Inactive" : "Active"}</button></MenuItem>
                                <MenuItem backgroundColor={"#fbfbfb"}><button className="dropdown-item" onClick={() => handleDelete(item?.id, item?.products?.items)}>Delete</button></MenuItem>
                              </Menu> */}
                          </td>
                        </tr>
                      )) :
                        <tr className='text-center py-3'>
                          <td colSpan={8}>
                            <h4 className='m-0 text-muted py-4'>
                              No Subcategory Found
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
              <ul className="pagination">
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

export default SubcategoriesList;

const searchProductSubCategories = /* GraphQL */ `query SearchProductSubCategories(
  $filter: SearchableProductSubCategoryFilterInput
  $sort: [SearchableProductSubCategorySortInput]
  $limit: Int
  $from: Int
  $nextToken: String
) {
  searchProductSubCategories(
    filter: $filter
    from: $from
    sort: $sort
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
      id
      name
      image
      active
      sort
      productCategoryId
      productCategory{
        id
        name
        image
      }
      products{
        items{
          id
        }
      }
      createdAt
    }
    nextToken
    total
  }
}
`;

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