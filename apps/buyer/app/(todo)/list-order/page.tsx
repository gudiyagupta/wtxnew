'use client';
import React, { useState } from 'react';
import { useFormik } from 'formik';
import './styles.css'; // Import the CSS file
import { NFTCard } from 'apps/buyer/components/nft-card/NftCard';
import AuctionDetailModal from 'apps/buyer/components/modal/AuctionDetail-Modal';
import ListDetaiModal from 'apps/buyer/components/modal/ListDetail-modal';
import AlertModal from 'apps/buyer/components/modal/AlertModal';
import { useRouter } from 'next/navigation';
import RejectInvitedRfq from 'apps/buyer/components/modal/success-modal';
import { useMutation, useQuery } from '@apollo/client';
import {
  CREATE_SECONDARY_ORDER,
  SECONDARY_PO_LIST,
} from 'apps/buyer/graphql/queries';
import toast from 'react-hot-toast';

const ListOrder = () => {
  const [showPopup, setShowPopup] = useState(false); // State to control popup visibility
  const [selectedOrder, setSelectedOrder] = useState('');
  const [formData, setFormData] = useState({
    productName: '',
    category: '',
    subcategory: '',
    productDescription: '',
    unit: '',
    sku: '',
    brand: '',
    productType: '',
    shelfLife: '',
    variety: '',
  });
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [createSecondaryOrder] = useMutation(CREATE_SECONDARY_ORDER);
  const { data, loading } = useQuery(SECONDARY_PO_LIST);
  const Secondary_Po_List = data?.listOrdersForMarketPlace?.data;
  const openModal = () => {
    setShowModal(true);
    setShowPopup(false);
  };
  const closeModal = () => setShowModal(false);

  const handleSuccess = () => {
    closeModal();
    setIsModalOpen(true);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };
  const formik = useFormik<any>({
    initialValues: {
      order: '',
      productName: '',
      category: '',
      subcategory: '',
      productDescription: '',
      unit: '',
      sku: '',
      brand: '',
      productType: '',
      shelfLife: '',
      variety: '',
    },
    // validationSchema: addTrainingModuleValidationSchema,
    onSubmit: async (values) => {
      try {
        // Send data to the API
        const { title, description, training_type, attachments } = values;

        // if id is not there then we are calling createTutorial api otherwise updateTutorial
        const response = await createSecondaryOrder({
          variables: {
            input: {},
          },
        });

        if (response.data?.createSecondaryOrder?.success) {
          const message = response.data?.createSecondaryOrder?.message;
          toast.success(message);
        } else {
          const message = response.data?.createSecondaryOrder?.message;
          toast.error(message);
        }
      } catch (error) {
        console.log('Error', error);
      }
    },
  });
  const handleContinueClick = () => {
    setShowPopup(true);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
  };

  return (
    <div className="container-1">
      <form onSubmit={formik.handleSubmit}>
        <div className="form-wrapper">
          <h1 className="form-title">List Your Order</h1>

          <div className="form-container d-flex justify-content-between">
            <div>
              {/* Dropdown Section */}
              <div className="form-group">
                <label>Select Order</label>
                <select
                  value={formik.values.order}
                  onChange={formik.handleChange}
                >
                  <option value="">Select Order</option>
                  {Secondary_Po_List?.map((order: any, index: number) => (
                    <option key={index} value={order.id}>
                      {order.id}
                    </option>
                  ))}
                </select>
              </div>

              {/* Form Inputs */}
              <div className="form-section">
                <div className="form-group">
                  <label>Product Name</label>
                  <input
                    type="text"
                    name="productName"
                    value={formik?.values?.productName}
                    onChange={formik.handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input
                    type="text"
                    name="category"
                    value={formik?.values?.category}
                    onChange={formik.handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Subcategory</label>
                  <input
                    type="text"
                    name="subcategory"
                    value={formik?.values.subcategory}
                    onChange={formik.handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Product Description</label>
                  <textarea
                    name="productDescription"
                    value={formik?.values.productDescription}
                    onChange={formik.handleChange}
                  ></textarea>
                </div>
              </div>

              <h2 className="form-title">Basic Information</h2>
              <div className="form-section">
                <div className="form-group">
                  <label>Unit</label>
                  <input
                    type="text"
                    name="unit"
                    value={formik?.values.unit}
                    onChange={formik.handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>SKU</label>
                  <input
                    type="text"
                    name="sku"
                    value={formik?.values.sku}
                    onChange={formik.handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Brand</label>
                  <input
                    type="text"
                    name="brand"
                    value={formik?.values.brand}
                    onChange={formik.handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Product Type</label>
                  <input
                    type="text"
                    name="productType"
                    value={formik?.values.productType}
                    onChange={formik.handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Shelf Life</label>
                  <input
                    type="text"
                    name="shelfLife"
                    value={formik?.values.shelfLife}
                    onChange={formik.handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Variety</label>
                  <input
                    type="text"
                    name="variety"
                    value={formik?.values.variety}
                    onChange={formik.handleChange}
                  />
                </div>
              </div>

              {/* Submit Button */}
            </div>
            <div className="me-10">
              <NFTCard size="large" />
            </div>
          </div>
          <div className="submit-button">
            <button className="button" onClick={handleContinueClick}>
              Continue With Listing
            </button>
          </div>
          {showModal && (
            <AuctionDetailModal
              successHandler={handleSuccess} // Handler for success button
              handleClose={closeModal}
            />
          )}
          {isModalOpen && (
            <ListDetaiModal
              successHandler={() => {
                setIsModalOpen(false);
                setOpen(true);
              }}
              handleClose={() => setIsModalOpen(false)}
              currentBid="60.00"
              auctionEndDate="12/5/2024, 10:10:10"
            />
          )}
          {open && (
            <RejectInvitedRfq
              title="Congratulation! your order is listed successfully!"
              btnName="Close"
              successHandler={() => {
                setOpen(false);
                router.back();
              }}
            />
          )}
        </div>
      </form>

      {/* Popup Modal */}
      {showPopup && (
        <div className="popup-overlay">
          <div className="popup">
            <button className="popup-back" onClick={handleClosePopup}>
              ↩ Back
            </button>
            <h2 className="popup-title">List your Order</h2>
            <div className="popup-content">
              <p>Select Method for Listing</p>
              <label>
                <input
                  type="radio"
                  name="listingMethod"
                  value="auction"
                  // onChange={(e) => setSelectedMethod(e.target.value)}
                />
                List on Auction
              </label>
              <label>
                <input
                  type="radio"
                  name="listingMethod"
                  value="fixed"
                  // onChange={(e) => setSelectedMethod(e.target.value)}
                />
                List on Fixed Price
              </label>
              <button onClick={openModal} className="popup-button">
                Add Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListOrder;
