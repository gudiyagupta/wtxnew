'use client';
import dynamic from 'next/dynamic';
import { Formik } from 'formik';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import trash from '../../../../assets/trash.png';
import DatePicker from 'react-datepicker';
import { useMutation, useQuery } from '@apollo/client';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import ToolTip from '../../../../components/tooltip';
import datepickerImage from '../../../../assets/datepicker.png';
import dropdown from '../../../../assets/dropdown.png';
import { RAISE_RFQ_TRANSX } from '../../../../graphql/mutation';
import {
  GET_ORDERS,
  GET_RFQ_PPD_QUOTE_DETAIL,
} from 'apps/buyer/graphql/queries';
import { Spinner } from '@wtx/shared/ui';
import IntegrityTracker from 'apps/buyer/components/integrityTracker/tracker';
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
  const [createTransxRFQ] = useMutation(RAISE_RFQ_TRANSX);
  const [isLoading, setIsLoading] = useState<any>(false);
  const [files, setFiles] = useState<any>([]);
  const [openTracker, setOpenTracker] = useState(false);
  const [orderFIlter, SetOrderFilter] = useState<any>({
    asc: false,
    orderStatus: 'OPEN',
    poType: 'Ppd',
  });
  const [edit, setEdit] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);
  const [Notes, setNotes] = useState('');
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
  console.log('RaisedPPDDetails', Rfq_Ppd_Quote_Detail);

  const [packages, setPackages] = useState<Package[]>([
    {
      id: 1,
      dimension: { length: '', width: '', height: '', unit: '' },
      weight: { noOfboxes: '', unit: '' },
      numberOfBoxes: '',
    },
  ]);
  useEffect(() => {
    const userid = window.localStorage.getItem('userId') || '';
    SetOrderFilter({ ...orderFIlter, buyerId: userid });
  }, []);
  const { data: OrderList } = useQuery(GET_ORDERS, {
    variables: {
      input: orderFIlter,
    },
  });
  const OrderListData = OrderList?.searchOrders?.items;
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
    integrityTracker: 'Yes',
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
  // Create Raise Rfq PPD api call
  const handleSubmit = async (values: any) => {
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
      const { data } = await createTransxRFQ({
        variables: {
          input: body,
        },
      });
      if (data?.raiseRFQPPD?.success) {
        toast.success(data?.raiseRFQPPD?.message);
        window.location.href = '/app/rfq';
      } else {
        toast.error(data?.raiseRFQPPD?.message);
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
    if (e.target.files && e.target.files[0]) {
      if (e.target.files[0].size > 10485760) {
        toast.error('The file is too large.');
        return;
      }
      if (e.target.files[0].type === 'application/msword') {
        toast.error('File type not supported');
        return;
      }
      console.log('e.target.files', e.target.files[0]);
      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${
            file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const ImageUrl = url.split('?')[0];

        const newState = structuredClone(values?.attachments);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        newState?.push(temp);
        toast.success('Uploaded');
        setFiles(newState);
        setFieldValue('attachments', newState);
        setIsLoading(false);
      } catch (error) {
        setIsLoading(false);
        toast.error('Failed to upload ! Try again .');
      } finally {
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
            <h5 className="back-button m-0">TransX Request for Quotation</h5>
          </div>
        </div>
        <Formik
          initialValues={initialValues}
          enableReinitialize
          onSubmit={(values) => {
            console.log('values', values);
            handleSubmit(values);
            // routerr.push('/app/rfq');
          }}
          // validationSchema={raiseRfqValidation}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleSubmit,
            setFieldValue,
          }: /* and other goodies */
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
                          className="form-control custom-input"
                          name="productName"
                          onChange={(e) => {
                            setInitialValues((prev: any) => ({
                              ...prev,
                              productName: e.target.value,
                            }));
                          }}
                          value={values.productName}
                          disabled={edit}
                        />
                      </div>
                      <div className="row">
                        <div className="col-6">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">Select Po</span>
                            <span className="form-label-required">*</span>
                          </label>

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
                            {OrderListData?.map((order: any, index: number) => (
                              <option key={index} value={order.id}>
                                {order.id}
                              </option>
                            ))}
                          </select>
                          <img
                            src={dropdown.src}
                            className="dropdown-icon"
                            alt="dropdown"
                          />
                        </div>
                        <div className="col-6">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              Transportation
                            </span>
                            <span className="form-label-required">*</span>
                          </label>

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
                            <option value="Air">Air</option>
                            <option value="Sea">Sea</option>
                            <option value="Road">Road</option>
                            <option value="Rail">Rail</option>
                          </select>
                          <img
                            src={dropdown.src}
                            className="dropdown-icon"
                            alt="dropdown"
                          />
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
                      Max File Size: 10MB, Types Supported: jpg, jpeg, png, pdf,
                      mp4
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
                        <label
                          htmlFor={'idx_reg'}
                          style={{ cursor: 'pointer' }}
                          className="bg-white d-block"
                        >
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
                              <div className="h-100  image-container1 d-flex rfq-details2">
                                <div className="d-block">
                                  <a
                                    href={media?.url}
                                    target="_blank"
                                    className="d-flex gap-2 mx-2 position-relative rounded-2 text-dark  overflow-auto "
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
                        <h5 className="mt-5">Delivery Data</h5>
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
                                      L
                                    </label>
                                    <input
                                      type="number"
                                      id="length"
                                      className="form-control "
                                      placeholder="L"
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
                                      W
                                    </label>
                                    <input
                                      type="number"
                                      id="width"
                                      className="form-control"
                                      placeholder="W"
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
                                      H
                                    </label>
                                    <input
                                      type="number"
                                      id="height"
                                      className="form-control"
                                      placeholder="H"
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
                                    className="input-group-text dropdown_small_screen"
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
                                      className="input-group-text dropdown_small_screen"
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
                                    # No. of Boxes
                                  </label>
                                  <input
                                    type="number"
                                    id="boxes"
                                    className="form-control"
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
                          {/* <span className="form-label-required">*</span> */}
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
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            Expected Delivery Time (Days)
                          </span>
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
                          required
                        />
                      </div>
                      <div className="mb-3 add-vehicle">
                        <label className="form-label" htmlFor="email">
                          <span className="form-label-custom">
                            RFQ Expiry Date
                          </span>
                        </label>
                        <div className="w-100">
                          <label className="w-100">
                            <DatePicker
                              showIcon
                              required
                              showTimeSelect
                              timeIntervals={15}
                              disabled={edit}
                              minDate={new Date()}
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
                              onChange={(date) => {
                                console.log('aa', date);
                                setFieldValue('expiryDate', date); // Update Formik's state with selected date
                              }}
                            />
                          </label>
                        </div>
                        <label
                          className="form-label-custom mt-1"
                          htmlFor="name"
                        >
                          <div className="d-flex align-items-center">
                            <span className="form-big-label me-2">
                              Integrity Tracker required?
                            </span>
                            <ToolTip text="aaa">
                              <div>
                               
                                <p className="form-label-custom me-2">
                                  The Integrity Tracker is a feature that
                                  ensures the security and accuracy of your
                                  shipment data. By opting in, you can:
                                </p>
                                <p className="form-label-custom me-2 m-0">
                                  <b>Monitor Changes</b>: Keep track of any
                                  modifications to your shipment details in
                                  real-time.
                                </p>
                                <p className="form-label-custom me-2 m-0">
                                  <b>Ensure Accuracy</b>: Verify that your data
                                  remains consistent and unaltered from origin
                                  to destination.
                                </p>
                                <p className="form-label-custom me-2 m-0">
                                  <b>Receive Alerts</b>: Get immediate
                                  notifications if any unexpected changes occur,
                                  helping to prevent potential issues.
                                </p>
                                <p className="form-label-custom me-2 m-0">
                                  <b>Maintain Records</b>: Access detailed logs
                                  for auditing and compliance purposes.
                                </p>
                                <p className="form-label-custom me-2 mb-2 mt-2">
                                  Opting in enhances the reliability of your
                                  shipment information, providing peace of mind
                                  and safeguarding your goods.
                                </p>
                                <p className="form-label-custom me-2">
                                  Note: Opting for integrity tracker may result
                                  in higher quotation amount
                                </p>
                              </div>
                            </ToolTip>
                          </div>
                     
                        </label>
                        <div className="mb-3">
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="integrityTracker"
                              value="Yes"
                              checked={values.integrityTracker === 'Yes'}
                              id="inlineRadio1"
                              onChange={(e) => {
                                setFieldValue('integrityTracker', 'Yes');
                                setOpenTracker(false);
                              }}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Yes
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="integrityTracker"
                              value="No"
                              id="inlineRadio2"
                              checked={values.integrityTracker === 'No'}
                              onChange={(e) => {
                                setFieldValue('integrityTracker', 'No');
                                setOpenTracker(true);
                              }}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              No
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5">
                        <button
                          className={`btn-filled ${edit ? 'cursor-not' : ''}`}
                          type="submit"
                          disabled={loading || edit}
                        >
                          {!loading ? (
                            'Raise RFQ to TransX'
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
              {openTracker && (
                <IntegrityTracker
                  onClose={() => setOpenTracker(false)}
                  setFieldValue={setFieldValue}
                  setOpenTracker={setOpenTracker}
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
