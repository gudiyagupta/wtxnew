import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useCMSData } from 'apps/buyer/hooks/useCmsData';
import { Spinner } from '@wtx/shared/ui';
import parse from 'html-react-parser';
import axios from 'axios';
import { PUBLIC_INVESTOR_CMS_URL } from 'apps/buyer/constants/env';
import toast from 'react-hot-toast';

interface ContactFormValues {
  Name: string;
  email: string;
  title: string;
  address: string;
  description?: string;
}

interface ContactCMSData {
  description?: string;
}

const validationSchema = Yup.object().shape({
  Name: Yup.string().required('Name is required field'),
  email: Yup.string()
    .email('Invalid email')
    .required('Email is required field'),
  title: Yup.string().required('Title is required field'),
  address: Yup.string().required('Address is required field'),
  description: Yup.string(),
});

const ContactForm: React.FC = () => {
  const { data, loading } = useCMSData<{ item?: ContactCMSData }>('contact-us');
  const contactDetail = data?.item;

  const initialValues: ContactFormValues = {
    Name: '',
    email: '',
    title: '',
    address: '',
    description: '',
  };
  const handleSubmit = async (
    values: ContactFormValues,
    { resetForm }: any
  ) => {
    try {
      const payload = {
        email: values.email,
        fullName: values.Name,
        title: values.title,
        address: values.address,
        description: values.description || '',
      };

      const response = await axios.post(
        `${PUBLIC_INVESTOR_CMS_URL}document-request`,
        payload
      );
      if (response?.status === 200 || response?.status === 201) {
        toast.success(response?.data?.message);
        resetForm();
      } else {
        toast.error(response?.data?.message);
      }
    } catch (error: any) {
      console.error('Submission error:', error);
    }
  };
  return (
    <Spinner show={loading}>
      <div className="container my-4">
        <h4>Contact us and request documents</h4>
        <p>
          {contactDetail?.description
            ? parse(contactDetail.description)
            : 'N/A'}
        </p>

        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          <Form className="mt-4">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="Name">
                  Name <span className="form-label-required">*</span>
                </label>
                <Field name="Name" className="form-control" />
                <ErrorMessage
                  name="Name"
                  component="div"
                  className="text-danger"
                />
              </div>

              <div className="col-md-6 mb-3">
                <label htmlFor="email">
                  Email <span className="form-label-required">*</span>
                </label>
                <Field name="email" className="form-control" />
                <ErrorMessage
                  name="email"
                  component="div"
                  className="text-danger"
                />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="title">
                  Title <span className="form-label-required">*</span>
                </label>
                <Field name="title" className="form-control" />
                <ErrorMessage
                  name="title"
                  component="div"
                  className="text-danger"
                />
              </div>

              <div className="col-md-6 mb-3">
                <label htmlFor="address">
                  Address <span className="form-label-required">*</span>
                </label>
                <Field
                  as="textarea"
                  name="address"
                  rows={1}
                  className="form-control"
                />
                <ErrorMessage
                  name="address"
                  component="div"
                  className="text-danger"
                />
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="description">Description (Optional)</label>
              <Field
                as="textarea"
                name="description"
                rows={4}
                className="form-control"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary  px-4"
              style={{
                backgroundColor: '#183B59',
                borderColor: '#183B59',
              }}
            >
              Submit
            </button>
          </Form>
        </Formik>
      </div>
    </Spinner>
  );
};

export default ContactForm;
