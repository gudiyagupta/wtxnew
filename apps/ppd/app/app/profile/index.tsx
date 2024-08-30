'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// Static imports
import Tabs from '../../../components/tabs';
import Files from './files';
import BankDetails from './bankdetails';
import { useQuery } from '@apollo/client';
import { GET_USER_DATA } from '../../../graphql/queries/index';

const ProfileControl = () => {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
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

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserId(window.localStorage.getItem('userId'));
    }
  }, []);

  const { data, loading, error } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId,
    },
    skip: !userId,
    errorPolicy: 'all',
  });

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
                          <p className="tit-7">
                            {data?.getUser?.data?.fullName}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Email Address</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">{data?.getUser?.data?.email}</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Phone Number</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">{data?.getUser?.data?.phone}</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Country</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {data?.getUser?.data?.country}
                          </p>
                        </div>
                      </div>
                    </div>
                    {/* <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Password</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">*******</p>
                        </div>
                      </div>
                    </div> */}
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
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.representativeInformation
                                ?.position
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-6">
                          <p className="tit-8">Business Email Address</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.representativeInformation
                                ?.email
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-6">
                          <p className="tit-8">Identity Document Number</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.representativeInformation
                                ?.identityDocumentNo
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
{data?.getUser?.data?.aboutYouInformation?.email &&
           <>
           
           <h2 className="table-title1 mt-7">
              Your Information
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
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.aboutYouInformation
                                ?.position
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-6">
                          <p className="tit-8">Business Email Address</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.aboutYouInformation
                                ?.email
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-6">
                          <p className="tit-8">Identity Document Number</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.aboutYouInformation
                                ?.identityDocumentNo
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
           </>

                          }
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
                          <p className="tit-8">Business Association Number</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {data?.getUser?.data?.businessAssociationNumber}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center  info-item1 ">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Type of Business</p>
                        </div>
                        <div className="col-5">
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.additionalBusinessInformation
                                ?.typeOfBusiness
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Type of Industry</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.additionalBusinessInformation
                                ?.typeOfIndustry
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center  info-item1 ">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Business Email ID</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.additionalBusinessInformation
                                ?.businessEmailId
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Business Phone</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.additionalBusinessInformation
                                ?.businessPhone
                            }
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center  info-item1 ">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Company Website</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.additionalBusinessInformation
                                ?.companyWebsite
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                    {/* <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">Additional Certificate</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            {' '}
                            {data?.getUser?.data?.additionalBusinessInformation?.additionalCertificate?.map(
                              (certificate: string) => certificate
                            )}
                            <br />
                            (Certificate Number :{' '}
                            {data?.getUser?.data?.additionalBusinessInformation?.certificateNo?.map(
                              (certificateNo: string) => certificateNo
                            )}
                            )
                          </p>
                        </div>
                      </div>
                    </div> */}

                    <div className="d-flex align-items-center   info-item1">
                      <div className="row w-100 mt-3">
                        <div className="col-4">
                          <p className="tit-8">About Company</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.additionalBusinessInformation
                                ?.aboutCompany
                            }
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
                          <p className='tit-7'>
                          {data?.getUser?.data?.serviceProvidedIn.map((item:any,idx:number)=>(
                            <span className="">{item} {data?.getUser?.data?.serviceProvidedIn.length === idx+1 ? '' : ','} </span>
                          ))}
                          </p>
                         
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
                          <p className="tit-7">
                            {' '}
                            {
                              data?.getUser?.data?.registrationInformation
                                ?.businessName
                            }
                          </p>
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
                            {
                              data?.getUser?.data?.registrationInformation
                                ?.street
                            }
                            ,{' '}
                            {data?.getUser?.data?.registrationInformation?.city}
                            ,{' '}
                            {
                              data?.getUser?.data?.registrationInformation
                                ?.state
                            }
                            ,{' '}
                            {
                              data?.getUser?.data?.registrationInformation
                                ?.country
                            }
                            ,{' '}
                            {
                              data?.getUser?.data?.registrationInformation
                                ?.zipcode
                            }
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
                          <p className="tit-7">
                            {
                              data?.getUser?.data?.registrationInformation
                                ?.businessRegistrationNo
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {data?.getUser?.data?.taxInformation?.vatGstApplicable !== 'NO' && (
              <>
                <h2 className="table-title1 mt-4">Tax Information</h2>
                <div className="container">
                  <div className="row">
                    <div className="col-lg-6">
                      <div className="w-100">
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-6">
                              <p className="tit-8">
                                VAT/GST Registration Number
                              </p>
                            </div>
                            <div className="col-6">
                              <p className="tit-7">
                                {
                                  data?.getUser?.data?.taxInformation
                                    ?.vatGstRegistrationNo
                                }
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {options[2]?.status && (
        <Files data={data?.getUser?.data} loading={loading} error={error} />
      )}
      {options[3]?.status && <BankDetails />}
    </div>
  );
};

export default ProfileControl;
