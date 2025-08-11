'use client';
import { useQuery } from '@apollo/client';
import { GET_SELLER_DETAILS } from '../../../../../graphql/queries/index';
import { useRouter } from 'next/navigation';
import backImage from '../../../../../assets/backButton.png';
import { useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import verifiedTag from '../../../../../assets/verifiedTag.png';
// import SellerChat from "./sellerChat";

interface Props {
  params: { id: string; sellerId: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function Id(props: Props) {
  const sellerId = props?.params?.sellerId;
  const router = useRouter();
  const [spinner, setSpinner] = useState(false);

  const { data, loading } = useQuery(GET_SELLER_DETAILS, {
    variables: { farmId: sellerId },
  });

  const product = data?.getFarmSeller?.data;

  useEffect(() => {
    if (loading) {
      setSpinner(true);
    } else {
      setSpinner(false);
    }
  }, [loading]);
  return (
    <Spinner show={spinner}>
      {!product ? (
        <div className="h-50-custom d-flex justify-content-center align-items-center">
          No Result Found
        </div>
      ) : (
        // <div className="container-fluid mt-15">
        //   <div key={product?.id}>
        //     <div className="row mx-auto mb-2 mt-2">
        //       <div className="col-lg-8 mx-auto">
        //         <div
        //           className="seller_back_btn cursor-pointer"
        //           onClick={() => router.back()}
        //         >
        //           <img src={backImage.src} alt="back-btn" />
        //           <button
        //             type="button"
        //             onClick={(e: any) => {
        //               e.preventDefault();
        //             }}
        //             className="btn ms-auto"
        //           >
        //             Go back
        //           </button>
        //         </div>
        //         <div className="row">
        //           <div className="col-md-8">
        //             <div className="mb-8 mb-md-0 text-center text-md-start">
        //               <div className="d-flex align-items-center">
        //                 <h1 className="mb-6">
        //                   {product?.seller?.registrationInformation
        //                     ?.businessName || ''}
        //                 </h1>
        //                 {/* static data */}
        //                 {product?.seller?.verified && (
        //                   <img
        //                     src={verifiedTag.src}
        //                     alt="verified-img"
        //                     className="mb-5 ms-3"
        //                   />
        //                 )}
        //               </div>
        //               <p className="mb-0 lead">
        //                 {' '}
        //                 {
        //                   product?.seller?.additionalBusinessInformation
        //                     ?.aboutCompany
        //                 }{' '}
        //               </p>
        //               <div className="row mt-3">
        //                 <div className="col-lg-5">
        //                   <p className="mb-0 lead">
        //                     {' '}
        //                     Phone:-{' '}
        //                     <a
        //                       href={`tel:${
        //                         product?.seller?.additionalBusinessInformation
        //                           ?.businessPhone || 'N/A'
        //                       }`}
        //                     >
        //                       {product?.seller?.additionalBusinessInformation
        //                         ?.businessPhone || 'N/A'}
        //                     </a>{' '}
        //                   </p>
        //                 </div>
        //                 <div className="col-lg-7">
        //                   <p className="mb-0 lead">
        //                     {' '}
        //                     Email:-{' '}
        //                     <a
        //                       href={`mailto:${product?.seller?.additionalBusinessInformation?.businessEmailId}`}
        //                     >
        //                       {product?.seller?.additionalBusinessInformation
        //                         ?.businessEmailId || 'N/A'}
        //                     </a>{' '}
        //                   </p>
        //                 </div>
        //               </div>
        //               <div className="row">
        //                 <div className="col-lg-12 mt-3">
        //                   <p className="mb-0 lead">
        //                     {' '}
        //                     website:-{' '}
        //                     <a
        //                       href={
        //                         product?.seller?.additionalBusinessInformation
        //                           ?.companyWebsite || '#'
        //                       }
        //                       target="_blank"
        //                     >
        //                       {product?.seller?.additionalBusinessInformation
        //                         ?.companyWebsite || 'N/A'}
        //                     </a>{' '}
        //                   </p>
        //                 </div>
        //               </div>
        //             </div>
        //           </div>
        //           <div className="col-md-4">
        //             <div className="me-6">
        //               <img
        //                 src={
        //                   product?.seller?.image
        //                     ? product?.seller?.image
        //                     : 'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
        //                 }
        //                 alt={product?.image}
        //                 className="img-fluid rounded"
        //               />
        //             </div>
        //           </div>
        //         </div>
        //         <div className="row mt-n8">
        //           {product?.seller?.registrationInformation?.country && (
        //             <div className="col-lg-6">
        //               <div className="card p-6 card-product">
        //                 <div className="">
        //                   <h2 className="mb-1 h5">Business Address: </h2>
        //                 </div>
        //                 <p>
        //                   {` ${
        //                     product?.seller?.registrationInformation?.street ??
        //                     ''
        //                   } , ${
        //                     product?.seller?.registrationInformation?.city ?? ''
        //                   }, ${
        //                     product?.seller?.registrationInformation?.state ??
        //                     ''
        //                   }, ${
        //                     product?.seller?.registrationInformation?.country ??
        //                     ''
        //                   },  ${
        //                     product?.seller?.registrationInformation?.zipcode ??
        //                     ''
        //                   }`}
        //                 </p>
        //               </div>
        //             </div>
        //           )}
        //         </div>

        //         {/* Static Data */}
        //         <div className="row mt-10">
        //           <h2>Farms</h2>
        //           {product?.seller?.farms?.map((item: any) => (
        //             <div className="col-lg-6 mt-2" key={item?.id}>
        //               <div className="card p-6 card-product1">
        //                 <div className="mt-4">
        //                   <p className="mb-0 lead">{item?.farmName}</p>
        //                   <p className="mb-0 lead">
        //                     {' '}
        //                     {item?.location?.addressLine1}
        //                   </p>
        //                   <p className="mb-0 lead">
        //                     {' '}
        //                     {item?.location?.addressLine2},{' '}
        //                     {item?.location?.city},{item?.location?.state},{' '}
        //                     {item?.location?.country}
        //                   </p>
        //                 </div>
        //               </div>
        //             </div>
        //           ))}
        //         </div>

        //         <div className="mt-5">
        //           {product?.seller?.images?.length > 0 && <h2>Company Images and Videos</h2>}
        //           <div className="d-flex flex-row gap-4 cursor-pointer flex-wrap mt-7">
        //             {product?.seller?.images?.map((media: any, i: any) => (
        //               <div key={i} className="mb-6">
        //                 {media?.type === 'image' ? (
        //                   <div className="position-relative ">
        //                     <a href={media?.url} target="_blank">
        //                       <img
        //                         alt="docx"
        //                         src={media?.url}
        //                         height={100}
        //                         width={100}
        //                         style={{
        //                           cursor: 'pointer',
        //                           objectFit: 'cover',
        //                           borderRadius: 7,
        //                         }}
        //                       />
        //                     </a>
        //                   </div>
        //                 ) : media?.type === 'video' ? (
        //                   <div className="h-100  image-container1 d-flex rfq-details2">
        //                     <div className="d-block">
        //                       <a
        //                         href={media?.url}
        //                         target="_blank"
        //                         className="d-flex gap-2 mx-2 position-relative rounded-2 text-dark  overflow-auto "
        //                         key={i}
        //                       >
        //                         <video
        //                           autoPlay
        //                           muted
        //                           loop
        //                           className="d-block object-fit-contain w-auto company_profile_images"
        //                           height={100}
        //                           style={{
        //                             cursor: 'pointer',
        //                             borderRadius: 7,
        //                           }}
        //                         >
        //                           <source src={media?.url} type="video/mp4" />
        //                         </video>
        //                       </a>
        //                     </div>
        //                   </div>
        //                 ) : (
        //                   <div className="position-relative ">
        //                     <a href={media?.url} target="_blank">
        //                       <img
        //                         alt="docx"
        //                         src={
        //                           'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
        //                         }
        //                         height={100}
        //                         width={100}
        //                         style={{
        //                           cursor: 'pointer',
        //                           objectFit: 'contain',
        //                           borderRadius: 7,
        //                         }}
        //                       />
        //                     </a>
        //                   </div>
        //                 )}
        //               </div>
        //             ))}
        //           </div>
        //         </div>
        //       </div>
        //     </div>
        //   </div>
        // </div>
        <div className="container mt-16">
          <div className="d-flex align-items-center mb-4">
            <button
              className="btn btn-outline-secondary btn-sm me-2 d-flex align-items-center"
              onClick={() => router.back()}
            >
              <img
                src={backImage.src}
                alt="back"
                width={10}
                height={10}
                className="me-2"
              />
              Go Back
            </button>
            <h2 className="mb-0">Seller Profile</h2>
          </div>

          <div className="card shadow-sm p-4 mb-5">
            <div className="row">
              <div className="col-md-10">
                <h3 className="d-flex align-items-center">
                  {product?.seller?.registrationInformation?.businessName || ''}
                  {product?.seller?.verified && (
                    <img
                      src={verifiedTag.src}
                      alt="verified"
                      className="ms-3"
                      style={{ height: '28px' }}
                    />
                  )}
                </h3>
                <p className="text-muted mb-3">
                  {
                    product?.seller?.additionalBusinessInformation?.aboutCompany
                  }
                </p>
                <div className="mb-2">
                  <strong>Phone:</strong>{' '}
                  <a href={`tel:${product?.seller?.additionalBusinessInformation?.businessPhone || ''}`}>
                    {product?.seller?.additionalBusinessInformation?.businessPhone || 'N/A'}
                  </a>
                </div>
                <div className="mb-2">
                  <strong>Email:</strong>{' '}
                  <a href={`mailto:${product?.seller?.additionalBusinessInformation?.businessEmailId}`}>
                    {product?.seller?.additionalBusinessInformation?.businessEmailId || 'N/A'}
                  </a>
                </div>
                <div>
                  <strong>Website:</strong>{' '}
                  <a
                    href={
                      product?.seller?.additionalBusinessInformation?.companyWebsite || '#'
                    }
                    target="_blank"
                  >
                    {product?.seller?.additionalBusinessInformation?.companyWebsite || 'N/A'}
                  </a>
                </div>
              </div>
              <div className="col-md-2 text-center">
                <img
                  src={
                    product?.seller?.image ||
                    'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                  }
                  alt="seller"
                  className="img-fluid rounded shadow-sm"
                  style={{ maxHeight: 200, objectFit: 'cover' }}
                />
              </div>
            </div>
          </div>

          {/* Business Address */}
          {product?.seller?.registrationInformation?.country && (
            <div className="card shadow-sm p-4 mb-5">
              <h5>Business Address</h5>
              <p className="text-muted mb-0">
                {`${product?.seller?.registrationInformation?.street || ''}, 
          ${product?.seller?.registrationInformation?.city || ''}, 
          ${product?.seller?.registrationInformation?.state || ''}, 
          ${product?.seller?.registrationInformation?.country || ''}, 
          ${product?.seller?.registrationInformation?.zipcode || ''}`}
              </p>
            </div>
          )}

          {/* Farms */}
          {product?.seller?.farms?.length > 0 && (
            <div className="mb-5">
              <h4 className="mb-3">Farms</h4>
              <div className="row g-4">
                {product?.seller?.farms?.map((item: any) => (
                  <div className="col-lg-6" key={item?.id}>
                    <div className="card p-3 shadow-sm h-100">
                      <h6>{item?.farmName}</h6>
                      <p className="mb-1 text-muted">{item?.location?.addressLine1}</p>
                      <p className="mb-0 text-muted">
                        {item?.location?.addressLine2}, {item?.location?.city}, {item?.location?.state},{' '}
                        {item?.location?.country}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Images and Videos */}
          {product?.seller?.images?.length > 0 && (
            <div className="mb-5">
              <h4 className="mb-4">Company Images and Videos</h4>
              <div className="d-flex flex-wrap gap-4">
                {product?.seller?.images?.map((media: any, i: number) => (
                  <div key={i} className="position-relative">
                    {media?.type === 'image' ? (
                      <a href={media?.url} target="_blank" rel="noopener noreferrer">
                        <img
                          src={media?.url}
                          alt="media"
                          width={120}
                          height={120}
                          style={{
                            objectFit: 'cover',
                            borderRadius: '8px',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                          }}
                        />
                      </a>
                    ) : media?.type === 'video' ? (
                      <a href={media?.url} target="_blank" rel="noopener noreferrer">
                        <video
                          src={media?.url}
                          width={120}
                          height={120}
                          autoPlay
                          muted
                          loop
                          style={{
                            borderRadius: '8px',
                            objectFit: 'cover',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                          }}
                        />
                      </a>
                    ) : (
                      <a href={media?.url} target="_blank" rel="noopener noreferrer">
                        <img
                          src="https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png"
                          alt="file"
                          width={120}
                          height={120}
                          style={{
                            objectFit: 'contain',
                            borderRadius: '8px',
                            background: '#f5f5f5',
                            padding: '10px',
                          }}
                        />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      )}
    </Spinner>
  );
}
