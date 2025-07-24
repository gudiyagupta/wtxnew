// ContactForm.tsx
import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useCMSData } from 'apps/buyer/hooks/useCmsData';

const countries = [
  'United States',
  'India',
  'Canada',
  'United Kingdom',
  'Australia',
];

const validationSchema = Yup.object().shape({
  firstName: Yup.string().required('Required'),
  lastName: Yup.string().required('Required'),
  email: Yup.string().email('Invalid email').required('Required'),
  title: Yup.string(),
  organization: Yup.string(),
  country: Yup.string().required('Required'),
  address1: Yup.string().required('Required'),
  address2: Yup.string(),
  city: Yup.string().required('Required'),
  state: Yup.string().required('Required'),
  zip: Yup.string().required('Required'),
  fax: Yup.string(),
  phone: Yup.string(),
  comments: Yup.string(),
  code: Yup.string().required('Enter the code'),
  materials: Yup.array().min(1, 'Please select at least one document'),
});

const ContactForm: React.FC = () => {
   const { data:reports, loading } = useCMSData<any>('contact-us');
  return (
    <div className="container my-4">
      <h4>Contact us and request documents</h4>
      <p>
        <strong>Receive e-mail alerts</strong>
      </p>
      <p>
        Sign up to receive e-mail alerts whenever Amazon.com, Inc. posts new
        information to the site.
      </p>

      <h5>Contact us</h5>
      <address>
        <strong>Amazon Investor Relations</strong>
        <br />
        Mail: P.O. Box 81226
        <br />
        Seattle, WA 98108-1226
        <br />
        Email: <a href="mailto:amazon-ir@amazon.com">amazon-ir@amazon.com</a>
        <br />
        Transfer Agent – Computershare
        <br />
        Phone: 1-800-522-6645
      </address>

      <h5>Request materials</h5>
      <p>
        Current and archived 10-Ks and 10-Qs, and the associated Earnings
        Releases, are available for download.
      </p>

      <Formik
        initialValues={{
          materials: [],
          firstName: '',
          lastName: '',
          email: '',
          title: '',
          organization: '',
          country: 'United States',
          address1: '',
          address2: '',
          city: '',
          state: '',
          zip: '',
          fax: '',
          phone: '',
          comments: '',
          code: '',
        }}
        validationSchema={validationSchema}
        onSubmit={(values, { resetForm }) => {
          alert(JSON.stringify(values, null, 2));
          resetForm();
        }}
      >
        {({ values, handleChange }) => (
          <Form className="mt-4">
            <div className="mb-3">
              <label>
                <strong>Select Material</strong>
              </label>
              <div className="form-check">
                <Field
                  type="checkbox"
                  name="materials"
                  value="2024 Annual Report"
                  className="form-check-input"
                />
                <label className="form-check-label">2024 Annual Report</label>
              </div>
              <div className="form-check">
                <Field
                  type="checkbox"
                  name="materials"
                  value="2025 Proxy Statement"
                  className="form-check-input"
                />
                <label className="form-check-label">2025 Proxy Statement</label>
              </div>
              <ErrorMessage
                name="materials"
                component="div"
                className="text-danger"
              />
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label>First Name</label>
                <Field name="firstName" className="form-control" />
                <ErrorMessage
                  name="firstName"
                  component="div"
                  className="text-danger"
                />
              </div>
              <div className="col-md-6 mb-3">
                <label>Last Name</label>
                <Field name="lastName" className="form-control" />
                <ErrorMessage
                  name="lastName"
                  component="div"
                  className="text-danger"
                />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Email</label>
                <Field name="email" className="form-control" />
                <ErrorMessage
                  name="email"
                  component="div"
                  className="text-danger"
                />
              </div>
              <div className="col-md-6 mb-3">
                <label>Title</label>
                <Field name="title" className="form-control" />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Organization</label>
                <Field name="organization" className="form-control" />
              </div>
              <div className="col-md-6 mb-3">
                <label>Country</label>
                <Field name="country" as="select" className="form-control">
                  {countries.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Field>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Address 1</label>
                <Field name="address1" className="form-control" />
                <ErrorMessage
                  name="address1"
                  component="div"
                  className="text-danger"
                />
              </div>
              <div className="col-md-6 mb-3">
                <label>Address 2</label>
                <Field name="address2" className="form-control" />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label>City</label>
                <Field name="city" className="form-control" />
              </div>
              <div className="col-md-6 mb-3">
                <label>State / Province</label>
                <Field name="state" className="form-control" />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Zip / Postal Code</label>
                <Field name="zip" className="form-control" />
              </div>
              <div className="col-md-6 mb-3">
                <label>Fax</label>
                <Field name="fax" className="form-control" />
              </div>
            </div>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Phone</label>
                <Field name="phone" className="form-control" />
              </div>
            </div>
            <div className="mb-3">
              <label>Questions / Comments</label>
              <Field
                as="textarea"
                name="comments"
                rows={4}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <img
                src="https://dummyimage.com/100x30/ccc/000.png&text=CAPTCHA"
                alt="CAPTCHA"
              />
            </div>

            <div className="mb-3">
              <label>Enter the code shown above</label>
              <Field name="code" className="form-control" />
              <ErrorMessage
                name="code"
                component="div"
                className="text-danger"
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Submit
            </button>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default ContactForm;
