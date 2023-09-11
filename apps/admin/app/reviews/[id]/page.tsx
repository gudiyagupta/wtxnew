"use client"
/* eslint-disable */
import Header from '../../../../../libs/shared/ui/src/components/header/header';
import Layout from '../../../components/layout/layout';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { API, Amplify } from 'aws-amplify';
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
// QUERIES END


interface ProductItem {
  active: boolean,
  createdAt: string,
  productCategory: {
    name: string
  },
  id: string,
  image: string,
  listPrice: number,
  name: string,
  tierPrice: string,
  unitPrice: number
}

interface Products {
  items: ProductItem[],

}

interface Seller {
  id: string,
  name?: string | null,
  profile?: string | null,
  image?: string | null,
  active?: boolean | null,
  verified?: boolean | null,
  phone?: string | null,
  email?: string | null,
  address?: string | null,
  images?: string | null,
  documents?: string | null,
  rating?: number | null,
  products?: Products,
  createdAt: string,
  updatedAt: string,
}



type GetSellerQuery = {
  getSeller?: Seller,
};
export interface IdProps { }
function Id(props: IdProps) {
  const column = ['Image', 'Product Name', 'Status', 'Price', 'Created At', ""];
  const [seller, setSeller] = useState<any>()
  const [sellerProducts, setSellerProducts] = useState<any>()
  const params = useParams();
  const Id = params.id;
  useEffect
    (() => {
      Amplify.configure(awsExports);
      fetchSeller()
    }, [])
  const fetchSeller = async () => {
    try {
      const res = await API.graphql<any>({
        query: getSeller,
        variables: { id: Id }
      });
      console.log("res", res.data?.getSeller)
      const sellerData = res?.data?.getSeller;
      if (sellerData) {
        try {
          setSeller(sellerData);
          setSellerProducts(sellerData.products?.items || []);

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
                      sellerProducts?.map((productItem: any) => (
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
                            <div className="modal fade" id={productItem?.id} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
                              <div className="modal-dialog modal-dialog-centered" role="document">
                                <div className="modal-content">
                                  <div className="modal-header">
                                    <h5 className="modal-title" id="exampleModalCenterTitle">{productItem?.name}</h5>
                                    <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                  </div>
                                  <div className="modal-body">
                                    <div className="row">
                                      <div className="col-lg-12 col-12">
                                        {productItem?.feedbacks?.items.map((data: any) => (
                                          <div className="d-flex border-bottom pb-6 mb-6">
                                            <div className="ms-5">
                                              <h6 className="mb-0">{data?.buyerUser?.buyer?.name}</h6>
                                              <span className="text-muted">{data.createdAt}</span>
                                              <span className="text-primary ms-3 fw-bold">Verified Review</span>
                                              <div className="mb-2">
                                                <Star rating={data?.rating} maxRating={5} />
                                              </div>
                                              <div className="comment-container w-100" style={{ whiteSpace: 'normal' }}>
                                                <p>{data?.comment}</p>
                                              </div>
                                            </div>
                                          </div>
                                        ))}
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
                Seller has not uploaded any product
              </div>)
          }
        </div>
      </div>
    </Layout >
  );
}

export default Id;
