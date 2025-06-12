// use client

const OnboardingPage = () => {
  return (
    <>
      <div className="col-12 col-md-12 col-xl-12 onboarding_container p-4  mt-8">
        {/* {fcmCalled && <FcmTokenComp />} */}

        <div
          className="row col-12 col-md-10 col-xl-10 z-index-100 d-flex align-items-center justify-content-center rounded inner-container mt-15"
          style={{ margin: '20px 20px' }}
        >
          <div className="col-lg-12 mx-auto bac pad-container">
            <div
              className="mb-10 mt-6"
              style={{ borderBottom: '1px solid #E0E0E0' }}
            >
              <h2 className="fs-1 header-main-2">Buyer Onboarding</h2>
            </div>
            <div
              className="row col-12 col-md-10 col-xl-6 z-index-100 d-flex align-items-center justify-content-center rounded"
              style={{ margin: '20px auto' }}
            ></div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OnboardingPage;
