'use client';
// third party
import React, { useRef, useState } from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
import { useLazyQuery, useMutation } from '@apollo/client';
// custom
import { CSV_TEMPLATE } from 'apps/seller/constants/env';
import { handleDownload, trackMixpanelEvent } from 'apps/seller/utils';
import RequiredFormatModal from './RequiredFormatModal';
import RightSidebarModal from './RightSidebarModal';
import styles from './UploadCsvModal.module.css';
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
  const { setParsedProducts, setSessionId, setInvalidProductsCSVLink } =
    useProduct();

  const [csvFile, setCsvFile] = useState<any>(null);
  const [showRequiredFormatModal, setShowRequiredFormatModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const handleSampleTemplateDownload = () => {
    // track mixpanel event
    trackMixpanelEvent(TRACK_PRODUCT_DOWNLOAD_SAMPLE_CSV, {
      success: !!CSV_TEMPLATE,
    });

    if (CSV_TEMPLATE) {
      handleDownload(CSV_TEMPLATE, 'Sample_Bulk_Product_Template.csv');
    } else {
      toast.error('CSV template URL is not available.');
    }
  };

  const fields = [
    'product_id',
    'product_name',
    'product_type',
    'category',
    'brand',
    'short_description',
    'long_description',
    'tags',
    'main_image',
    'gallery_images',
    'video_url',
    'alt_text',
  ];

  return (
    <>
      <RightSidebarModal
        open
        onClose={handleClose}
        width={567}
        className={styles.panel}
        contentClassName={styles.modalContent}
        showCloseButton={false}
        ariaLabel="Bulk product upload"
      >
        <Formik initialValues={{ productCSV: null }} onSubmit={() => {}}>
          {({ setFieldValue }) => (
            <form
              className={styles.container}
              onSubmit={(e) => {
                e.preventDefault();
                handleValidateCsv();
              }}
            >
              <div className={styles.header}>
                <h2 className={styles.title}>Bulk Product Upload</h2>
                <button
                  type="button"
                  className={styles.closeButton}
                  aria-label="Close"
                  onClick={handleClose}
                >
                  <span aria-hidden="true">&times;</span>
                </button>
              </div>

              <div className={styles.body}>
                <div className={styles.topRow}>
                  <span className={styles.sectionLabel}>Validate & Review</span>
                  <button
                    type="button"
                    className={styles.linkButton}
                    onClick={handleSampleTemplateDownload}
                  >
                    <i
                      className="bi bi-download me-2"
                      aria-hidden="true"
                    ></i>
                    Sample CSV Template
                  </button>
                </div>

                <div className={styles.uploadCard}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="text/csv, .csv"
                    className="d-none"
                    onChange={(e) => {
                      handleUploadCSV(e);
                      setFieldValue(
                        'productCSV',
                        e.target.files ? e.target.files[0] : null
                      );
                    }}
                  />
                  <button
                    type="button"
                    className={styles.chooseButton}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <i
                      className="bi bi-cloud-upload me-2"
                      aria-hidden="true"
                    ></i>
                    Choose File
                  </button>
                  {csvFile && (
                    <p className={styles.fileName} title={csvFile?.name}>
                      {csvFile?.name}
                    </p>
                  )}
                </div>

                <div className={styles.reviewCard}>
                  <div className={styles.cardHeading}>Validate & Review</div>
                  <div className={styles.fieldList}>
                    {fields.map((field) => (
                      <div className={styles.fieldRow} key={field}>
                        <span className={styles.fieldLabel}>{field}</span>
                        <span className={styles.fieldValue}>--</span>
                        <i
                          className="bi bi-chevron-down text-muted"
                          aria-hidden="true"
                        ></i>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={handleClose}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={validateLoading}
                  >
                    {validateLoading ? 'Validating...' : 'Upload'}
                  </button>
                </div>

                <div className={styles.infoCard}>
                  <p className={styles.infoText}>
                    Download a list of{' '}
                    <button
                      type="button"
                      className={styles.inlineLink}
                      onClick={() => {
                        toast.loading('Generating...', {
                          id: 'generate-csv',
                        });
                        generateCSV();
                      }}
                    >
                      existing products and your farms
                    </button>{' '}
                    for reference
                  </p>
                  <p className={styles.infoText}>
                    Download a{' '}
                    <button
                      type="button"
                      className={styles.inlineLink}
                      onClick={handleSampleTemplateDownload}
                    >
                      sample CSV template
                    </button>{' '}
                    to see an example of the format required.
                  </p>
                  <div className={styles.notes}>
                    <span className={styles.notesLabel}>Notes:</span>
                    <ol className={styles.noteList}>
                      <li>
                        You can upload multiple products via CSV. Please follow
                        the required format below.
                      </li>
                      <li>
                        Only one image per product is supported, provided as a
                        publicly accessible URL.
                      </li>
                    </ol>
                  </div>
                  <button
                    type="button"
                    className={styles.infoLink}
                    onClick={() => setShowRequiredFormatModal(true)}
                  >
                    <i
                      className="bi bi-info-circle me-2"
                      aria-hidden="true"
                    ></i>
                    View required columns & format
                  </button>
                </div>
              </div>
            </form>
          )}
        </Formik>
      </RightSidebarModal>
      {showRequiredFormatModal && (
        <RequiredFormatModal
          onClose={() => setShowRequiredFormatModal(false)}
        />
      )}
    </>
  );
};

export default UploadCsvModal;
