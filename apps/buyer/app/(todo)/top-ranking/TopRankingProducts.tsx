"use client"

import { Spinner } from "@wtx/shared/ui";
import { API } from "aws-amplify";
import { useEffect, useState } from "react";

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

  interface Product {
    id: string;
    code: string | null;
    name: string;
    description: string;
    image: string;
    images: string[];
    documents: string[];
    listPrice: number;
    unitPrice: number;
    unitType: string;
    taxCategoryId: string | null;
    attributes: string[];
    weight: number;
    active: boolean;
    verified: boolean;
    taxExempt: boolean;
    keywords: string[];
    leadTime: string;
    rating: number | null;
    stock: number;
    sellerId: string;
    productCategoryId: string;
    productSubCategoryId: string;
    createdAt: string;
    updatedAt: string;
    __typename: string;
  }

const TopRankingProducts = () => {
    
      const [listTopRankings, setListTopRankings] = useState<Product[]>([]);    
      const [spinner, showSpinner] = useState<boolean>(false)
      

    useEffect(() =>{
        listTopRankingsProducts()
    }, [])

    const listTopRankingsProducts = async () =>{
        showSpinner(true)
         try {
            const response = await API.graphql<any>(
                { query: searchProducts,  variables: {
                    sort: { direction: 'asc', field: 'rating' }
                  } }
              );
              setListTopRankings(response?.data?.searchProducts?.items || []);
              showSpinner(false)
            } catch (error) {
                showSpinner(false)
            console.log(error);
         }
    }
    

  return (
    <>
     <Spinner show={spinner}>
        <div className="container-fluid my-5">
        <h3 className="mb-4">Top Rankings</h3>
        <div className="row">
            {
                listTopRankings?.slice(0,18).map((item) =>{
                  console.log(item, "item");
                  
                    return (
                        <div className="col-lg-2 col-sm-3 col-md-4 col-6 mb-4">
                            <a
                            href={`/product/${item?.id}`}
                            className="text-decoration-none text-inherit"
                            >
                            <div className="card card-product">
                                <div className="card-body py-3">
                                <img
                                    src={item?.image}
                                    alt="Grocery Ecommerce Template"
                                    className="mb-3 img-fluid"
                                    style={{height: '200px'}}
                                />
                                <p className="text-truncate" style={{fontSize: '16px'}}>{item?.name}</p>
                                <div className="d-flex justify-content-between">
                                <p className="text-truncate" style={{fontSize: '16px'}}>USD: {item?.listPrice}</p>
                                <p className="text-truncate" style={{fontSize: '16px'}}>Type: {item?.unitType}</p>
                                </div>
                                <p className="text-truncate text-center mb-o" style={{fontSize: '16px'}}>Stock: {item?.stock}</p>
                                </div>
                            </div>
                            </a>
                            </div>
                    )
                })
            }
        </div>
        </div>
        </Spinner>
    </>
  )
}

export default TopRankingProducts