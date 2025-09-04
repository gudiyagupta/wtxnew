'use client';
// third party
import React, { useEffect, useState } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
// components
import { NFTCard } from 'apps/buyer/components/nft-card/NftCard';
import AuctionDetailModal from 'apps/buyer/components/modal/AuctionDetail-Modal';
import ListDetaiModal from 'apps/buyer/components/modal/ListDetail-modal';
import RejectInvitedRfq from 'apps/buyer/components/modal/success-modal';
// api
import { useMutation, useQuery } from '@apollo/client';
import {
  CREATE_SECONDARY_ORDER,
  SECONDARY_PO_LIST,
} from 'apps/buyer/graphql/queries/listing';
// css
import './styles.css';
// validation
import listOrderValidationSchema from 'apps/buyer/validations/listOrderValidation';
import { GET_PRODUCT } from 'apps/buyer/graphql/queries';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_CONFIRM_SECONDARY_ORDER_FIXED_TYPE, BUYER_CREATE_SECONDARY_ORDER_FIXED_TYPE } from 'apps/buyer/constants/mix_panel_constant';
import Cookies from 'js-cookie';

const ListOrder = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [UserId, SetUserId] = useState('');
  const [SellerOrderFIlter, SetSellerOrderFilter] = useState<any>({
    asc: false,
    searchForMarketPlaceOrders: true,
  });
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [productName, setproductname] = useState('');
  const [Category, SetCategory] = useState('');
  const [Subcategory, SetsubCategory] = useState('');
  const [Quantity, SetQuantity] = useState('');
  const [productId, setProductId] = useState('');
  const [Poid, setPoid] = useState('');
  const [Unit, SetUnit] = useState('');
  const [createSecondaryOrder] = useMutation(CREATE_SECONDARY_ORDER);

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    SetSellerOrderFilter({ ...SellerOrderFIlter, buyerId: userid });
    SetUserId(userid);
  }, []);
  const { data: OrderList } = useQuery(SECONDARY_PO_LIST, {
    variables: {
      input: SellerOrderFIlter,
    },
    skip: !UserId,
  });
  const { data: productData, refetch } = useQuery(GET_PRODUCT, {
    variables: { getProductId: productId },
    skip: !productId, // Skip query execution if productId is null
  });
  const ProductDetail = productData?.getProduct?.data;

  const Secondary_Po_List = OrderList?.searchOrders;

  const formik = useFormik<any>({
    initialValues: {
      orderId: '',
      productName: '',
      // category: '',
      // subcategory: '',
      description: '',
      unit: '',
      sku: '',
      brand: '',
      productType: '',
      shelfLife: '',
      variety: '',
      orderType: '',
      auctionDetails: {
        startTime: '',
        endTime: '',
        startingBid: '',
      },
      fixedPriceDetails: {
        price: '',
      },
    },
    validationSchema: listOrderValidationSchema,

    onSubmit: async (values) => {
      const input = {
        ...values,
        ...(values.auctionDetails?.startTime ||
          values.auctionDetails?.endTime ||
          values.auctionDetails?.startingBid
          ? {
            auctionDetails: {
              ...values.auctionDetails,
              startTime: values.auctionDetails?.startTime
                ? new Date(values.auctionDetails.startTime).toISOString() // Convert startTime to UTC
                : undefined,
              endTime: values.auctionDetails?.endTime
                ? new Date(values.auctionDetails.endTime).toISOString() // Convert endTime to UTC
                : undefined,
              startingBid: values.auctionDetails?.startingBid
                ? values.auctionDetails?.startingBid
                : undefined,
            },
          }
          : { auctionDetails: undefined }),
        ...(values.fixedPriceDetails?.price
          ? {
            fixedPriceDetails: {
              price: Number(values.fixedPriceDetails?.price),
            },
          }
          : { fixedPriceDetails: undefined }),
      };
      try {
        const response = await createSecondaryOrder({
          variables: { input },
        });
        trackMixpanelEvent(BUYER_CREATE_SECONDARY_ORDER_FIXED_TYPE, {
          status: response.data?.createSecondaryOrder?.success,
        });

        if (response.data?.createSecondaryOrder?.success) {
          setIsModalOpen(false);
          setShowModal(false);
          setOpen(true);
          setTimeout(() => {
            window.location.href = '/secondary-market';
          }, 1000);
        } else {
          toast.error(response.data?.createSecondaryOrder?.message);
        }
      } catch (error) {
        console.log('Error', error);
      }
    },
  });
  useEffect(() => {
    if (ProductDetail) {
      formik.setValues((prevValues: any) => ({
        ...prevValues,
        brand: ProductDetail?.attributes?.brand || '',
        productType: ProductDetail?.attributes?.productType || '',
        shelfLife: ProductDetail?.attributes?.shelfLife || '',
        sku: ProductDetail?.attributes?.sku || '',
        variety: ProductDetail?.attributes?.variety || '',
        unit: `${ProductDetail?.stock} ${ProductDetail?.unitType}` || '',
      }));
    }
  }, [ProductDetail]);
  const handleAddDetails = async () => {
    const errors = await formik.validateForm();

    if (!errors.orderType) {
      if (formik.values.orderType === 'AUCTION') {
        setShowModal(true);
        setShowPopup(false) // Open auction modal
      } else if (formik.values.orderType === 'FIXED_PRICE') {
        setIsModalOpen(true);
        setShowPopup(false) // Open fixed price modal
      }
    } else {
      // Mark orderType as touched to show validation error
      formik.setFieldTouched('orderType', true);
    }
  };

  const handleContinueClick = () => {
    if (formik.values.orderId) {
      setShowPopup(true);
    } else {
      formik.setFieldTouched('orderId', true);
    }
  };

  const handleClosePopup = () => {
    formik.setFieldValue('orderType', '');
    formik.setFieldTouched('orderType', false);
    setShowPopup(false);
  };

  return (
    <div className="container-1 ">
      <div className="form-wrapper mt-16">
        <div className="col-lg-8 col-md-6 col-12 p-0 d-flex align-items-center mb-3">
          <img
            src="/data/backButton.png"
            alt="back"
            height="15px"
            width="15px"
            className=" cursor-pointer"
            onClick={() => router.back()}
          />
          <h5 className="m-0 p-0 ms-2">Back</h5>
        </div>
        <form onSubmit={formik.handleSubmit}>
          <h1 className="form-title">List Your Order</h1>

          <div className="form-container d-flex flex-column-reverse flex-md-row justify-content-between">
            <div className="w-100 ms-6 mt-2 w-md-40">
              {/* Dropdown Section */}
              <div className="form-group">
                <div>
                  <span className="text-danger">*</span>
                  <label>Select Order</label>
                </div>
                <select
                  value={formik.values.order?.id}
                  onChange={(e) => {
                    const selectedOrderId = e.target.value;
                    formik.setFieldValue('orderId', selectedOrderId);
                    const selectedOrder = Secondary_Po_List?.items?.find(
                      (order: any) => order.id === selectedOrderId
                    );
                    setPoid(selectedOrderId);
                    setProductId(selectedOrder?.item?.id);
                    if (selectedOrder) {
                      formik.setFieldValue(
                        'productName',
                        selectedOrder.productName || selectedOrder?.item?.name
                      );
                      setproductname(
                        selectedOrder.productName || selectedOrder?.item?.name
                      );
                      SetQuantity(selectedOrder?.item?.quantity);
                      SetUnit(selectedOrder?.item?.unit);
                      SetCategory(selectedOrder?.item?.categoryName);
                      SetsubCategory(selectedOrder?.item?.subcategoryName);
                      formik.setFieldTouched('orderId', false);
                    }
                  }}
                >
                  <option value="">Select Order</option>
                  {Secondary_Po_List?.items?.map(
                    (order: any, index: number) => (
                      <option key={index} value={order.id}>
                        {order.id}
                      </option>
                    )
                  )}
                </select>
                {formik.errors.orderId && formik.touched.orderId && (
                  <div className="text-danger custom-margin">
                    {formik.errors.orderId as string}
                  </div>
                )}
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
                    disabled
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input
                    type="text"
                    name="category"
                    value={Category}
                    onChange={formik.handleChange}
                    disabled
                  />
                </div>
                <div className="form-group">
                  <label>Subcategory</label>
                  <input
                    type="text"
                    name="subcategory"
                    value={Subcategory}
                    // value={formik?.values.subcategory}
                    onChange={formik.handleChange}
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label>Product Description</label>
                  <textarea
                    name="description"
                    value={formik?.values.description}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  ></textarea>
                  {formik.errors.description && formik.touched.description && (
                    <div className="text-danger custom-margin">
                      {formik.errors.description as string}
                    </div>
                  )}
                </div>
              </div>

              <h2 className="form-title">Basic Information</h2>
              <div className="form-section">
                <div className="form-group">
                  <label>Quantity</label>
                  <input
                    type="text"
                    name="unit"
                    value={formik?.values.unit}
                    onChange={formik.handleChange}
                    disabled
                    onBlur={formik.handleBlur}
                  ></input>
                  {formik.errors.unit && formik.touched.unit && (
                    <div className="text-danger custom-margin">
                      {formik.errors.unit as string}
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label>SKU</label>
                  <input
                    type="text"
                    name="sku"
                    disabled
                    value={formik?.values.sku}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.errors.sku && formik.touched.sku && (
                    <div className="text-danger custom-margin">
                      {formik.errors.sku as string}
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label>Brand</label>
                  <input
                    type="text"
                    name="brand"
                    disabled
                    value={formik?.values.brand}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.errors.brand && formik.touched.brand && (
                    <div className="text-danger custom-margin">
                      {formik.errors.brand as string}
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label>Product Type</label>
                  <input
                    type="text"
                    name="productType"
                    disabled
                    value={formik?.values.productType}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.errors.productType && formik.touched.productType && (
                    <div className="text-danger custom-margin">
                      {formik.errors.productType as string}
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label>Shelf Life</label>
                  <input
                    type="text"
                    name="shelfLife"
                    value={formik?.values.shelfLife}
                    disabled
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.touched.shelfLife && formik.errors.shelfLife && (
                    <div className="text-danger custom-margin">
                      {formik.errors.shelfLife as string}
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label>Variety</label>
                  <input
                    type="text"
                    name="variety"
                    disabled
                    value={formik?.values.variety}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.errors.variety && formik.touched.variety && (
                    <div className="text-danger custom-margin">
                      {formik.errors.variety as string}
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button */}
            </div>
            <div className="d-flex justify-content-center">
              <NFTCard
                size="large"
                id={Poid}
                name={productName}
                unit={Unit}
                quantity={Quantity}
              />
            </div>
          </div>
          {showModal && (
            <AuctionDetailModal
              id={Poid}
              unit={Unit}
              quantity={Quantity}
              formik={formik}
              handleClose={() => {
                setShowModal(false);
                formik.setFieldValue('auctionDetails', null);
              }}
            />
          )}
          {isModalOpen && (
            <ListDetaiModal
              unit={Unit}
              quantity={Quantity}
              formik={formik}
              handleClose={() => {
                setIsModalOpen(false);
                formik.setFieldValue('fixedPriceDetails', null);
              }}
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
        </form>
        <div className="submit-button">
          <button className="button" onClick={handleContinueClick}>
            Continue With Listing
          </button>
        </div>
      </div>

      {/* Popup Modal */}
      {showPopup && (
        <div className="modal show d-block"
          style={{ background: ' #00000080' }}
          id="exampleModalCenter"
          role="dialog"
          aria-labelledby="exampleModalCenterTitle"
          aria-hidden="true">
          <div className="modal-dialog modal-dialog-centered">
            <div className='modal-content position-relative'>
              <div className='modal-body'>
                <button className="popup-back" onClick={handleClosePopup}>
                  ↩ Back
                </button>
                <h4 className='text-center'>List your Order</h4>
                <div className="d-flex flex-column align-items-center justify-content-center">
                  <p>Select Method for Listing</p>
                  {/* <label>
                <input
                  type="radio"
                  name="listingMethod"
                  value="AUCTION"
                  onChange={(e) =>
                    formik.setFieldValue('orderType', e.target.value)
                  }
                />
                List on Auction
              </label> */}
                  <label>
                    <input
                      type="radio"
                      name="listingMethod"
                      value="FIXED_PRICE"
                      onChange={(e) =>
                        formik.setFieldValue('orderType', e.target.value)
                      }
                    />
                    <span className='ms-2 mb-2'>List on Fixed Price</span>
                  </label>
                  {formik.touched.orderType && formik.errors.orderType && (
                    <div className="text-danger d-flex justify-content-center">
                      {formik.errors.orderType as string}
                    </div>
                  )}
                  <button onClick={handleAddDetails} className="btn btn-dark mt-4">
                    Add Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListOrder;
