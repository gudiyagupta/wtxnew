'use client'
import AdminLayout from "apps/seller/components/admin-layout/admin-layout";
import { useEffect, useState } from "react";
import { useGlobalContext } from "../../context/store";
import { API } from "aws-amplify";
import { GraphQLQuery } from "@aws-amplify/api";
import { algolia, isEditor, isOwner, isViewer } from "@wtx/helper";
import { Spinner } from "@wtx/shared/ui";

const ProductLayout = () => {
    const { presentSeller, allSellers } = useGlobalContext();
    const [filterArr, setFilterArray] = useState<any>([])
    const [filter, setFilter] = useState<string>('')
    const [products, setProducts] = useState<any>()
    const [search, setSearch] = useState<string>("");
    const [nextArr, setNextArr] = useState<any>([])
    const [spinner, showSpinner] = useState<boolean>(false)

    const handleRowClick = (productID: string) => {
        window.location.href = `/products/${productID}`
    };

    useEffect(() => {
        handleGetProducts(null, true)
    }, [presentSeller])

    useEffect(() => {
        handleSearch()
    }, [search])

    useEffect(() => {
        if (filter)
            setProducts([])
    }, [filter])

    const handleGetProducts = async (token: string | null, prev: boolean) => {
        try {
            showSpinner(true)
            if (presentSeller?.sellerId) {
                let productsData = await API.graphql<GraphQLQuery<any>>({
                    query: customSearchProducts,
                    variables: {
                        filter: { sellerId: { eq: presentSeller?.sellerId } },
                        sort: { direction: 'desc', field: 'createdAt' },
                        limit: 7,
                        nextToken: token
                    }
                })
                if (productsData?.data?.searchProducts?.items?.length) {
                    if (productsData?.data?.searchProducts?.nextToken && prev) {
                        let newProducts = productsData?.data?.searchProducts?.nextToken
                        setNextArr((prev: string) => ([...prev, newProducts]))
                    }
                    setProducts(productsData?.data?.searchProducts?.items)
                }
            }
        } catch (err) {
            console.log(err)
        } finally { showSpinner(false) }
    }

    const nextPage = () => {
        if (!filter) {
            if (nextArr[nextArr.length - 1] !== null) {
                handleGetProducts(nextArr[nextArr.length - 1], true)
            }
        } else {
            if (filterArr[filterArr.length - 1] !== null) {
                handelSearchFilter(search, filter, filterArr[filterArr.length - 1], true)
            }
        }
    }

    const prevPage = () => {
        if (!filter) {
            if (nextArr.length <= 3) {
                handleGetProducts(null, false)
                if (nextArr.length === 3) {
                    setNextArr(nextArr.slice(0, -1))
                }
            } else {
                handleGetProducts(nextArr[nextArr.length - 3], false)
                setNextArr(nextArr.slice(0, -1))
            }
        } else {
            if (filterArr.length <= 3) {
                handelSearchFilter(search, filter, null, false)
                if (filterArr.length === 3) {
                    setFilterArray(filterArr.slice(0, -1))
                }
            } else {
                handelSearchFilter(search, filter, filterArr[filterArr.length - 3], false)
                setFilterArray(filterArr.slice(0, -1))
            }
        }
    }

    const handelSearchFilter = async (search: string, status: string, token: string | null, prev: boolean) => {
        if (status && search) {
            try {
                let searchData = await API.graphql<GraphQLQuery<any>>({
                    query: customSearchProducts,
                    variables: {
                        filter: { sellerId: { eq: presentSeller?.id }, active: { eq: status === 'Active' ? true : false }, name: { matchPhrasePrefix: search } },
                        sort: { direction: 'desc', field: 'createdAt' },
                        limit: 7,
                        nextToken: token
                    }
                })
                if (searchData?.data?.searchProducts?.items?.length) {
                    if (searchData?.data?.searchProducts?.nextToken && prev) {
                        let newProducts = searchData?.data?.searchProducts?.nextToken
                        setFilterArray((prev: string) => ([...prev, newProducts]))
                    }
                    setProducts(searchData?.data?.searchProducts?.items)
                }
            } catch (err) {
                console.log(err)
            }
        } else if (status) {
            try {
                let searchData = await API.graphql<GraphQLQuery<any>>({
                    query: customSearchProducts,
                    variables: {
                        filter: { sellerId: { eq: presentSeller?.id }, active: { eq: status === 'Active' ? true : false } },
                        sort: { direction: 'desc', field: 'createdAt' },
                        limit: 7,
                        nextToken: token
                    }
                })
                if (searchData?.data?.searchProducts?.items?.length) {
                    if (searchData?.data?.searchProducts?.nextToken && prev) {
                        let newProducts = searchData?.data?.searchProducts?.nextToken
                        setFilterArray((prev: string) => ([...prev, newProducts]))
                    }
                    setProducts(searchData?.data?.searchProducts?.items)
                }
            } catch (err) {
                console.log(err)
            }
        }
        else {
            setSearch('')
            handleGetProducts(nextArr[nextArr.length - 2], false)
        }
    }

    const handleSearch = async () => {
        if (search) {
            setSearch(search)
            try {
                if (search) {
                    let faceFilters = [`seller.id:${presentSeller?.sellerId}`]
                    let searchData: any = await algolia.initIndex('product').search(search, {
                        facetFilters: faceFilters,
                        hitsPerPage: 10,
                        page: 0,
                    })
                    console.log(searchData, 'hello searchData')
                }
                else {
                    handleGetProducts(nextArr[nextArr.length - 2], false)
                }
            } catch (err) {
                console.log(err)
            }
        }
    }

    const handleUpdate = (data: any) => {
        window.location.href = `/products/${data?.id}/update`
    }

    const handleDelete = (id: any, index: number) => {
        console.log(id, 'hello id')
    }

    return (
        <AdminLayout>
            <div className={'container p-0 m-0'}>
                <div className="header mb-4">
                    <div className="header-body">
                        <div className="row align-items-end">
                            <div className="col">
                                <h1 className="header-title">Products</h1>
                            </div>
                            {isOwner(presentSeller?.role) &&
                                <div className="col-auto" onClick={() => window.location.href = '/products/create'}>
                                    <div className="btn btn-dark lift">Add Product</div>
                                </div>}
                        </div>
                    </div>
                </div>
                <Spinner show={spinner}>
                    <div className="d-lg-flex">
                        <div className="col-xl-12 col-12 mb-5">
                            <div className="card h-100 card-lg">
                                <div className="px-6 py-6 ">
                                    {/* <div className="d-flex justify-content-between" role="search">
                                        <div className="col-lg-4 col-md-6 col-12 mb-2 mb-lg-0">
                                            <input className="form-control" type="search" placeholder='Search Products By Name' aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
                                        </div>
                                        <div className='dropdown'>
                                            <a className='dropdown-ellipses' role='button' data-bs-toggle='dropdown' aria-haspopup='true' aria-expanded='true'>
                                                <button className='btn btn-gray border dropdown-toggle'>{filter ? <>Status: {filter}</> : <>Select Status</>}</button>
                                            </a>
                                            <div className='dropdown-menu' aria-labelledby='dropdownMenuLink'>
                                                <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'Active', null, true); setFilter('Active') }}>
                                                    Active
                                                </div>
                                                <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'Inactive', null, true); setFilter('Inactive') }}>
                                                    Inactive
                                                </div>
                                                <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, '', null, true); setFilter('') }}>
                                                    Clear Filter
                                                </div>
                                            </div>
                                        </div>
                                    </div> */}
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table table-centered table-hover text-nowrap table-borderless mb-0">
                                            <thead className="bg-light">
                                                <tr>
                                                    <th>Image</th>
                                                    <th>Product Name</th>
                                                    <th className='text-start'>Category</th>
                                                    <th className='text-center'>Price</th>
                                                    <th className='text-center'>Status</th>
                                                    {/* {!isViewer((allSellers?.filter((x: { sellerId: string }) => (x.sellerId === presentSeller?.id))[0]?.role)) &&
                                                        <th className='text-center'>Actions</th>} */}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {
                                                    products?.length > 0 ? products?.map((data: any, index: number) => (
                                                        <tr key={index} className="cursor-pointer">
                                                            <td onClick={() => handleRowClick(data?.id)}><img src={data?.image} className="icon-shape icon-md" /></td>
                                                            <td onClick={() => handleRowClick(data?.id)}>{data?.name}</td>
                                                            <td className='text-start' onClick={() => handleRowClick(data?.id)}>{data?.productCategory?.name}</td>
                                                            <td className='text-center' onClick={() => handleRowClick(data?.id)}>$ {data?.listPrice}</td>
                                                            <td className='text-center'>{data?.active ? <span className='text-success'>Active</span> : <span className='text-danger'>Deactive</span>}</td>
                                                            {/* <td className='text-center'> */}
                                                            {/* {(isEditor(presentSeller?.role) || isOwner(presentSeller?.role) && <span onClick={() => handleUpdate(data)}><i className="bi bi-pencil-square me-3"></i></span>)} */}
                                                            {/* {isOwner(presentSeller?.role) && <i className="bi bi-trash3 cursor-pointer" onClick={() => handleDelete(data?.id, index)}></i>} */}
                                                            {/* </td> */}
                                                        </tr>
                                                    )) : <tr className='text-center py-3'>
                                                        <td colSpan={7}>
                                                            <span className='m-0 fs-5'>
                                                                No Products Exist
                                                            </span>
                                                        </td>
                                                    </tr>
                                                }
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                {!search &&
                                    <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                                        <nav className="mt-2 mt-md-0">
                                            <ul className="pagination mb-0 ">
                                                <li onClick={prevPage} className={`btn btn-primary`}><a className="text-light">Previous</a></li>
                                                <li onClick={nextPage} className={`btn btn-primary ms-2`}><a className="text-light">Next</a></li>
                                            </ul>
                                        </nav>
                                    </div>
                                }
                            </div>
                        </div>
                    </div>
                </Spinner>
            </div >
        </AdminLayout >
    )
}

export default ProductLayout

const customSearchProducts = /* GraphQL */ `
  query SearchProducts(
    $filter: SearchableProductFilterInput
    $sort: [SearchableProductSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableProductAggregationInput]
  ) {
    searchProducts(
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
        productCategoryId
        productSubCategoryId
        createdAt
        updatedAt
        productCategory {
        active
        createdAt
        id
        image
        name
        productType
      }
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
              __typename
            }
          }
        }
        __typename
      }
      __typename
    }
  }
`;