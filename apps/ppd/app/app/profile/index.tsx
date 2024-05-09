'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

// Static imports
import Tabs from '../../../components/tabs';
import Files from './files';
import BankDetails from './bankdetails';

const ProfileControl = () => {
  const router = useRouter();
  const [options, setOptions] = useState([
    {
      name: 'Personal Details',
      status: true,
    },
    {
      name: 'Professional Details',
      status: false,
    },
    {
      name: 'Media Files',
      status: false,
    },
    {
      name: 'Bank Details',
      status: false,
    },
  ]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };

  return (
    <div className="table-tabs rounded profile">
      <div className="position-relative">
        <Tabs options={options} updateState={updateOptions} />
        {/* aditi add button */}
        <button
          onClick={() => router.push('/app/edit-profile')}
          className="btn-edit position-absolute edit-profile-btn d-none d-sm-block"
          style={{ background: '#183B59', right: '20px', top: '0px' }}
        >
          Edit Profile
        </button>
      </div>
      <button
        onClick={() => router.push('/app/edit-profile')}
        className="btn-edit edit-profile-btn d-sm-none d-block"
        style={{ background: '#183B59', right: '20px', top: '0px' }}
      >
        Edit Profile
      </button>
      {options[0]?.status && (
        <div className="mt-7">
          <div className="container table-list">
            {/* <h2 className="table-title1 mt-2">Details</h2> */}
            <div className="container">
              <div className="row">
                <div className="col-lg-4">
                  <div className="w-100">
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Full Name</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">Lacey Wood</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Email Address</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">lacey.w@gmail.com</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Phone Number</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">+1 760-899-8229</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Country</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">USA</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Password</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">*******</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <h2 className="table-title1 mt-7">
              Company Representative Information
            </h2>
            <div className="container mb-10">
              <div className="row">
                <div className="col-lg-6">
                  <div className="w-100">
                    <div className="d-flex align-items-center info-item1 ">
                      <div className="row w-100 mt-3">
                        <div className="col-6">
                          <p className="tit-8">Position</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">Sales Manager</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-6">
                          <p className="tit-8">Business Email Address</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">lacey.g@harvestheaven.com</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-6">
                          <p className="tit-8">Identity Document Number</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">577-04-4578</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {options[1]?.status && (
        <div className="mt-7">
          <div className="container table-list">
            <h2 className="table-title1 mt-2">Business Information</h2>
            <div className="container">
              <div className="row">
                <div className="col-lg-12">
                  <div className="w-100">
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">USDA (FSA) Farm Number</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">CSAD13131ADASD7653265</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center  info-item1 ">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Type of Business</p>
                        </div>
                        <div className="col-5">
                          <p className="tit-7">Limited Liability Company</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Type of Industry</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">Forming Products</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center  info-item1 ">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Business Email ID</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">info@harvestheaven.com</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Business Phone</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">+1 313-522-2499</p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center  info-item1 ">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Company Website</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">https://www.harvesttheevn.com</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Additional Certificate</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            {' '}
                            Trade Certificate (Certificate Number : 850702)
                            <br />
                            Agriculture Certificate (Certificate Number :
                            391311)
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">About Company</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            Lorem ipsum dolor sit amet, consectetur adipiscing
                            elit. Vivamus at arcu dignissim, tempus nulla
                            mollis, suscipit libero. Aliquam ipsum neque,
                            vehicula id purus ut, vehicula porttitor eros. Nunc
                            at sem sit amet enim hendrerit mattis. Sed sit amet
                            maximus nibh. Ut tempor urna at purus condimentum
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center mb-7  info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Services Provided In </p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">USA, India, China, Japan</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <h2 className="table-title1 mt-4">Registration Information</h2>
            <div className="container">
              <div className="row">
                <div className="col-lg-6">
                  <div className="w-100">
                    <div className="d-flex align-items-center  mt-3 info-item1">
                      <div className="row w-100">
                        <div className="col-6">
                          <p className="tit-8">Registered Business Name</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">Harvest Heaven</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center  mt-3 info-item1">
                      <div className="row w-100">
                        <div className="col-6">
                          <p className="tit-8">Registered Business Address</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            3269 Evergreen Lane, South Gate, CA, USA 90280
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center mt-3 info-item1">
                      <div className="row w-100">
                        <div className="col-6">
                          <p className="tit-8">Business Registration Number</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">C9876543</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <h2 className="table-title1 mt-4">Tax Information</h2>
            <div className="container">
              <div className="row">
                <div className="col-lg-6">
                  <div className="w-100">
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-6">
                          <p className="tit-8">VAT/GST Registration Number</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">**********</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {options[2]?.status && <Files />}
      {options[3]?.status && <BankDetails />}
    </div>
  );
};

export default ProfileControl;
