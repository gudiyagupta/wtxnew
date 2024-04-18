/* eslint-disable*/
"use client"
import { API } from 'aws-amplify'
import React, { useEffect, useState } from 'react'
import productListData from '../../../data/product_list.json';
import moment from 'moment';
import { TableHeader } from '@wtx/shared/ui';
import VerifySeller from '../../../components/verify-seller/verify-seller';
import { AdminPageHeader } from "@wtx/shared/ui";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';

const searchProducts = /* GraphQL */ `query SearchProducts(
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
        tierPrice
        sellerId
        productCategoryId
        productSubCategoryId
        createdAt
        updatedAt
        __typename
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
  `

const ProductList = () => {
    const router = useRouter()
    const [currentSeller, setcurrentSeller] = useState<any>(null)
    const [sortingParam, setSortingParam] = useState<any>({
        direction: "desc",
        field: "createdAt"
    })

    // useEffect(() => {
    //     if (typeof window !== 'undefined' && window.localStorage) {
    //         const currentSeller = JSON.parse(window.localStorage.getItem("seller") || '');
    //         setcurrentSeller(currentSeller)
    //     } else {
    //         console.log("not avaialable");
    //     }
    // }, []);

    useEffect(() => {
        // Decode the JWT token when the component mounts
        var getToken = window.localStorage.getItem('accessToken');
        if (getToken) {
          const decoded = jwtDecode(getToken);
          setcurrentSeller(decoded)
        }
      }, []);


    const [productList, setProductList] = useState([])
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [totalOrders, setTotalOrders] = useState<number>(0)
    const [limit, setLimit] = useState(10);
    const [page, setPage] = useState(1);
    const [from, setFrom] = useState(0);
    const [searchParam, setSearchParam] = useState<string>("");
    const [count, setCount] = useState<number | null>(null);
    const [selectFilter, setSelectFilter] = useState<any>('all');



    useEffect(() => {
        if (currentSeller) {
            const timer = setTimeout(()=>{
                fetchListProducts(null, null)
            },250)

            return () => clearTimeout(timer)
        }
    }, [from, searchParam, currentSeller, selectFilter])

    const sortTable = (keyName: string) => {
        const params = {
            direction: sortingParam?.field === keyName ? sortingParam?.direction === "asc" ? "desc" : "asc" : "asc",
            field: keyName
        }
        setSortingParam(params);
        fetchListProducts(params, null)
    }

    const gotoNextPage = (index:number) => {
        setPage(index);
        fetchListProducts(null, index);
    }

    const fetchListProducts = async (params:any, pageCount: any) => {
        setIsLoading(true)
        let filter: any = { sellerId: { eq: currentSeller?.sellerId } };

        if (searchParam) {
            filter = { name: { matchPhrasePrefix: `${searchParam}*` }, active: { eq: productListData?.data[productListData?.data?.length - 2].options }, sellerId: { eq: currentSeller?.sellerId } }
        }
        if (selectFilter) {
            const status: any = productListData?.data.filter((data: any) => {
                const returnData = data?.search_value === selectFilter && data
                return returnData
            })
            if (searchParam) {
                filter = { name: { matchPhrasePrefix: searchParam }, sellerId: { eq: currentSeller?.sellerId } }
            }
            if (searchParam !== 'all' && searchParam) {
                filter = { active: { eq: status[0]?.value }, name: { matchPhrasePrefix: searchParam }, sellerId: { eq: currentSeller?.sellerId } }
            }
            if (searchParam !== 'all' && !searchParam) {
                filter = { active: { eq: status[0]?.value }, sellerId: { eq: currentSeller?.sellerId } }
            }

        }
        try {
            const response = await API.graphql<any>({
                query: searchProducts,
                variables: { limit, from: (pageCount ? pageCount-1 : page-1)*limit, filter: filter, sort: params ? params : sortingParam, }
            });
            response.data?.searchProducts?.items.forEach((item: any) => {
                if (item?.createdAt) {
                    item.createdAt = (moment(item?.createdAt).local().format("D-MMM-YY, HH:mm")).toString();
                    item.tierPrice = item?.tierPrice && JSON.parse(item?.tierPrice || '')
                }
            })
            setProductList(response?.data?.searchProducts?.items)
            setTotalOrders(response.data?.searchProducts?.total ?? 0)
            // setPage(Math)
            setIsLoading(false)
        } catch (error) {
            console.log(error);
        }
    }    

    useEffect(() => {
        if (currentSeller) {
            getData(null)
        }
    }, [currentSeller])

    const getData = async (nextToken: string | null = null) => {
        let count = 0;
        do {
            const result: any = await numberOfOrders(nextToken);
            count += result?.count;
            nextToken = result?.nextToken;
        } while (nextToken);
        setCount(count);
    }
    

    const numberOfOrders = async (token: string | null) => {
        const res = await API.graphql<any>({
            query: searchProducts,
            variables: { limit: 1000, nextToken: token, filter: { sellerId: { eq: currentSeller?.sellerId } } }
        })
        return { count: res?.data?.searchProducts?.items?.length, nextToken: res?.data?.searchProducts?.nextToken };
    }

    const prevPage = () => {
        if (from - limit > 0) {
            setFrom(from - limit)
        } else {
            setFrom(0)
        }
    }

    const nextPage = () => {
        if (from + limit < totalOrders) {
            setFrom(from + limit)
        }
    }

    return (
        <>
            <AdminPageHeader name='Products' buttonName={(currentSeller?.seller?.verified && currentSeller?.seller?.active) ? 'Create Product' : ''} link="/app/product/create" />
            <div className="row ">
                <div className="col-xl-12 col-12 mb-5">
                    <div className="card h-100 card-lg">
                        <TableHeader statusOptions={productListData?.data[productListData?.data?.length - 2].options || []} searchPlaceholder='Search By Product Name' onChange={(e: any) => { setSearchParam(e.target.value) }} handleChange={(e: any) => setSelectFilter(e.target.value)} />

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
                                        <table className="table table-centered table-striped text-nowrap table-borderless mb-0 table-with-checkbox">
                                            <thead className="bg-primary-subtle">
                                                <tr>
                                                    {productListData?.data[productListData?.data?.length - 1].tableColumn?.map((column:any) => (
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
                                                {
                                                // (currentSeller?.seller?.verified && currentSeller?.seller?.active) ?
                                                    productList.length !== 0 ? (
                                                        productList.map((product: any) => {
                                                            return (
                                                                <tr key={product?.id} /* onClick={() => router.push(`/app/product/${product?.id}`)} */ className='cursor-pointer'>
                                                                    <td><Link href={`/app/product/${product?.id}`}>
                                                                        <img src={product?.image || 'https://wtx-cdn.s3.amazonaws.com/img/profile.png'} alt={product?.name} style={{ width: '50px', height: "50px" }} className="img-fluid" /></Link>
                                                                    </td>
                                                                    <td><Link href={`/app/product/${product?.id}`} className="text-reset">{product?.name ? product?.name : 'n/a'}</Link></td>
                                                                    <td>{product?.productCategoryId ? product?.productCategoryId : 'n/a'}</td>
                                                                    <td>{product?.unitPrice ? product?.unitPrice : 'n/a'}</td>
                                                                    <td>{product?.unitType ? product?.unitType : 'n/a'}</td>
                                                                    <td>{product?.stock ? product?.stock : 'n/a'}</td>
                                                                    <td>  {product?.active ? <span className='text-success'>Active</span> : <span className='text-danger'>In Active</span>}</td>
                                                                    <td>{product?.createdAt ? product?.createdAt : 'n/a'}</td>
                                                                    <td><Link href={`/app/product/edit/${product?.id}`} className="btn bg-light text-dark"><i className="bi bi-pencil"></i></Link></td>
                                                                </tr>
                                                            );
                                                        })
                                                    ) : (
                                                        <tr className='text-center py-3'>
                                                            <td colSpan={9}>
                                                                <h3 className='m-0 text-muted py-4'>
                                                                    <i className="fa fa-warning me-2" />
                                                                    No Products Available
                                                                </h3>
                                                            </td>
                                                        </tr>
                                                    ) 
                                                    // :
                                                    // <tr>
                                                    //     <td colSpan={9}>
                                                    //         <VerifySeller />
                                                    //     </td>
                                                    // </tr>
                                                }
                                            </tbody>
                                        </table>
                                    </div>
                                </div>)
                        }
                        <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                            {count !== 0 && !isLoading && <>
                                <span>Showing {((page-1) *limit) + 1} to {(page === (Math.ceil(totalOrders / limit)) ? count : page*limit)} of {count} entries</span>
                                { totalOrders > limit && <nav aria-label="Page navigation example">
                                <ul className="pagination">
                                <li onClick={() => page !== 1 && gotoNextPage(page-1)} className={`page-item ${page === 1 && 'disabled'} cursor-pointer`}><a className="page-link">Prev</a></li>
                                {Array(Math.ceil(totalOrders / limit))?.fill(0).map((item: any, i:number) => {
                                return <li onClick={() => gotoNextPage(i+1)} key={i} className={`page-item ${page === i+1 && 'active'} cursor-pointer`}><a className="page-link" >{i+1}</a></li>
                              })}
                                <li onClick={() => page !== Math.ceil(totalOrders / limit) && gotoNextPage(page+1)} className={`page-item ${page >=  Math.ceil(totalOrders / limit) && 'disabled'} cursor-pointer`}><a className="page-link">Next</a></li>
                                </ul> 
                                </nav> }
                            </>
                            }
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default ProductList