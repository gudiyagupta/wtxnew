"use client"
import Pagination from 'apps/admin/components/pagination';
import { LIMIT, handleNext, handlePrev, handleSearchCategories, selectColor } from 'apps/admin/components/utils/utils';
import { API, withSSRContext } from 'aws-amplify';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AsyncSelect from 'react-select/async';
import Select from 'react-select';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';


const ProductList = () => {
  const [products, setProducts] = useState<any>([])
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [selectFilter, setSelectFilter] = useState<any>(null);
  const [token, setToken] = useState(null);
  const [tokens, setTokens] = useState<[]>([]);
  const [nextToken, setNextToken] = useState(null);
  const [total, setTotal] = useState(0)
  const searchParams: any = useSearchParams()
  const pathname = usePathname()
  const { replace } = useRouter()

  const fetchCategories = async () => {
    let filter: any = {}
    if (search) {
      filter = { name: { matchPhrasePrefix: `${search}` } }
    }
    if (searchParams.get("categoryId")) {
      filter = { productCategoryId: { eq: searchParams.get("categoryId") } }
    }
    if (selectFilter !== null && selectFilter !== undefined) {
      filter = { active: { eq: selectFilter } }
    }
    if (search && (selectFilter !== null)) {
      filter = { name: { matchPhrasePrefix: `${search}` }, active: { eq: selectFilter } }
    }

    try {
      const res = await API.graphql<any>({
        query: searchProducts,
        variables: { limit: LIMIT, filter: filter, nextToken, sort: { direction: "desc", field: "createdAt" } },
      });
      setTotal(res.data.searchProducts.total)
      setToken(res.data.searchProducts.nextToken);
      setTokens((prev): any => [...prev!, res.data.searchProducts.nextToken]);

      setProducts(res?.data?.searchProducts?.items)
      setIsLoading(false)
    } catch (error) {
      console.log(error);
    }
  }

  const toggleStatus = async (id: any, status: boolean) => {
    const load = toast.loading("Loading...")
    try {
      await API.graphql({ query: updateProduct, variables: { input: { id, active: !status } } })
      let temp = structuredClone(products)
      const idx = temp.findIndex((item: any) => item.id === id)
      temp[idx].active = !status
      setProducts(temp)
      toast.success("Product status updated.")
    } catch (error) {
      console.log(error)
      toast.error("Something went wrong !")
    }finally{toast.dismiss(load)}
  }

  useEffect(() => {
    setIsLoading(true)
    setTokens([])
    setToken(null)
    let timer = setTimeout(() => {
      fetchCategories();
    }, 600)

    return () => clearTimeout(timer)
  }, [search, nextToken, selectFilter, searchParams.get("categoryId")]);

  return (
    <div className="row ">
      <div className='d-flex justify-content-between my-3'>
        <h3>Products</h3>
      </div>
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg">
          <div className="p-6">
            <div className="row">
              <div className='input-group w-md-25 col-lg-3 col-md-4 col-12'>
                <input className='form-control search rounded' type='search' onChange={(e) => setSearch(e.target.value)} placeholder='Search by Product Name' />
              </div>
              <div className="col-auto ms-auto">
                <Select
                  isClearable
                  placeholder="Select status"
                  options={[{ label: "Active", value: true }, { label: "Inactive", value: false }]}
                  onChange={(e) => setSelectFilter(e?.value)}
                  theme={selectColor}
                />
              </div>
              <div className="col-auto">
                <AsyncSelect isClearable theme={selectColor} defaultValue={{ label: searchParams.get("value") || "Search Category", value: searchParams.get("categoryId") || null }} required placeholder="Select Category" cacheOptions loadOptions={handleSearchCategories} defaultOptions onChange={(e: any) => {
                  const params = new URLSearchParams(searchParams)
                  if (!e?.value) {
                    params.delete("categoryId")
                    params.delete("value")
                  } else {
                    params.set("categoryId", e?.value)
                    params.set("value", e?.label)
                  }
                  replace(`${pathname}?${params?.toString()}`)
                }} />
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
                        <th>Name</th>
                        <th>Category</th>
                        <th>Subcategory</th>
                        <th className='text-center'>Current Status</th>
                        <th className='text-center'>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products?.length > 0 ? products?.map((item: any) => (
                        <tr key={item?.id}  onClick={()=> window.location.href = `/app/products/view/${item?.id}`}>
                          <td><img src={item?.image || "https://wtx-cdn.s3.amazonaws.com/img/profile.png"} alt='category_img' height={40} width={40} style={{ objectFit: "cover", borderRadius: 7 }} /> <span className='ms-2'>{item?.name}</span></td>
                          <td><img src={item?.productCategory?.image || "https://wtx-cdn.s3.amazonaws.com/img/profile.png"} alt='category_img' height={40} width={40} style={{ objectFit: "cover", borderRadius: 7 }} />
                            <span className='ms-2'>{item?.productCategory?.name}</span>
                          </td>
                          <td><img src={item?.productSubCategory?.image || "https://wtx-cdn.s3.amazonaws.com/img/profile.png"} alt='category_img' height={40} width={40} style={{ objectFit: "cover", borderRadius: 7 }} />
                            <span className='ms-2'>{item?.productSubCategory?.name}</span>
                          </td>

                          <td className='d-flex justify-content-center ' onClick={(e)=>e.stopPropagation()}>
                            <div className="form-check form-switch">
                              <input className="form-check-input" type="checkbox" id="flexSwitchCheckDefault" checked={item?.active}
                              onChange={()=>toggleStatus(item?.id, item?.active)}
                              />
                              <label className="form-check-label" htmlFor="flexSwitchCheckDefault"/>
                            </div>
                            </td>
                          <td align='center' onClick={(e)=>e.stopPropagation()}>
                            <div className="dropdown">
                              <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                <i className="feather-icon icon-more-vertical fs-5"></i>
                              </a>
                              <ul className="dropdown-menu">
                                {/* <li>
                                  <button className="dropdown-item" onClick={() => window.location.href = `/app/subcategories/edit/${item?.id}`}>Edit</button>
                                </li> */}
                                <li>
                                  <button className="dropdown-item" onClick={() => toggleStatus(item?.id, item?.active)}>Make {item?.active ? "Inactive" : "Active"}</button>
                                </li>
                              </ul>
                            </div>
                          </td>
                        </tr>
                      )) :
                        <tr className='text-center py-3'>
                          <td colSpan={8}>
                            <h4 className='m-0 text-muted py-4'>
                              No subcategory Found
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
  )
}

export default ProductList;

const searchProducts = /* GraphQL */ `query SearchProducts(
  $filter: SearchableProductFilterInput
  $sort: [SearchableProductSortInput]
  $limit: Int
  $nextToken: String
) {
  searchProducts(
    filter: $filter
    sort: $sort
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
      id
      code
      name
      description
      image
      images
      documents
      listPrice
      unitPrice
      tierPrice
      unitType
      taxCategoryId
      attributes
      weight
      active
      verified
      taxExempt
      keywords
      leadTime
      rating
      stock
      sellerId
      seller{
        name
      }
      productCategoryId
      productCategory{
        name
        image
      }
      productSubCategoryId
      productSubCategory{
        name
        image
      }
      createdAt
      updatedAt
    }
    nextToken
    total
  }
}
`;
const updateProduct = /* GraphQL */ `mutation UpdateProduct(
  $input: UpdateProductInput!
) {
  updateProduct(input: $input) {
    id
  }
}
`;