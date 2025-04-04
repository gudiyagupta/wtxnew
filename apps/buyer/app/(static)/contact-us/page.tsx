import EmailIcon from 'apps/buyer/assets/EmailIcon';

const ContactUs = () => {
  return (
    <>
      <section
        className="py-5 py-md-6 bg-dark text-white position-relative mt-15"
        style={{
          backgroundImage: "url('/data/contact.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          height: '400px',
        }}
      >
        <div
          className="overlay position-absolute top-0 start-0 w-100 h-100 "
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        ></div>
        <div className="container position-relative h-100 d-flex align-items-center">
          <div className="row">
            <div className="col-12 col-md-8 col-lg-7">
              <h1 className="display-4 fw-bold text-white">
                Get in Touch with WorldTradeX
              </h1>
            </div>
          </div>
        </div>
      </section>
      <section className="py-5 mt-7">
        <div className="container">
          <div className="row g-4">
            <div className="col-12 col-lg-5">
              <div className="h-100">
                <div className="mb-4">
                  <h2 className="fs-1 fw-bold text-dark mb-3">
                    How Can We Help You?
                  </h2>
                  <p className="text-secondary fw-semibold">
                    Whether you're a farmer looking for quality agricultural
                    supplies, a distributor interested in our product range, or
                    a potential partner seeking collaboration opportunities, our
                    team is ready to assist you.
                  </p>
                </div>
                <div className="d-flex align-items-center gap-3 mt-4">
                  <EmailIcon />
                  <a
                    href="mailto:support@worldtradex.com"
                    className="text-secondary fs-4 fw-medium text-decoration-none"
                  >
                    support@worldtradex.com
                  </a>
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-7">
              <form>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label
                      htmlFor="firstName"
                      className="form-label text-secondary fw-medium"
                    >
                      First Name<span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      placeholder="Lorem"
                      className={`form-control form-control-lg`}
                    />
                  </div>

                  <div className="col-md-6">
                    <label
                      htmlFor="lastName"
                      className="form-label text-secondary fw-medium"
                    >
                      Last Name<span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      placeholder="Lorem"
                      // {...register("lastName", { required: true })}
                      className={`form-control form-control-lg`}
                    />
                  </div>

                  <div className="col-12">
                    <label
                      htmlFor="email"
                      className="form-label text-secondary fw-medium"
                    >
                      Email<span className="text-danger">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      placeholder="yourname@mail.com"
                      className={`form-control form-control-lg`}
                    />
                  </div>

                  <div className="col-12">
                    <label
                      htmlFor="message"
                      className="form-label text-secondary fw-medium"
                    >
                      Why Do You Want To Partner With WorldtradeX
                      <span className="text-danger">*</span>
                    </label>
                    <textarea
                      id="message"
                      placeholder="Hello,...."
                      rows={5}
                      className={`form-control`}
                    />
                  </div>

                  <div className="col-12 mt-4">
                    <button
                      type="submit"
                      className="btn btn-primary btn-lg px-4"
                      style={{
                        backgroundColor: '#183B59',
                        borderColor: '#183B59',
                      }}
                    >
                      Submit
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ContactUs;
