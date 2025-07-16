import {
  formatDate,
  getFileType,
  handleDownload,
} from 'apps/seller/utils/functions';
import { RfqProps, attachmentProps, businessProps } from './interfaces';

import article from '../../../assets/article.png';
import galleryBlack from '../../../assets/galleryBlack.png';
import pdfPic from '../../../assets/picture_as_pdf.png';
import download from '../../../assets/Download.png';
import parse from 'html-react-parser';
import { Spinner } from '@wtx/shared/ui';
import { useState } from 'react';

interface RFQDetailsProps {
  rfqDetails?: RfqProps;
  attachments?: attachmentProps[];
  businessDetails?: businessProps;
  setOpen:any,
}

const RFQDetails: React.FC<RFQDetailsProps> = ({
  setOpen,
  rfqDetails,
  attachments,
  businessDetails,
}) => {
  return (
    <>
      <Spinner show={!rfqDetails}>
        <h3 className="mb-2 mt-4">RFQ Details</h3>

        <div className="row">
          <div className="col-12 col-md-6 col-lg-5">
            {/* RFQ ID */}
            <div className="row">
              <div className="col-md-6 col-6">
                <p className="tit-8"> RFQ ID</p>
              </div>
              <div className="col-md-6 col-6">
                <p className="tit-2-a">
                  {rfqDetails?.id ? `${rfqDetails?.id}` : 'N/A'}
                </p>
              </div>
            </div>

            {/* Product Name */}
            <div className="row">
              <div className="col-md-6 col-6">
                <p className="tit-8">Product Name</p>
              </div>
              <div className="col-md-6 col-6">
                <p className="tit-2-a">
                  {rfqDetails?.productName ? rfqDetails?.productName : 'N/A'}
                </p>
              </div>
            </div>

            {/* RFQ Raised Date */}
            <div className="row">
              <div className="col-md-6 col-6">
                <p className="tit-8">RFQ Raised Date</p>
              </div>
              <div className="col-md-6 col-6">
                <p className="tit-2-a">
                  {' '}
                  {rfqDetails?.createdAt
                    ? formatDate(rfqDetails?.createdAt)
                    : 'N/A'}
                </p>
              </div>
            </div>

            {/* Qty for quote */}
            <div className="row">
              <div className="col-md-6 col-6">
                <p className="tit-8">Qty for quote</p>
              </div>
              <div className="col-md-6 col-6">
                <p className="tit-1">
                  {rfqDetails?.quantity ? rfqDetails?.quantity : 'N/A'}{' '}
                  {rfqDetails?.unit}
                </p>
              </div>
            </div>

            {/* Integrity Tracker Required */}
            <div className="row">
              <div className="col-md-6 col-6">
                <p className="tit-8">Integrity Tracker Required</p>
              </div>
              <div className="col-md-6 col-6">
                <p className="tit-1">
                  {rfqDetails?.integrityTracker === false
                    ? 'No'
                    : rfqDetails?.integrityTracker === true
                    ? 'Yes'
                    : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* <div className="row">
          <h5 className="mb-2 mt-4">Additional Notes by Buyer</h5>
          <div className="col-md-12">
            <p className="tit-2-a">{rfqDetails?.detailRequirements}</p>
          </div> */}
              <div className="container-fluid mt-5">
                <div className="row align-items-center">
                  <div className="col-md-12 col-xs-12">
                    <div className="d-flex justify-content-between align-items-center mb-0 fw-bold text-dark">
                      <h5 className="mb-2 mt-4">Additional Notes By Buyer</h5>
                      <button
                        className="btn-order-history viewFullScreen-btn btn-sm fs-6 text-end mt-2 mb-4"
                        onClick={() => setOpen(true)}
                        disabled={
                          !rfqDetails?.detailRequirements ||
                        rfqDetails?.detailRequirements
                            ?.length < 300
                        }
                      >
                        View on Full Screen
                      </button>
                    </div>
                    <div className="note-parse-html">
                      {(rfqDetails?.detailRequirements&&
                        parse(rfqDetails?.detailRequirements)) ||
                        'N/A'}
                    </div>
                  </div>
                </div>
           
              </div>

          {/* attachments */}
          {attachments && attachments?.length > 0 ? (
            <div className="rfq_attachents">
              <p className="tit-7 ms-0">Attachments</p>
              {attachments?.map((item: any, index: any) => {
                const fileType = getFileType(item?.url);
                return (
                  <div
                    key={index}
                    className="col-lg-3 col-md-4 d-flex mt-2  col-9 cursor-pointer"
                    onClick={() => handleDownload(item?.url)}
                  >
                    <div className="d-flex">
                      {item?.type === 'image' ? (
                        <img
                          src={galleryBlack.src}
                          className="rfq_images"
                          alt="gallery"
                        />
                      ) : fileType === 'pdf' ? (
                        <img
                          src={pdfPic.src}
                          className="rfq_images"
                          alt="gallery"
                        />
                      ) : fileType === 'doc' ? (
                        <img
                          src={article.src}
                          className="rfq_images"
                          alt="gallery"
                        />
                      ) : item?.type === 'article' ? (
                        <img
                          src={article.src}
                          className="rfq_images"
                          alt="gallery"
                        />
                      ) : (
                        <img
                          src={galleryBlack.src}
                          className="rfq_images"
                          alt="gallery"
                        />
                      )}
                    </div>
                    <div className="d-flex justify-content-between">
                      <p className="mb-0 ms-2 me-8 product_info">
                        {item?.name}
                      </p>
                      <img
                        src={download.src}
                        className="rfq_images "
                        alt="gallery"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            ''
          )}
      

        <h3 className="mb-2 mt-4">User Details</h3>
        <div className="row">
          <div className="col-12 col-md-6 col-lg-5">
            {/* Full Name */}
            <div className="row">
              <div className="col-md-6 col-6">
                <p className="tit-8">Full Name</p>
              </div>
              <div className="col-md-6 col-6">
                <p className="tit-2-a">
                  {businessDetails?.name
                    ? businessDetails?.name
                    : businessDetails?.fullName
                    ? businessDetails?.fullName
                    : 'N/A'}
                </p>
              </div>
            </div>

            {/* Business Name */}
            <div className="row">
              <div className="col-md-6 col-6">
                <p className="tit-8">Business Name</p>
              </div>
              <div className="col-md-6 col-6">
                <p className="tit-2-a">
                  {businessDetails?.businessName
                    ? businessDetails?.businessName
                    : 'N/A'}
                </p>
              </div>
            </div>

            {/* Joined WorldTradeX */}
            <div className="row">
              <div className="col-md-6 col-6">
                <p className="tit-8">Joined WorldTradeX</p>
              </div>
              <div className="col-md-6 col-6">
                <p className="tit-2-a">
                  {businessDetails?.createdAt
                    ? formatDate(businessDetails?.createdAt, 'YYYY')
                    : 'N/A'}
                </p>
              </div>
            </div>
          </div>
          <div className="col-12 col-md-6 col-lg-5">
            {/* Business Contact No. */}
            <div className="row">
              <div className="col-md-6 col-6">
                <p className="tit-8">Business Contact No.</p>
              </div>
              <div className="col-md-6 col-6">
                <p className="tit-2-a">
                  {businessDetails?.phone ? businessDetails?.phone : 'N/A'}
                </p>
              </div>
            </div>

            {/* Business Type */}
            <div className="row">
              <div className="col-md-6 col-6">
                <p className="tit-8">Business Type</p>
              </div>
              <div className="col-md-6 col-6">
                <p className="tit-2-a">
                  {businessDetails?.businessType
                    ? businessDetails?.businessType
                    : 'N/A'}
                </p>
              </div>
            </div>

            {/* Avg orders/year */}
            {/* <div className="row">
              <div className="col-md-6 col-6">
                <p className="tit-8">Avg orders/year</p>
              </div>
              <div className="col-md-6 col-6">
                <p className="tit-2-a">
                  {rfqDetails?.quantity ? rfqDetails?.quantity : 'N/A'}
                </p>
              </div>
            </div> */}
          </div>
        </div>
      </Spinner>
    </>
  );
};

export default RFQDetails;
