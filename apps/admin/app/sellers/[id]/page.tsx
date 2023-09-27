"use client"
/* eslint-disable */
import Header from '../../../../../libs/shared/ui/src/components/header/header';
import Layout from '../../../components/layout/layout';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { API, Amplify, Auth,graphqlOperation } from 'aws-amplify';
import awsExports from '../../../../../src/aws-exports';
import Star from 'apps/admin/components/star/star';
import Link from 'next/link';
import { GraphQLQuery } from '@aws-amplify/api';
import { toast } from 'react-toastify';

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
  const [isLoading, setIsLoading] = useState<boolean>(false)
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
    setIsLoading(true);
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
          setIsLoading(false);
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
  async function handleApprove() {
    try {
      await API.graphql({
        query: updateSeller,
        variables: {
          input: {
            id: Id,
            active: true,
            verified: true,
          },
        },
      });
      toast.success("Seller Approved Successfully")
    } catch (error: any) {
      console.log("ERROR", error);
      toast.error("Something went wrong, Please try again!!");
    }
  }
  async function handleReject() {
    try {
      await API.graphql({
        query: updateSeller,
        variables: {
          input: {
            id: Id,
            active: false,
            verified: false,
          },
        },
      });
      toast.success("Seller Rejected Successfully")
    } catch (error: any) {
      console.log("ERROR", error);
      toast.error("Something went wrong, Please try again!!");
    }
  }
  return (
    <Layout>
      <Header heading={seller?.name ?? ""} activePage='Sellers' btnClass='btn-primary' />
      <ul className="nav nav-tabs nav-overflow header-tabs">
        <li className="nav-item">
          <div className={`nav-link ${tab === 'details' && 'active'}`} aria-current="page" onClick={() => { setTab("details") }}>Details</div>
        </li>
        <li className="nav-item">
          <div className={`nav-link ${tab === 'products' && 'active'}`} onClick={() => { setTab("products") }}>Products</div>
        </li>
      </ul>
      <div className="tab-content" id="myTabContent">
        {tab === "details" ?
          <>
            <div className='d-lg-flex p-3 mt-5'>
              <div className="col">
                <div id="carouselExampleIndicators" className="carousel slide" data-ride="carousel">
                  <div className="carousel-inner">
                    <div className="carousel-item active">
                      <img className="d-block w-100" height="400px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" alt="First slide" />
                    </div>
                    <div className="carousel-item">
                      <img className="d-block w-100" height="400px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_5EA44279-C466-4B87-8F51-0E181B76043C-72894-00000062430D8DC2.jpg" alt="Second slide" />
                    </div>
                    <div className="carousel-item">
                      <img className="d-block w-100" height="400px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_5EA44279-C466-4B87-8F51-0E181B76043C-72894-00000062430D8DC2.jpg" alt="Third slide" />
                    </div>
                  </div>
                  <a className="carousel-control-prev" href="#carouselExampleIndicators" role="button" data-slide="prev">
                    <span className="carousel-control-prev-icon" aria-hidden="true" />
                  </a>
                  <a className="carousel-control-next" href="#carouselExampleIndicators" role="button" data-slide="next">
                    <span className="carousel-control-next-icon" aria-hidden="true" />
                  </a>
                </div>
              </div>
              <div className="card col">
                <div className=" card-body ">
                  {isLoading ?
                    (<><div className="d-flex justify-content-center align-items-lg-center h-100">
                      <div className="spinner-border primary" role="status">
                      </div>
                    </div></>) : (<>
                      <div className="row align-items-center pb-2 ">
                        <div className="col">
                          <h6 className="mb-0">
                            Seller Name
                          </h6>
                        </div>
                        <div className="col-auto">
                          <small className="text-muted">
                            {seller?.name}
                          </small>
                        </div>
                      </div>
                      <div className="row align-items-center pb-2 ">
                        <div className="col">
                          <h6 className="mb-0">
                            Email ID
                          </h6>
                        </div>
                        <div className="col-auto">
                          <small className="text-muted">
                            {seller?.email}
                          </small>
                        </div>
                      </div>
                      <div className="row align-items-center pb-2">
                        <div className="col">
                          <h6 className="mb-0">
                            Mobile Number
                          </h6>
                        </div>
                        <div className="col-auto">
                          <small className="text-muted">
                            {seller?.phone ? seller?.phone : <>Number not available</>}
                          </small>
                        </div>
                      </div>
                      <div className="row align-items-center  pb-2">
                        <div className="col">
                          <h6 className="mb-0">
                            Registered on
                          </h6>
                        </div>
                        <div className="col-auto">
                          <small className="text-muted">
                            {seller?.createdAt}
                          </small>
                        </div>
                      </div>
                      <div className="row align-items-center pb-2">
                        <div className="col">
                          <h6 className="mb-0">
                            Address
                          </h6>
                        </div>
                        <div className="col-auto">
                          {
                            sellerAddress?.address_line1 ? (<small className="text-muted">
                              {`${sellerAddress?.address_line1},${sellerAddress?.address_line2},${sellerAddress?.city},${sellerAddress?.postal_code}`}
                            </small>)
                              : (<small className="text-muted">Address not available</small>)
                          }
                        </div>
                      </div>
                      <div className="row align-items-center pb-2">
                        <div className="col">
                          <h6 className="mb-0">
                            Owner Rating
                          </h6>
                        </div>
                        <div className="col-auto">
                          {seller?.rating ? <Star rating={seller?.rating} maxRating={5} /> : <small className="text-muted">No Ratings Available</small>}
                        </div>
                      </div>
                      {
                        seller?.verified === true && seller?.active === true &&
                        (
                          <div className="d-flex mt-6 gap-1  justify-content-center">
                            <h5 className="text-success">
                              Seller Verified
                            </h5><i className="bi bi-patch-check text-success"></i></div>
                        )}
                      {
                        (
                          seller?.verified === null && seller?.active === null && role!=="VIEWER" && 
                          <div className='d-flex mt-6 justify-content-around'>
                            <>
                            <button className='btn btn-success' onClick={handleApprove}>
                              Approve
                            </button>
                            <button className='btn btn-danger' onClick={handleReject}>
                              Reject
                            </button>
                            </>
                          </div>
                        )
                      }
                      {
                        seller?.verified === false && seller?.active === false &&
                        (
                          <div className="d-flex mt-6 gap-1  justify-content-center">
                            <h5 className="text-danger">
                              Seller Rejected
                            </h5><i className="bi bi-x-octagon-fill text-danger"></i></div>
                        )}
                    </>)

                  }
                </div>
              </div>
            </div>
            <div className='p-3 mt-5'>
              <div className="row">
                <div className="card col ms-3 pt-3">
                  <h4>About the company</h4>
                  {isLoading ? (<><div className="d-flex justify-content-center align-items-lg-center h-100">
                    <div className="spinner-border primary" role="status">
                    </div>
                  </div></>) : (<>
                    {
                      seller?.profile ?
                        (<p>
                          {seller?.profile}
                        </p>)
                        : (<p>NO DESCRIPTION AVAILABLE</p>)
                    }
                  </>)

                  }
                </div>
              </div>
            </div>
            <h4 className='p-3'>Company Awards And Achievements</h4>
            <div className='row ms-2'>
              {sellerCertificates ?
                (
                  sellerCertificates?.map((certificate: Certificate) =>
                  (
                    <div key={certificate.url} className="card col-lg-3 p-1">
                      <img className="d-block w-100" width="200px" height="200px" src={certificate?.url} />
                    </div>
                  ))
                ) : (

                  <div className="card col-lg-12 p-1 align-items-center justify-content-center" style={{ height: "200px" }}>
                    <p>No Awards Or Achievements Uploaded</p>
                  </div>
                )
              }

            </div>

            <h4 className='p-3'>Registration Certificates</h4>
            <div className='row ms-2'>
              {
                sellerDocuments ?
                  (sellerDocuments?.map((document: Document) => (
                    <div key={document.url} className="card col-lg-3 p-4">
                      <div className="d-lg-flex flex-col align-items-center"><h5 className='mt-3 ms-1'>{document?.name}</h5></div>
                      <img className="d-block w-100" width="200px" height="200px" src={document?.url} />
                    </div>
                  ))) : (<div className="card col-lg-12 p-1 align-items-center justify-content-center" style={{ height: "200px" }}>
                    <p>No Certificates Uploaded</p>
                  </div>)
              }

            </div>
          </>
          :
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
        }

      </div>

    </Layout >
  );
}

export default Id;
