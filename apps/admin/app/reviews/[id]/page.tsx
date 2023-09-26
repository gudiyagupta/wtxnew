"use client"
/* eslint-disable */
import Header from '../../../../../libs/shared/ui/src/components/header/header';
import Layout from '../../../components/layout/layout';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { API, Amplify, Auth, graphqlOperation } from 'aws-amplify';
import awsExports from '../../../../../src/aws-exports';
import { GraphQLQuery } from '@aws-amplify/api';
import Star from 'apps/admin/components/star/star';

// QUERIES START
const getSeller = `
  query GetSeller($id: ID!) {
    getSeller(id: $id) {
      name
      products {
        items {
          active
          createdAt
          id
          image
          rating
          listPrice
          name
          tierPrice
          unitPrice
          feedbacks {
            items {
              rating
              createdAt
              id
              comment
              isVerified
              buyerUser {
                buyer {
                  name
                }
              }
            }
          }
        }
      }
    }
  }
`;
const searchUsers = /* GraphQL */ `
  query SearchUsers(
    $filter: SearchableUserFilterInput
    $sort: [SearchableUserSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableUserAggregationInput]
  ) {
    searchUsers(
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
        photo
        phone
        email
        role
        deleted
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
`;
// QUERIES END

//MUTATIONS START
const updateProductFeedback = /* GraphQL */ `
  mutation UpdateProductFeedback(
    $input: UpdateProductFeedbackInput!
    $condition: ModelProductFeedbackConditionInput
  ) {
    updateProductFeedback(input: $input, condition: $condition) {
      id
    }
  }
`;
//MUTATIONS END 
interface GetSellerFeedback {
  rating: number;
  createdAt: string;
  id: string;
  comment: string;
  isVerified: boolean;
  buyerUser: {
    buyer: {
      name: string;
    };
  };
}
interface GetSellerProduct {
  active: boolean;
  createdAt: string;
  id: string;
  image: string;
  rating: number;
  listPrice: number;
  name: string;
  tierPrice: number;
  unitPrice: number;
  feedbacks: {
    items: GetSellerFeedback[];
  };
}
interface GetSellerResponse {
  name: string;
  products: {
    items: GetSellerProduct[];
  };
}
type GetSellerQuery = {
  getSeller?: GetSellerResponse,
};
export interface IdProps { }
function Id(props: IdProps) {
  const column = ['Image', 'Product Name', 'Status', 'Price', 'Rating', 'Created At', ""];
  const [seller, setSeller] = useState<GetSellerResponse>()
  const [sellerProducts, setSellerProducts] = useState<GetSellerProduct[]>([])
  const params = useParams();
  const Id = params.id;
  const [role, setRole] = useState<string | null>(null);
  useEffect
    (() => {
      Amplify.configure(awsExports);
      fetchSeller()
    }, [])
  useEffect(() => {
    fetchUser();
  }, [])
  const fetchSeller = async () => {
    try {
      const res = await API.graphql<GraphQLQuery<GetSellerQuery>>({
        query: getSeller,
        variables: { id: Id }
      });

      console.log("res", res.data?.getSeller)
      const sellerData = res?.data?.getSeller;

      if (sellerData) {
        try {
          setSeller(sellerData);
          setSellerProducts(sellerData?.products?.items || []);
        } catch (error) {
          console.error("Error parsing JSON data:", error);
        }
      } else {
        console.error("Seller data not found in the response.");
      }
    } catch (error) {
      console.log("error", error);
    }
  };
  async function fetchUser() {
    try {
      const cognito = await Auth.currentAuthenticatedUser();
      const res = await API.graphql<any>(
        graphqlOperation(searchUsers, {
          filter: { id: { eq: cognito.username } },
        })
      );
      console.log("USER DATA", res?.data?.searchUsers?.items[0].role);
      setRole(res?.data?.searchUsers?.items[0].role)

    }
    catch (e) {
      console.log(e)
    }
  }
  async function handleReviewAccept(ReviewId: string) {
    try {
      await API.graphql({
        query: updateProductFeedback,
        variables: {
          input: {
            id: ReviewId,
            isVerified: true,
          },
        },
      });
    } catch (error: any) {
      console.log("ERROR", error);
    }
  }
  async function handleReviewReject(ReviewId: string) {
    try {
      await API.graphql({
        query: updateProductFeedback,
        variables: {
          input: {
            id: ReviewId,
            isVerified: false,
          },
        },
      });
    } catch (error: any) {
      console.log("ERROR", error);
    }
  }
  return (
    <Layout>
      <Header heading={`${seller?.name} Product Review` ?? ""} activePage='Sellers' btnClass='btn-primary' />
      <div className='mt-5'>
        <div className="card-body p-0">
          {
            sellerProducts?.length !== 0 ?
              (<div className="table-responsive">
                <table className="table table-centered table-hover text-nowrap table-borderless mb-0 table-with-checkbox">
                  <thead className="bg-light">
                    <tr>
                      {column.map((column) => (
                        <th key={column}>
                          {column}
                        </th>))}
                    </tr>
                  </thead>
                  <tbody>
                    {
                      sellerProducts?.map((productItem: GetSellerProduct) => (
                        <tr key={productItem.id}>
                          <td>
                            <p> <img src={productItem?.image} className="icon-shape icon-md" /></p>
                          </td>
                          <td><p className="text-reset">{productItem?.name}</p></td>
                          <td>
                            {productItem.active ?
                              (<span className="badge bg-light-primary text-dark-primary">Active</span>) :
                              (<span className="badge bg-light-danger text-dark-danger">Inactive</span>)
                            }
                          </td>
                          <td>$ {productItem?.listPrice}
                          </td>
                          <td>{productItem?.rating ?
                            (
                              <Star maxRating={5} rating={productItem?.rating} />
                            ) :
                            (
                              <div className='ms-1'>No Rating</div>
                            )

                          }</td>
                          <td>{productItem?.createdAt}</td>
                          <td>
                            <div className="dropdown">
                              <p className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                <i className="feather-icon icon-more-vertical fs-5" />
                              </p>
                              <ul className="dropdown-menu">
                                <button type="button" className="dropdown-item" data-bs-toggle="modal" data-bs-target={`#${productItem.id}`}><i className="bi bi-pencil me-3" />View Reviews</button>
                              </ul>
                            </div>
                            {/* PRODUCT REVIEW MODAL */}
                            <div className="modal fade" id={productItem?.id} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                              <div className="modal-dialog modal-dialog-scrollable modal-lg" role="document">
                                <div className="modal-content">
                                  <div className="modal-header">
                                    <h5 className="modal-title" id="exampleModalCenterTitle">{productItem?.name}</h5>
                                    <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                  </div>
                                  <div className="modal-body">
                                    <div className="row">
                                      <div className="col-lg-12 col-12">
                                        {
                                          productItem?.feedbacks?.items.length !== 0 ?
                                            (productItem?.feedbacks?.items.map((data: GetSellerFeedback) => (
                                              <div className="d-flex border-bottom pb-6 mb-6">
                                                <div className="ms-5">
                                                  <h6 className="mb-0">{data?.buyerUser?.buyer?.name}</h6>
                                                  <span className="text-muted">{data.createdAt}</span>
                                                  {data?.isVerified !== null ? (<div className={data.isVerified ? "badge bg-light-primary text-dark-primary ms-2" : "badge bg-light-danger text-dark-danger ms-2"}>
                                                    {data.isVerified && "Accepted"}
                                                    {data.isVerified === false && "Rejected"}
                                                  </div>)
                                                    : (
                                                      <span className='d-flex gap-5 mt-2 mb-2'>
                                                        <button className='btn btn-success' disabled={role==="VIEWER"} onClick={() => handleReviewAccept(data?.id)}>Accept</button>
                                                        <button className='btn btn-danger' disabled={role==="VIEWER"} onClick={() => handleReviewReject(data?.id)}>Reject</button>
                                                      </span>
                                                    )
                                                  }
                                                  <div className="mb-2">
                                                    <Star rating={data?.rating} maxRating={5} />
                                                  </div>
                                                  <div className="comment-container w-100 ms-1" style={{ whiteSpace: 'normal' }}>
                                                    <p>{data?.comment}</p>
                                                  </div>
                                                </div>
                                              </div>
                                            ))) :
                                            (
                                              <div className="d-flex justify-content-center "><h4>No Reviews</h4></div>
                                            )
                                        }
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>) : (<div className="d-flex align-items-center justify-content-center">
                Seller has not uploaded products
              </div>)
          }
        </div>
      </div>
    </Layout >
  );
}

export default Id;
