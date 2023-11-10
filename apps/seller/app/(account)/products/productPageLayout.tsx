'use client'
import { API, GraphQLQuery } from '@aws-amplify/api';
import { algolia, isViewer } from '@wtx/helper';
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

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

interface CustomSearchProductsProps {
    searchProducts: {
        items: {
            id: string
            name: string | null
            image: string | null
            images: string | null
            documents: string | null
            listPrice: number | null
            unitPrice: number | null
            tierPrice: number | null
            unitType: string | null
            taxCategoryId: string | null
            attributes: string | null
            weight: number | null
            active: string | null
            verified: boolean | null
            keywords: string | null
            leadTime: string | null
            rating: number | null
            stock: number | null
            sellerId: string | null
            productCategoryId: string | null
            productSubCategoryId: string | null
            createdAt: string | null
            updatedAt: string | null
            productCategory: {
                name: string | null
                image: string | null
                id: string | null
                active: string | null
            }
        }[]
        nextToken: string | null
    }
}
interface Product {
    id: string;
    name: string;
    image: string;
    listPrice: number;
    unitPrice: number;
    tierPrice: string | null;
    active: boolean;
    verified: boolean;
    createdAt: string;
    updatedAt: string;
    productCategory: {
        name: string;
    };
}

const ProductPageLayout = () => {
    const router = useRouter();
    const sellerData = useSelector((store: any) => store.slice)
    const [presentSeller, setPresentSeller] = useState<any>()
    const [allSellers, setAllSellers] = useState<any>()

    useEffect(() => {
        setPresentSeller(sellerData?.present_seller)
        setAllSellers(sellerData?.all_sellers)
    }, [])

    const [filterArr, setFilterArray] = useState<any>([])
    const [filter, setFilter] = useState<string>('')
    const [products, setProducts] = useState<any>()
    const [search, setSearch] = useState<string>("");
    const [nextArr, setNextArr] = useState<any>([])

    const handleRowClick = (productID: string) => {
        router.push(`/products/${productID}`);
    };

    useEffect(() => {
        handleGetProducts(null, true)
    }, [])

    useEffect(() => {
        if (filter)
            setProducts([])
    }, [filter])

    useEffect(() => {
        handleSearch()
    }, [search])

    const handleGetProducts = async (token: string | null, prev: boolean) => {
        try {
            let productsData = await API.graphql<GraphQLQuery<CustomSearchProductsProps>>({
                query: customSearchProducts,
                variables: {
                    filter: { sellerId: { eq: presentSeller?.id } },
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
        } catch (err) {
            console.log(err)
        }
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
                let searchData = await API.graphql<GraphQLQuery<CustomSearchProductsProps>>({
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
                let searchData = await API.graphql<GraphQLQuery<CustomSearchProductsProps>>({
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
                    let faceFilters = [`seller.id:${presentSeller?.id}`]
                    let searchData: any = await algolia.initIndex('product').search(search, {
                        facetFilters: faceFilters,
                        hitsPerPage: 10,
                        page: 0,
                    })
                    // setProducts(searchData?.hits)
                    console.log(searchData, 'hello searchData')
                    // setProducts(searchData?.data?.searchProducts?.items)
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
        router.push(`/products/${data?.id}/update`)
    }

    return (
        <section>
            <div className={'container p-0 m-0'}>
                {/* <Header heading='Products' btnName={isOwner((allSellers?.filter((x: { sellerId: string }) => (x.sellerId === presentSeller?.id))[0]?.role)) ? `Add Product` : ``} btnClass='primary' /> */}
                <div className="row ">
                    <div className="col-xl-12 col-12 mb-5">
                        <div className="card h-100 card-lg">
                            <div className="px-6 py-6 ">
                                <div className="d-flex justify-content-between" role="search">
                                    <div className="col-lg-4 col-md-6 col-12 mb-2 mb-lg-0">
                                        <input className="form-control" type="search" placeholder='Search Products By Name' aria-label="Search" value={search} onChange={(e) => { setSearch(e.target.value) }} />
                                    </div>
                                    <div className='dropdown'>
                                        <a className='dropdown-ellipses' role='button' data-bs-toggle='dropdown' aria-haspopup='true' aria-expanded='true'>
                                            <button className='btn btn-gray border dropdown-toggle'>{filter ? <>Status: {filter}</> : <>Select Status</>}</button>
                                        </a>
                                        <div className='dropdown-menu' aria-labelledby='dropdownMenuLink'>
                                            <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'Active', null, true); setFilter('Active') }}>
                                                Active
                                            </div>
                                            <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'Disactive', null, true); setFilter('Disactive') }}>
                                                Disactive
                                            </div>
                                            <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, '', null, true); setFilter('') }}>
                                                Clear Filter
                                            </div>
                                        </div>
                                    </div>
                                </div>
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
                                                {!isViewer((allSellers?.filter((x: { sellerId: string }) => (x.sellerId === presentSeller?.id))[0]?.role)) &&
                                                    <th className='text-center'>Actions</th>
                                                }
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {
                                                products?.map((data: Product, index: number) => (
                                                    <tr key={index} className="cursor-pointer">
                                                        <td onClick={() => handleRowClick(data?.id)}><img src={data?.image} className="icon-shape icon-md" /></td>
                                                        <td onClick={() => handleRowClick(data?.id)}>{data?.name}</td>
                                                        <td className='text-start' onClick={() => handleRowClick(data?.id)}>{data?.productCategory?.name}</td>
                                                        <td className='text-center' onClick={() => handleRowClick(data?.id)}>$ {data?.listPrice}</td>
                                                        <td className='text-center'>{data?.active ? <span className='text-success'>Active</span> : <span className='text-danger'>Deactive</span>}</td>
                                                        {!isViewer((allSellers?.filter((x: { sellerId: string }) => (x.sellerId === presentSeller?.id))[0]?.role)) &&
                                                            <td className='text-center'>
                                                                <div className="dropdown">
                                                                    <a className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                                                        <i className="feather-icon icon-more-vertical fs-5" />
                                                                    </a>
                                                                    <ul className="dropdown-menu" onClick={() => handleUpdate(data)} >
                                                                        <li><button type="button" className="dropdown-item"><i className="bi bi-pencil me-3" />Edit</button></li>
                                                                    </ul>
                                                                </div>
                                                            </td>
                                                        }
                                                    </tr>
                                                ))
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
            </div>
        </section>
    )
}

export default ProductPageLayout
