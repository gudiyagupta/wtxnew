'use client';

import { useParams, useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

// Static imports
import {
  GET_FARM_DETAILS,
  GET_PRODUCTS,
  GET_PRODUCT_CATEGORY,
  GET_PRODUCT_DETAILS,
  GET_PRODUCT_SUB_CATEGORIES,
} from '../../../../graphql/queries/product';
import backButton from '../../../../assets/Chevron-left.png';
import article from '../../../../assets/article.png';
import galleryBlack from '../../../../assets/galleryBlack.png';
import pdfPic from '../../../../assets/picture_as_pdf.png';
import download from '../../../../assets/Download.png';
import trash from '../../../../assets/trash.png';
import { OPEN_RFQ_SEND_QUOTE_FORM } from '../../../../graphql/mutation/rfq';
import { GET_OPEN_RFQ_LIST } from '../../../../graphql/queries/rfq';
import openRfqFormValidation from '../../../../validations/openRfqFormValidation';
import { formatDate, openImageInNewTab } from 'apps/seller/utils/functions';

interface Product {
  productName: string;
  id: string;
}

interface Dimension {
  length: string;
  width: string;
  height: string;
  unit: string;
}
interface Weight {
  noOfboxes: string;
  unit: string;
}

interface Package {
  id: number;
  dimension: Dimension;
  weight: Weight;
  numberOfBoxes: string;
}

interface RfqProps {
  id: string;
  productName: string;
  createdAt: string;
  quantity: string;
  unit: string;
  detailRequirements: string;
  integrityTracker: boolean;
}
interface businessAddressProps {
  address_line1: string;
  address_line2: string;
  city: string;
  country: string;
  state: string;
  postal_code: string;
}

interface businessProps {
  fullName: string;
  name: string;
  businessName: string;
  createdAt: string;
  phone: string;
  businessType: string;
}

interface attachmentProps {
  name: string;
  item: string;
  url: string;
  type: string;
}

const RfqOpenSendQuote = (props: any) => {
  const { id } = useParams();
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [productList, setProductList] = useState<Product[]>();
  const [rfqDetails, setRfqDetails] = useState<RfqProps>();
  const [businessDetails, setBusinessDetails] = useState<businessProps>();
  const [productId, setProductId] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [attachments, setAttachments] = useState<attachmentProps[]>();

  const [businessAddress, setBusinessAddress] =
    useState<businessAddressProps>();
  const [error, setError] = useState('');

  const [loading, setLoading] = useState(false);
  const [showSpinner, setShowSpinner] = useState(false);
  const router = useRouter();
  const [sendForm] = useMutation(OPEN_RFQ_SEND_QUOTE_FORM);

  const { data: openRfqList } = useQuery(GET_OPEN_RFQ_LIST, {
    variables: {
      filter: {},
    },
  });

  useEffect(() => {
    if (openRfqList) {
      fetchDetails();
    }
  }, [openRfqList]);

  const fetchDetails = () => {
    setShowSpinner(true);
    try {
      const res = openRfqList?.getOpenRFQList?.data;
      if (res) {
        const matchedItem = res.find((item: any) => item.id === id);
        setRfqDetails(matchedItem);
        setAttachments(matchedItem?.attachments);
        setBusinessDetails(matchedItem?.buyerData);
        setBusinessAddress(matchedItem?.buyerData?.address[0]);
      }
      setShowSpinner(false);
    } catch (error) {
      console.log(error);
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
    }
  };

  const [formData, setFormData] = useState({
    category: '',
    subCategory: '',
    product: '',
    productQuotePrice: '',
    estimatedPreparationTime: '',
    hsnCode: '',
    estimatedInvoiceAmount: '',
    addressLine1: '',
    addressLine2: '',
    country: '',
    city: '',
    state: '',
    zipCode: '',
    additionalNotes: '',
    furtherNegotiationPossible: '',
  });

  const [packages, setPackages] = useState<Package[]>([
    {
      id: 1,
      dimension: { length: '', width: '', height: '', unit: '' },
      weight: { noOfboxes: '', unit: '' },
      numberOfBoxes: '',
    },
  ]);

  const addPackage = () => {
    const newPackage = {
      id: packages.length + 1,
      dimension: { length: '', width: '', height: '', unit: '' },
      weight: { noOfboxes: '', unit: '' },
      numberOfBoxes: '',
    };
    setPackages([...packages, newPackage]);
  };

  const removePackage = (index: any) => {
    const updatedPackages = packages.filter((_, i) => i !== index);
    setPackages(updatedPackages);
  };

  const handleDimensionChange = (
    index: number,
    key: keyof Dimension,
    value: string
  ) => {
    const updatedPackages = [...packages];
    updatedPackages[index].dimension[key] = value;
    setPackages(updatedPackages);
  };

  const handleWeightChange = (
    index: number,
    key: keyof Weight,
    value: string
  ) => {
    const updatedPackages = [...packages];
    updatedPackages[index].weight[key] = value;
    setPackages(updatedPackages);
  };

  const handleNumberOfBoxesChange = (index: number, value: string) => {
    const updatedPackages = [...packages];
    updatedPackages[index].numberOfBoxes = value;
    setPackages(updatedPackages);
  };

  const handleFurtherNegotiationChange = (e: any) => {
    setFormData({
      ...formData,
      furtherNegotiationPossible: e.target.value,
    });
  };

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  const { data } = useQuery(GET_PRODUCTS, {
    variables: {
      sellerId: currentSeller,
    },
    skip: !currentSeller,
  });

  const productListData = data?.getProductsBySellerId?.data;

  useEffect(() => {
    if (productListData) {
      setProductList(productListData);
    }
  }, [productListData]);

  const onSubmit = async (e: any) => {
    for (const pkg of packages) {
      if (
        !pkg.dimension.length ||
        !pkg.dimension.height ||
        !pkg.dimension.width ||
        !pkg.dimension.unit ||
        !pkg.weight.noOfboxes ||
        !pkg.weight.unit ||
        !pkg.numberOfBoxes
      ) {
        setError('All fields are required to enter');
        return;
      }
    }
    setLoading(true);
    const toastId = toast.loading('Loading...');
    try {
      const newPackageDimensions = packages.map((obj) => ({
        length: parseFloat(obj.dimension.length),
        height: parseFloat(obj.dimension.height),
        width: parseFloat(obj.dimension.width),
        measurementUnit: obj.dimension.unit,
        weight: parseFloat(obj.weight.noOfboxes),
        unit: obj.weight.unit,
        boxCount: parseFloat(obj.numberOfBoxes),
      }));

      const input: any = {
        subCategoryId: selectedSubCategoryId,
        productQuotePrice: parseFloat(formData.productQuotePrice),
        productId: productId,
        overallPrice: parseFloat(formData.estimatedInvoiceAmount),
        furtherNegotiationPossible:
          formData.furtherNegotiationPossible === 'Yes' ? true : false,
        estimateTime: [parseInt(formData.estimatedPreparationTime)],
        categoryId: selectedCategoryId,
        HSNCode: formData.hsnCode,
        additionalNotes: formData.additionalNotes,
        pickUpAddress: {
          zipCode: formData.zipCode,
          state: formData.state,
          country: formData.country,
          city: formData.city,
          addressLine2: formData.addressLine2,
          addressLine1: formData.addressLine1,
        },
        packageDimensions: newPackageDimensions,
      };
      const { data } = await sendForm({
        variables: {
          rfqId: id,
          input: input,
          sellerId: currentSeller,
        },
      });
      if (data?.insertOpenRFQQuote?.success === false) {
        toast.error(data?.insertOpenRFQQuote?.message);
      } else {
        toast.success(data?.insertOpenRFQQuote?.message);
      }
      setTimeout(() => {
        window.location.href = '/app/rfq';
      }, 1000);
      setLoading(false);
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err?.networkError?.result?.errors?.[0]?.message);
      console.log(err);
      setLoading(false);
    } finally {
      {
        toast.dismiss(toastId);
        setLoading(false);
      }
    }
  };

  const { data: productDetailData, loading: productInfoLoading } = useQuery(
    GET_PRODUCT_DETAILS,
    {
      variables: {
        sellerId: currentSeller,
        productId: productId,
      },
      skip: !currentSeller || !productId,
    }
  );

  const { data: categoryData } = useQuery(GET_PRODUCT_CATEGORY, {
    variables: {
      sellerId: currentSeller,
      productId: productId,
    },
    skip: !currentSeller || !productId,
  });

  const { data: subCategoryData } = useQuery(GET_PRODUCT_SUB_CATEGORIES, {
    variables: {
      sellerId: currentSeller,
      productId: productId,
    },
    skip: !currentSeller || !productId,
  });

  const { data: farmData } = useQuery(GET_FARM_DETAILS, {
    variables: {
      sellerId: currentSeller,
      productId: productId,
    },
    skip: !currentSeller,
  });

  useEffect(() => {
    if (productDetailData) {
      fetchProductInfo();
    }
  }, [productDetailData]);

  const fetchProductInfo = () => {
    setShowSpinner(true);
    try {
      const res = productDetailData?.getProductDetailsById?.data;
      if (res) {
        const matchedCategory = categoryData?.listProductCategories?.data.find(
          (item: any) => item.id === res?.productCategoryId
        );
        const matchedSubCategory =
          subCategoryData?.listProductSubCategories?.data.find(
            (item: any) => item.id === res?.productSubCategoryId
          );
        const matchedFarm = farmData?.getFarmDetails?.data.find(
          (item: any) => item.id === res?.farmId
        );
        setSelectedProduct(res?.id);
        setSelectedCategory(matchedCategory?.name);
        setSelectedSubCategory(matchedSubCategory?.name);
        setSelectedSubCategoryId(matchedSubCategory?.id);
        setSelectedCategoryId(matchedCategory?.id);
        setFormData({
          ...formData,
          product: res?.id,
          category: res?.productCategoryId,
          subCategory: res?.productSubCategoryId,
          addressLine1: matchedFarm?.location?.addressLine1,
          addressLine2: matchedFarm?.location?.addressLine2,
          country: matchedFarm?.location?.country,
          city: matchedFarm?.location?.city,
          state: matchedFarm?.location?.state,
          zipCode: matchedFarm?.location?.zipCode,
          hsnCode: res?.attributes?.hsnCode,
        });
      }
      setShowSpinner(false);
    } catch (error) {
      console.log(error);
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
    }
  };

  return (
    <section className="">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-12 col-lg-12">
            <div className="card mt-3">
              <div className="card_header">
                <Spinner show={showSpinner || productInfoLoading}>
                  <div className="profile_header">
                    <div className="d-flex align-items-center">
                      <img
                        src={backButton.src}
                        alt="close"
                        className="cursor-pointer"
                        onClick={() => router.back()}
                      />
                      <h5 className="my-3" id="exampleModalLongTitle">
                        Open RFQ
                      </h5>
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="mt-2">
                      <h3 className="mb-2 mt-4">RFQ Details</h3>

                      <div className="row">
                        <div className="col-12 col-md-6 col-lg-5">
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8"> RFQ ID</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {rfqDetails?.id ? `#${rfqDetails?.id}` : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Product Name</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {rfqDetails?.productName
                                  ? rfqDetails?.productName
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">RFQ Raised Date</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {' '}
                                {rfqDetails?.createdAt
                                  ? formatDate(rfqDetails?.createdAt)
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Qty for quote</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-1">
                                {rfqDetails?.quantity
                                  ? rfqDetails?.quantity
                                  : 'N/A'}{' '}
                                {rfqDetails?.unit}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">
                                Integrity Tracker Required
                              </p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-1">
                                {rfqDetails?.integrityTracker === false
                                  ? 'No'
                                  : rfqDetails?.integrityTracker === true
                                  ? 'Yes'
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="row">
                        <h5 className="mb-2 mt-4">Additional Notes by Buyer</h5>
                        <div className="col-md-12">
                          <p className="tit-2-a">
                            {rfqDetails?.detailRequirements}
                          </p>
                        </div>
                        {/* attachments */}
                        {attachments && attachments?.length > 0 ? (
                          <div className="rfq_attachents">
                            <p className="tit-7 ms-0">Attachments</p>
                            {attachments?.map((item, index) => (
                              <div
                                key={index}
                                className="col-lg-3 col-md-4 d-flex mt-2  col-9 cursor-pointer"
                                onClick={() => openImageInNewTab(item?.url)}
                              >
                                <div className="d-flex">
                                  {item?.type === 'type' ? (
                                    <img
                                      src={galleryBlack.src}
                                      className="rfq_images"
                                      alt="gallery"
                                    />
                                  ) : item?.type === 'pdf' ? (
                                    <img
                                      src={pdfPic.src}
                                      className="rfq_images"
                                      alt="gallery"
                                    />
                                  ) : item?.type === 'article' ? (
                                    <img
                                      src={article.src}
                                      className="rfq_images"
                                      alt="gallery"
                                    />
                                  ) : (
                                    <img
                                      src={galleryBlack.src}
                                      className="rfq_images"
                                      alt="gallery"
                                    />
                                  )}
                                </div>
                                <div className="d-flex justify-content-between">
                                  <p className="mb-0 ms-2 me-8 product_info">
                                    {item?.name}
                                  </p>
                                  <img
                                    src={download.src}
                                    className="rfq_images "
                                    alt="gallery"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          ''
                        )}
                      </div>
                      <h3 className="mb-2 mt-4">User Details</h3>
                      <div className="row">
                        <div className="col-12 col-md-6 col-lg-5">
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Full Name</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {businessDetails?.name
                                  ? businessDetails?.name
                                  : businessDetails?.fullName
                                  ? businessDetails?.fullName
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Business Name</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {businessDetails?.businessName
                                  ? businessDetails?.businessName
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Joined WorldTradeX</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {businessDetails?.createdAt
                                  ? moment(businessDetails?.createdAt).format(
                                      'YYYY'
                                    )
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="col-12 col-md-6 col-lg-5">
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Business Contact No.</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {businessDetails?.phone
                                  ? businessDetails?.phone
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Business Type</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {businessDetails?.businessType
                                  ? businessDetails?.businessType
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                          {/* static data */}
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Avg orders/year</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                {rfqDetails?.quantity
                                  ? rfqDetails?.quantity
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <Formik
                        initialValues={formData}
                        enableReinitialize
                        validationSchema={openRfqFormValidation}
                        onSubmit={onSubmit}
                      >
                        {({
                          values,
                          errors,
                          touched,
                          handleChange,
                          handleSubmit,
                        }) => (
                          <form onSubmit={handleSubmit}>
                            <h3 className="mb-2 mt-4">
                              Enter details for Quote
                            </h3>

                            <div className="row">
                              <div className="col-12 col-md-6 col-lg-5 mt-3">
                                <div className="row mb-2">
                                  <div className="col-md-12">
                                    <label className="tit-2-a">
                                      Select Product
                                    </label>
                                    <select
                                      className="form-select"
                                      aria-label="Default select example"
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          product: e.target.value,
                                        }));
                                        setProductId(e.target.value);
                                      }}
                                      name="product"
                                    >
                                      <option>Select Product</option>
                                      {productList?.map((item, index) => (
                                        <option
                                          value={item.id}
                                          key={index}
                                          selected={item.id === selectedProduct}
                                        >
                                          {item.productName
                                            ? item.productName
                                            : ''}
                                        </option>
                                      ))}
                                    </select>
                                    {errors.product && touched.product && (
                                      <p className="text-danger">
                                        {errors.product}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div className="row mb-2">
                                  <div className="col-md-12">
                                    <label className="tit-2-a">Category</label>
                                    <input
                                      type="text"
                                      id="category"
                                      className="form-control custom-input"
                                      name="category"
                                      value={selectedCategory}
                                      disabled={selectedCategory ? true : false}
                                    />
                                    {errors.category && touched.category && (
                                      <p className="text-danger">
                                        {errors.category}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div className="row mb-2">
                                  <div className="col-md-12">
                                    <label className="tit-2-a">
                                      Sub-Category
                                    </label>
                                    <input
                                      type="text"
                                      id="subCategory"
                                      className="form-control custom-input"
                                      name="subCategory"
                                      value={selectedSubCategory}
                                      disabled={
                                        selectedSubCategory ? true : false
                                      }
                                    />
                                    {errors.subCategory &&
                                      touched.subCategory && (
                                        <p className="text-danger">
                                          {errors.subCategory}
                                        </p>
                                      )}
                                  </div>
                                </div>
                                <div className="row mb-2">
                                  <div className="col-md-12">
                                    <label className="tit-2-a">
                                      Product Quote Price ($)
                                    </label>
                                    <input
                                      type="number"
                                      id="productQuotePrice"
                                      className="form-control custom-input"
                                      name="productQuotePrice"
                                      value={formData?.productQuotePrice}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          productQuotePrice: e.target.value,
                                        }));
                                      }}
                                    />
                                    {errors.productQuotePrice &&
                                      touched.productQuotePrice && (
                                        <p className="text-danger">
                                          {errors.productQuotePrice}
                                        </p>
                                      )}
                                  </div>
                                </div>
                                <div className="row mb-2">
                                  <div className="col-md-12">
                                    <label className="tit-2-a">
                                      Estimated Preparation Time (Days)
                                    </label>
                                    <input
                                      type="number"
                                      id="estimatedPreparationTime"
                                      className="form-control custom-input"
                                      name="estimatedPreparationTime"
                                      min={0}
                                      max={999}
                                      value={formData?.estimatedPreparationTime}
                                      onChange={(e) => {
                                        if (e?.target?.value?.length <= 3) {
                                          setFormData((prev: any) => ({
                                            ...prev,
                                            estimatedPreparationTime:
                                              e.target.value,
                                          }));
                                        }
                                      }}
                                      onKeyDown={(event) => {
                                        if (
                                          event.key == '.' ||
                                          event.key === '-'
                                        ) {
                                          event.preventDefault();
                                        }
                                      }}
                                    />
                                    {errors.estimatedPreparationTime &&
                                      touched.estimatedPreparationTime && (
                                        <p className="text-danger">
                                          {errors.estimatedPreparationTime}
                                        </p>
                                      )}
                                  </div>
                                </div>
                                <div className="row mb-2">
                                  <div className="col-md-12">
                                    <label className="tit-2-a">HSN Code</label>
                                    <input
                                      type={
                                        formData?.hsnCode ? 'text' : 'number'
                                      }
                                      id="hsnCode"
                                      className="form-control custom-input"
                                      name="hsnCode"
                                      value={formData?.hsnCode}
                                      disabled={
                                        formData?.hsnCode ? true : false
                                      }
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          hsnCode: e.target.value,
                                        }));
                                      }}
                                    />
                                    {errors.hsnCode && touched.hsnCode && (
                                      <p className="text-danger">
                                        {errors.hsnCode}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="row mb-2">
                                  <div className="col-md-12">
                                    <label className="tit-2-a">
                                      {' '}
                                      Overall Estimated Invoice amount ($)
                                    </label>
                                    <input
                                      type="number"
                                      id="estimatedInvoiceAmount"
                                      className="form-control custom-input"
                                      name="estimatedInvoiceAmount"
                                      value={formData?.estimatedInvoiceAmount}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          estimatedInvoiceAmount:
                                            e.target.value,
                                        }));
                                      }}
                                    />
                                    {errors.estimatedInvoiceAmount &&
                                      touched.estimatedInvoiceAmount && (
                                        <p className="text-danger">
                                          {errors.estimatedInvoiceAmount}
                                        </p>
                                      )}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <h3 className="mb-2 mt-4">Pickup Address</h3>
                            <div className="row">
                              <div className="col-12 col-md-6 col-lg-5 mt-3">
                                <div className="row mb-2">
                                  <div className="col-md-12">
                                    <input
                                      type="text"
                                      id="addressLine1"
                                      placeholder="Address Line 1"
                                      className="form-control custom-input"
                                      name="addressLine1"
                                      value={formData?.addressLine1}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          addressLine1: e.target.value,
                                        }));
                                      }}
                                    />
                                    {errors.addressLine1 &&
                                      touched.addressLine1 && (
                                        <p className="text-danger">
                                          {errors.addressLine1}
                                        </p>
                                      )}
                                    <input
                                      type="text"
                                      id="addressLine2"
                                      name="addressLine2"
                                      placeholder="Address Line 2"
                                      className="form-control custom-input mt-3"
                                      value={formData?.addressLine2}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          addressLine2: e.target.value,
                                        }));
                                      }}
                                    />
                                    {errors.addressLine2 &&
                                      touched.addressLine2 && (
                                        <p className="text-danger">
                                          {errors.addressLine2}
                                        </p>
                                      )}
                                    <input
                                      type="text"
                                      id="country"
                                      className="form-control custom-input mt-3"
                                      name="country"
                                      placeholder="Country"
                                      value={formData?.country}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          country: e.target.value,
                                        }));
                                      }}
                                    />
                                    {errors.country && touched.country && (
                                      <p className="text-danger">
                                        {errors.country}
                                      </p>
                                    )}
                                    <input
                                      type="text"
                                      id="city"
                                      name="city"
                                      placeholder="City"
                                      className="form-control custom-input mt-3"
                                      value={formData?.city}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          city: e.target.value,
                                        }));
                                      }}
                                    />
                                    {errors.city && touched.city && (
                                      <p className="text-danger">
                                        {errors.city}
                                      </p>
                                    )}
                                    <input
                                      type="text"
                                      id="state"
                                      className="form-control custom-input mt-3"
                                      name="state"
                                      placeholder="State"
                                      value={formData?.state}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          state: e.target.value,
                                        }));
                                      }}
                                    />
                                    {errors.state && touched.state && (
                                      <p className="text-danger">
                                        {errors.state}
                                      </p>
                                    )}
                                    <input
                                      type="text"
                                      id="description"
                                      className="form-control custom-input mt-3"
                                      name="description"
                                      placeholder="Zip Code"
                                      value={formData?.zipCode}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          zipCode: e.target.value,
                                        }));
                                      }}
                                    />
                                    {errors.zipCode && touched.zipCode && (
                                      <p className="text-danger">
                                        {errors.zipCode}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="row">
                              <div className="col-12 col-md-12 col-lg-12 mt-3">
                                <div className="row mb-2">
                                  <div className="">
                                    <h5 className="mt-5">
                                      Package dimension/weight
                                    </h5>
                                    {packages.map((packageItem, index) => (
                                      <>
                                        <div className="row align-items-center mb-3 dimensions_section position-relative">
                                          <div className="col-md-6">
                                            <label
                                              htmlFor="dimension"
                                              className="py-2"
                                            >
                                              Dimension (L x W x H Per Box)
                                            </label>
                                            <div className="d-flex ">
                                              <div className="d-flex align-items-center input-group me-1">
                                                <label
                                                  htmlFor="length"
                                                  className="me-2"
                                                >
                                                  L
                                                </label>
                                                <input
                                                  type="number"
                                                  id="length"
                                                  className="form-control "
                                                  placeholder="L"
                                                  min={0}
                                                  step={1}
                                                  value={
                                                    packageItem.dimension.length
                                                  }
                                                  onKeyDown={(event) => {
                                                    if (
                                                      event.key == '.' ||
                                                      event.key === '-'
                                                    ) {
                                                      event.preventDefault();
                                                    }
                                                  }}
                                                  onChange={(e) =>
                                                    handleDimensionChange(
                                                      index,
                                                      'length',
                                                      e.target.value
                                                    )
                                                  }
                                                />
                                              </div>
                                              <div className="d-flex align-items-center input-group me-1">
                                                <label
                                                  htmlFor="width"
                                                  className="me-2"
                                                >
                                                  W
                                                </label>
                                                <input
                                                  type="number"
                                                  id="width"
                                                  className="form-control"
                                                  min={0}
                                                  step={1}
                                                  placeholder="W"
                                                  onKeyDown={(event) => {
                                                    if (
                                                      event.key == '.' ||
                                                      event.key === '-'
                                                    ) {
                                                      event.preventDefault();
                                                    }
                                                  }}
                                                  onChange={(e) =>
                                                    handleDimensionChange(
                                                      index,
                                                      'width',
                                                      e.target.value
                                                    )
                                                  }
                                                />
                                              </div>
                                              <div className="d-flex align-items-center input-group me-1">
                                                <label
                                                  htmlFor="height"
                                                  className="me-2"
                                                >
                                                  H
                                                </label>
                                                <input
                                                  type="number"
                                                  id="height"
                                                  className="form-control"
                                                  placeholder="H"
                                                  min={0}
                                                  step={1}
                                                  onKeyDown={(event) => {
                                                    if (
                                                      event.key == '.' ||
                                                      event.key === '-'
                                                    ) {
                                                      event.preventDefault();
                                                    }
                                                  }}
                                                  onChange={(e) =>
                                                    handleDimensionChange(
                                                      index,
                                                      'height',
                                                      e.target.value
                                                    )
                                                  }
                                                />
                                              </div>
                                              <select
                                                className="input-group-text dropdown_small_screen"
                                                id="lengthUnit"
                                                onChange={(e) =>
                                                  handleDimensionChange(
                                                    index,
                                                    'unit',
                                                    e.target.value
                                                  )
                                                }
                                              >
                                                <option
                                                  value=""
                                                  className="text-start"
                                                >
                                                  Select
                                                </option>
                                                <option
                                                  value="cm"
                                                  className="text-start"
                                                >
                                                  CM
                                                </option>
                                                <option
                                                  value="in"
                                                  className="text-start"
                                                >
                                                  IN
                                                </option>
                                              </select>
                                            </div>
                                          </div>
                                          <div className="col-md-5 d-flex justify-items-evenly">
                                            <div className="col-lg-6 mb-md-0 mb-2 d-flex flex-column justify-content-between  text-start me-2">
                                              <label
                                                htmlFor="weight-div"
                                                className="py-2"
                                              >
                                                Weight (Per Box)
                                              </label>
                                              <div
                                                id="weight-div"
                                                className="d-flex flex-row"
                                              >
                                                <input
                                                  type="number"
                                                  id="weight"
                                                  min={0}
                                                  className="form-control me-2 w-50"
                                                  placeholder=""
                                                  value={
                                                    packageItem.weight.noOfboxes
                                                  }
                                                  onChange={(e) =>
                                                    handleWeightChange(
                                                      index,
                                                      'noOfboxes',
                                                      e.target.value
                                                    )
                                                  }
                                                  onKeyDown={(event) => {
                                                    if (
                                                      event.key == '.' ||
                                                      event.key === '-'
                                                    ) {
                                                      event.preventDefault();
                                                    }
                                                  }}
                                                />
                                                <select
                                                  className="input-group-text dropdown_small_screen"
                                                  id="weightUnit"
                                                  value={
                                                    packageItem.weight.unit
                                                  }
                                                  onChange={(e) =>
                                                    handleWeightChange(
                                                      index,
                                                      'unit',
                                                      e.target.value
                                                    )
                                                  }
                                                >
                                                  <option
                                                    value=""
                                                    className="text-start"
                                                  >
                                                    Select
                                                  </option>
                                                  <option
                                                    value="kg"
                                                    className="text-start"
                                                  >
                                                    KG
                                                  </option>
                                                  <option
                                                    value="lbs"
                                                    className="text-start"
                                                  >
                                                    LBS
                                                  </option>
                                                </select>
                                              </div>
                                            </div>

                                            {/* # No. of Boxes */}
                                            <div className="col-lg-6">
                                              <label
                                                htmlFor="boxes"
                                                className="py-2"
                                              >
                                                # No. of Boxes
                                              </label>
                                              <input
                                                type="number"
                                                id="boxes"
                                                className="form-control"
                                                step="1"
                                                min="1"
                                                value={
                                                  packageItem.numberOfBoxes
                                                }
                                                onKeyDown={(event) => {
                                                  if (
                                                    event.key == '.' ||
                                                    event.key === '-'
                                                  ) {
                                                    event.preventDefault();
                                                  }
                                                }}
                                                onChange={(e) =>
                                                  handleNumberOfBoxesChange(
                                                    index,
                                                    e.target.value
                                                  )
                                                }
                                              />
                                            </div>
                                          </div>
                                          {/* Put delete and other icon here...  */}
                                          {/* This one is for smaller devices... */}
                                          <div className="col-md-1 d-flex position-absolute d-md-none top-0 end-0 justify-content-end">
                                            <img
                                              src={trash.src}
                                              onClick={() =>
                                                removePackage(index)
                                              }
                                              className="cursor-pointer"
                                            />
                                          </div>
                                          {/* This one is for bigger screens... */}
                                          <div className="col-md-1 mt-8 d-none d-md-flex align-items-start justify-content-start p-0 m-0">
                                            <img
                                              src={trash.src}
                                              alt="del icon"
                                              onClick={() =>
                                                removePackage(index)
                                              }
                                              className="cursor-pointer"
                                            />
                                          </div>
                                        </div>
                                      </>
                                    ))}
                                    <div
                                      className="col-3 d-flex my-4 tit-11 cursor-pointer package_container"
                                      onClick={() => addPackage()}
                                    >
                                      <i className="bi bi-plus mx-2 add_package_icon"></i>
                                      <p className="mb-0 mt-1">
                                        {' '}
                                        Add another package
                                      </p>
                                    </div>
                                  </div>
                                  {error && (
                                    <p className="text-danger">{error}</p>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="row">
                              <h5 className="mb-2 mt-4">Additional Notes</h5>
                              <div className="col-md-12">
                                <div className="notes_descp">
                                  <textarea
                                    className="form-control description"
                                    name="additionalNotes"
                                    value={formData?.additionalNotes}
                                    onChange={(e) => {
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        additionalNotes: e.target.value,
                                      }));
                                    }}
                                  ></textarea>
                                  {errors.additionalNotes &&
                                    touched.additionalNotes && (
                                      <p className="text-danger">
                                        {errors.additionalNotes}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="row">
                              <h5 className="mb-2 mt-4">
                                {' '}
                                Further Negotiation Possible
                              </h5>
                              <div className="col-12">
                                <div className="col-md-3 mt-3">
                                  <label>
                                    <input
                                      type="radio"
                                      value="Yes"
                                      checked={
                                        formData.furtherNegotiationPossible ===
                                        'Yes'
                                      }
                                      onChange={handleFurtherNegotiationChange}
                                      className="mx-1"
                                      name="furtherNegotiationPossible"
                                    />
                                    Yes
                                  </label>
                                  <label className="ms-10">
                                    <input
                                      type="radio"
                                      value="No"
                                      name="furtherNegotiationPossible"
                                      checked={
                                        formData.furtherNegotiationPossible ===
                                        'No'
                                      }
                                      onChange={handleFurtherNegotiationChange}
                                      className="mx-1"
                                    />
                                    No
                                  </label>
                                </div>
                                {errors.furtherNegotiationPossible &&
                                  touched.furtherNegotiationPossible && (
                                    <p className="text-danger">
                                      {errors.furtherNegotiationPossible}
                                    </p>
                                  )}
                              </div>
                            </div>

                            <div className="row mt-8 mb-15 submit_quote_btn">
                              <div className="col-12 col-12 p-0">
                                <button
                                  className="btn btn-submit"
                                  disabled={loading}
                                  type="submit"
                                >
                                  {!loading ? (
                                    'Submit Quote'
                                  ) : (
                                    <>
                                      <span
                                        className="spinner-border spinner-border-sm loader-btn"
                                        role="status"
                                        aria-hidden="true"
                                      ></span>
                                      <span className="sr-only">
                                        Loading...
                                      </span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </form>
                        )}
                      </Formik>
                    </div>
                  </div>
                </Spinner>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RfqOpenSendQuote;
