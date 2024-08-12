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
                      <p className="mb-0 lead"> {product?.seller?.additionalBusinessInformation?.aboutCompany} </p>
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
                  {product?.seller?.registrationInformation?.street && (
                    <div className="col-lg-6">
                      <div className="card p-6 card-product">
                        <div className="">
                          <h2 className="mb-1 h5">Business Address: </h2>
                          {/* Todo: Uncomment later */}
                          {/* <p className="mb-0 lead">
                            {' '}
                            Country:{' '}
                            {product?.seller?.address?.country ||
                              'United States of America'}{' '}
                          </p> */}
                          <p className="mb-0 lead">
                            {' '}
                            {/* Address1:{' '} */}
                            {product?.seller?.registrationInformation?.street ||
                              'Suite 773 148'}{' '}
                          </p>
                          {/* {product?.seller?.address?.address_line2 === null ? (
                            ''
                          ) : (
                            <p className="mb-0 lead">
                              {' '}
                              Address2:{' '}
                              {product?.seller?.address?.address_line2 ||
                                'Lanie Field'}{' '}
                            </p>
                          )}
                          <p className="mb-0 lead">
                            {' '}
                            City:{' '}
                            {product?.seller?.address?.city || 'Dulceberg'}{' '}
                          </p>
                          <p className="mb-0 lead">
                            {' '}
                            State: {product?.seller?.address?.state ||
                              'ND'}{' '}
                          </p> */}
                          {/* <p className="mb-0 lead">
                      {' '}
                      label: {product?.seller?.address?.label}{' '}
                    </p> */}
                          {/* <p className="mb-0 lead">
                            {' '}
                            Pin Code:{' '}
                            {product?.seller?.address?.postal_code ||
                              '93073'}{' '}
                          </p> */}
                        </div>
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
                  {product?.images?.gallery?.length && (
                    <h2>Company Images and Videos</h2>
                  )}
                  <div className="row">
                    {product?.images?.gallery?.map((item: any, i: any) => (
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
                  {product?.images?.awards.length && (
                    <h2>Awards and Recognition</h2>
                  )}
                  {product?.images?.awards?.map((item: any, i: any) => (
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
                  {product?.images?.certificates.length && (
                    <h2>Additional Certificates</h2>
                  )}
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
            </div>
          </div>
        </div>
      )}
    </Spinner>
  );
}
