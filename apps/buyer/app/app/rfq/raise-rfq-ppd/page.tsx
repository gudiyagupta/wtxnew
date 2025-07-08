'use client';
import dynamic from 'next/dynamic';
import { Formik } from 'formik';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import trash from '../../../../assets/trash.png';
import * as yup from 'yup';
import DatePicker from 'react-datepicker';
import { useMutation, useQuery } from '@apollo/client';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import ToolTip from '../../../../components/tooltip';
import datepickerImage from '../../../../assets/datepicker.png';
import { RAISE_RFQ_PPD } from '../../../../graphql/mutation';
import { GET_PROFILE_INFO, GET_RFQ_PPD_QUOTE_DETAIL } from 'apps/buyer/graphql/queries';
import { Spinner } from '@wtx/shared/ui';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';
import { BUYER_RFQPPD_RAISEDPPDRFQ } from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import RecommendedDimensions from 'apps/buyer/components/RecommendedDimensions';
import { getKycStatus } from 'apps/buyer/utils/functions';
import AddressModal from 'apps/buyer/components/integrityTracker/addressModal';
import Tooltip from 'apps/buyer/components/tooltip/DynamicTooltip';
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

const DynamicBundledEditor = dynamic(
  () => import('../../../../components/text-editor/variant'),
  {
    ssr: false,
  }
);

