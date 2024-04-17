'use client';
import { useQuery } from '@apollo/client';
import { GET_SELLER } from '../../../../../graphql/queries/index';
import { useRouter } from 'next/navigation';
import backImage from '../../../../../assets/backButton.png';
import { useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import verifiedTag from "../../../../../assets/verifiedTag.png";
// import SellerChat from "./sellerChat";

interface Props {
  params: { id: string; sellerId: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function Id(props: Props) {
  const sellerId = props?.params?.sellerId;
  const router = useRouter();
  const [spinner, setSpinner] = useState(false);

  const { data, loading } = useQuery(GET_SELLER, {
    variables: { getSellerId: sellerId },
  });

  const product = data?.getSeller?.data;

  useEffect(() => {
    if (loading) {
      setSpinner(true);
    } else {
      setSpinner(false);
    }
  }, [loading]);

  return (
    <Spinner show={spinner}>
      <div className="container-fluid">
        <div key={product?.id}>
          <div className="row mx-auto mb-14 mt-10">
            <div className="col-lg-8 mx-auto">
              <div className="seller_back_btn">
                <img src={backImage.src} alt="back-btn" />
                <button
                  type="button"
                  className="btn ms-auto"
                  onClick={() => router.back()}
                >
                  Go back
                </button>
              </div>
              <div className="row">
                <div className="col-md-8">
                  <div className="mb-8 mb-md-0 text-center text-md-start">
                    <div className="d-flex align-items-center">
                      <h1 className="mb-6">{product?.name}</h1>
                      {/* static data */}
                      <img src={verifiedTag.src}  alt="verified-img" className='mb-4 ms-3'/>
                    </div>
                    <p className="mb-0 lead">
                      {' '}
                      {product?.profile.substring(0, 250)}{' '}
                    </p>
                    <div className="row mt-3">
                      <div className="col-lg-5">
                        <p className="mb-0 lead">
                          {' '}
                          Phone:-{' '}
                          <a href={`tel:${product?.phone}`}>
                            {product?.phone}
                          </a>{' '}
                        </p>
                      </div>
                      <div className="col-lg-7">
                        <p className="mb-0 lead">
                          {' '}
                          Email:-{' '}
                          <a href={`mailto:${product?.email}`}>
                            {product?.email}
                          </a>{' '}
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-lg-12 mt-3">
                        <p className="mb-0 lead">
                          {' '}
                          website:-{' '}
                          <a href={product?.website}>{product?.website}</a>{' '}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="me-6">
                    <img
                      src={
                        product?.image
                          ? product?.image
                          : 'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                      }
                      alt={product?.name}
                      className="img-fluid rounded"
                    />
                  </div>
                </div>
              </div>
              <div className="row mt-10">
                <div className="col-lg-6">
                  <div className="card p-6 card-product">
                    <div className="mt-4">
                      <h2 className="mb-1 h5">Business Address: </h2>
                      <p className="mb-0 lead">
                        {' '}
                        Country: {product?.address?.country}{' '}
                      </p>
                      <p className="mb-0 lead">
                        {' '}
                        Address1: {product?.address?.address_line1}{' '}
                      </p>
                      {product?.address?.address_line2 === null ? (
                        ''
                      ) : (
                        <p className="mb-0 lead">
                          {' '}
                          Address2: {product?.address?.address_line2}{' '}
                        </p>
                      )}
                      <p className="mb-0 lead">
                        {' '}
                        City: {product?.address?.city}{' '}
                      </p>
                      <p className="mb-0 lead">
                        {' '}
                        State: {product?.address?.state}{' '}
                      </p>
                      {/* <p className="mb-0 lead">
                      {' '}
                      label: {product?.address?.label}{' '}
                    </p> */}
                      <p className="mb-0 lead">
                        {' '}
                        Pin Code: {product?.address?.postal_code}{' '}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-lg-6">
                  <div className="card p-6 card-product">
                    <div className="mt-4">
                      <h2 className="mb-1 h5">Bank Details</h2>
                      <p className="mb-0 lead">
                        {' '}
                        Account No: {product?.bank?.account_number}{' '}
                      </p>
                      <p className="mb-0 lead">
                        {' '}
                        Account Name: {product?.bank?.account_name}{' '}
                      </p>
                      <p className="mb-0 lead">
                        {' '}
                        Bank Name: {product?.bank?.bank_name}{' '}
                      </p>
                      <p className="mb-0 lead">
                        {' '}
                        Routing Num: {product?.bank?.routing_number}{' '}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Static Data */}
              <div className="row mt-10">
                <h2>Farms</h2>
                <div className="col-lg-6">
                  <div className="card p-6 card-product">
                    <div className="mt-4">
                      <p className="mb-0 lead"> Amber Farms</p>
                      <p className="mb-0 lead"> USDA Farm No. #XXXXX</p>
                      <p className="mb-0 lead">
                        {' '}
                        23 Street, Rosvell, Nevado, USA - 22345
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-lg-6">
                  <div className="card p-6 card-product">
                    <div className="mt-4">
                      <p className="mb-0 lead"> Rusher Farms</p>
                      <p className="mb-0 lead"> USDA Farm No. #XXXXX</p>
                      <p className="mb-0 lead">
                        {' '}
                        22 Street, Rosvell, Nevado, USA - 22345
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-lg-6 mt-3">
                  <div className="card p-6 card-product">
                    <div className="mt-4">
                      <p className="mb-0 lead"> Rushies Farms</p>
                      <p className="mb-0 lead"> USDA Farm No. #XXXXX</p>
                      <p className="mb-0 lead">
                        {' '}
                        23 Street, Settel, Nevado, USA - 22345
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-lg-6 mt-3">
                  <div className="card p-6 card-product">
                    <div className="mt-4">
                      <p className="mb-0 lead"> Roosh Farms</p>
                      <p className="mb-0 lead"> USDA Farm No. #XXXXX</p>
                      <p className="mb-0 lead">
                        {' '}
                        44 Street, California, Nevado, USA - 24224
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {product?.images?.certificates?.length > 0 ? (
                <div className="mt-5">
                  <h2>Company Images and Videos</h2>
                  <div className="row">
                    {product?.images?.certificates?.map((item: any, i: any) => (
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
              ) : (
                ''
              )}

              {product?.documents[0]?.medias?.length > 0 ? (
                <div className="row mt-10">
                  <h2>Awards and Recognition</h2>
                  {product?.documents[0]?.medias?.map((item: any, i: any) => (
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
              ) : (
                ''
              )}

              {/* Static data */}
              {product?.documents[0]?.medias?.length > 0 ? (
                <div className="row mt-10">
                  <h2>Additional Certificates</h2>
                  {product?.documents[0]?.medias?.map((item: any, i: any) => (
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
              ) : (
                ''
              )}
            </div>
          </div>
        </div>
      </div>
    </Spinner>
  );
}
