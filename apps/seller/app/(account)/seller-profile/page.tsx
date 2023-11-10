"use client"
/* eslint-disable */
import { useEffect, useState } from 'react';
import { API } from 'aws-amplify';
import Star from 'apps/admin/components/star/star';
import { Modal } from 'react-bootstrap'
import { GraphQLQuery } from '@aws-amplify/api';
import { Spinner } from '@wtx/shared/ui'
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';
import { useSelector } from 'react-redux';

// QUERIES START
const customGetSeller = `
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

function Id() {
  // const presentSeller: any = JSON.parse(localStorage.getItem('present_seller') || '')
  const presentSellerData = useSelector((state: any) => state.slice)

  const [seller, setSeller] = useState<any>()
  const [sellerAddress, setSellerAddress] = useState<DeliveryAddress>()
  const [sellerCertificates, setSellerCertificates] = useState<Certificate[]>()
  const [sellerDocuments, setSellerDocuments] = useState<Document[]>()
  const [spinner, showSpinner] = useState<boolean>(false)
  const [image, setImage] = useState<string | null>('')
  const [modal, showModal] = useState(false)

  useEffect(() => {
    fetchSeller()
  }, [])

  const fetchSeller = async () => {
    showSpinner(true)
    try {
      const res = await API.graphql<GraphQLQuery<GetSellerQuery>>({
        query: customGetSeller,
        variables: { id: presentSellerData?.present_seller?.sellerId, }
      });
      const sellerData = res?.data?.getSeller;
      console.log(res?.data?.getSeller, 'res?.data?.getSeller')
      if (sellerData) {
        try {
          let images = JSON.parse(sellerData.images || "[]").gallery;
          let address = JSON.parse(sellerData.address || "{}");
          let certificates = JSON.parse(sellerData?.images || '').certificates;

          setSeller(sellerData);
          setSellerAddress(address);
          setSellerCertificates(certificates);
          setSellerDocuments(JSON.parse(sellerData.documents || "[]"));
          showSpinner(false)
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
    <AdminLayout>
      <div className={'container'}>
        <div className="row mb-3">
          <h2 className='p-0 m-0'>{seller?.name ?? ""}</h2>
        </div>
      </div>
      <section className='pb-4'>
        <div className='d-lg-flex'>
          <div className="col">
            <div id="carouselExampleIndicators" className="carousel slide" data-ride="carousel">
              <div className="carousel-inner">
                <div className="carousel-item active  rounded-left">
                  <img className="d-block w-100" height="400px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_2314FF0E-95BE-4C3F-9E22-FD0FEB2778EE-72894-00000061B8D18C11.jpg" alt="First slide" />
                </div>
                <div className="carousel-item  rounded-left">
                  <img className="d-block w-100" height="400px" src="https://backend-storage-55a34b48130333-develop.s3.ap-south-1.amazonaws.com/public/image_picker_5EA44279-C466-4B87-8F51-0E181B76043C-72894-00000062430D8DC2.jpg" alt="Second slide" />
                </div>
                <div className="carousel-item  rounded-left">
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
          <div className="card col p-0 m-0">
            <Spinner show={spinner}>
              <div className="card-body pe-4">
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
                {seller?.verified === true && seller?.active === true &&
                  <div className="d-flex mt-6 gap-1  justify-content-center">
                    <h5 className="text-success">
                      Seller Verified
                    </h5><i className="bi bi-patch-check text-success"></i>
                  </div>}

                {seller?.verified === false && seller?.active === false &&
                  <div className="d-flex mt-6 gap-1  justify-content-center">
                    <h5 className="text-danger">
                      Seller Rejected
                    </h5><i className="bi bi-x-octagon-fill text-danger"></i>
                  </div>}
              </div>
            </Spinner>
          </div>
        </div>
        <div className='mt-5'>
          <div className="row">
            <div className="card col pt-3">
              <h4>About the company</h4>
              <Spinner show={spinner}>
                {seller?.profile ? <p>  {seller?.profile} </p> : <p>NO DESCRIPTION AVAILABLE</p>}
              </Spinner>
            </div>
          </div>
        </div>
        <h4 className='p-3'>Company Awards And Achievements</h4>
        <div className='row ms-2'>
          {(seller?.images && JSON.parse(seller?.images || '')?.certificates.length > 0) ? JSON.parse(seller?.images || '')?.certificates?.map((certificate: Certificate) =>
            <div key={certificate.url} className="card col-lg-3 p-1" onClick={() => { setImage(certificate.url); showModal(true) }}>
              <img className="d-block w-100" width="200px" height="200px" src={certificate?.url} />
            </div>)
            :
            <div className="card col-lg-12 p-1 align-items-center justify-content-center" style={{ height: "200px" }}>
              <p>No Awards Or Achievements Uploaded</p>
            </div>
          }
        </div>
        <h4 className='p-3'>Registration Certificates</h4>
        <div className='row ms-2'>
          {
            (seller?.documents && JSON.parse(seller?.documents || '').length > 0) ? JSON.parse(seller?.documents)?.map((document: any) =>
              <div>
                {
                  document?.medias?.length > 0 && document?.medias?.map((item: any, index: number) => (
                    <div key={item.url} className="card col-lg-3 p-4">
                      <div className="d-lg-flex flex-col align-items-center"><h5 className='mt-3 ms-1'>{item?.name}</h5></div>
                      <img className="d-block w-100" width="200px" height="200px" src={item?.url} onClick={() => { setImage(item.url); showModal(true) }} />
                    </div>
                  ))
                }
              </div>)
              :
              <div className="card col-lg-12 p-1 align-items-center justify-content-center" style={{ height: "200px" }}>
                <p>No Certificates Uploaded</p>
              </div>
          }
        </div>
      </section>
      <Modal show={modal} onHide={() => showModal(false)}>
        {image &&
          <img className="avatar-img" src={image} alt="..." style={{ 'height': '500px' }} />
        }
      </Modal>
    </AdminLayout>
  );
}

export default Id;
