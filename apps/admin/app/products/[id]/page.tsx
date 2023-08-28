"use client"
/* eslint-disable */
import Layout from '../../../components/layout/layout';
import Header from '../../../../../libs/shared/ui/src/components/header/header';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { API, Amplify } from 'aws-amplify';
import awsExports from '../../../../../src/aws-exports';
import Star from 'apps/admin/components/star/star';
// QUERIES
const getProduct = /* GraphQL */ `
  query GetProduct($id: ID!) {
    getProduct(id: $id) {
      active
      name
      attributes
      description
      image
      images
      listPrice
      tierPrice
      unitPrice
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
type GetProductQuery = {
  getProduct?: {
    id: string,
    name?: string | null,
    description?: string | null,
    image?: string | null,
    images?: string | null,
    documents?: string | null,
    listPrice?: number | null,
    unitPrice?: number | null,
    tierPrice?: string | null,
    attributes?: string | null,
    active?: boolean | null,
    verified?: boolean | null,
    rating?: number | null,
    stock?: number | null,
    sellerId: string,
    seller?: {
      id: string,
      name?: string | null,
      profile?: string | null,
      phone?: string | null,
      email?: string | null,
      website?: string | null,
      address?: string | null,
      rating?: number | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};
export interface IdProps { }

export function Id(props: IdProps) {
  const [tab, setTab] = useState('details');
  const [showAll, setShowAll] = useState(false);
  const [product, setProduct] = useState<any>()
  const [attributes, setAttributes] = useState<any>()
  const [seller, setSeller] = useState<any>()
  const [sellerAddress, setSellerAddress] = useState<any>()
  const params = useParams();
  const Id = params.id
  const maxLength = 400;
  const shouldShowSeeMore = product?.description?.length > maxLength;
  const handleToggleShowAll = () => {
    setShowAll(!showAll);
  };
  useEffect(() => {
    Amplify.configure(awsExports);
    fetchProduct()
  }, [])
  const fetchProduct = async () => {
    try {
      const res: any = await API.graphql({
        query: getProduct,
        variables: { id: Id }
      })
      setProduct(res?.data?.getProduct);
      setAttributes(JSON.parse(res?.data?.getProduct?.attributes));
      setSeller(res?.data?.getProduct?.seller);
      setSellerAddress(JSON.parse(res?.data?.getProduct?.seller?.address))
    } catch (error) {
      console.log("error", error)
    }
  }
  return (
    <Layout>
      <Header heading={product?.name} />
      <div className='d-lg-flex p-3 mt-5'>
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
            <h4>{product?.name}</h4>
            {showAll ? product?.description : `${product?.description?.substring(0, maxLength)}${product?.description.length > maxLength ? '...' : ''}`}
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
            <p>{product?.description}</p>
            <h5 className='mt-5'>Key Specifications</h5>
              {attributes?.map((data:any)=>(
                <div className="d-flex w-50" >
                 <ul className="list-group rounded-0 w-50">
                <li className="list-group-item list-group-item-secondary border-right-0">{data?.name}</li>
              </ul>
              <ul className="list-group rounded-0 w-50">
                <li className="list-group-item border-left-0">{data?.value}</li>
              </ul>
              </div>
              ))            
}
            <h5 className='mt-5'>Product Rating</h5>
            <div className="col-auto">
           <Star rating={product?.rating} maxRating={5}/>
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
                <li className="list-group-item border-left-0">{`${sellerAddress?.address_line1}, ${sellerAddress?.address_line2},${sellerAddress?.city},${sellerAddress?.postal_code}`}
                </li>
              </ul>
            </div>
            <h5 className='mt-5'>Seller Rating</h5>
            <div className="col-auto">
              <div>
              <Star rating={seller?.rating} maxRating={5}/>
              </div>
            </div>
          </div>
      }
    </Layout>
  );
}

export default Id;
