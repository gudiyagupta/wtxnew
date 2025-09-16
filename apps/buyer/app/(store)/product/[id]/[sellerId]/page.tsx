'use client';
import { useQuery } from '@apollo/client';
import { GET_SELLER_DETAILS } from '../../../../../graphql/queries/index';
import { useRouter } from 'next/navigation';
import backImage from '../../../../../assets/backButton.png';
import { useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import verifiedTag from '../../../../../assets/verifiedTag.png';
import RenderMedia from 'apps/buyer/utils/RenderMedia';
import { slugify } from 'apps/buyer/utils/functions';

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
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL_SELLER || '';
  const storefrontUrl =
    product?.seller?.step1Data?.registeredBusinessName
      ? `${baseUrl}/seller-storefront/${slugify(product?.seller?.step1Data?.registeredBusinessName)}?userType=SELLER`
      : '';

  useEffect(() => {
    if (loading) {
      setSpinner(true);
    } else {
      setSpinner(false);
    }
  }, [loading]);

  const renderSection = (files: any, title?: string) => (
    <div className="mb-4">
      {title && <h6 className="fw-semibold">{title}</h6>}
      <div className="d-flex flex-wrap gap-3">
        {Array?.isArray(files) ? (
          files?.map((file, idx) => (
            <div key={idx}>
              <RenderMedia key={file?.url || idx} item={file} />
            </div>
          ))
        ) : (
          <RenderMedia item={files} />
        )}
      </div>
    </div>
  );
  return (
    <Spinner show={spinner}>
      {!product ? (
        <div className="h-50-custom d-flex justify-content-center align-items-center">
          No Result Found
        </div>
      ) : (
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
                  {product?.seller?.step1Data?.registeredBusinessName || ''}
                  {product?.seller?.kyc?.status === 'verification.accepted' && (
                    <img
                      src={verifiedTag.src}
                      alt="verified"
                      className="ms-3"
                      style={{ height: '28px' }}
                    />
                  )}
                  <div>
                    <a
                      href={storefrontUrl || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-dark btn-sm ms-2 px-2"
                      style={{ pointerEvents: storefrontUrl ? "auto" : "none", opacity: storefrontUrl ? 1 : 0.5 }}
                      tabIndex={storefrontUrl ? 0 : -1}
                    >
                      View Storefront
                    </a>
                  </div>
                </h3>
                <p className="text-muted mb-3">
                  {product?.seller?.step2Data?.aboutCompany || 'N/A'}
                </p>
                <div className="mb-2">
                  <strong>Phone:</strong>{' '}
                  <a href={`tel:${product?.seller?.step2Data?.businessPhoneNumber || ''}`}>
                    {product?.seller?.step2Data?.businessPhoneNumber || 'N/A'}
                  </a>
                </div>
                <div className="mb-2">
                  <strong>Email:</strong>{' '}
                  <a href={`mailto:${product?.seller?.step2Data?.businessEmailId}`}>
                    {product?.seller?.step2Data?.businessEmailId || 'N/A'}
                  </a>
                </div>
                <div>
                  <strong>Website:</strong>{' '}
                  <a
                    href={
                      product?.seller?.step2Data?.companyWebsite || '#'
                    }
                    target="_blank"
                  >
                    {product?.seller?.step2Data?.companyWebsite || 'N/A'}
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
          {product?.seller?.step1Data?.country && (
            <div className="card shadow-sm p-4 mb-5">
              <h5>Business Address</h5>
              <p className="text-muted mb-0">
                {`
          ${product?.seller?.step1Data?.city || ''}, 
          ${product?.seller?.step1Data?.provinceState || ''}, 
          ${product?.seller?.step1Data?.country || ''}, 
          ${product?.seller?.step1Data?.zipPostalCode || ''}`}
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

          <div className="mb-4">
            <div className="d-flex align-items-baseline justify-content-between">
              <h5 className="fw-bold">Business Documents</h5>
            </div>
            {renderSection(
              product?.seller?.step3Data?.businessRegistrationCertificate,
              'Business Registration Certificate'
            )}
            {Array.isArray(product?.seller?.step3Data?.additionalCertifications) &&
              product.seller.step3Data.additionalCertifications.length > 0 && (
                <>
                  <h6 className="fw-bold mt-4">Additional Certifications</h6>
                  {product.seller.step3Data.additionalCertifications.map((cert: any, idx: any) => (
                    <div key={idx} className="mb-3 d-flex flex-column gap-3">
                      {cert.type === 'image' && cert.url && (
                        <>
                          <div className="text-muted small">{cert.desc}</div>
                          <img
                            src={cert.url}
                            alt={cert.name}
                            style={{ width: 160, height: 160, objectFit: 'contain', borderRadius: 6 }}
                          />
                        </>
                      )}
                    </div>
                  ))}
                </>
              )}
            {product?.seller?.step3Data?.companyLogo && renderSection(product?.seller?.step3Data?.companyLogo, 'Company Logo')}
            {product?.seller?.step3Data?.companyImagesVideos?.length > 0 && renderSection(product?.seller?.step3Data?.companyImagesVideos, 'Company Images/Videos')}
            {product?.seller?.step3Data?.awardsRecognition?.length > 0 && renderSection(product?.seller?.step3Data?.awardsRecognition, 'Awards & Recognition')}
          </div>
        </div>

      )}
    </Spinner>
  );
}
