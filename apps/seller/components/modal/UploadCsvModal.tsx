'use client';
// third party
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
import { useLazyQuery, useMutation } from '@apollo/client';
import { useState } from 'react';
// custom
import ModalHeader from './ModalHeader';
import { CustomFileInput } from '../customFields/customComponents';
import { CSV_TEMPLATE } from 'apps/seller/constants/env';
import { handleDownload, trackMixpanelEvent } from 'apps/seller/utils';
import RequiredFormatModal from './RequiredFormatModal';
// queries
import { GENERATE_SELLER_DATA_CSV } from 'apps/seller/graphql/queries';
import { VALIDATE_CSV } from 'apps/seller/graphql/mutation';
// context
import { useProduct } from 'apps/seller/app/app/product/useProduct';
import {
  TRACK_PRODUCT_BULK_UPLOAD_VALIDATE_CSV,
  TRACK_PRODUCT_DOWNLOAD_PRODUCTS_FARMS_CSV,
  TRACK_PRODUCT_DOWNLOAD_SAMPLE_CSV,
} from 'apps/seller/constants';

// props
interface Props {
  handleClose: () => void;
  onValidateSuccess: () => void;
}

const UploadCsvModal: React.FC<Props> = ({
  handleClose,
  onValidateSuccess,
}) => {
  const initialValues = {
    productCSV: null,
  };

  const { setParsedProducts, setSessionId, setInvalidProductsCSVLink } =
    useProduct();

  const [csvFile, setCsvFile] = useState<any>(null);
  const [showRequiredFormatModal, setShowRequiredFormatModal] = useState(false);

  // api - validate csv
  const [validateCSV, { loading: validateLoading }] = useMutation(VALIDATE_CSV);

  // api - generate csv
  const [generateCSV] = useLazyQuery(GENERATE_SELLER_DATA_CSV, {
    fetchPolicy: 'network-only',
    onCompleted: (data) => {
      toast.dismiss('generate-csv');
      // track mixpanel event
      trackMixpanelEvent(TRACK_PRODUCT_DOWNLOAD_PRODUCTS_FARMS_CSV, {
        success: data?.generateSellerDataCSV?.success,
      });
      // handle response
      if (
        data?.generateSellerDataCSV?.success &&
        data?.generateSellerDataCSV?.data?.downloadUrl
      ) {
        handleDownload(
          data.generateSellerDataCSV.data.downloadUrl,
          'Existing_Products_and_Farms.csv'
        );
      } else {
        toast.error(
          data?.generateSellerDataCSV?.message || 'Failed to generate CSV'
        );
      }
    },
    onError: (err) => {
      toast.dismiss('generate-csv');
      toast.error(err.message || 'Failed to generate CSV');
    },
  });

  // function to handle upload csv file
  const handleUploadCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fileData = e.target.files[0];
      const maxSize = 5 * 1024 * 1024;
      if (fileData.size === 0) {
        toast.error('File size must be greater than 0MB.');
        return;
      }
      if (fileData.size > maxSize) {
        toast.error('File size should not exceed 5MB.');
        e.target.value = '';
        return;
      }
      setCsvFile(fileData);
    }
  };

  // handle validate CSV
  const handleValidateCsv = async () => {
    if (!csvFile) {
      toast.error('Please select a CSV file.');
      return;
    }
    try {
      toast.loading('Validating CSV...', { id: 'validate-csv' });

      const { data } = await validateCSV({
        variables: { doc: csvFile },
      });
      toast.dismiss('validate-csv');
      // track mixpanel event
      trackMixpanelEvent(TRACK_PRODUCT_BULK_UPLOAD_VALIDATE_CSV, {
        success: data?.validateCSV?.success,
      });
      if (data?.validateCSV?.success) {
        // map valid and invalid Data
        const valid = (data.validateCSV.validData || []).map((item: any) => ({
          name: item['Product Name'] || '',
          unit: item['Units'] || '',
          price: item['Unit Price ($)'] || '',
          type: item['Product Type'] || '',
          storage: item['Storage Type'] || '',
          farm: item['Farm Name'],
        }));

        const invalid = (data.validateCSV.invalidData || []).map(
          (item: any) => ({
            name: item['Product Name'] || '',
            unit: item['Units'] || '',
            price: item['Unit Price ($)'] || '',
            type: item['Product Type'] || '',
            storage: item['Storage Type'] || '',
            farm: item['Farm Name'],
            errors: item.errors || [],
          })
        );

        setParsedProducts({ valid, invalid });
        setSessionId(data.validateCSV.sessionId);
        setInvalidProductsCSVLink(data.validateCSV.invalidProductsCSVLink);
        onValidateSuccess();
      } else {
        toast.error(data?.validateCSV?.message || 'Validation failed');
      }
    } catch (error: any) {
      toast.dismiss('validate-csv');
      toast.error(error?.message || 'Validation failed');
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
              onSubmit={() => {}}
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
                    <div className="mb-2 d-flex align-items-center">
                      Download a list of{' '}
                      <span
                        className="text-info cursor-pointer ms-1 me-1"
                        onClick={() => {
                          toast.loading('Generating...', {
                            id: 'generate-csv',
                          });
                          generateCSV();
                        }}
                      >
                        existing products and your farms
                      </span>{' '}
                      for reference
                    </div>

                    {/* download template */}
                    <div>
                      Download a
                      <span
                        className="text-info cursor-pointer ms-1 me-1"
                        onClick={() => {
                          // track mixpanel event
                          trackMixpanelEvent(
                            TRACK_PRODUCT_DOWNLOAD_SAMPLE_CSV,
                            {
                              success: !!CSV_TEMPLATE,
                            }
                          );

                          if (CSV_TEMPLATE) {
                            handleDownload(
                              CSV_TEMPLATE,
                              'Sample_Bulk_Product_Template.csv'
                            );
                          } else {
                            toast.error('CSV template URL is not available.');
                          }
                        }}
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

                    {/* Required Columns Table */}
                    <span
                      className="cursor-pointer d-flex align-item-center gap-2"
                      onClick={() => setShowRequiredFormatModal(true)}
                    >
                      <i className="bi bi-info-circle fs-4"></i>
                      <span className="mt-1">
                        View required columns & format
                      </span>
                    </span>
                    {/* validate Button */}
                    <button
                      className="btn btn-dark mx-auto d-block mt-4"
                      onClick={handleValidateCsv}
                      disabled={validateLoading}
                    >
                      {validateLoading ? 'Validating...' : 'Validate & Review'}
                    </button>
                  </div>
                </form>
              )}
            </Formik>
            {showRequiredFormatModal && (
              <RequiredFormatModal
                onClose={() => setShowRequiredFormatModal(false)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadCsvModal;
