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
              <div
                className="seller_back_btn cursor-pointer"
                onClick={() => router.back()}
              >
                <img src={backImage.src} alt="back-btn" />
                <button type="button" className="btn ms-auto">
                  Go back
                </button>
              </div>
              <div className="row">
                <div className="col-md-8">
                  <div className="mb-8 mb-md-0 text-center text-md-start">
                    <div className="d-flex align-items-center">
                      <h1 className="mb-6">{product?.name || 'Amber Farms'}</h1>
                      {/* static data */}
                      <img
                        src={verifiedTag.src}
                        alt="verified-img"
                        className="mb-5 ms-3"
                      />
                    </div>
                    <p className="mb-0 lead">
                      {' '}
                      {product?.profile.substring(0, 250) ||
                        `A farmer is someone who raises animals or plants for human use. Farmers play an important role in society by providing the food we eat. They grow a variety of crops, such as corn, soybeans, and wheat, and raise animals, such as cows, pigs, and chickens.`}{' '}
                    </p>
                    <div className="row mt-3">
                      <div className="col-lg-5">
                        <p className="mb-0 lead">
                          {' '}
                          Phone:-{' '}
                          <a href={`tel:${product?.phone}`}>
                            {product?.phone || '+1234567890'}
                          </a>{' '}
                        </p>
                      </div>
                      <div className="col-lg-7">
                        <p className="mb-0 lead">
                          {' '}
                          Email:-{' '}
                          <a href={`mailto:${product?.email}`}>
                            {product?.email || 'seller@sell.me'}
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
                              product?.website || 'www.my-seller-website.com'
                            }
                          >
                            {product?.website || 'www.my-seller-website.com'}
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
                        product?.image
                          ? product?.image
                          : 'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                      }
                      alt={product?.name || 'Product Name'}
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
                        Country:{' '}
                        {product?.address?.country ||
                          'United States of America'}{' '}
                      </p>
                      <p className="mb-0 lead">
                        {' '}
                        Address1:{' '}
                        {product?.address?.address_line1 ||
                          'Suite 773 148'}{' '}
                      </p>
                      {product?.address?.address_line2 === null ? (
                        ''
                      ) : (
                        <p className="mb-0 lead">
                          {' '}
                          Address2:{' '}
                          {product?.address?.address_line2 ||
                            'Lanie Field'}{' '}
                        </p>
                      )}
                      <p className="mb-0 lead">
                        {' '}
                        City: {product?.address?.city || 'Dulceberg'}{' '}
                      </p>
                      <p className="mb-0 lead">
                        {' '}
                        State: {product?.address?.state || 'ND'}{' '}
                      </p>
                      {/* <p className="mb-0 lead">
                      {' '}
                      label: {product?.address?.label}{' '}
                    </p> */}
                      <p className="mb-0 lead">
                        {' '}
                        Pin Code: {product?.address?.postal_code ||
                          '93073'}{' '}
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
                </div>
              </div>

              {/* Static Data */}
              <div className="row mt-10">
                <h2>Farms</h2>
                <div className="col-lg-6">
                  <div className="card p-6 card-product1">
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
                  <div className="card p-6 card-product1">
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
                  <div className="card p-6 card-product1">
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
                  <div className="card p-6 card-product1">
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
                <div className="mt-5">
                  <h2>Company Images and Videos</h2>
                  <div className="row">
                    <div className="col-lg-4 mt-2">
                      <div className="">
                        <a href="#" target="_blank">
                          <img
                            alt="docx"
                            src={
                              'https://images.pexels.com/photos/269077/pexels-photo-269077.jpeg'
                            }
                            style={{
                              cursor: 'pointer',
                              objectFit: 'cover',
                              borderRadius: 7,
                            }}
                            className="img-fluid rounded"
                          />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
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
                <div className="mt-5">
                  <h2>Awards and Recognition</h2>
                  <div className="row">
                    <div className="col-lg-4 mt-2">
                      <div className="">
                        <a href="#" target="_blank">
                          <img
                            alt="docx"
                            src={
                              'https://img.freepik.com/premium-psd/award-cup-gold-trophy-3d-render-composition_25996-864.jpg'
                            }
                            style={{
                              cursor: 'pointer',
                              objectFit: 'cover',
                              borderRadius: 7,
                            }}
                            className="img-fluid rounded"
                          />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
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
                <div className="mt-5">
                  <h2>Additional Certificates</h2>
                  <div className="">
                    <a
                      href={
                        'https://www.clickdimensions.com/links/TestPDFfile.pdf'
                      }
                      target="_blank"
                    >
                      <img
                        alt="docx"
                        src={
                          'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                        }
                        className="img-fluid rounded"
                        style={{
                          cursor: 'pointer',
                          height: '100px',
                          width: '100px',
                          objectFit: 'contain',
                          borderRadius: 7,
                        }}
                      />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Spinner>
  );
}
