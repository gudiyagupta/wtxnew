'use client';
// third party
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
import { useMutation } from '@apollo/client';
import { useState } from 'react';
// custom
import ModalHeader from './ModalHeader';
import PrimaryButton from '../buttons/PrimaryButton';
import { CustomFileInput } from '../customFields/customComponents';
import { UPLOAD_CSV_ACTION } from 'apps/seller/graphql';
import { CSV_TEMPLATE } from 'apps/seller/constants/env';
import { handleDownload } from 'apps/seller/utils';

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
  const [uploadCsvAction, {loading: uploadCsvLoading}] = useMutation(UPLOAD_CSV_ACTION);

  // function to handle upload csv
  const handleUploadCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fileData = e?.target?.files?.[0];
      setCsvFile(fileData);
    }
  };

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
                    {errors?.map((err:string, index:number) => (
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
              title="Upload Bulk Product"
              handleClose={handleClose}
            />
            <Formik
              initialValues={initialValues}
              enableReinitialize
              onSubmit={(values, { resetForm }) => {
                handleSubmit(values);
              }}
            >
              {({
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
                      onChange={(e: any) => handleUploadCSV(e)}
                    />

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
                          Ensure fields match the standard format and all
                          dropdowns are selected.
                        </li>
                        <li>
                          Farm name and address must match the default address
                          in the account.
                        </li>
                      </ol>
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
