'use client'
import { GraphQLQuery } from '@aws-amplify/api';
import { Spinner } from '@wtx/shared/ui';
import Star from 'apps/admin/components/star/star';
import { API, Amplify } from 'aws-amplify';
import { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useGlobalContext } from "../../context/store";
import awsmobile from 'src/aws-exports';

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

const SellerProfileLayout = () => {
    const { presentSeller } = useGlobalContext()
    const [seller, setSeller] = useState<Seller>()
    const [sellerAddress, setSellerAddress] = useState<DeliveryAddress>()
    const [spinner, showSpinner] = useState<boolean>(false)
    const [image, setImage] = useState<string | null>('')
    const [modal, showModal] = useState(false)
    const [key, setKey] = useState<number>(Math.random())

    useEffect(() => {
        Amplify.configure(awsmobile)
        fetchSeller()
    }, [presentSeller])

    const fetchSeller = async () => {
        let address = JSON.parse(presentSeller?.seller?.address || "{}");
        setSellerAddress(address);
        try {
            const res = await API.graphql<GraphQLQuery<GetSellerQuery>>({
                query: customGetSeller,
                variables: { id: presentSeller?.sellerId }
            });
            const sellerData = res?.data?.getSeller;
            setKey(Math.random())
            if (sellerData) {
                try {
                    setSeller(sellerData);
                } catch (error) {
                    console.error("Error parsing JSON data:", error);
                }
            } else {
                console.error("Seller data not found in the response.");
            }
            // showSpinner(false)
        } catch (error) {
            console.log("error", error);
        }
    };
    return (
        <>
            <section key={key}>
                <div className={'container'}>
                    <div className="row">
                    <div className="col mb-3">
                        <h2 className='p-0 m-0'>Seller Details</h2>
                    </div>
                    <div className="col-auto">
                        <button className="btn btn-primary" onClick={()=>window.location.href = "/app/seller-profile/edit"}>Edit</button>
                    </div>
                    </div>
                </div>
                <section className='pb-4'>
                    <div className='d-lg-flex px-3 pb-3'>
                        <div className="card col p-0 m-0">
                            <Spinner show={spinner}>
                                <div className="card-body ">
                                    <div className="row align-items-center">
                                        <div className="col-md-4 col-12">
                                            <div className="text-center position-relative">
                                                <span>
                                                    <img src={presentSeller?.seller?.image ? presentSeller?.seller?.image : ''}
                                                        alt="Grocery Ecommerce Template"
                                                        className="mb-3 img-fluid" />
                                                </span>
                                            </div>
                                        </div>
                                        <div className='col-md-8 col-12 flex-grow-1'>
                                            <h2 className='p-0 m-0'>{seller?.name ?? ""}</h2>
                                            <div className="row align-items-center pb-2 ">
                                                <div className="col">
                                                    <h6 className="mb-0">
                                                        Seller Name
                                                    </h6>
                                                </div>
                                                <div className="col-auto">
                                                    <small className="text-muted">
                                                        {presentSeller?.seller?.name}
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
                                                        {presentSeller?.seller?.email}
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
                                                        {presentSeller?.seller?.phone ? presentSeller?.seller?.phone : <>Number not available</>}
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
                                                        {presentSeller?.seller?.createdAt}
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
                                                    {presentSeller?.seller?.rating ? <Star rating={presentSeller?.seller?.rating} maxRating={5} /> : <small className="text-muted">No Ratings Available</small>}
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
                                    </div>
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
                                {
                                    certificate?.url &&
                                    <img className="d-block w-100" width="200px" height="200px" src={certificate?.url} />
                                }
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
                                                <div className="d-lg-flex flex-col align-items-center"><h5 className='mt-3 ms-1'>{document?.documentName}</h5></div>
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
            </section>
        </>
    )
}

export default SellerProfileLayout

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