'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import addIcon from '../../../../assets/addIconBold.png';
import deleteIcon from '../../../../assets/deleteIcon.png';
import copyIcon from '../../../../assets/copyIcon.png';
import dynamic from 'next/dynamic';
import 'react-quill/dist/quill.snow.css';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import datepickerImage from '../../../../assets/datepicker.png';
import 'react-datepicker/dist/react-datepicker.css';

const QuillEditor = dynamic(() => import('react-quill'), { ssr: false });

const ViewRaiseRFQ = (props: any) => {
  const defaultContent =
    '<p>Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. </p>';
  const { params } = props;
  const router = useRouter();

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

  return (
    <div className="table-tabs rounded rf-det-container">
      <div className="d-flex justify-content-between detail-top-box">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container mb-1 mt-1"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '#010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">Go Back</h5>
        </div>
      </div>
      <div className="mt-5 pt-5">
        <h4 className="text-center">Request for Quotation for Logistics</h4>
        {/* <div className="container mt-8"> */}
          {/* <div className="row justify-content-center"> */}
            {/* <div className="col-md-11 col-xs-12"> */}
              {/* <div className="row"> */}
                {/* <div className="col-md-8">
                  <div className="row align-items-center">
                    <div className="col-md-5">
                      <p className="text-end mb-0">Product Name</p>
                    </div>

                    <div className="col-md-7">
                      <input
                        type="text"
                        placeholder="Dragon Fruits Fresh"
                        className="form-control ms-2 w-100"
                      />
                    </div>

                    <div className="col-md-5 mt-3">
                      <p className="text-end mb-0">
                        Overall Estimated Invoice amount ($)
                      </p>
                    </div>

                    <div className="col-md-7 mt-3">
                      <input
                        type="text"
                        placeholder="75"
                        className="form-control ms-2 w-100"
                      />
                    </div>

                    <div className="col-md-5 mt-5">
                      <p className="text-end mb-0">Pick Up Address </p>
                    </div>

                    <div className="col-md-7 mt-5">
                      <input
                        type="text"
                        placeholder="2 Street"
                        className="form-control ms-2 w-100"
                      />
                    </div>

                    <div className="col-md-5 mt-3"></div>

                    <div className="col-md-7 mt-3">
                      <input
                        type="text"
                        placeholder="USA"
                        className="form-control ms-2 w-100"
                      />
                    </div>

                    <div className="col-md-5 mt-3"></div>

                    <div className="col-md-7 mt-3">
                      <input
                        type="text"
                        placeholder="New York"
                        className="form-control ms-2 w-100"
                      />
                    </div>

                    <div className="col-md-5 mt-5">
                      <p className="text-end mb-0">Delivery Address 1: </p>
                    </div>

                    <div className="col-md-7 mt-5">
                      <input
                        type="text"
                        placeholder="5 St, Aiswarya"
                        className="form-control ms-2 w-100"
                      />
                    </div>

                    <div className="col-md-5 mt-3"></div>

                    <div className="col-md-7 mt-3">
                      <input
                        type="text"
                        placeholder="Chennai"
                        className="form-control ms-2 w-100"
                      />
                    </div>

                    <div className="col-md-5 mt-3"></div>

                    <div className="col-md-7 mt-3">
                      <input
                        type="text"
                        placeholder="India"
                        className="form-control ms-2 w-100"
                      />
                    </div>
                  </div>
                </div>

                <div className="col-md-4 mt-15 pt-3">
                  <div className="col-md-12 mt-3">
                    <input
                      type="text"
                      placeholder="Nevada Store"
                      className="form-control ms-2 w-100"
                    />
                  </div>

                  <div className="col-md-12 mt-3">
                    <input
                      type="text"
                      placeholder="New York
                      "
                      className="form-control ms-2 w-100"
                    />
                  </div>

                  <div className="col-md-12 mt-3">
                    <input
                      type="text"
                      placeholder="22002"
                      className="form-control ms-2 w-100"
                    />
                  </div>

                  <div className="col-md-12 mt-5">
                    <input
                      type="text"
                      placeholder="Kattankulathur
                      "
                      className="form-control ms-2 w-100"
                    />
                  </div>

                  <div className="col-md-12 mt-3">
                    <input
                      type="text"
                      placeholder="Tamil Nadu"
                      className="form-control ms-2 w-100"
                    />
                  </div>

                  <div className="col-md-12 mt-3">
                    <input
                      type="text"
                      placeholder="467334"
                      className="form-control ms-2 w-100"
                    />
                  </div>
                </div> */}
              {/* </div> */}


                  {/*  Product Name */}
      <div className="row my-4 mx-2 align-items-center">
        <div className="col-md-3">
          <label className="col-form-label">Product Name</label>
        </div>
        <div className="col-md-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder="Dragon Fruits Fresh"
          />
        </div>
      </div>
      {/*   Overall Estimated Invoice amount */}
      <div className="row my-4 mx-2 align-items-center">
        <div className="col-md-3">
          <label className="col-form-label">
            Overall Estimated Invoice amount($)
          </label>
        </div>

        <div className="col-md-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder="75"
            // aria-describedby="passwordHelpInline"
          />
        </div>
      </div>
      {/*  Pick Up Address */}
      <div className="row my-4 mx-2 align-items-center">
        <div className="col-md-3">
          <label className="col-form-label">Pick Up Address</label>
        </div>
        <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder="2 Street"
          />
        </div>
        <div className="col-md-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder="Nevada Store"
          />
        </div>
      </div>
      <div className="row my-4 mx-2 align-items-center">
        <div className="col-md-3"></div>
        <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder='USA'
          />
        </div>
        <div className="col-md-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder='New York'
          />
        </div>
      </div>
      <div className="row my-4 mx-2 align-items-center">
        <div className="col-md-3"></div>
        <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder='New York'
          />
        </div>
        <div className="col-md-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder='22002'
          />
        </div>
      </div>

      {/* Delivery Address 1 */}
      <div className="row my-4 mx-2 align-items-center">
        <div className="col-md-3">
          <label className="col-form-label">Delivery Address 1</label>
        </div>
        <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder='5 St, Aiswarya'
          />
        </div>
        <div className="col-md-4 ">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder='Kattankulathur'
          />
        </div>
      </div>
      <div className="row my-4 mx-2 align-items-center">
        <div className="col-md-3"></div>
        <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder='Chennai'
          />
        </div>
        <div className="col-md-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder='Tamil Nadu'
          />
        </div>
      </div>
      <div className="row my-4 mx-2 align-items-center">
        <div className="col-md-3"></div>
        <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder='India'
          />
        </div>
        <div className="col-md-4">
          <input
            type="password"
            id="inputProductName"
            className="form-control"
            placeholder='467334'
          />
        </div>
      </div>

              <div className='d-flex mt-5 justify-content-end align-items-center'>
              <button className='bg-white border-0'>
                <div className="d-flex align-items-center">
                
                <img
                  src={addIcon?.src}
                  alt=""
                  width={20}
                  height={20}
                  className="add-more-delievery-addIcon"
                />
                <p className="mb-0 ps-3">Add more delivery address</p>
                </div>
                </button>
              </div>
               
              

              <div>
                <h5 className="fw-bold">Package dimension/weight</h5>

                <table className="table table-responsive">
                  <tbody>
                    <tr className="no-border-bottom">
                      <td>
                        {' '}
                        <div>
                          <span className="form-label-required">*</span>{' '}
                          Dimensions (L x W x H per box)
                        </div>
                        <div className="input-group input-group-sm mb-3">
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            defaultValue={12}
                           
                          />
                          <span className="input-group-text x-mark">x</span>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            defaultValue={22}
                         
                          />
                          <span className="input-group-text x-mark">x</span>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            defaultValue={55}
                          />
                          <span className="input-group-select">
                            <select
                              className="form-select form-select-sm cm-custom-select"
                              id="inputGroupSelect02"
                            >
                              <option selected>CM</option>
                              <option value="1">TONS</option>
                              <option value="2">METRICS</option>
                              <option value="3">KG</option>
                            </select>
                          </span>
                        </div>
                      </td>
                      <td>
                        <div>
                          <span className="form-label-required">*</span>{' '}
                          Weight(Per Box)
                        </div>
                        <div className="input-group input-group-sm mb-3">
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            defaultValue={12}
                          />
                          <select
                            className="form-select form-select-sm cm-custom-select"
                            id="inputGroupSelect02"
                          >
                            <option>CM</option>
                            <option value="1">TONS</option>
                            <option value="2">METRICS</option>
                            <option value="3" selected>KG</option>
                          </select>
                        </div>
                      </td>
                      <td>
                        <div>
                          <span className="form-label-required">*</span> # of
                          boxes
                        </div>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          defaultValue={2}
                        />
                      </td>

                      <td>
                        <div className="d-flex align-items-center mt-6">
                          <img
                            src={deleteIcon?.src}
                            className='deleteIcon'
                            alt="delete_icon"
                            width={24}
                            height={24}
                          />
                          <img
                            className="copyIcon ms-3"
                            src={copyIcon?.src}
                            alt="copy_icon"
                            width={24}
                            height={24}
                          />
                        </div>
                      </td>
                    </tr>
                    <tr className="no-border-bottom">
                      <td>
                        {' '}
                        <div>
                          <span className="form-label-required">*</span>{' '}
                          Dimensions (L x W x H per box)
                        </div>
                        <div className="input-group input-group-sm mb-3">
                          <input
                            type="text"
                            className="form-control form-control-sm"
                           
                          />
                          <span className="input-group-text x-mark">x</span>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                           
                          />
                          <span className="input-group-text x-mark">x</span>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                         
                          />
                          <span className="input-group-select">
                            <select
                              className="form-select form-select-sm cm-custom-select"
                              id="inputGroupSelect02"
                              disabled
                            >
                              <option selected>CM</option>
                              <option value="1">TONS</option>
                              <option value="2">METRICS</option>
                              <option value="3">KG</option>
                            </select>
                          </span>
                        </div>
                      </td>
                      <td>
                        <div>
                          <span className="form-label-required">*</span>{' '}
                          Weight(Per Box)
                        </div>
                        <div className="input-group input-group-sm mb-3">
                          <input
                            type="text"
                            className="form-control form-control-sm "
                          
                          />
                          <select
                            className="form-select form-select-sm cm-custom-select"
                            id="inputGroupSelect02"
                            disabled
                          >
                            <option >CM</option>
                            <option value="1">TONS</option>
                            <option value="2">METRICS</option>
                            <option value="3" selected>KG</option>
                          </select>
                        </div>
                      </td>
                      <td>
                        <div>
                          <span className="form-label-required">*</span> # of
                          boxes
                        </div>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                        
                          aria-describedby="basic-addon1"
                        />
                      </td>

                      <td>
                        <div className="d-flex align-items-center mt-6">
                        <img
                            src={deleteIcon?.src}
                            className='deleteIcon'
                            alt="delete_icon"
                            width={24}
                            height={24}
                          />
                          <img
                            className="copyIcon ms-3"
                            src={copyIcon?.src}
                            alt="copy_icon"
                            width={24}
                            height={24}
                          />
                        </div>
                      </td>
                    </tr>
                    <tr className="no-border-bottom">
                      <td>
                        {' '}
                        <div>
                          <span className="form-label-required">*</span>{' '}
                          Dimensions (L x W x H per box)
                        </div>
                        <div className="input-group input-group-sm mb-3">
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            
                          />
                          <span className="input-group-text x-mark">x</span>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                           
                          />
                          <span className="input-group-text x-mark">x</span>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                         
                          />
                          <span className="input-group-select">
                            <select
                              className="form-select form-select-sm cm-custom-select"
                              id="inputGroupSelect02"
                              disabled
                            >
                              <option selected>CM</option>
                              <option value="1">TONS</option>
                              <option value="2">METRICS</option>
                              <option value="3">KG</option>
                            </select>
                          </span>
                        </div>
                      </td>
                      <td>
                        <div>
                          <span className="form-label-required">*</span>{' '}
                          Weight(Per Box)
                        </div>
                        <div className="input-group mb-3">
                          <input
                            type="text"
                            className="form-control form-control-sm"
                           
                          />
                          <select
                            className="form-select form-select-sm cm-custom-select"
                            id="inputGroupSelect02"
                            disabled
                          >
                            <option>CM</option>
                            <option value="1">TONS</option>
                            <option value="2">METRICS</option>
                            <option value="3" selected>KG</option>
                          </select>
                        </div>
                      </td>
                      <td>
                        <div>
                          <span className="form-label-required">*</span> # of
                          boxes
                        </div>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                        
                          aria-describedby="basic-addon1"
                        />
                      </td>

                      <td>
                        <div className="d-flex align-items-center mt-6">
                        <img
                            src={deleteIcon?.src}
                            className='deleteIcon'
                            alt="delete_icon"
                            width={24}
                            height={24}
                          />
                          <img
                            className="copyIcon ms-3"
                            src={copyIcon?.src}
                            alt="copy_icon"
                            width={24}
                            height={24}
                          />
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>


              <div
                                className="d-flex my-4 add_package_div_css"
                                // onClick={() => addPackage()}
                              >
                                <i className="bi bi-plus mx-2 plus_package_icon  cursor-pointer"></i>
                                <p className="mb-0 mt-1  cursor-pointer">
                                  {' '}
                                  Add another package
                                </p>
                              </div>


                              <div className="mt-2">
                        <p className='fw-bold'>Packaging Requirements and additional notes</p>
                      </div>
                      <QuillEditor
                        value={content}
                        onChange={handleEditorChange}
                        modules={quillModules}
                        formats={quillFormats}
                        className="editor-css mt-2 bg-white"
                      />

                      

<div className="row g-3 align-items-center mt-4">
  <div className="col-3">
    <label htmlFor="price" className="col-form-label">Expected Price ($):</label>
  </div>
  <div className="col-4">
    <input type="password" id="price" className="form-control" aria-describedby="passwordHelpInline" />
  </div>
</div>


<div className="row g-3 align-items-center mt-2">
  <div className="col-3">
    <label htmlFor="price" className="col-form-label">Expected Delivery Time (Days)
</label>
  </div>
  <div className="col-4">
    <input type="password" id="price" className="form-control" aria-describedby="passwordHelpInline" />
  </div>
</div>



<div className="row g-3 align-items-center mt-2">
  <div className="col-3">
    <label htmlFor="price" className="col-form-label">
</label>
  </div>
  <div className="col-4">
  <DatePicker
                          showIcon
                          maxDate={moment().toDate()}
                          name="reg_date"
                          icon={
                            <img src={datepickerImage.src} alt='datepicker' className='cursor-pointer'/>
                          }
                          value={ moment().format('l')}
                          onChange={(e: any) => console.log('value', e)}
                        />
  </div>
</div>


                       
                      
                        




<div className="row g-3 align-items-center mt-2">
  <div className="col-3">
    <label htmlFor="negotiation" className="col-form-label">Further Negotiation Possible: 
</label>
  </div>
  <div className="col-4">
  <div className="form-check form-check-inline">
  <input className="form-check-input" type="radio" name="inlineRadioOptions" id="inlineRadio1" value="option1" />
  <label className="form-check-label" htmlFor="inlineRadio1">Yes</label>
</div>
<div className="form-check form-check-inline">
  <input className="form-check-input" type="radio" name="inlineRadioOptions" id="inlineRadio2" value="option2" />
  <label className="form-check-label" htmlFor="inlineRadio2">No</label>
</div>
  </div>
</div>





<div className='mt-5 mb-10 d-flex justify-content-center'>
        <button className='btn btn-outline-dark'>Raise RFQ to Logistics</button>
</div>






            </div>
          </div>
        // </div>
      // </div>
    // </div>
  );
};

export default ViewRaiseRFQ;
