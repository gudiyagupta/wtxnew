"use client"
/* eslint-disable */
import { GraphQLQuery } from '@aws-amplify/api';
import Star from 'apps/admin/components/star/star';
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';
import { API, Amplify } from 'aws-amplify';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Header from '../../../../../../libs/shared/ui/src/components/header/header';
import awsExports from '../../../../../../src/aws-exports';
// QUERIES
const getProduct = /* GraphQL */ `
  query GetProduct($id: ID!) {
    getProduct(id: $id) {
      id
      active
      name
      attributes
      description
      image
      images
      listPrice
      tierPrice
      unitPrice
      weight
      rating 
      stock
      seller {
        id
        name
        email
        address
        profile
        rating
        phone
        website
    }
  }
}
`;
// QUERIES END
export interface IdProps { }

// INTERFACES
interface GetProductQuery {
  getProduct?: Product
};
interface Product {
  id?: string | null;
  active?: boolean | null;
  name?: string | null;
  attributes?: string | null;
  description?: string | null;
  image?: string | null;
  images?: string | null;
  listPrice?: number | null;
  tierPrice?: string | null;
  unitPrice?: number | null;
  weight?: number | null;
  rating?: number | null;
  stock?: number | null;
  seller?: Seller;
}
interface Attribute {
  name: string;
  id: string;
  type: string;
  value: string;
}
interface Address {
  country: string;
  country_code: string;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  latitude: number | null;
  state: string | null;
  label: string | null;
  state_code: string | null;
  postal_code: string | null;
  longitude: number | null;
}
interface Seller {
  id?: string | null;
  name?: string | null;
  email?: string | null;
  address?: string | null;
  profile?: string | null;
  rating?: number | null;
  phone?: string | null;
  website?: string | null;
}
function Id(props: IdProps) {
  const [tab, setTab] = useState('details');
  const [showAll, setShowAll] = useState(false);
  const [product, setProduct] = useState<Product>()
  const [attributes, setAttributes] = useState<Attribute[]>()
  const [seller, setSeller] = useState<Seller>()
  const [sellerAddress, setSellerAddress] = useState<Address>()
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const params = useParams();
  const Id = params.id
  const maxLength = 400;
  const shouldShowSeeMore = product?.description?.length || 0 > maxLength;
  const handleToggleShowAll = () => {
    setShowAll(!showAll);
  };
  useEffect(() => {
    Amplify.configure(awsExports);
    fetchProduct()
  }, [])
  const fetchProduct = async () => {
    try {
      setIsLoading(true);
      const res = await API.graphql<GraphQLQuery<GetProductQuery>>({
        query: getProduct,
        variables: { id: Id }
      })
      setProduct(res?.data?.getProduct);
      setAttributes(JSON.parse(res?.data?.getProduct?.attributes || ""));
      setSeller(res?.data?.getProduct?.seller);
      setSellerAddress(JSON.parse(res?.data?.getProduct?.seller?.address ?? ""))
      setIsLoading(false);
    } catch (error) {
      console.log("error", error)
    }
  }
  return (
    <AdminLayout>
      <div className='pt-3'>
        <Header heading={product?.name || ""} btnName='Back' btnClass='primary' url='/products' />
      </div>
      <div className='d-lg-flex px-3'>
        <div className="col">
          {/* CAROUSEL */}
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
        {/* CARD */}

        <div className="card col">
          <div className="card-body ">
            {
              isLoading ?
                (<div className="d-flex justify-content-center align-items-lg-center h-100">
                  <div className="spinner-border primary" role="status">
                  </div>
                </div>) :
                (<>
                  <h4>{product?.name}</h4>
                  {showAll ? product?.description : `${product?.description?.substring(0, maxLength)}${product?.description?.length || 0 > maxLength ? '...' : ''}`}
                  {shouldShowSeeMore && (
                    <u
                      style={{ cursor: "pointer", color: "#183b59", fontWeight: "bold", fontStyle: "italic" }}
                      onClick={handleToggleShowAll}
                    >
                      {showAll ? "See Less" : "See More"}
                    </u>
                  )}
                  <h4 className="mt-3">Price:</h4>
                  <p> $ {product?.listPrice}</p>
                </>)


            }
          </div>
        </div>
      </div>
      {/* TABS */}
      <ul className="nav nav-tabs nav-overflow header-tabs mt-1">
        <li className="nav-item">
          <div className={`nav-link ${tab === 'details' && 'active'}`} aria-current="page" onClick={() => { setTab("details") }}>Product Details</div>
        </li>
        <li className="nav-item">
          <div className={`nav-link ${tab === 'products' && 'active'}`} onClick={() => { setTab("products") }}>Seller Details</div>
        </li>
      </ul>
      {
        tab == "details" ?
          <div className="ms-1 mt-5">
            <h5>Product Specification</h5>
            {
              isLoading ?
                (<div className="d-flex justify-content-center align-items-lg-center h-100">
                  <div className="spinner-border primary" role="status">
                  </div>
                </div>) : (
                  <p>{product?.description}</p>
                )
            }

            <h5 className='mt-5'>Key Specifications</h5>
            {
              isLoading ?
                (
                  <div className="d-flex justify-content-center align-items-lg-center h-100">
                    <div className="spinner-border primary" role="status">
                    </div>
                  </div>
                ) :
                (
                  <>
                    {attributes?.map((data) => (
                      <div className="d-flex w-50" key={data?.id} >
                        <ul className="list-group rounded-0 w-50">
                          <li className="list-group-item list-group-item-secondary border-right-0">{data?.name}</li>
                        </ul>
                        <ul className="list-group rounded-0 w-50">
                          <li className="list-group-item border-left-0">{data?.value}</li>
                        </ul>
                      </div>
                    ))
                    }
                  </>
                )
            }
            <h5 className='mt-5'>Product Rating</h5>
            <div className="col-auto">
              {
                isLoading ?

                  (
                    <div className="d-flex justify-content-center align-items-lg-center h-100">
                      <div className="spinner-border primary" role="status">
                      </div>
                    </div>
                  ) :
                  (
                    <Star rating={product?.rating || 0} maxRating={5} />
                  )
              }

            </div>
          </div> :
          <div className='ms-1 mt-5'>
            <h5>{seller?.name}</h5>
            <div className="d-flex mt-5" >
              <ul className="list-group rounded-0 w-50">
                <li className="list-group-item list-group-item-secondary border-right-0">Email:</li>
                <li className="list-group-item list-group-item-secondary border-right-0">Phone:</li>
                <li className="list-group-item list-group-item-secondary border-right-0">Website:</li>
                <li className="list-group-item list-group-item-secondary border-right-0">Address:</li>
              </ul>
              <ul className="list-group rounded-0 w-50">
                <li className="list-group-item border-left-0">{seller?.email}</li>
                <li className="list-group-item border-left-0">{seller?.phone}</li>
                <li className="list-group-item border-left-0">{seller?.website}</li>
                <li className="list-group-item border-left-0">{`${sellerAddress?.address_line1 || ''}, ${sellerAddress?.address_line2 || ""},${sellerAddress?.city || ""},${sellerAddress?.postal_code || ""}`}
                </li>
              </ul>
            </div>
            <h5 className='mt-5'>Seller Rating</h5>
            <div className="col-auto">
              <div>
                <Star rating={seller?.rating || 0} maxRating={5} />
              </div>
            </div>
          </div>
      }
    </AdminLayout>
  );
}

export default Id;
