// third party
import React, { useState } from 'react';
import toast from 'react-hot-toast';
// custom
import PaginatedItems from '../pagination/pagination';
import Tabs from '../tabs';
// context
import { useProduct } from 'apps/seller/app/app/product/useProduct';
import { handleDownload, trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_PRODUCT_BULK_UPLOAD_DOWNLOAD_INVALID_PRODUCT_CSV } from 'apps/seller/constants';

interface ValidateCsvModalProps {
  onClose: () => void;
  onContinue: () => void;
}

const ValidateCsvModal: React.FC<ValidateCsvModalProps> = ({
  onClose,
  onContinue,
}) => {
  const { parsedProducts, invalidProductsCSVLink } = useProduct();
  const validProducts = parsedProducts.valid;
  const invalidProducts = parsedProducts.invalid;
  const ITEMS_PER_PAGE = 5;
  const [page, setPage] = useState(0);
  const [activeTab, setActiveTab] = useState<'valid' | 'invalid'>('valid');

  const tabOptions = [
    {
      name: `Valid Products (${validProducts.length})`,
      status: activeTab === 'valid',
    },
    {
      name: `Invalid Products (${invalidProducts.length})`,
      status: activeTab === 'invalid',
    },
  ];

  const handleTabChange = (index: number) => {
    setActiveTab(index === 0 ? 'valid' : 'invalid');
    setPage(0);
  };

  // Select data and columns based on tab
  const data = activeTab === 'valid' ? validProducts : invalidProducts;
  const paginatedData = data.slice(
    page * ITEMS_PER_PAGE,
    (page + 1) * ITEMS_PER_PAGE
  );

  const columns =
    activeTab === 'valid'
      ? [
          { label: 'Product Name', key: 'name' },
          { label: 'Units', key: 'unit' },
          { label: 'Unit Price', key: 'price' },
          { label: 'Storage Type', key: 'storage' },
          { label: 'Product Type', key: 'type' },
          { label: 'Farm Name', key: 'farm' },
        ]
      : [
          { label: 'Product Name', key: 'name' },
          { label: 'Units', key: 'unit' },
          { label: 'Unit Price', key: 'price' },
          { label: 'Storage Type', key: 'storage' },
          { label: 'Product Type', key: 'type' },
          { label: 'Farm Name', key: 'farm' },
          { label: 'Invalid Reason', key: 'errors', className: 'text-danger' },
        ];

  // download handler:
  const handleDownloadInvalid = () => {
    // track mixpanel event
    trackMixpanelEvent(TRACK_PRODUCT_BULK_UPLOAD_DOWNLOAD_INVALID_PRODUCT_CSV, {
      success: !!invalidProductsCSVLink,
    });
    if (invalidProductsCSVLink) {
      handleDownload(
        invalidProductsCSVLink,
        'Invalid_Products_With_Reasons.csv'
      );
    } else {
      toast.error('No download link available.');
    }
  };

  return (
    <div
      className="modal show d-block"
      id="exampleModalCenter"
      role="dialog"
      aria-labelledby="exampleModalCenterTitle"
      aria-hidden="true"
    >
      <div
        className="modal-dialog modal-dialog-centered"
        role="document"
        style={{ maxWidth: '1200px' }}
      >
        <div
          className="modal-content position-relative"
          style={{ minHeight: '500px' }}
        >
          <div className="modal-header">
            <h5 className="modal-title">Review Products</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>
          <div
            className="modal-body"
            style={{ maxHeight: '400px', overflowY: 'auto' }}
          >
            <div className="mb-3 bg-secondary text-white px-4 py-2 rounded-4">
              You will be importing&nbsp;
              <b>{validProducts?.length}</b>
              &nbsp;products. There are&nbsp;<b>{invalidProducts?.length}</b>
              &nbsp;invalid rows which will not be uploaded. All the products
              will be in unpublished state.
            </div>

            <Tabs options={tabOptions} updateState={handleTabChange} />
            {(activeTab === 'valid' && validProducts?.length === 0) ||
            (activeTab === 'invalid' && invalidProducts?.length === 0) ? (
              <div className="text-center text-muted mt-8">
                <b>No product found</b>
              </div>
            ) : (
              <>
                {activeTab === 'invalid' && (
                  <div className="d-flex justify-content-end mb-2">
                    <button
                      className="btn btn-outline-dark d-flex justify-content-center"
                      onClick={handleDownloadInvalid}
                    >
                      <span className="me-2">
                        <i className="bi bi-download"></i>
                      </span>
                      Download Invalid Products CSV
                    </button>
                  </div>
                )}

                <table className="table table-bordered mt-4">
                  <thead>
                    <tr>
                      {columns.map((col) => (
                        <th key={col.key} className="text-dark">
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.map((prod: any, idx: any) => (
                      <tr key={idx}>
                        {columns.map((col) => (
                          <td key={col.key} className={col.className || ''}>
                            {col.key === 'errors' &&
                            Array.isArray(prod.errors) ? (
                              <ul className="mb-0 ps-3">
                                {prod.errors.map((err: string, i: number) => (
                                  <li key={i}>{err}</li>
                                ))}
                              </ul>
                            ) : (
                              prod[col.key]
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <PaginatedItems
                  itemsPerPage={ITEMS_PER_PAGE}
                  items={data}
                  setItemOffset={setPage}
                  currentPage={page}
                />
              </>
            )}
          </div>
          <div className="modal-footer d-flex justify-content-between align-items-center">
            <button className="btn btn-outline-dark" onClick={onClose}>
              Back to Upload
            </button>
            <button
              className="btn btn-dark"
              onClick={onContinue}
              disabled={validProducts?.length === 0}
            >
              Continue to Confirmation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ValidateCsvModal;
