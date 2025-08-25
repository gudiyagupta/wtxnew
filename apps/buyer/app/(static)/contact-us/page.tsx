'use client';
import { useMutation } from '@apollo/client';
import { Formik } from 'formik';
import EmailIcon from 'apps/buyer/assets/EmailIcon';
import { CREATE_TICKET_API } from 'apps/buyer/graphql/mutation/disputes';
import toast from 'react-hot-toast';
import contactUsValidationSchema from 'apps/buyer/validations/contactUsValidation';
import { ButtonSpinner } from 'apps/buyer/components';

const ContactUs = () => {
  const initialValues = {
    name: '',
    email: '',
    subject: '',
    description: '',
  };

  // api - create ticket
  const [createTicketAction, { loading: createTicketLoading }] =
    useMutation(CREATE_TICKET_API);

  // function to handle submit request
  const handleSubmitRequest = async (values: any, resetForm: any) => {
    try {
      // api call - create ticket
      const { data } = await createTicketAction({
        variables: {
          input: {
            subject: values?.subject,
            comment: values?.description,
            requester: {
              name: values?.name ?? '',
              email: values?.email,
            },
          },
        },
      });
      // handle response
      if (data?.createTicket?.success) {
        resetForm();
        toast.success(data?.createTicket?.message);
      } else {
        toast.error(data?.createTicket?.message);
      }
    } catch (err: any) {
      console.log('err', err?.message);
    }
  };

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
                Get in Touch with World TradeX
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
              <Formik
                initialValues={initialValues}
                enableReinitialize
                validationSchema={contactUsValidationSchema}
                onSubmit={(values, { resetForm }) => {
                  handleSubmitRequest(values, resetForm);
                }}
              >
                {({ values, errors, touched, handleChange, handleSubmit }) => (
                  <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                      <div className="col-md-12">
                        <label
                          htmlFor="firstName"
                          className="form-label text-secondary fw-medium"
                        >
                          Full Name<span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={values?.name}
                          onChange={handleChange}
                          id="name"
                          placeholder="yourname"
                          className={`form-control form-control-lg`}
                        />
                        {errors.name && touched.name && (
                          <p className="text-danger">{errors?.name}</p>
                        )}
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
                          name="email"
                          value={values?.email}
                          onChange={handleChange}
                          placeholder="yourname@mail.com"
                          className={`form-control form-control-lg`}
                        />
                        {errors.email && touched.email && (
                          <p className="text-danger">{errors?.email}</p>
                        )}
                      </div>

                      <div className="col-12">
                        <label
                          htmlFor="message"
                          className="form-label text-secondary fw-medium"
                        >
                          Subject
                          <span className="text-danger">*</span>
                        </label>
                        <textarea
                          name="subject"
                          value={values?.subject}
                          onChange={handleChange}
                          id="subject"
                          placeholder="subject,...."
                          rows={3}
                          className={`form-control`}
                        />
                        {errors.subject && touched.subject && (
                          <p className="text-danger">{errors?.subject}</p>
                        )}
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
                          name="description"
                          value={values?.description}
                          onChange={handleChange}
                          placeholder="description,...."
                          rows={5}
                          className={`form-control`}
                        />
                        {errors.description && touched.description && (
                          <p className="text-danger">{errors?.description}</p>
                        )}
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
                          {!createTicketLoading ? 'Submit' : <ButtonSpinner />}
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ContactUs;
