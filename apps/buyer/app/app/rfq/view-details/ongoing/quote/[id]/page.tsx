'use client';

import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import Reject from '../../../../../../../components/modal/reject-modal';
import Request from '../../../../../../../components/modal/change-request-modal';
import dropdown from '../../../../../../../assets/dropdown.png';
import { useQuery } from '@apollo/client';
import { GET_ONGOING_RFQ_DETAIL } from 'apps/buyer/graphql/queries';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';

type Props = {
  params: { id: string };
};
export default function Id({ params }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const RfqId: any = '8';
  const QuoteId: any = params.id;
  const { loading, data } = useQuery(GET_ONGOING_RFQ_DETAIL, {
    variables: {
      input: {
        rfqId: RfqId,
        rfqType: 'Open',
        quoteId: QuoteId,
      },
    },
  });

  const Rfq_Quote_Detail = data?.getRFQDetails?.data;
  const QuoteDetail = data?.getRFQDetails?.data?.quote;
  console.log('Rfq_Quote_Detail', Rfq_Quote_Detail);

  return (
    <Spinner show={loading}>
      <div className="table-tabs rounded rf-det-container position-relative">
        <div className="d-flex flex-column flex-sm-row justify-content-between detail-top-box2 ms-2 mt-1">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">View Details</h5>
          </div>
          <div className="d-flex mt-5 mt-sm-0">
            <button className="btn-relative me-2 bg-accept mt-1">Accept</button>
            <button
              className="btn-relative me-2 bg-reject mt-1"
              onClick={() => setOpen(true)}
            >
              Reject
            </button>
            <button
              className="btn-relative me-2 mt-1"
              onClick={() => setRequestOpen(true)}
            >
              Change Request
            </button>
            <button className="btn-relative mt-1">Mark Unread</button>
          </div>
        </div>
        <div className="p-2">
          <h2 className="table-title1 mt-2">RFQ/Product Details</h2>
          <div className="container max-width-none">
            <div className="row">
              <div className="col-lg-4">
                <div className="w-100">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100 mt-1">
                      <div className="col-4">
                        <p className="tit-8">RFQ ID</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7"># {RfqId || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100 mt-1">
                      <div className="col-4">
                        <p className="tit-8">Quote ID</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">{QuoteDetail?.id || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100 mt-1">
                      <div className="col-4">
                        <p className="tit-8">Product Name</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {QuoteDetail?.productName || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100 mt-1">
                      <div className="col-4">
                        <p className="tit-8">RFQ Raised Date</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {moment(Rfq_Quote_Detail?.createdAt)
                            .local()
                            .format('D-MMM-YY, HH:mm')
                            .toString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100 mt-1">
                      <div className="col-4">
                        <p className="tit-8">Qty for Quote</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {Rfq_Quote_Detail?.quantity}
                          {Rfq_Quote_Detail?.unit}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100 mt-1">
                      <div className="col-4">
                        <p className="tit-8">Integrity Tracker required?</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {Rfq_Quote_Detail?.integrityTracker ? 'Yes' : 'No'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-1" />
              <div className="col-lg-3" />
            </div>
          </div>
        </div>
        <Formik
          initialValues={{
            product: 'Dragon Fruits Fresh',
            category: 'Agriculture',
            hsn_code: '#12345566',
            subcategory: 'Eatables',
            product_quote_price: '70',
            overall_invoice_amount: '100',
            estimated_preparation_time: '20',
            street: '2 Street',
            country: 'USA',
            country_label: 'Gult',
            city: 'California',
            address_line: 'New Line',
            zipcode: '778903',
            length: '12',
            width: '22',
            height: '55',
            unit: 'CM',
            weight: '12',
            weight_unit: 'KG',
            no_of_box: '2',
            details: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu dignissim, tempus nulla mollis, suscipit libero. ipsum neque, vehicula id purus ut, vehicula porttitor eros. Nunc at sem sit amet enim hendrerit mattis. Sed sit ametnibh. Ut tempor urna at purus condimentum, at accumsan erat mollis. Nunc porta, sem non sodales iaculis, est felisaugue, eu sodales mi arcu quis arcu. Integer ut magna sit amet urna aliquam lobortis. Vivamus sed sapien a miauctor. Aliquam laoreet massa nec nibh euismod, ut ultrices dolor lacinia.`,
          }}
          enableReinitialize
          // validationSchema={addDriverValidation}
          onSubmit={(values) => {
            // console.log('values', values);
            // toast.success('Driver Added successfully!');
            // router.push('/app/drivers');
          }}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleSubmit,
            /* and other goodies */
          }) => (
            <>
              <form onSubmit={handleSubmit} className="p-2">
                <div className="mb-3 mt-3">
                  <label htmlFor="textarea-input" className="form-big-label">
                    Additional Notes by Buyer
                  </label>
                  <p className="tit-7 m-0 mt-1">
                    {Rfq_Quote_Detail?.additionalNotes || 'N/A'}
                  </p>
                </div>
                <div className="mb-3">
                  <label className="form-label-custom" htmlFor="name">
                    <span className="form-label-custom">Attachments</span>
                  </label>
                  <div className="mt-2 w-100 w-md-50 w-lg-25 mb-5">
                    <div className="container mt-2 m-0 p-0">
                      <div className="row">
                        <div className="col-2">
                          <img
                            className="attach-icon"
                            src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-iqkudlv5ikc.png"
                            alt="image"
                          />
                        </div>
                        <div className="col-8">
                          <p className="text-danger font-size-14 m-0">
                            Product Image
                          </p>
                        </div>
                        <div className="col-2">
                          <img
                            className="attach-icon"
                            src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-zl6zr5sv9a.png"
                            alt="download"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="container mt-2 m-0 p-0">
                      <div className="row">
                        <div className="col-2">
                          <img
                            className="attach-icon"
                            src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-27xpixz20nc.png"
                            alt="image"
                          />
                        </div>
                        <div className="col-8">
                          <p className="text-danger font-size-14 m-0">
                            Product details doc
                          </p>
                        </div>
                        <div className="col-2">
                          <img
                            className="attach-icon"
                            src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-zl6zr5sv9a.png"
                            alt="download"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="container mt-2 m-0 p-0">
                      <div className="row">
                        <div className="col-2">
                          <img
                            className="attach-icon1"
                            src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-82qmhxsqlra.png"
                            alt="image"
                          />
                        </div>
                        <div className="col-8">
                          <p className="text-danger font-size-14 m-0">
                            Product details
                          </p>
                        </div>
                        <div className="col-2">
                          <img
                            className="attach-icon"
                            src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-zl6zr5sv9a.png"
                            alt="download"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="d-flex justify-space-between">
                  <label htmlFor="textarea-input" className="form-big-label">
                    Quote Details
                  </label>
                </div>
                <div className="container mt-5 m-0 p-0">
                  <div className="row">
                    <div className="col-12 col-lg-8 col-xl-5">
                      <div className="mb-3 position-relative">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Select Product
                          </span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="text"
                          id="product_quote_price"
                          disabled
                          className="form-control custom-input"
                          name="product"
                          onChange={handleChange}
                          value={values.product}
                          required
                        />
                        <label
                          htmlFor="textarea-input"
                          onClick={() =>
                            router.push(
                              '/product/f914a625-ae31-4006-935c-bf6109e07ef6'
                            )
                          }
                          className="link-text product-link me-5 cursor-pointer position-absolute"
                        >
                          View Product
                        </label>
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">HSN Code</span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="text"
                          id="product_quote_price"
                          disabled
                          className="form-control custom-input"
                          name="product"
                          onChange={handleChange}
                          value={values.hsn_code}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">Category</span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="text"
                          id="product_quote_price"
                          disabled
                          className="form-control custom-input"
                          name="product"
                          onChange={handleChange}
                          value={values.category}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Sub-Category
                          </span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="text"
                          id="product_quote_price"
                          disabled
                          className="form-control custom-input"
                          name="product"
                          onChange={handleChange}
                          value={values.subcategory}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Estimated Preparation Time (Days)
                          </span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="text"
                          id="estimated_preparation_time"
                          disabled
                          className="form-control custom-input"
                          name="estimated_preparation_time"
                          onChange={handleChange}
                          value={values.estimated_preparation_time}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Product Quote Price ($)
                          </span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="text"
                          id="product_quote_price"
                          disabled
                          className="form-control custom-input"
                          name="product_quote_price"
                          onChange={handleChange}
                          value={values.product_quote_price}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Overall Estimated Invoice amount ($)
                          </span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="text"
                          id="overall_invoice_amount"
                          disabled
                          className="form-control custom-input"
                          name="overall_invoice_amount"
                          onChange={handleChange}
                          value={values.overall_invoice_amount}
                          required
                        />
                      </div>
                      <label
                        htmlFor="textarea-input"
                        className="form-big-label mb-3"
                      >
                        Pick Up Address
                      </label>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="street"
                          onChange={handleChange}
                          value={values.street}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="country"
                          onChange={handleChange}
                          value={values.country}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="country_label"
                          onChange={handleChange}
                          value={values.country_label}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="address_line"
                          onChange={handleChange}
                          value={values.address_line}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="city"
                          onChange={handleChange}
                          value={values.city}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="text"
                          id="name"
                          disabled
                          className="form-control custom-input"
                          name="zipcode"
                          onChange={handleChange}
                          value={values.zipcode}
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mb-3">
                  <label
                    htmlFor="textarea-input"
                    className="form-big-label mb-3"
                  >
                    Package Dimension/Weight
                  </label>
                  {[0, 1, 2].map((item: any) => (
                    <div key={item} className="container p-0 m-0 mt-2">
                      <div className="row p-0 m-0">
                        <div className="col-12 col-sm-6 m-0 p-0">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              Dimension (L x W x H Per Box)
                            </span>
                            {/* <span className="form-label-required">*</span> */}
                          </label>
                          <div className="d-flex align-items-center">
                            <span className="form-label-custom me-2">L</span>
                            <input
                              type="text"
                              id="quantity"
                              disabled
                              className="form-control custom-input w-50 me-2"
                              name="length"
                              onChange={handleChange}
                              value={values.length}
                              required
                            />
                            <span className="form-label-custom me-2">W</span>
                            <input
                              type="text"
                              id="quantity"
                              disabled
                              className="form-control custom-input w-50 me-2"
                              name="width"
                              onChange={handleChange}
                              value={values.width}
                              required
                            />
                            <span className="form-label-custom me-2">H</span>
                            <input
                              type="text"
                              id="quantity"
                              disabled
                              className="form-control custom-input w-50 me-2"
                              name="height"
                              onChange={handleChange}
                              value={values.height}
                              required
                            />
                            <div className="custom-select-dropdown w-50">
                              <select
                                className="form-control"
                                name="unit"
                                onChange={handleChange}
                                value={values.unit}
                                required
                                disabled
                              >
                                <option value="KG">KG</option>
                              </select>
                              <img
                                src={dropdown.src}
                                className="dropdown-icon"
                                alt="dropdown"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="col-12 col-sm-3 p-0 m-0 mt-2 mt-sm-0">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom ms-2">
                              Weight(Per Box)
                            </span>
                            {/* <span className="form-label-required">*</span> */}
                          </label>
                          <div className="d-flex align-items-center">
                            <input
                              type="text"
                              id="quantity"
                              disabled
                              className="form-control custom-input w-50 ms-2 me-2"
                              name="weight"
                              onChange={handleChange}
                              value={values.weight}
                              required
                            />
                            <div className="custom-select-dropdown w-50">
                              <select
                                className="form-control"
                                name="weight_unit"
                                onChange={handleChange}
                                value={values.weight_unit}
                                required
                                disabled
                              >
                                <option value="CM">CM</option>
                              </select>
                              <img
                                src={dropdown.src}
                                className="dropdown-icon"
                                alt="dropdown"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="col-12 col-sm-2 p-0 m-0 mt-2 mt-sm-0">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom ms-2">
                              # of Boxes
                            </span>
                            {/* <span className="form-label-required">*</span> */}
                          </label>
                          <input
                            type="text"
                            id="quantity"
                            disabled
                            className="form-control custom-input w-50 ms-2"
                            name="no_of_box"
                            onChange={handleChange}
                            value={values.no_of_box}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mb-3 mt-3">
                  <label htmlFor="textarea-input" className="form-label-custom">
                    Additional notes
                  </label>
                  {/* <span className="form-label-required">*</span> */}
                  <textarea
                    name="details"
                    className="form-control"
                    id="textarea-input"
                    rows={5}
                    disabled
                    placeholder="Enter Description"
                    value={values.details}
                    onChange={handleChange}
                  />
                </div>
              </form>
            </>
          )}
        </Formik>
        {open && <Reject onClose={() => setOpen(false)} />}
        {requestOpen && <Request onClose={() => setRequestOpen(false)} />}
      </div>
    </Spinner>
  );
}
