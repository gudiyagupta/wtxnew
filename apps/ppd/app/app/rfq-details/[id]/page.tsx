'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import 'react-quill/dist/quill.snow.css';
import companyImage from '../../../../assets/company_logo.png';

const QuillEditor = dynamic(() => import('react-quill'), { ssr: false });

const RFQDetails = (props: any) => {
  const { params } = props;
  const defaultContent =
    '<p>Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. </p>';

  const [content, setContent] = useState(defaultContent);

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link', 'image'],
      [{ align: [] }],
      [{ color: [] }],
      ['code-block'],
      ['clean'],
    ],
  };

  const quillFormats = [
    'header',
    'bold',
    'italic',
    'underline',
    'strike',
    'blockquote',
    'list',
    'bullet',
    'link',
    'image',
    'align',
    'color',
    'code-block',
  ];

  const handleEditorChange = (newContent: React.SetStateAction<string>) => {
    setContent(newContent);
  };

  const router = useRouter();
  return (
    <div className="table-tabs rounded rf-det-container">
      <div className="d-flex justify-content-between detail-top-box">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          {/* <h5 className="back-button m-0">RFQ ID: #xxxxxx</h5> */}
          <h5 className="back-button m-0">
            {params?.id === 'open-rfq' ? 'Open RFQ' : ''}
          </h5>
          <h5 className="back-button m-0">
            {params?.id === 'invited' ? 'On Going Discussion' : ''}
          </h5>
          <h5 className="back-button m-0">
            {params?.id === 'applied' ? 'Accepted' : ''}
          </h5>
          <h5 className="back-button m-0">
            {params?.id === 'cancel' ? 'Cancelled' : ''}
          </h5>
        </div>
      </div>

      {/* OPEN */}
      {params?.id == 'open-rfq' && (
        // <>
        //   <div className="pt-10 pb-10">
        //     <h5 className="text-center">RFQ Details</h5>
        //   </div>
        //   <div className="mt-5 rfq-details2">
        //     <div className="">
        //       <div className="h-100 image-container1 d-flex">
        //         <img
        //           className="p-image1"
        //           src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
        //           alt="product"
        //         />
        //         <img
        //           className="p-image1"
        //           src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
        //           alt="product"
        //         />
        //         <img
        //           className="p-image1"
        //           src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
        //           alt="product"
        //         />
        //         <img
        //           className="p-image1"
        //           src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
        //           alt="product"
        //         />
        //         <img
        //           className="p-image1"
        //           src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
        //           alt="product"
        //         />
        //       </div>

        //       <hr />

        //       <div className="container">
        //         <div className="row">
        //           <div className="grid col-sm-12 col-xs-12">
        //             <div className="one">
        //               <h2 className="table-title1 mt-4">Details</h2>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100 mb-3">
        //                   <div className="col-4">
        //                     <p className="tit-8 fw-bold">RFQ ID</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7 fw-bold">#xxxxxx</p>
        //                   </div>
        //                 </div>
        //               </div>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100 mb-3">
        //                   <div className="col-4">
        //                     <p className="tit-8">Product Name</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">Name of the product</p>
        //                   </div>
        //                 </div>
        //               </div>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100 ">
        //                   <div className="col-4">
        //                     <p className="tit-8">Category</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">Plant Seed</p>
        //                   </div>
        //                 </div>
        //               </div>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100 mb-3">
        //                   <div className="col-4">
        //                     <p className="tit-8">Sub-Category</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">Flower Seeds</p>
        //                   </div>
        //                 </div>
        //               </div>
        //             </div>
        //             <div className="two">
        //               <h2 className="table-title1 mt-4">Delivery Details</h2>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Pickup Location</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">26/02/2024</p>
        //                   </div>
        //                 </div>
        //               </div>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Drop Location</p>
        //                   </div>
        //                   <div className="col-8"></div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Address Details 1</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">
        //                       Address 1, Address 2, Country, State, City,
        //                       Zipcode
        //                     </p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Address Details 2</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">
        //                       Address 1, Address 2, Country, State, City,
        //                       Zipcode
        //                     </p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Address Details 2</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">
        //                       Address 1, Address 2, Country, State, City,
        //                       Zipcode
        //                     </p>
        //                   </div>
        //                 </div>
        //               </div>
        //             </div>
        //             <div className="three ps-10">
        //               <h2 className="table-title1 mt-4">Packaging details</h2>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">12x22x55 cm</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">4 Boxes</p>
        //                   </div>
        //                 </div>
        //               </div>
        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">22x15x45 cm</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">1 Box</p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Expected total Weight</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">120 Kgs</p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Expected Delivery Time</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">10/03/2024</p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Order Quantity</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">10000 Units</p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-3">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Quatation Send By</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">02/03/2024</p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <div className="d-flex align-items-center info-item1 mb-5">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Expected Amount</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">$12,000</p>
        //                   </div>
        //                 </div>
        //               </div>

        //               <h2 className="table-title1 mt-4">Other Details</h2>
        //               <div className="d-flex align-items-center info-item1">
        //                 <div className="row w-100">
        //                   <div className="col-4">
        //                     <p className="tit-8">Posted On</p>
        //                   </div>
        //                   <div className="col-8">
        //                     <p className="tit-7">26/02/2024</p>
        //                   </div>
        //                 </div>
        //               </div>
        //             </div>
        //             <div className="four">
        //               <div className="mt-4">
        //                 <p>Packaging Requirements and additional notes</p>
        //               </div>
        //               <QuillEditor
        //                 value={content}
        //                 onChange={handleEditorChange}
        //                 modules={quillModules}
        //                 formats={quillFormats}
        //                 className="w-100 h-70 mt-10 bg-white"
        //               />

        //               <div className="d-block text-end mt-2">
        //                 <button>View on full screen</button>
        //               </div>
        //             </div>
        //           </div>
        //         </div>
        //       </div>

        //       {params?.id === 'cancel' ? (
        //         <div className="mb-3">
        //           <h2 className="table-title1 mt-4">Cancellation Reason</h2>
        //           <p className="tit-8">
        //             Lorem ipsum dolor sit amet, consectetur adipiscing elit.
        //             Vivamus at arcu dignissim, tempus nulla mollis, suscipit
        //             libero. Aliquam ipsum neque, vehicula id purus ut, vehicula
        //             porttitor eros. Nunc at sem{' '}
        //           </p>
        //         </div>
        //       ) : (
        //         ''
        //       )}
        //     </div>
        //   </div>
        // </>


        <>
          <div className="mt-3 mb-3">
            <h4>RFQ Details</h4>
          </div>
          <div className="mt-5 rfq-details2">
            <div className="">
              <div className="h-100 image-container1 d-flex">
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
              </div>

              <hr />

              <div className="container">
                <div className="row">
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Details</h2>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">RFQ ID</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 fw-bold">#xxxxx</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Quotation ID</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 fw-bold">#xxxxx</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Product Name</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">Name of the product</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 ">
                        <div className="col-4">
                          <p className="tit-8">Category</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">Plant Seed</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Sub-Category</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">Flower Seeds</p>
                        </div>
                      </div>
                    </div>

                    <h2 className="table-title1 mt-4">Other Details</h2>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Posted On</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">26/02/2024</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Delivery Details</h2>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Pickup Location</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            Address 1, Address 2, Country, State, <br />
                            City, Zipcode
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Drop Location</p>
                        </div>
                        <div className="col-8"></div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 1</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            Address 1, Address 2, Country, State, <br />
                            City, Zipcode
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 2</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            Address 1, Address 2, Country, State, <br />
                            City, Zipcode
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 3</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            Address 1, Address 2, Country, State, <br />
                            City, Zipcode
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Packaging details</h2>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">12 x 22 x 55 cm</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">4 Boxes</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">22 x 15 x 45 cm</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">1 Box</p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Total Weight</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">120 Kg</p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Delivery Time</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">10/03/2024</p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Order Quantity</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">1000 Units</p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Quatation Send By</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">02/03/2024</p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-5">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Amount</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">$12,000</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  </div>
                  </div>

                  <div className="container mt-5">
                    <div className="row align-items-center">
                      <div className="col-md-10 col-xs-12">
                        <p className="mb-0 fw-bold">
                          Packaging Requirements and additional notes
                        </p>
                      </div>
                      <div className="col-md-2 col-xs-12">
                        <button className="btn-order-history viewFullScreen-btn btn-sm fs-6 text-end mt-2 mb-4">
                          View on Full Screen
                        </button>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-12">
                        <QuillEditor
                          value={content}
                          onChange={handleEditorChange}
                          modules={quillModules}
                          formats={quillFormats}
                          className="w-100 h-70 bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div className='ps-3'>
                    <h5 className="mt-4">User Details</h5>
                    <hr className='onDiscuss-hr' />
                  </div>

                  <div className="container ">
                    <div className="row">
                      <div className="col-xs-12 col-md-8 col-sm-12">
                        <div className="row">
                          <div className="col-md-6 col-xs-12 ps-0">
                            <div className="d-flex align-items-center justify-content-between">
                              <p>Full Name</p>
                              <p>John Doe</p>
                            </div>
                            <div className="d-flex align-items-center justify-content-between">
                              <p>Business Name</p>
                              <p>Century Agro Pvt. Ltd</p>
                            </div>
                            <div className="d-flex align-items-center justify-content-between">
                              <p>Joined WorldTradeX</p>
                              <p>2024</p>
                            </div>
                          </div>

                          <div className="col-md-6 col-xs-12 user-right">
                            <div className="d-flex align-items-center justify-content-between">
                              <p>Business Contact No.</p>
                              <p>+91 **********</p>
                            </div>

                            <div className="d-flex align-items-center justify-content-between">
                              <p>Business Type</p>
                              <p>Reseller</p>
                            </div>

                            <div className="d-flex align-items-center justify-content-between">
                              <p>Avg orders/year</p>
                              <p>25</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  
                  <div className='ps-3'>
                    <h5 className="mt-4">Enter details for Quote</h5>
                    <hr className='onDiscuss-hr' />
                  </div>

                  <div className="container">
                    <div className="row">
                      <div className="col-md-5 col-xs-12">
                        <div className="mb-3">
                          <label
                            htmlFor="exampleFormControlInput1"
                            className="form-label"
                          >
                            Over all Estimated Price
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-input"
                            id="exampleFormControlInput1"
                            defaultValue="$150"
                          />
                        </div>
                          <p className='fw-600 fs-5 text-dark'>Estimated Delivery Time (Days)</p>
                        <div className="mb-3">
                          <label
                            htmlFor="exampleFormControlInput1"
                            className="form-label"
                          >
                            For Address 1
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-input"
                            id="exampleFormControlInput1"
                            defaultValue='10 Days'
                          />
                        </div>


                        <div className="mb-3">
                          <label
                            htmlFor="exampleFormControlInput1"
                            className="form-label"
                          >
                            For Address 2
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-input"
                            id="exampleFormControlInput1"
                            defaultValue='10 Days'
                          />
                        </div>


                        <div className="mb-3">
                          <label
                            htmlFor="exampleFormControlInput1"
                            className="form-label"
                          >
                            For Address 3
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-input"
                            id="exampleFormControlInput1"
                            defaultValue='10 Days'
                          />
                        </div>

                      </div>
                    </div>
                  </div>


                  <div className='ps-3'>
                  <h6 className='fw-bold'>Additional notes</h6>
                  <textarea
                            className="form-control addition-info-textarea"
                            id="exampleFormControlInput1"
                            defaultValue='Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'
                          />
                  </div>

                  <div className="container mt-3">
                    <div className="row">
                      <div className="col-md-3 col-xs-12">
                    <button className="btn-internal-5 w-100 mt-5 fs-6">
                      Submit Quote
                    </button>
                  </div>
                  </div>
                  </div>
               

              {params?.id === 'cancel' ? (
                <div className="mb-3">
                  <h2 className="table-title1 mt-4">Cancellation Reason</h2>
                  <p className="tit-8">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                    Vivamus at arcu dignissim, tempus nulla mollis, suscipit
                    libero. Aliquam ipsum neque, vehicula id purus ut, vehicula
                    porttitor eros. Nunc at sem{' '}
                  </p>
                </div>
              ) : (
                ''
              )}
            </div>
          </div>
        </>

      )}

      {/* ON GOING DISCUSSION */}
      {params?.id == 'invited' && (
        <>
          <div className="mt-3 mb-3">
            <h4>RFQ Details</h4>
          </div>
          <div className="mt-5 rfq-details2">
            <div className="">
              <div className="h-100 image-container1 d-flex">
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
              </div>

              <hr />

              <div className="container">
                <div className="row">
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Details</h2>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">RFQ ID</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 fw-bold">#xxxxx</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Quotation ID</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 fw-bold">#xxxxx</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Product Name</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">Name of the product</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 ">
                        <div className="col-4">
                          <p className="tit-8">Category</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">Plant Seed</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100 mb-3">
                        <div className="col-4">
                          <p className="tit-8">Sub-Category</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">Flower Seeds</p>
                        </div>
                      </div>
                    </div>

                    <h2 className="table-title1 mt-4">Other Details</h2>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Posted On</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">26/02/2024</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Delivery Details</h2>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Pickup Location</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            Address 1, Address 2, Country, State, <br />
                            City, Zipcode
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Drop Location</p>
                        </div>
                        <div className="col-8"></div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 1</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            Address 1, Address 2, Country, State, <br />
                            City, Zipcode
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 2</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            Address 1, Address 2, Country, State, <br />
                            City, Zipcode
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Address Details 3</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            Address 1, Address 2, Country, State, <br />
                            City, Zipcode
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 col-xs-12">
                    <h2 className="table-title1 mt-4">Packaging details</h2>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">12 x 22 x 55 cm</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">4 Boxes</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">22 x 15 x 45 cm</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">1 Box</p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Total Weight</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">120 Kg</p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Delivery Time</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">10/03/2024</p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Order Quantity</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">1000 Units</p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-3">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Quatation Send By</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">02/03/2024</p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center info-item1 mb-5">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Expected Amount</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7 text-end">$12,000</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  </div>
                  </div>

                  <div className="container mt-5">
                    <div className="row align-items-center">
                      <div className="col-md-10 col-xs-12">
                        <p className="mb-0 fw-bold">
                          Packaging Requirements and additional notes
                        </p>
                      </div>
                      <div className="col-md-2 col-xs-12">
                        <button className="btn-order-history viewFullScreen-btn btn-sm fs-6 text-end mt-2 mb-4">
                          View on Full Screen
                        </button>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-12">
                        <QuillEditor
                          value={content}
                          onChange={handleEditorChange}
                          modules={quillModules}
                          formats={quillFormats}
                          className="w-100 h-70 bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div className='ps-3'>
                    <h5 className="mt-4">User Details</h5>
                    <hr className='onDiscuss-hr' />
                  </div>

                  <div className="container ">
                    <div className="row">
                      <div className="col-xs-12 col-md-8 col-sm-12">
                        <div className="row">
                          <div className="col-md-6 col-xs-12 ps-0">
                            <div className="d-flex align-items-center justify-content-between">
                              <p>Full Name</p>
                              <p>John Doe</p>
                            </div>
                            <div className="d-flex align-items-center justify-content-between">
                              <p>Business Name</p>
                              <p>Century Agro Pvt. Ltd</p>
                            </div>
                            <div className="d-flex align-items-center justify-content-between">
                              <p>Joined WorldTradeX</p>
                              <p>2024</p>
                            </div>
                          </div>

                          <div className="col-md-6 col-xs-12 user-right">
                            <div className="d-flex align-items-center justify-content-between">
                              <p>Business Contact No.</p>
                              <p>+91 **********</p>
                            </div>

                            <div className="d-flex align-items-center justify-content-between">
                              <p>Business Type</p>
                              <p>Reseller</p>
                            </div>

                            <div className="d-flex align-items-center justify-content-between">
                              <p>Avg orders/year</p>
                              <p>25</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  
                  <div className='ps-3'>
                    <h5 className="mt-4">Enter details for Quote</h5>
                    <hr className='onDiscuss-hr' />
                  </div>

                  <div className="container">
                    <div className="row">
                      <div className="col-md-5 col-xs-12">
                        <div className="mb-3">
                          <label
                            htmlFor="exampleFormControlInput1"
                            className="form-label"
                          >
                            Over all Estimated Price
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-input"
                            id="exampleFormControlInput1"
                            defaultValue="$150"
                          />
                        </div>
                          <p className='fw-600 fs-5 text-dark'>Estimated Delivery Time (Days)</p>
                        <div className="mb-3">
                          <label
                            htmlFor="exampleFormControlInput1"
                            className="form-label"
                          >
                            For Address 1
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-input"
                            id="exampleFormControlInput1"
                            defaultValue='10 Days'
                          />
                        </div>


                        <div className="mb-3">
                          <label
                            htmlFor="exampleFormControlInput1"
                            className="form-label"
                          >
                            For Address 2
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-input"
                            id="exampleFormControlInput1"
                            defaultValue='10 Days'
                          />
                        </div>


                        <div className="mb-3">
                          <label
                            htmlFor="exampleFormControlInput1"
                            className="form-label"
                          >
                            For Address 3
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-input"
                            id="exampleFormControlInput1"
                            defaultValue='10 Days'
                          />
                        </div>

                      </div>
                    </div>
                  </div>


                  <div className='ps-3'>
                  <h6 className='fw-bold'>Additional notes</h6>
                  <textarea
                            className="form-control addition-info-textarea"
                            id="exampleFormControlInput1"
                            defaultValue='Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'
                          />
                  </div>

                  <div className="container mt-3">
                    <div className="row">
                      <div className="col-md-3 col-xs-12">
                    <button className="btn-internal-5 w-100 mt-5 fs-6">
                      Submit Updated Quote
                    </button>
                  </div>
                  </div>
                  </div>
               

              {params?.id === 'cancel' ? (
                <div className="mb-3">
                  <h2 className="table-title1 mt-4">Cancellation Reason</h2>
                  <p className="tit-8">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                    Vivamus at arcu dignissim, tempus nulla mollis, suscipit
                    libero. Aliquam ipsum neque, vehicula id purus ut, vehicula
                    porttitor eros. Nunc at sem{' '}
                  </p>
                </div>
              ) : (
                ''
              )}
            </div>
          </div>
        </>
      )}

      {/* ACCEPTED */}
      {params?.id === 'applied' && (
        <div className="purchase-order-card card mt-5">
          <h3 className="text-center py-5 fw-bold">Purchase Order</h3>
          <div className="ms-5 mb-10">
            <img src={companyImage?.src} alt="company_logo" />
          </div>

          <div className="container mb-5">
            <div className="row">
              <div className="col-md-4 col-sm-12 col-xs-12">
                <div className="row">
                  <div className="col-md-6 col-xs-12">
                    <h5 className="fw-bold">Purchase Order</h5>

                    <div className="d-flex justify-content-between">
                      <p>PO ID</p>
                      <p>#xxxxxxxx</p>
                    </div>

                    <div className="d-flex justify-content-between">
                      <p>PO Date</p>
                      <p>dd/mm/yyyy</p>
                    </div>

                    <div className="d-flex justify-content-between">
                      <p>RFQ ID</p>
                      <p>#xxxxxxxx</p>
                    </div>

                    <div className="d-flex justify-content-between">
                      <p>Quote ID</p>
                      <p>#xxxxxxxx</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-4 col-sm-12 col-xs-12">
                <div className="row">
                  <div className="col-md-10 col-xs-12">
                    <h5 className="fw-bold">To</h5>
                    <p className="applied-names">PPD Services Pvt. Ltd.</p>
                    <p>3269 Evergreen Lane, South Gate, CA, USA 90280</p>
                    <div className="d-flex justify-content-between">
                      <p>Phone Number</p>
                      <p>+1 760-899-8229</p>
                    </div>

                    <div className="d-flex justify-content-between">
                      <p>Email Address</p>
                      <p>lacey.w@gmail.com</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-4 col-sm-12 col-xs-12">
                <div className="row">
                  <div className="col-md-10 col-xs-12">
                    <h5 className="fw-bold">From</h5>

                    <p className="applied-names">Willie G. Schneider</p>
                    <p>
                      4458 Pratt Avenue, Portland, WA <br />
                      97232
                    </p>
                    <div className="d-flex justify-content-between">
                      <p>Phone Number</p>
                      <p>+1 360-909-9355</p>
                    </div>

                    <div className="d-flex justify-content-between">
                      <p>Email Address</p>
                      <p>willie.s@gmail.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="container mt-5 mb-5">
            <div className="row">
              <div className="col-md-2 col-xs-12">
                <h5>Sr. No</h5>
                <p className="mt-5">01</p>
              </div>

              <div className="col-md-2 col-xs-12">
                <h5>Product ID</h5>
                <p className="mt-5">WTXFP0134</p>
              </div>

              <div className="col-md-2 col-xs-12">
                <h5>Product Name</h5>
                <p className="mt-5">Dragon Fruits</p>
              </div>

              <div className="col-md-2 col-xs-12">
                <h5>HSN Code</h5>
                <p className="mt-5">123456789</p>
              </div>

              <div className="col-md-2 col-xs-12">
                <h5>QTY</h5>
                <p className="mt-5">50 Boxes</p>
              </div>

              <div className="col-md-2 col-xs-12"></div>
            </div>
          </div>

          <div className="container mt-5">
            <div className="row justify-content-center ps-5 pe-5">
              <div className="col-md-10 col-xs-12">
                <div className="row">
                  <div className="col-md-3">
                    <h5>Delivery address:-</h5>
                  </div>
                  <div className="col-md-8">
                    <div className="d-flex justify-content-between">
                      <p>Address details 1</p>
                      <p>
                        Address line 1, Address line 2, Country, State, City,
                        Zipcode
                      </p>
                    </div>

                    <div className="d-flex justify-content-between">
                      <p>Address details 1</p>
                      <p>
                        Address line 1, Address line 2, Country, State, City,
                        Zipcode
                      </p>
                    </div>

                    <div className="d-flex justify-content-between">
                      <p>Address details 1</p>
                      <p>
                        Address line 1, Address line 2, Country, State, City,
                        Zipcode
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="col-md-3">
                      <h5>Billing Details</h5>
                    </div>
                    <div className="col-md-9">
                      <div className="d-flex justify-content-between mt-5">
                        <p>Overall Amount Paid*:</p>
                        <p>983.28</p>
                      </div>

                      <div className="d-flex justify-content-between">
                        <p>Total Amount (In Words)</p>
                        <p className="fw-bold text-end">
                          Nine Hundred and Eighty Three Dollars And <br />
                          Twenty Eight Cents only
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-5">
                    <h5 className="mb-5">Payment Details</h5>

                    <div>
                      <div className="row">
                        <div className="col-md-6">
                          <p>Payment Terms</p>
                        </div>
                        <div className="col-md-6">
                          <p>Full Payment</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="row">
                        <div className="col-md-6">
                          <p>Payment Method</p>
                        </div>
                        <div className="col-md-6">
                          <p>Online</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <h5>Pickup Details</h5>
                    <div className="d-flex me-4 mt-5">
                      <p>Seller Name:</p>
                      <p className="ms-3">Willie G. Schneider</p>
                    </div>
                    <p>3225 Candlelight Drive Houston, TX 77063</p>

                    <div className="d-flex me-4 mt-2 justify-content-between">
                      <p>Phone Number</p>
                      <p>+1 360-909-9355</p>
                    </div>

                    <div className="d-flex me-4 justify-content-between">
                      <p>Ready for Pickup Date</p>
                      <p>04/04/2024</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <h5>Packaging Requirements and Additional Notes</h5>

                <div className="mt-3 col-md-6 col-xs-12">
                  <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                    Vivamus at arcu dignissim, tempus nulla mollis, suscipit
                    libero. Aliquam ipsum neque, vehicula id purus ut, vehicula
                    porttitor eros. Nunc at sem sit amet enim hendrerit mattis.
                    Sed sit amet maximus nibh. Ut tempor urna at purus
                    condimentum, at accumsan erat mollis. Nunc porta, sem non
                    sodales iaculis, est felis tempus augue, eu sodales mi arcu
                    quis arcu. Integer ut magna sit amet urna aliquam lobortis.
                    Vivamus sed sapien a mi tincidunt auctor. Aliquam laoreet
                    massa nec nibh euismod, ut ultrices dolor lacinia
                  </p>
                  <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                    Vivamus at arcu dignissim, tempus nulla mollis, suscipit
                    libero. Aliquam ipsum neque, vehicula id purus ut, vehicula
                    porttitor eros. Nunc at sem sit amet enim hendrerit mattis.
                    Sed sit amet maximus nibh. Ut tempor urna at purus
                    condimentum, at accumsan erat mollis. Nunc porta, sem non
                    sodales iaculis, est felis tempus augue, eu sodales mi arcu
                    quis arcu. Integer ut magna sit amet urna aliquam lobortis.
                    Vivamus sed sapien a mi tincidunt auctor. Aliquam laoreet
                    massa nec nibh euismod,
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CANCELLED  */}
      {params?.id == 'cancel' && (
        <>
          <div className="pt-10 pb-10">
            <h5 className="text-center">RFQ Details</h5>
          </div>
          <div className="mt-5 rfq-details2">
            <div className="">
              <div className="h-100 image-container1 d-flex">
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
                <img
                  className="p-image1"
                  src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
                  alt="product"
                />
              </div>

              <hr />

              <div className="container">
                <div className="row">
                  <div className="grid col-sm-12 col-xs-12">
                    <div className="one">
                      <h2 className="table-title1 mt-4">Details</h2>
                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100 mb-3">
                          <div className="col-4">
                            <p className="tit-8 fw-bold">RFQ ID</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7 fw-bold">#xxxxxx</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100 mb-3">
                          <div className="col-4">
                            <p className="tit-8">Product Name</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">Name of the product</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100 ">
                          <div className="col-4">
                            <p className="tit-8">Category</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">Plant Seed</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100 mb-3">
                          <div className="col-4">
                            <p className="tit-8">Sub-Category</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">Flower Seeds</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="two">
                      <h2 className="table-title1 mt-4">Delivery Details</h2>
                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Pickup Location</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">26/02/2024</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Drop Location</p>
                          </div>
                          <div className="col-8"></div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Address Details 1</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">
                              Address 1, Address 2, Country, State, City,
                              Zipcode
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Address Details 2</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">
                              Address 1, Address 2, Country, State, City,
                              Zipcode
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Address Details 2</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">
                              Address 1, Address 2, Country, State, City,
                              Zipcode
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="three ps-10">
                      <h2 className="table-title1 mt-4">Packaging details</h2>
                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">12x22x55 cm</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">4 Boxes</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">22x15x45 cm</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">1 Box</p>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Expected total Weight</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">120 Kgs</p>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Expected Delivery Time</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">10/03/2024</p>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Order Quantity</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">10000 Units</p>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center info-item1 mb-3">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Quatation Send By</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">02/03/2024</p>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center info-item1 mb-5">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Expected Amount</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">$12,000</p>
                          </div>
                        </div>
                      </div>

                      <h2 className="table-title1 mt-4">Other Details</h2>
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Posted On</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">26/02/2024</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="four">
                      <div className="mt-4">
                        <p>Packaging Requirements and additional notes</p>
                      </div>
                      <QuillEditor
                        value={content}
                        onChange={handleEditorChange}
                        modules={quillModules}
                        formats={quillFormats}
                        className="w-100 h-70 mt-10 bg-white"
                      />

                      <div className="d-block text-end mt-2">
                        <button>View on full screen</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {params?.id === 'cancel' ? (
                <div className="mb-3">
                  <h2 className="table-title1 mt-4">Cancellation Reason</h2>
                  <p className="tit-8">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                    Vivamus at arcu dignissim, tempus nulla mollis, suscipit
                    libero. Aliquam ipsum neque, vehicula id purus ut, vehicula
                    porttitor eros. Nunc at sem{' '}
                  </p>
                </div>
              ) : (
                ''
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default RFQDetails;
