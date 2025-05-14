'use client';
// third party
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
import { gql, useLazyQuery, useMutation } from '@apollo/client';
import { useState } from 'react';
// custom
import ModalHeader from './ModalHeader';
import PrimaryButton from '../buttons/PrimaryButton';
import { CustomFileInput } from '../customFields/customComponents';
import { UPLOAD_CSV_ACTION } from 'apps/seller/graphql';
import { CSV_TEMPLATE } from 'apps/seller/constants/env';
import { handleDownload } from 'apps/seller/utils';
import { UploadCSVInfocolumns } from 'apps/seller/data/uploadCSVInfo';
import Tooltip from '../tooltip/variant';
// import Tooltip from '../tooltip';

// props
interface Props {
  handleSuccess: () => void;
  handleClose: () => void;
}

interface InvalidDataItem {
  Name: string;
  errors: string[];
}

const UploadCsvModal: React.FC<Props> = ({ handleSuccess, handleClose }) => {
  const initialValues = {
    productCSV: null,
  };

  const [csvFile, setCsvFile] = useState<any>(null);

  // api - upload csv
  const [uploadCsvAction, { loading: uploadCsvLoading }] =
    useMutation(UPLOAD_CSV_ACTION);

  // function to handle upload csv
  const handleUploadCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fileData = e?.target?.files?.[0];
      setCsvFile(fileData);
    }
  };
  const GENERATE_SELLER_DATA_CSV = gql`
    query GenerateSellerDataCSV {
      generateSellerDataCSV {
        success
        message
        data
      }
    }
  `;
  const [generateCSV, { loading: csvLoading }] = useLazyQuery(
    GENERATE_SELLER_DATA_CSV,
    {
      fetchPolicy: 'network-only',
      onCompleted: (data) => {
        console.log('CSV data:', data);

        if (
          data?.generateSellerDataCSV?.success &&
          data?.generateSellerDataCSV?.data?.downloadUrl
        ) {
          // Open the download URL in a new tab or trigger download
          window.open(data.generateSellerDataCSV.data.downloadUrl, '_blank');
        } else {
          toast.error(
            data?.generateSellerDataCSV?.message || 'Failed to generate CSV'
          );
        }
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to generate CSV');
      },
    }
  );

  // api call - upload CSV
  const handleSubmit = async (values: any) => {
    try {
      // call api - upload csv
      const { data } = await uploadCsvAction({
        variables: {
          doc: csvFile,
        },
      });
      // handle success
      if (data?.uploadCSV?.success) {
        if (data?.uploadCSV?.existingProducts?.length > 0) {
          data?.uploadCSV?.existingProducts?.forEach((message: string) =>
            toast.error(message)
          );
        } else if (data?.uploadCSV?.invalidData?.length > 0) {
          (data?.uploadCSV?.invalidData as InvalidDataItem[])?.forEach(
            (item: InvalidDataItem) => {
              const { Name, errors } = item;
              toast.error(
                <div>
                  <strong>Invalid Data: {Name}</strong>
                  <ol style={{ margin: 0, paddingLeft: '1rem' }}>
                    {errors?.map((err: string, index: number) => (
                      <li key={index}>{err}</li>
                    ))}
                  </ol>
                </div>
              );
            }
          );
        } else {
          toast.success(data?.uploadCSV?.message);
        }
        handleSuccess();
        handleClose();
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
              title="Bulk Product Upload"
              handleClose={handleClose}
            />
            <Formik
              initialValues={initialValues}
              enableReinitialize
              onSubmit={(values, { resetForm }) => {
                handleSubmit(values);
              }}
            >
              {({ setFieldValue, handleSubmit }) => (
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
                      onChange={(e: any) => handleUploadCSV(e)}
                    />

                    {/* Download Existing Products & Farms CSV */}
                    <div className="mb-3 d-flex align-items-center">
                      <span className="me-12">Download CSV</span>
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => generateCSV()}
                        disabled={csvLoading}
                      >
                        {csvLoading ? 'Generating CSV...' : 'Download'}
                      </button>
                    </div>

                    {/* download template */}
                    <div>
                      Download a
                      <span
                        className="text-info cursor-pointer ms-1 me-1"
                        onClick={() =>
                          handleDownload(CSV_TEMPLATE, 'CSV_template')
                        }
                      >
                        sample CSV template
                      </span>
                      to see an example of the format required.
                    </div>

                    {/* note */}
                    <div className="mt-5 text-dark">
                      Note :
                      <ol>
                        <li>
                          You can upload multiple products via CSV. Please
                          follow the required format below.
                        </li>
                        <li>
                          Only one image per product is supported, provided as a
                          publicly accessible URL.
                        </li>
                      </ol>
                    </div>

                    {/* Required Columns Table with Tooltip */}
                    <div className="mt-4 mb-3">
                      <Tooltip>
                        <table
                          className="table table-bordered mb-0"
                          style={{
                            minWidth: 400,
                            minHeight: 200,
                            overflowY: 'auto',
                          }}
                        >
                          <thead>
                            <tr>
                              <th>Column Name</th>
                              <th>Expected Format / Notes</th>
                            </tr>
                          </thead>
                          <tbody>
                            {UploadCSVInfocolumns.map((col) => (
                              <tr key={col.name}>
                                <td>{col.name}</td>
                                <td>{col.note}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </Tooltip>
                      <span
                        className="ms-2 text-primary"
                        style={{ cursor: 'pointer', fontWeight: 500 }}
                      >
                        View Required Columns & Format
                      </span>
                    </div>

                    {/* PayX Login button */}
                    <PrimaryButton
                      btnText="Upload CSV"
                      isLoading={uploadCsvLoading}
                      isDisable={!csvFile}
                    />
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
