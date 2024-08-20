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
  console.log('product', product);

  useEffect(() => {
    if (loading) {
      setSpinner(true);
    } else {
      setSpinner(false);
    }
  }, [loading]);
console.log("product",product)
  return (
    <Spinner show={spinner}>
      {!product ? (
        <div className="h-50-custom d-flex justify-content-center align-items-center">
          No Data Found
        </div>
      ) : (
        <div className="container-fluid">
          <div key={product?.id}>
            <div className="row mx-auto mb-2 mt-2">
              <div className="col-lg-8 mx-auto">
                <div
                  className="seller_back_btn cursor-pointer"
                  onClick={() => router.back()}
                >
                  <img src={backImage.src} alt="back-btn" />
                  <button
                    type="button"
                    onClick={(e: any) => {
                      e.preventDefault();
                    }}
                    className="btn ms-auto"
                  >
                    Go back
                  </button>
                </div>
                <div className="row">
                  <div className="col-md-8">
                    <div className="mb-8 mb-md-0 text-center text-md-start">
                      <div className="d-flex align-items-center">
                        <h1 className="mb-6">
                          {product?.seller?.registrationInformation
                            ?.businessName || ''}
                        </h1>
                        {/* static data */}
                        {product?.seller?.verified && (
                          <img
                            src={verifiedTag.src}
                            alt="verified-img"
                            className="mb-5 ms-3"
                          />
                        )}
                      </div>
                      <p className="mb-0 lead">
                        {' '}
                        {
                          product?.seller?.additionalBusinessInformation
                            ?.aboutCompany
                        }{' '}
                      </p>
                      <div className="row mt-3">
                        <div className="col-lg-5">
                          <p className="mb-0 lead">
                            {' '}
                            Phone:-{' '}
                            <a
                              href={`tel:${
                                product?.seller?.additionalBusinessInformation
                                  ?.businessPhone || 'N/A'
                              }`}
                            >
                              {product?.seller?.additionalBusinessInformation
                                ?.businessPhone || 'N/A'}
                            </a>{' '}
                          </p>
                        </div>
                        <div className="col-lg-7">
                          <p className="mb-0 lead">
                            {' '}
                            Email:-{' '}
                            <a
                              href={`mailto:${product?.seller?.additionalBusinessInformation?.businessEmailId}`}
                            >
                              {product?.seller?.additionalBusinessInformation
                                ?.businessEmailId || 'N/A'}
                            </a>{' '}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-lg-12 mt-3">
                          <p className="mb-0 lead">
                            {' '}
                            website:-{' '}
                            <a
                              href={
                                product?.seller?.additionalBusinessInformation
                                  ?.companyWebsite || '#'
                              }
                              target="_blank"
                            >
                              {product?.seller?.additionalBusinessInformation
                                ?.companyWebsite || 'N/A'}
                            </a>{' '}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="me-6">
                      <img
                        src={
                          product?.seller?.image
                            ? product?.seller?.image
                            : 'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                        }
                        alt={product?.image}
                        className="img-fluid rounded"
                      />
                    </div>
                  </div>
                </div>
                <div className="row mt-n8">
                  {product?.seller?.registrationInformation?.country && (
                    <div className="col-lg-6">
                      <div className="card p-6 card-product">
                        <div className="">
                          <h2 className="mb-1 h5">Business Address: </h2>
                        </div>
                        <p>
                          {` ${
                            product?.seller?.registrationInformation?.street ??
                            ''
                          } , ${
                            product?.seller?.registrationInformation?.city ?? ''
                          }, ${
                            product?.seller?.registrationInformation?.state ??
                            ''
                          }, ${
                            product?.seller?.registrationInformation?.country ??
                            ''
                          },  ${
                            product?.seller?.registrationInformation?.zipcode ??
                            ''
                          }`}
                        </p>
                      </div>
                    </div>
                  )}
                  {/* <div className="col-lg-6">
                  <div className="card p-6 card-product">
                    <div className="mt-4">
                      <h2 className="mb-1 h5">Bank Details</h2>
                      <p className="mb-0 lead">
                        {' '}
                        Account No:{' '}
                        {product?.bank?.account_number || '0045623425662'}{' '}
                      </p>
                      <p className="mb-0 lead">
                        {' '}
                        Account Name:{' '}
                        {product?.bank?.account_name || 'John Smith'}{' '}
                      </p>
                      <p className="mb-0 lead">
                        {' '}
                        Bank Name:{' '}
                        {product?.bank?.bank_name || 'Bank of America'}{' '}
                      </p>
                      <p className="mb-0 lead">
                        {' '}
                        Routing Num:{' '}
                        {product?.bank?.routing_number || '23144556277'}{' '}
                      </p>
                    </div>
                  </div>
                </div> */}
                </div>

                {/* Static Data */}
                <div className="row mt-10">
                  <h2>Farms</h2>
                  {product?.seller?.farms?.map((item: any) => (
                    <div className="col-lg-6 mt-2" key={item?.id}>
                      <div className="card p-6 card-product1">
                        <div className="mt-4">
                          <p className="mb-0 lead">{item?.farmName}</p>
                          <p className="mb-0 lead">
                            {' '}
                            {item?.location?.addressLine1}
                          </p>
                          <p className="mb-0 lead">
                            {' '}
                            {item?.location?.addressLine2},{' '}
                            {item?.location?.city},{item?.location?.state},{' '}
                            {item?.location?.country}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5">
                  {product?.seller?.images?.length && (
                    <h2>Company Images and Videos</h2>
                  )}
                  <div className="row">
                    {product?.seller?.images?.gallery?.map((item: any, i: any) => (
                      <div key={i} className="col-lg-4">
                        {item?.type === 'image' ? (
                          <div className="">
                            <a href={item?.url} target="_blank">
                              <img
                                alt="docx"
                                src={item?.url}
                                style={{
                                  cursor: 'pointer',
                                  objectFit: 'cover',
                                  borderRadius: 7,
                                }}
                                className="img-fluid rounded"
                              />
                            </a>
                          </div>
                        ) : (
                          <div className="">
                            <a href={item?.url} target="_blank">
                              <img
                                alt="docx"
                                src={
                                  'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                                }
                                className="img-fluid rounded"
                                style={{
                                  cursor: 'pointer',
                                  objectFit: 'contain',
                                  borderRadius: 7,
                                }}
                              />
                            </a>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="row mt-10">
                  {product?.seller?.images?.awards?.length && (
                    <h2>Awards and Recognition</h2>
                  )}
                  {product?.seller?.images?.awards?.map((item: any, i: any) => (
                    <div key={i} className="col-lg-4">
                      {item?.type === 'image' ? (
                        <div className="">
                          <a href={item?.url} target="_blank">
                            <img
                              alt="docx"
                              src={item?.url}
                              style={{
                                cursor: 'pointer',
                                objectFit: 'cover',
                                borderRadius: 7,
                              }}
                              className="img-fluid rounded"
                            />
                          </a>
                        </div>
                      ) : (
                        <div className="">
                          <a href={item?.url} target="_blank">
                            <img
                              alt="docx"
                              src={
                                'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                              }
                              className="img-fluid rounded"
                              style={{
                                cursor: 'pointer',
                                objectFit: 'contain',
                                borderRadius: 7,
                              }}
                            />
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="row mt-10">
                  {product?.seller?.images?.certificates?.length && (
                    <h2>Additional Certificates</h2>
                  )}
                  {product?.seller?.images?.certificates?.map((item: any, i: any) => (
                    <div key={i} className="col-lg-4">
                      {item?.type === 'image' ? (
                        <div className="">
                          <a href={item?.url} target="_blank">
                            <img
                              alt="docx"
                              src={item?.url}
                              style={{
                                cursor: 'pointer',
                                objectFit: 'cover',
                                borderRadius: 7,
                              }}
                              className="img-fluid rounded"
                            />
                          </a>
                        </div>
                      ) : (
                        <div className="">
                          <a href={item?.url} target="_blank">
                            <img
                              alt="docx"
                              src={
                                'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                              }
                              className="img-fluid rounded"
                              style={{
                                cursor: 'pointer',
                                objectFit: 'contain',
                                borderRadius: 7,
                              }}
                            />
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Spinner>
  );
}
