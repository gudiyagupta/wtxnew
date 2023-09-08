"use client"
/* eslint-disable */
import Header from '../../../../../libs/shared/ui/src/components/header/header';
import Layout from '../../../components/layout/layout';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { API, Amplify } from 'aws-amplify';
import awsExports from '../../../../../src/aws-exports';
import Star from 'apps/admin/components/star/star';
import Link from 'next/link';
import { GraphQLQuery } from '@aws-amplify/api';

// QUERIES START
const getSeller = `
  query GetSeller($id: ID!) {
    getSeller(id: $id) {
      active
      verified
      name
      images
      profile
      rating
      updatedAt
      createdAt
      documents
      email
      id
      image
      address
      phone
      products {
        items {
          active
          createdAt
          productCategory {
            name
          }
          id
          image
          listPrice
          name
          tierPrice
          unitPrice
        }
      }
    }
  }
`;
// QUERIES END

// MUTATIONS START
const updateSeller = /* GraphQL */ `
  mutation UpdateSeller(
    $input: UpdateSellerInput!
    $condition: ModelSellerConditionInput
  ) {
    updateSeller(input: $input, condition: $condition) {
      id
    }
  }
`;
// MUTATIONS END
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

interface DeliveryAddress {
  address_line1: string,
  address_line2: string,
  city: string,
  state: string,
  country: string,
  postal_code: string
}

interface Certificate {
  url: string
}

interface Document {
  name: string,
  url: string
}

export type GetSellerQuery = {
  getSeller?: Seller,
};
export interface IdProps { }
function Id(props: IdProps) {
  const column = ['Image', 'Product Name', 'Category', 'Status', 'Price', 'Created At', ""];
  const options = ["Active", "Deactive", "On Hold"];
  const [tab, setTab] = useState('details');
  const [seller, setSeller] = useState<Seller>()
  const [sellerProducts, setSellerProducts] = useState<ProductItem[]>()
  const [sellerAddress, setSellerAddress] = useState<DeliveryAddress>()
  const [sellerCertificates, setSellerCertificates] = useState<Certificate[]>()
  const [sellerGallery, setSellerGallery] = useState<any>()
  const [sellerDocuments, setSellerDocuments] = useState<Document[]>()
  const params = useParams();
  const Id = params.id;
  useEffect
    (() => {
      Amplify.configure(awsExports);
      fetchSeller()
    }, [])
    const fetchSeller = async () => {
      try {
        const res = await API.graphql<GraphQLQuery<GetSellerQuery>>({
          query: getSeller,
          variables: { id: Id }
        });
        console.log("res", res)
        const sellerData = res?.data?.getSeller;
        if (sellerData) {
          try {
            let images = JSON.parse(sellerData.images || "[]");
            let address = JSON.parse(sellerData.address || "{}");
            let certificates = images.certificates || [];
    
            setSeller(sellerData);
            setSellerProducts(sellerData.products?.items || []);
            setSellerAddress(address);
            setSellerCertificates(certificates);
            setSellerGallery(images.gallery);
            setSellerDocuments(JSON.parse(sellerData.documents || "[]"));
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
    
  async function handleApprove() {
    try {
      await API.graphql({
        query: updateSeller,
        variables: {
          input: {
            id: Id,
            active:true,
            verified:true,
          },
        },
      });
    } catch (error: any) {
      console.log("ERROR", error);

    }
  }
  async function handleReject() {
    try {
      await API.graphql({
        query: updateSeller,
        variables: {
          input: {
            id: Id,
            active:false,
            verified:false,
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
                          sellerProducts?.map((productItem: ProductItem) => (
                            <tr key={productItem.id}>
                              <td>
                                <a href="#!"> <img src={productItem?.image} className="icon-shape icon-md" /></a>
                              </td>
                              <td><a href="#" className="text-reset">{productItem?.name}</a></td>
                              <td>{productItem?.productCategory?.name}</td>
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
                                  <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                    <i className="feather-icon icon-more-vertical fs-5" />
                                  </a>
                                  <ul className="dropdown-menu">
                                    <li><Link className="dropdown-item" href={`/products/${productItem?.id}`}><i className="bi bi-eye me-3" />View</Link></li>
                                  </ul>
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
