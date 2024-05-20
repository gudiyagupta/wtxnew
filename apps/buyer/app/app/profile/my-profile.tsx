'use client';
import { useState } from 'react';
import { Storage } from 'aws-amplify';
import { useQuery } from '@apollo/client';
import { toast } from 'react-hot-toast';
import { Spinner } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import ReactCountryFlag from 'react-country-flag';

// Static imports
import countriesList from '../../../data/countries.json';
import OtpPage from '../../../components/modal/otp-modal';
import UpdateEmailModal from '../../../components/modal/update-email-modal';
import { GET_PROFILE_INFO } from '../../../graphql/queries';
import 'react-toastify/dist/ReactToastify.css';

const BuyerProfile = () => {
  const router = useRouter();
  const buyerId = localStorage.getItem('userId');
  const { data, loading } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
  });
  const buyerData = data?.getBuyer?.data;
  const [open, setOpen] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [email, setEmail] = useState('');

  const backToSignup = () => {
    setShowVerification(false);
    setOpen(true);
  };

  const successHandler = () => {
    setShowVerification(false);
    setOpen(false);
    toast.success('Email Updated successfully!');
  };

  // const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
  //   e.preventDefault();
  //   if (e.target.files) {
  //     const file = e.target.files[0];
  //     const stored = await Storage.put(
  //       `WTX-${Math.random().toString(36).substring(2, 15)}.${
  //         file.name.split('.')[1]
  //       }`,
  //       file,
  //       { contentType: file.type }
  //     );
  //     const url = await Storage.get(stored.key, { level: 'public' });
  //     let ImageUrl = url.split('?')[0];
  //     if (ImageUrl) {
  //       setFormData((prev: any) => ({
  //         ...prev,
  //         image: ImageUrl,
  //       }));
  //       setDisabled(false);
  //     }
  //   }
  // };

  return (
    <Spinner show={loading}>
      <div className="container">
        <div className="row">
          <div className="col-lg-12 col-12">
            {/* card */}
            {/* card body */}
            <div className="">
              {/* <h2>Buyer Profile</h2> */}
              <div className="mb-4 d-flex position-relative profile-card card pb-5">
                <div className="d-flex align-items-start">
                  <img
                    className="image icon-shape icon-xxxl bg-light rounded-50"
                    style={{ objectFit: 'cover' }}
                    src={
                      buyerData?.image
                        ? buyerData?.image
                        : 'https://static.vecteezy.com/system/resources/thumbnails/002/318/271/small/user-profile-icon-free-vector.jpg'
                    }
                    alt="Image"
                  />
                  <div className="ms-3">
                    <h4 className="h5 ms-2 font-size-22">
                      {buyerData?.fullName}
                    </h4>
                    <h4 className="h5 ms-2 font-size-16 d-flex align-items-center">
                      <span className="me-2">
                        <ReactCountryFlag
                          countryCode={buyerData?.country}
                          svg
                        />
                      </span>
                      <span className='mt-1'>{countriesList?.find((item:any) => item.code === buyerData?.country)?.name}</span>
                    </h4>
                    <h4 className="h5 ms-2 font-size-12 text-grey mb-1 mt-5">
                      Joined WorldTradeX in{' '}
                      {moment(buyerData?.createdAt).format('YYYY')}
                    </h4>
                    <h4 className="h5 ms-2 font-size-12 text-grey mt-0">
                      Main Products
                    </h4>
                    <div>
                      {buyerData?.categories?.map((item: any) => {
                        return (
                          <button
                            key={item}
                            className="basic-button mt-2 mt-sm-0"
                            style={{ marginLeft: '10px' }}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="file-upload position-absolute end-0 top-0 mt-n2 me-n1">
                    <input
                      type="file"
                      id="profile"
                      className="file-input"
                      onChange={(e) => {
                        // handleImageChange(e)
                      }}
                    />
                    <span className="icon-shape icon-sm rounded-circle bg-white">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={12}
                        height={12}
                        fill="currentColor"
                        className="bi bi-pencil-fill text-muted"
                        viewBox="0 0 16 16"
                      >
                        <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z" />
                      </svg>
                    </span>
                  </div>
                </div>
                <div className="container max-width-none mt-5">
                  <div className="row">
                    <div className="col-lg-6">
                      <div className="w-100">
                        <h2 className="table-title1 mt-n-15 p-0">
                          Contact Information
                        </h2>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Email</p>
                            </div>
                            <div className="col-8 d-flex align-items-center">
                              <p className="tit-7">
                                {buyerData?.email || 'N/A'}
                              </p>
                              <button
                                type="submit"
                                onClick={() => setOpen(true)}
                                className="btn-contained h-30"
                              >
                                Change Email
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Phone Number</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {buyerData?.phoneNo || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <h2 className="table-title1 mt-n-15 p-0 ms-0 mt-5">
                  Company Information
                </h2>
                <div className="container max-width-none">
                  <div className="row">
                    <div className="col-lg-6">
                      <div className="w-100">
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Company Name</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {buyerData?.businessName || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Business Type</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {buyerData?.businessType || 'N/A'}{' '}
                              </p>
                            </div>
                          </div>
                        </div>
                        {/* <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Registered Address</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {buyerData?.registeredAddress || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div> */}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="container max-width-none">
                  <div className="row">
                    <div className="col-lg-12">
                      <div className="w-100">
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-2">
                              <p className="tit-8">Business Description</p>
                            </div>
                            <div className="col-10">
                              <p
                                className="tit-7 text-justify"
                                style={{ marginLeft: '23px' }}
                              >
                                {' '}
                                {buyerData?.businessDescription || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  onClick={() => router.push('/app/profile/edit/company-info')}
                  className="btn-absol  btn-mob-absol btn-save top-10"
                >
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        </div>
        {open && (
          <UpdateEmailModal
            onClose={() => setOpen(false)}
            setEmail={setEmail}
            setOpenOtp={setShowVerification}
          />
        )}
        {showVerification && (
          <OtpPage
            title="Validate OTP"
            backButton={backToSignup}
            email={email}
            successHandler={successHandler}
            onClose={() => {
              setShowVerification(false);
              setOpen(false);
            }}
          />
        )}
      </div>
    </Spinner>
  );
};

export default BuyerProfile;
