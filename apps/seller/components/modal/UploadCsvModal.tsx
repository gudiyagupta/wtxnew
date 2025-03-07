'use client';
// third party
import { Field, Formik } from 'formik';
import { Storage } from 'aws-amplify';
import toast from 'react-hot-toast';
// custom
import ModalHeader from './ModalHeader';
import PrimaryButton from '../buttons/PrimaryButton';
import { CustomFileInput } from '../customFields/customComponents';
import { ApolloClient, InMemoryCache, useMutation } from '@apollo/client';
import { UPLOAD_CSV_ACTION } from 'apps/seller/graphql';
import { useState } from 'react';
import { createUploadLink } from 'apollo-upload-client';

const client = new ApolloClient({
  link: createUploadLink({
    uri: process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV, // Replace with your GraphQL API URL
  }),
  cache: new InMemoryCache(),
});

// props
interface Props {
  handleClose: () => void;
}

const UploadCsvModal: React.FC<Props> = ({ handleClose }) => {
  const initialValues = {
    productCSV: null,
  };

  const [csvFile, setCsvFile] = useState<any>(null);

  // api - upload csv
  const [uploadCsvAction] = useMutation(UPLOAD_CSV_ACTION);


  const handleUploadCSV = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setFieldValue: any
  ) => {
    if (e.target.files && e.target.files[0]) {
      console.log('🎈 handleUploadCSV', e.target.files?.[0]);
      //   setFieldValue('productCSV', e?.target?.files?.[0]);

      const xyz = e.target.files[0];
    //   setFieldValue('productCSV', uploadedFile);
      setCsvFile(xyz);

    }
  };

  // api call - upload CSV
  const handleSubmit = async (values: any) => {
    try {
        console.log("csvFile ",csvFile)
        if(!csvFile) return

        // Create FormData
      const formData = new FormData();
      formData.append('doc', csvFile);

      console.log("formData",typeof formData)
      console.log("csvFile",typeof csvFile)
    //   return
      const { data } = await uploadCsvAction({
        variables: {
            doc: csvFile,
        },

      });
      // handle success
      if (data?.uploadCSV?.success) {
        toast.success(data?.uploadCSV?.message);
        // handleClose()
      } else {
        toast.error(data?.uploadCSV?.message);
      }
    } catch (error: any) {
      toast.error(error?.message);
    }
  };

  return (
    <div>
      <div
        className="modal show d-block"
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <ModalHeader
              title="Upload Bulk Product"
              handleClose={handleClose}
            />
            <Formik
              initialValues={initialValues}
              enableReinitialize
              // validationSchema={validationSchema}
              onSubmit={(values, { resetForm }) => {
                console.log('🎈 values', values);
                handleSubmit(values);
                // handlePayxLogin(values, resetForm);
              }}
            >
              {({
                values,
                errors,
                touched,
                handleChange,
                setFieldValue,
                handleSubmit,
              }) => (
                <form onSubmit={handleSubmit}>
                  <div className="modal-body">
                    {/* upload */}
                    <Field
                      component={CustomFileInput}
                      label="Upload CSV"
                      name="productCSV"
                      className="form-control mb-3"
                      acceptance="text/csv, .csv"
                      showLabel
                      setFieldValue={setFieldValue}
                      onChange={(e: any) => handleUploadCSV(e, setFieldValue)}
                    />

                    {/* <input
                      name="productCSV"
                      className="form-control"
                      accept="text/csv, .csv"
                      width={100}
                      type="file"
                      id="profile13"
                      onChange={(e) =>
                        handleCompanyLogo(e, setFieldValue, values)
                      }
                    /> */}
                    {/* {values.productCSV &&
                      typeof values.productCSV === 'object' && (
                        <div className="mx-2 position-relative mb-3">
                          <div className="d-flex gap-2 align-items-center">
                            <a
                              href={values?.productCSV?.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-decoration-none"
                            >
                              <div className="d-flex align-items-center">
                                <i className="bi bi-file-earmark-text fs-4 me-2"></i>
                                <span
                                  className="text-truncate"
                                  style={{ maxWidth: 150 }}
                                >
                                  {values?.productCSV?.name || 'Uploaded CSV'}
                                </span>
                              </div>
                            </a>
                            <i
                              className="bi bi-x-circle-fill text-danger p-1 cursor-pointer"
                              onClick={() => setFieldValue('productCSV', null)}
                            ></i>
                          </div>
                        </div>
                      )} */}

                    {/* PayX Login button */}
                    <PrimaryButton btnText="Upload CSV" isLoading={false} />
                  </div>
                </form>
              )}
            </Formik>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadCsvModal;