const RaiseRFQ = () => {
  const router = useRouter();
  const [createRaiseRfqPpd] = useMutation(RAISE_RFQ_PPD);
  const [isLoading, setIsLoading] = useState<any>(false);
  const [buyerId, setBuyerId] = useState('');
  const [files, setFiles] = useState<any>([]);
  const [edit, setEdit] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);
  const [Notes, setNotes] = useState('');
  const [showAddressPopUp, setShowAddressPopup] = useState(false);
  const searchParams = useSearchParams();
  const Id = searchParams.get('id');
  const { loading: detailsLoader, data } = useQuery(GET_RFQ_PPD_QUOTE_DETAIL, {
    variables: {
      input: {
        rfqId: Id,
      },
    },
    skip: !Id, // Skip the query if Id is not present
  });
  const Rfq_Ppd_Quote_Detail = data?.getPPDRFQDetails?.data;
  const getBuyerID = () => {
    const userID = window.localStorage.getItem('userId') || '';
    setBuyerId(userID);
  };
  const { data: profileData } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
  });
  const buyerData = profileData?.getBuyer?.data;
  useEffect(() => {
    getBuyerID();
  }, []);
  console.log('RaisedPPDDetails', Rfq_Ppd_Quote_Detail);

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

  const [initialValues, setInitialValues] = useState({
    expectedPrice: '',
    attachments: files,
    estimateTime: '',
    expiryDate: '',
    productName: '',
    quantity: '',
    unit: '',
  });
  useEffect(() => {
    if (Id && Rfq_Ppd_Quote_Detail?.productName) {
      setInitialValues((prev) => ({
        ...prev,
        productName: Rfq_Ppd_Quote_Detail?.productName || '',
        quantity: Rfq_Ppd_Quote_Detail?.quantity || '',
        unit: Rfq_Ppd_Quote_Detail?.unit || '',
        expiryDate: Rfq_Ppd_Quote_Detail?.expiryDate || '',
        estimateTime: Rfq_Ppd_Quote_Detail?.estimateTime || '',
        attachments: Rfq_Ppd_Quote_Detail?.attachments || [],
        expectedPrice: Rfq_Ppd_Quote_Detail?.expectedPrice || '',
      }));
      setNotes(Rfq_Ppd_Quote_Detail?.additionalNotes);
      const formattedData = Rfq_Ppd_Quote_Detail?.packageDimensions?.map(
        (item: any, index: any) => ({
          id: index + 1,

          dimension: {
            length: item?.length,
            width: item?.width,
            height: item?.height,
            unit: item?.measurementUnit,
          },
          weight: { noOfboxes: item?.weight, unit: item?.unit },
          numberOfBoxes: item?.boxCount,
        })
      );
      setPackages(formattedData);
      setEdit(true);
    }
  }, [Rfq_Ppd_Quote_Detail, Id]);
  const rfqValidation = yup.object({
    productName: yup
      .string()
      .trim()
      .required('Product Name is a required field')
      .max(150, 'Product Name must not exceed 150 characters')
      .matches(
        /^[^!$?_{}^¬¦]*$/,
        'Special characters like !, $, ?, etc., are not allowed in product names.'
      ),
    quantity: yup.string().trim().required('Quantity is a required field'),
    unit: yup.string().trim().required('Unit is a required field'),
    expectedPrice: yup
      .string()
      .trim()
      .required('Expected Price  is a required field'),
    estimateTime: yup
      .string()
      .trim()
      .required('Expected Delivery Time  is a required field'),
    expiryDate: yup.string().trim().required('Expiry Date is a required field'),
  });
  useEffect(() => {
    if (buyerData && getKycStatus(buyerData.kyc)) {
      setShowAddressPopup(true);
    }
  }, [buyerData]);
  // Create Raise Rfq PPD api call
  const handleSubmit = async (values: any) => {
    if (getKycStatus(buyerData?.kyc)) {
      setShowAddressPopup(true);
      return;
    }
    setLoading(true);
    const {
      expectedPrice,
      estimateTime,
      expiryDate,
      productName,
      quantity,
      unit,
    } = values;
    const newPackageDimensions = packages.map((obj) => ({
      length: parseFloat(obj.dimension.length),
      height: parseFloat(obj.dimension.height),
      width: parseFloat(obj.dimension.width),
      measurementUnit: obj.dimension.unit,
      weight: parseFloat(obj.weight.noOfboxes),
      unit: obj.weight.unit,
      boxCount: parseFloat(obj.numberOfBoxes),
    }));
    const body = {
      additionalNotes: Notes,
      attachments: files,
      estimateTime: estimateTime,
      expectedPrice: expectedPrice,
      expiryDate: expiryDate,
      packageDimensions: newPackageDimensions,
      productName: productName,
      quantity: quantity,
      unit: unit,
    };
    try {
      const { data } = await createRaiseRfqPpd({
        variables: {
          input: body,
        },
      });
      trackMixpanelEvent(BUYER_RFQPPD_RAISEDPPDRFQ, {
        status: data?.raiseRFQPPD?.success
      })
      if (data?.raiseRFQPPD?.success) {
        toast.success(data?.raiseRFQPPD?.message);
        window.location.href = '/app/rfq';
      } else {
        if (!data?.raiseRFQPPD?.success) {
          toast.error(data?.raiseRFQPPD?.message);
        }
      }
      setLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any
  ) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf', 'video/mp4'];
    const maxFileSize = 10 * 1024 * 1024; // 10MB
    const maxFiles = 6;

    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size === 0) {
        toast.error('The selected file is empty. Please upload a valid file.');
        return;
      }

      if (file.size > maxFileSize) {
        toast.error('One or more files exceed the 10 MB size limit. Please upload smaller files.');
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        toast.error('Unsupported file type detected. Only .jpg, .jpeg, .png, .pdf, and .mp4 files are allowed.');
        return;
      }

      if (values.attachments.length >= maxFiles) {
        toast.error('You can upload a maximum of 6 files.');
        return;
      }

      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);

        const fileExt = file.name.split('.').pop();
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${fileExt}`,
          file,
          { contentType: file.type }
        );

        const url = await Storage.get(result.key, { level: 'public' });
        const cleanUrl = url.split('?')[0];

        const newAttachments = structuredClone(values?.attachments || []);
        const newFile: any = {
          id: result.key,
          name: result.key,
          type: file.type.split('/')[0],
          url: cleanUrl,
        };

        newAttachments.push(newFile);
        setFiles(newAttachments);
        setFieldValue('attachments', newAttachments);
        toast.success('Uploaded');
      } catch (error) {
        toast.error('File upload failed. Please check your file format and size, then try again.');
      } finally {
        setIsLoading(false);
        toast.dismiss(toastId);
      }
    }
  };

  return (
    <Spinner show={detailsLoader}>
      <div className="table-tabs rounded rf-det-container position-relative mt-2">
        <div className="d-flex justify-content-between detail-top-box2 ms-2">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">PPD Request for Quotation</h5>
          </div>
        </div>
        <Formik
          initialValues={initialValues}
          validationSchema={rfqValidation}
          enableReinitialize
          onSubmit={(values) => {
            handleSubmit(values);
          }}
          validateOnChange={true}
          validateOnBlur={true}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleSubmit,
            setFieldValue,
          }:
            any) => (
            <>
              <form onSubmit={handleSubmit} className="p-2">
                <div className="container m-0 p-0">
                  <div className="row">
                    <div className="col-12 col-lg-8 col-xl-6">
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Product Name
                          </span>
                          <span className="form-label-required">*</span>
                        </label>
                        <input
                          type="text"
                          id="productName"
                          placeholder="Enter Product Name"
                          className="form-control custom-input"
                          name="productName"
                          onChange={(e) => {
                            setFieldValue('productName', e.target.value);
                            setInitialValues((prev: any) => ({
                              ...prev,
                              productName: e.target.value,
                            }));
                          }}
                          onBlur={handleChange}
                          value={values.productName}
                          disabled={edit}
                        />
                        {/* Inline Error Message */}
                        {errors.productName && (
                          <p className="text-danger">{errors.productName}</p>
                        )}

                        {/* Soft Warning (only if no error) */}
                        {!errors.productName &&
                          values.productName.length > 80 &&
                          values.productName.length <= 150 && (
                            <p className="text-warning">
                              For better visibility on mobile, use under 80 characters.
                            </p>
                          )}
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Source Quantity
                          </span>
                          <span className="form-label-required">*</span>
                        </label>
                        <div className="row">
                          <div className="col-6">
                            <input
                              id="quantity"
                              className="form-control custom-input  me-2"
                              name="quantity"
                              placeholder="Enter Source Quantity"
                              type="number"
                              value={values.quantity}
                              min="1"
                              max="9999999999"
                              step="1"
                              onChange={(e) => {
                                const inputValue = e.target.value;
                                // Check if the input is not negative
                                if (
                                  inputValue === '' ||
                                  (parseInt(inputValue) >= 1 &&
                                    parseInt(inputValue) <= 9999999999)
                                ) {
                                  setFieldValue('quantity', inputValue);

                                  setInitialValues((prev: any) => ({
                                    ...prev,
                                    quantity: inputValue,
                                  }));
                                }
                              }}
                              onKeyDown={(event) => {
                                if (event.key == '.' || event.key === '-') {
                                  event.preventDefault();
                                }
                              }}
                              disabled={edit}
                            />

                            {errors.quantity &&
                              touched.quantity &&
                              errors.quantity && (
                                <p className="text-danger">
                                  {errors?.quantity}
                                </p>
                              )}
                          </div>
                          <div className="col-6">
                            <div className="custom-select-dropdown ">
                              <select
                                className="form-control"
                                name="unit"
                                onChange={(e) => {
                                  setInitialValues((prev: any) => ({
                                    ...prev,
                                    unit: e.target.value,
                                  }));
                                }}
                                value={values.unit}
                                disabled={edit}
                              >
                                {' '}
                                <option disabled value="">
                                  Select Type
                                </option>
                                <option value="tons">Tons</option>
                                <option value="kilograms">Kilograms</option>
                                <option value="meters">Meters</option>
                                <option value="units">Units</option>
                                <option value="litres">Litres</option>
                              </select>
                              {errors.unit && touched.unit && errors.unit && (
                                <p className="text-danger">{errors?.unit}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mb-3 mt-2 add-raise-details">
                  <div className="d-flex align-items-center">
                    <label
                      htmlFor="textarea-input"
                      className="form-big-label me-2"
                    >
                      Additional notes
                    </label>
                    <ToolTip text="aaa">
                      <div>
                        <span className="form-label-custom me-2 fw-bold">
                          Make sure you include:
                        </span>
                        <ul>
                          <li>
                            <span className="form-label-custom me-2">
                              Packaging Requirements Size (in terms of shape
                              dimensions) Count (how many packs required)
                            </span>
                          </li>
                          <li>
                            <span className="form-label-custom me-2">
                              Upload Required Assets (logos, designs etc)
                            </span>
                          </li>
                          <li>
                            <span className="form-label-custom me-2">
                              How many packs/boxes to be delivered to which
                              location (important!)
                            </span>
                          </li>
                        </ul>
                      </div>
                    </ToolTip>
                  </div>

                  <div className="mt-0">
                    <DynamicBundledEditor
                      defaultContent={Rfq_Ppd_Quote_Detail?.additionalNotes}
                      setFieldValue={setFieldValue}
                      setNotes={setNotes}
                    />
                  </div>
                  <div className="mb-3">
                    <label
                      htmlFor="textarea-input"
                      className="form-label-custom"
                    >
                      Attachments
                    </label>
                    <p className="text-danger font-size-14">
                      Max file size: 10 MB. Types supported: .jpg, .jpeg, .png, .pdf, .mp4. Maximum of 6 files can be uploaded.
                    </p>
                    <label
                      htmlFor={'idx_reg'}
                      // style={{ cursor: 'pointer' }}
                      className="bg-white d-block w-100"
                    ></label>
                    <div>
                      <input
                        id={'idx_reg'}
                        type="file"
                        disabled={isLoading || edit}
                        style={{ display: 'none' }}
                        accept=".png, .jpeg, .pdf, .jpg, .mp4 "
                        onChange={(e) =>
                          handleUploadDocx(e, values, setFieldValue)
                        }
                      />
                      <>
                        <label
                          htmlFor={'idx_reg'}
                          style={{
                            height: 60,
                            width: 60,
                            borderRadius: '50%',
                            boxShadow: '0px 4px 4px 0px #00000012',
                            border: '1px solid #00000012',
                            cursor: 'pointer',
                          }}
                          className="bg-white d-flex justify-content-center align-items-center"
                        >
                          <strong>
                            <i className="fs-5 bi bi-upload" />{' '}
                          </strong>
                        </label>
                        <label className="bg-white d-block">
                          <p className="upload-text ms-2">Upload</p>
                        </label>
                      </>
                      <div className="d-flex flex-row gap-4 cursor-pointer flex-wrap">
                        {values?.attachments?.map((media: any, i: any) => (
                          <div key={i} className="mb-6">
                            {media?.type === 'image' ? (
                              <div className="position-relative ">
                                <a href={media?.url} target="_blank">
                                  <img
                                    alt="docx"
                                    src={media?.url}
                                    height={100}
                                    width={100}
                                    style={{
                                      cursor: 'pointer',
                                      objectFit: 'cover',
                                      borderRadius: 7,
                                    }}
                                  />
                                </a>
                                <i
                                  className="bi bi-x-circle-fill p-1 bg-white rounded position-absolute top-0 end-0 cursor-pointer"
                                  onClick={() => {
                                    const updatedMedias =
                                      values?.attachments?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );

                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                ></i>
                              </div>
                            ) : media?.type === 'video' ? (
                              <div className="h-100 position-relative image-container1 d-flex rfq-details2">
                                <div className="d-block">
                                  <a
                                    href={media?.url}
                                    target="_blank"
                                    className="d-flex gap-2 mx-2 rounded-2 text-dark  overflow-auto "
                                    key={i}
                                  >
                                    <video
                                      autoPlay
                                      muted
                                      loop
                                      className="d-block object-fit-contain w-auto company_profile_images"
                                      height={100}
                                      style={{
                                        cursor: 'pointer',
                                        borderRadius: 7,
                                      }}
                                    >
                                      <source
                                        src={media?.url}
                                        type="video/mp4"
                                      />
                                    </video>
                                  </a>
                                  <i
                                    className="bi bi-x-circle-fill p-1 bg-white rounded position-absolute top-0 end-0 cursor-pointer"
                                    onClick={() => {
                                      const updatedMedias =
                                        values?.attachments?.filter(
                                          (item: any, ind: any) => ind !== i
                                        );

                                      setFiles(updatedMedias);
                                      setFieldValue(
                                        'attachments',
                                        updatedMedias
                                      );
                                    }}
                                  ></i>
                                </div>
                              </div>
                            ) : (
                              <div className="position-relative ">
                                <a href={media?.url} target="_blank">
                                  <img
                                    alt="docx"
                                    src={
                                      'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                                    }
                                    height={100}
                                    width={100}
                                    style={{
                                      cursor: 'pointer',
                                      objectFit: 'contain',
                                      borderRadius: 7,
                                    }}
                                  />
                                </a>
                                <i
                                  className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                  onClick={() => {
                                    const updatedMedias =
                                      values?.attachments?.filter(
                                        (item: any, ind: any) => ind !== i
                                      );
                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                ></i>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="row">
                  <div className="col-12 col-md-12 col-lg-12 mt-3">
                    <div className="row mb-2">
                      <div className="">
                        <h5 className="mt-5">
                          Packaging Requirements{' '}
                          <span className="text-danger">*</span>
                          <Tooltip>
                            <RecommendedDimensions />
                          </Tooltip>
                        </h5>
                        {packages.map((packageItem, index) => (
                          <>
                            <div className="row align-items-center mb-3 dimensions_section position-relative">
                              <div className="col-md-6">
                                <label htmlFor="dimension" className="py-2">
                                  Dimension (L x W x H Per Box)
                                </label>
                                <div className="d-flex ">
                                  <div className="d-flex align-items-center input-group me-1">
                                    <label htmlFor="length" className="me-2">
                                      Length
                                    </label>
                                    <input
                                      type="number"
                                      id="length"
                                      className="form-control "
                                      placeholder="Length"
                                      min={1}
                                      step={1}
                                      disabled={edit}
                                      value={packageItem.dimension.length}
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
                                    <label htmlFor="width" className="me-2">
                                      Width
                                    </label>
                                    <input
                                      type="number"
                                      id="width"
                                      className="form-control"
                                      placeholder="Width"
                                      min={1}
                                      disabled={edit}
                                      value={packageItem.dimension.width}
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
                                    <label htmlFor="height" className="me-2">
                                      Height
                                    </label>
                                    <input
                                      type="number"
                                      id="height"
                                      className="form-control"
                                      placeholder="Height"
                                      min={1}
                                      step={1}
                                      disabled={edit}
                                      value={packageItem.dimension.height}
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
                                    className="input-group-text dropdown_small_screen text-start"
                                    id="lengthUnit"
                                    value={packageItem.dimension.unit}
                                    disabled={edit}
                                    onChange={(e) =>
                                      handleDimensionChange(
                                        index,
                                        'unit',
                                        e.target.value
                                      )
                                    }
                                  >
                                    <option value="">Select</option>
                                    <option value="centimeter">CM</option>
                                    <option value="inch">INCH</option>
                                  </select>
                                </div>
                              </div>
                              <div className="col-md-5 d-flex justify-items-evenly">
                                <div className="col-lg-6 mb-md-0 mb-2 d-flex flex-column justify-content-between  text-start me-2">
                                  <label htmlFor="weight-div" className="py-2">
                                    Weight (Per Box)
                                  </label>
                                  <div
                                    id="weight-div"
                                    className="d-flex flex-row"
                                  >
                                    <input
                                      type="number"
                                      id="weight"
                                      disabled={edit}
                                      min={1}
                                      step={1}
                                      className="form-control me-2 w-50"
                                      placeholder=""
                                      value={packageItem.weight.noOfboxes}
                                      onChange={(e) =>
                                        handleWeightChange(
                                          index,
                                          'noOfboxes',
                                          e.target.value
                                        )
                                      }
                                    />
                                    <select
                                      className="input-group-text dropdown_small_screen text-start"
                                      id="weightUnit"
                                      value={packageItem.weight.unit}
                                      disabled={edit}
                                      onChange={(e) =>
                                        handleWeightChange(
                                          index,
                                          'unit',
                                          e.target.value
                                        )
                                      }
                                    >
                                      <option value="">Select</option>
                                      <option value="ounce">OUNCE</option>
                                      <option value="pound">POUND</option>
                                      <option value="gram">GRAM</option>
                                      <option value="kilogram">KG</option>
                                    </select>
                                  </div>
                                </div>
                                <div className="col-lg-6">
                                  <label htmlFor="boxes" className="py-2">
                                    Number of Boxes
                                  </label>
                                  <input
                                    type="number"
                                    id="boxes"
                                    className="form-control"
                                    min={1}
                                    step={1}
                                    disabled={edit}
                                    value={packageItem.numberOfBoxes}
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
                              {!edit && (
                                <div className="col-md-1 d-flex position-absolute d-md-none top-0 end-0 justify-content-end">
                                  <img
                                    src={trash.src}
                                    onClick={() => removePackage(index)}
                                    className="cursor-pointer"
                                  />
                                </div>
                              )}

                              {/* This one is for bigger screens... */}
                              {!edit && (
                                <div className="col-md-1 mt-8 d-none d-md-flex align-items-start justify-content-start p-0 m-0">
                                  <img
                                    src={trash.src}
                                    alt="del icon"
                                    onClick={() => removePackage(index)}
                                    className="cursor-pointer"
                                  />
                                </div>
                              )}
                            </div>
                          </>
                        ))}
                        {!edit && (
                          <div
                            className="col-3 d-flex my-4 tit-11 cursor-pointer package_container"
                            onClick={() => addPackage()}
                          >
                            <i className="bi bi-plus mx-2 add_package_icon"></i>
                            <p className="mb-0 mt-1"> Add another package</p>
                          </div>
                        )}
                      </div>
                      {/* {error && <p className="text-danger">{error}</p>} */}
                    </div>
                  </div>
                </div>
                <div className="container m-0 p-0 mt-2">
                  <div className="row">
                    <div className="col-12 col-lg-8 col-xl-5">
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Expected Price ($)
                          </span>
                          <span className="form-label-required">*</span>
                        </label>
                        <input
                          type="number"
                          id="expected_price"
                          className="form-control custom-input"
                          name="expectedPrice"
                          disabled={edit}
                          // onChange={handleChange}
                          value={values.expectedPrice}
                          onChange={(e) => {
                            let inputValue = e.target.value;
                            // Remove any non-numeric characters except period
                            inputValue = inputValue.replace(/[^0-9.]/g, '');
                            // Check if there is more than one decimal point
                            const decimalCount =
                              inputValue.split('.').length - 1;
                            if (decimalCount <= 1) {
                              // Check if there are more than two digits after the decimal point
                              const decimalIndex = inputValue.indexOf('.');
                              if (
                                decimalIndex !== -1 &&
                                inputValue.substring(decimalIndex + 1).length >
                                2
                              ) {
                                // If there are more than two digits, truncate the input
                                inputValue = inputValue.substring(
                                  0,
                                  decimalIndex + 3
                                );
                              }
                              setInitialValues((prev: any) => ({
                                ...prev,
                                attachments: files,
                                expectedPrice: Number(inputValue),
                              }));
                            }
                          }}
                        />
                        {errors.expectedPrice &&
                          touched.expectedPrice &&
                          errors.expectedPrice && (
                            <p className="text-danger">
                              {errors?.expectedPrice}
                            </p>
                          )}
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Expected Delivery Time (Days)
                          </span>
                          <span className="form-label-required">*</span>
                        </label>
                        <input
                          type="number"
                          id="expected_delivery_time"
                          className="form-control custom-input"
                          name="estimateTime"
                          value={values.estimateTime}
                          disabled={edit}
                          min={0}
                          max={999}
                          step={1}
                          onChange={(e) => {
                            if (e?.target?.value?.length <= 3) {
                              setInitialValues((prev: any) => ({
                                ...prev,
                                attachments: files,
                                estimateTime: Number(e.target.value),
                              }));
                            }
                          }}
                          onKeyDown={(event) => {
                            if (event.key == '.' || event.key === '-') {
                              event.preventDefault();
                            }
                          }}
                          onWheel={(e) => e.currentTarget.blur()}
                        />
                        {errors.estimateTime &&
                          touched.estimateTime &&
                          errors.estimateTime && (
                            <p className="text-danger">
                              {errors?.estimateTime}
                            </p>
                          )}
                      </div>
                      <div className="mb-3 add-vehicle">
                        <label className="form-label" htmlFor="email">
                          <span className="form-label-custom">
                            RFQ Expiry Date
                          </span>
                          <span className="form-label-required">*</span>
                        </label>
                        <div className="w-100">
                          <label className="w-100">
                            <DatePicker
                              showIcon
                              showTimeSelect
                              timeIntervals={15}
                              disabled={edit}
                              minDate={new Date()}
                              filterTime={(time) => {
                                const now = new Date();
                                const selectedDate = new Date(time);

                                const isToday =
                                  selectedDate.toDateString() ===
                                  now.toDateString();

                                // If today, allow only future times
                                if (isToday) {
                                  return selectedDate.getTime() > now.getTime();
                                }

                                // If not today, allow all times
                                return true;
                              }}
                              timeFormat="HH:mm:ss"
                              autoComplete="off"
                              // minDate=}
                              name="expiryDate"
                              dateFormat="MM/dd/yyyy HH:mm"
                              icon={
                                <img
                                  src={datepickerImage.src}
                                  alt="datepicker"
                                  className="cursor-pointer"
                                />
                              }
                              selected={
                                values.expiryDate
                                  ? new Date(values.expiryDate)
                                  : null
                              } // Set selected prop to value in Formik's state
                              onChange={(date: any) => {
                                const now = new Date();

                                const selected = new Date(date);

                                // If selected date is today and time is in the past, adjust to now
                                const isToday =
                                  date.toDateString() === now.toDateString();
                                if (
                                  isToday &&
                                  selected.getTime() <= now.getTime()
                                ) {
                                  date = new Date(now.getTime()); // Or add 5 mins if needed
                                } else if (!isToday) {
                                  // Optional: Reset time to 00:00:00 for future dates
                                  selected.setHours(0, 0, 0, 0);
                                  date = selected;
                                }

                                setInitialValues((prev: any) => ({
                                  ...prev,
                                  expiryDate: date,
                                }));
                                setFieldValue('expiryDate', date);
                              }}
                            />
                            {errors.expiryDate &&
                              touched.expiryDate &&
                              errors.expiryDate && (
                                <p className="text-danger">
                                  {errors?.expiryDate}
                                </p>
                              )}
                          </label>
                        </div>
                      </div>

                      <div className="mt-5">
                        <button
                          className={`btn-filled ${edit ? 'cursor-not' : ''}`}
                          type="submit"
                          disabled={loading || edit}
                        >
                          {!loading ? (
                            'Raise RFQ to PPD'
                          ) : (
                            <>
                              <span
                                className="spinner-border spinner-border-sm loader-btn"
                                role="status"
                                aria-hidden="true"
                              ></span>
                              <span className="sr-only"> Loading...</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>

              {showAddressPopUp && (
                <AddressModal
                  onClose={() => setShowAddressPopup(false)}
                  buyerData={buyerData}
                />
              )}
            </>
          )}
        </Formik>
      </div>
    </Spinner>
  );
};

export default RaiseRFQ;
