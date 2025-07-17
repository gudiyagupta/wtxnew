'use client';
import React from 'react';

const addStaticUrl = (url: string) => {
  const baseUrl = 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/';
  const pdfPlaceholderUrl =
    'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ydlio9w8d5.png';

  if (url.includes('.pdf')) {
    return pdfPlaceholderUrl;
  }
  if (url.startsWith('http')) {
    return url;
  }
  return `${baseUrl}${url}`;
};

const Files = (props: any) => {
  const documentArray = props?.data?.documents;
  const imagesArray = props?.data?.images;

  const register_Image = documentArray?.filter(
    (register: any) => register?.desc === 'reg_certificate'
  );
  const gst_Image = documentArray?.filter(
    (gst: any) => gst?.desc === 'gst_certificate'
  );
  const company_Image = imagesArray?.filter(
    (logo: any) => logo?.desc === 'company_logo'
  );
  const company_Images_Videos = imagesArray?.filter(
    (images: any) => images?.desc === 'company_images_videos'
  );
  const awards_Image = imagesArray?.filter(
    (awards: any) => awards?.desc === 'awards_recognition'
  );

  const additional_Images = documentArray?.filter(
    (add: any) => add?.desc === 'additional_certificate_document'
  );

  const identity_Document_Images = imagesArray?.filter(
    (docs: any) => docs?.desc === 'id_document'
  );
  const your_identity_Document_Images = imagesArray?.filter(
    (docs: any) => docs?.desc === 'applicant_id_document'
  );
  return (
    <div className="container">
      <div className="row">
        <h2 className="table-title1 mt-4">Business Registration Certificate</h2>
        <div className="h-100 image-container1 d-flex rfq-details2">
          {register_Image?.length ? (
            register_Image?.map((item: any, index: number) => (
              <div className="d-block" key={index}>
                <a href={addStaticUrl(item?.url)} target="_blank">
                  <img
                    className="p-image1"
                    src={addStaticUrl(item?.url)}
                    alt="product"
                  />
                  <p className="text-center">{item?.desc}</p>
                </a>
              </div>
            ))
          ) : (
            <div>No certificate found!</div>
          )}
        </div>
        <h2 className="table-title1 mt-3">VAT/GST Certificate</h2>
        <div className="h-100  image-container1 d-flex rfq-details2">
          {gst_Image?.length ? (
            gst_Image?.map((item: any, index: number) => (
              <div className="d-block" key={index}>
                <a href={addStaticUrl(item?.url)} target="_blank">
                  <img
                    className="p-image1"
                    src={addStaticUrl(item?.url)}
                    alt="product"
                  />
                  <p className="text-center">{item?.desc}</p>
                </a>
              </div>
            ))
          ) : (
            <div>No certificate found!</div>
          )}
        </div>
        <h2 className="table-title1 mt-4">Company Logo</h2>
        <div className="h-100  image-container1 d-flex rfq-details2">
          {company_Image?.map((item: any, index: number) => (
            <div className="d-block" key={index}>
              <a href={addStaticUrl(item?.url)} target="_blank">
                <img
                  className="p-image1"
                  src={addStaticUrl(item?.url)}
                  alt="product"
                />
                <p className="text-center">{item?.desc}</p>
              </a>
            </div>
          ))}
        </div>
        <h2 className="table-title1 mt-4">Company Images/Videos</h2>
        <div className="h-100  image-container1 d-flex rfq-details2">
          {company_Images_Videos?.map((item: any, index: number) => (
            <div className="d-block" key={index}>
              {item?.url?.endsWith('.mp4') ||
              item?.url?.endsWith('.mkv') ||
              item?.url?.endsWith('.MP4') ||
              item?.url?.endsWith('.MKV') ||
              item?.url?.endsWith('.mov') ? (
                <>
                  <a href={addStaticUrl(item?.url)} target="_blank">
                    <video
                      className="p-image1"
                      src={addStaticUrl(item?.url)}
                      style={{ objectFit: 'cover' }}
                    />
                    <p className="text-center">{item?.desc}</p>
                  </a>
                </>
              ) : (
                <>
                  <a href={addStaticUrl(item?.url)} target="_blank">
                    <img
                      className="p-image1"
                      src={addStaticUrl(item?.url)}
                      alt="product"
                    />
                    <p className="text-center" style={{ marginTop: 6 }}>
                      {item?.desc}
                    </p>
                  </a>
                </>
              )}
            </div>
          ))}
        </div>
        <h2 className="table-title1 mt-4">Awards & Recognition</h2>
        <div className="h-100  image-container1 d-flex rfq-details2">
          {awards_Image?.map((item: any, index: number) => (
            <div className="d-block" key={index}>
              <a href={addStaticUrl(item?.url)} target="_blank">
                <img
                  className="p-image1"
                  src={addStaticUrl(item?.url)}
                  alt="product"
                />
                <p className="text-center">{item?.desc}</p>
              </a>
            </div>
          ))}
        </div>
        <h2 className="table-title1 mt-4">
          Company Representative Identity Document
        </h2>
        <div className="h-100  image-container1 d-flex rfq-details2">
          {identity_Document_Images?.map((item: any, index: number) => (
            <div className="d-block" key={index}>
              <a href={addStaticUrl(item?.url)} target="_blank">
                <img
                  className="p-image1"
                  src={addStaticUrl(item?.url)}
                  alt="product"
                />
                <p className="text-center">{item?.desc}</p>
              </a>
            </div>
          ))}
        </div>

        <h2 className="table-title1 mt-4">Your Identity Document</h2>
        <div className="h-100  image-container1 d-flex rfq-details2">
          {your_identity_Document_Images?.map((item: any, index: number) => (
            <div className="d-block" key={index}>
              <a href={addStaticUrl(item?.url)} target="_blank">
                <img
                  className="p-image1"
                  src={addStaticUrl(item?.url)}
                  alt="product"
                />
                <p className="text-center">{item?.desc}</p>
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Files;
