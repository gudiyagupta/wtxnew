/* eslint-disable*/
'use client';
import { GraphQLQuery } from '@aws-amplify/api';
import { API, Storage } from 'aws-amplify';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AsyncSelect from 'react-select/async';
import CreatableSelect from 'react-select/creatable';
import { jwtDecode } from 'jwt-decode';
import AddFarm from '../../../../components/modal/add-farm';
import {
  GET_FARM_DETAILS,
  GET_PRODUCT_CATEGORY,
  GET_PRODUCT_SUB_CATEGORIES,
} from '../../../../graphql/queries/product';
import { useMutation, useQuery } from '@apollo/client';
import dropdown from '../../../../assets/dropdown.png';
import { Formik, Form } from 'formik';
import createProductValidation from '../../../../validations/createProductValidation';
import { CREATE_PRODUCT } from '../../../../graphql/mutation/product';

interface Category {
  name: string;
  // Add other properties if necessary
}
interface subCategory {
  name: string;
  // Add other properties if necessary
}
interface farm {
  farmName: string;
  // Add other properties if necessary
}
const CreateProductLayout = () => {
  const { id } = useParams();
  const [createProduct] = useMutation(CREATE_PRODUCT);
  const [loading, setLoading] = useState(id ? true : false);
  // console.log(loading, "loadingggggg")
  const [submit, setSubmit] = useState(false);
  const [currentSellerId, setCurrentSellerId] = useState<any>(null);
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [farmDetail, setFarmDetail] = useState<farm[]>([]);
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [subCategoryList, setSubCategoryList] = useState<subCategory[]>([]);

  const [formData, setFormData] = useState({
    category: '',
    subCategory: '',
    productName: '',
    productImage: '',
    minimumQuantity: '',
    unit: '',
    imageVideos: [],
    description: '',
    unitType: '',
    availableQuantity: '',
    saleType: 'saleByQuantity',
    taxExempt: '',
    actualPrice: '',
    discountedPrice: '',
    farmName: '',
    certificates: [],
    dispatchTime: '',
    minDuration: '',
    maxDuration: '',
  });

  const [medias, setMedias] = useState([]);

  const [attributes, setAttributes] = useState([
    {
      name: 'Manufactured Date',
      label: 'manufacturerDate',
      value: ' ',
      type: 'date',
    },
    {
      name: 'Expiry Date',
      label: 'expiryDate',
      value: ' ',
      type: 'date',
    },
    {
      name: 'SKU',
      label: 'sku',
      value: '',
      placeholder: 'e.g. ABCDE',
      type: 'select',
    },
    {
      name: 'Brand',
      label: 'brand',
      value: '',
    },
    {
      name: 'Storage Type',
      label: 'storageTypeId',
      value: '',
      type: 'storage_type',
      placeholder: 'e.g. Cold Storage',
    },
    {
      name: 'Shelf Life',
      label: 'shelfLife',
      value: '',
      type: 'shelf_life',
    },
    {
      name: 'Place of Origin',
      label: 'placeOfOrigin',
      value: '',
      type: 'select',
      placeholder: 'e.g. South America',
    },
    {
      name: 'Product Type',
      label: 'productType',
      value: '',
      type: 'select',
    },
    {
      name: 'Cultivation Type',
      label: 'cultivationType',
      value: '',
      type: 'select',
      placeholder: 'e.g. Commercial farming',
    },
    {
      name: 'Variety',
      label: 'variety',
      value: '',
      type: 'select',
    },
    {
      name: 'Packing',
      label: 'packing',
      value: '',
      type: 'select',
    },
    {
      name: 'HSN Code',
      label: 'hsnCode',
      value: '',
      type: 'select',
    },
    {
      name: 'Attribute',
      label: 'customAttributes',
      value: '',
      type: 'select',
      placeholder: 'e.g. Color',
    },
    {
      name: 'Value',
      label: 'value',
      value: '',
      type: 'select',
      placeholder: 'e.g. Green',
    },
  ]);

  const [keywords, setKeywords] = useState([]);

  const [tierPrice, setTierPrice] = useState<any>([
    {
      minQty: '',
      maxQty: '',
      price: '',
      discountPrice: '',
    },
  ]);

  const selectColor = (theme: any) => ({
    ...theme,
    colors: {
      ...theme.colors,
      primary25: '#ececec',
      primary: 'black',
    },
  });

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && e.target.files.length > 0) {
      let toastId;
      try {
        toastId = toast.loading('Uploading...');
        const file = e.target.files[0];
        const stored = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${
            file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(stored.key, { level: 'public' });
        const splitUrl = url.split('?')[0];
        return {
          type: file?.type.substring(0, file?.type.indexOf('/')),
          url: splitUrl,
          name: file.name,
        };
      } catch (error) {
        toast.error('Failed to Upload.Try again !');
      } finally {
        toast.dismiss(toastId);
      }
    }
  };

  const handleChangeImage = async (e: any) => {
    if (
      e.target.name === 'productImage' ||
      e.target.name === 'imageVideos' ||
      e.target.name === 'certificates'
    ) {
      const file = e.target.files[0];
      if (e.target.name === 'productImage') {
        if (file) {
          if (!file.type.startsWith('image')) {
            toast.error('Invalid file type. Please select an image file.');
            return;
          }
        }
      } else if (e.target.name === 'imageVideos') {
        if (file) {
          if (
            !file.type.startsWith('image') &&
            !file.type.startsWith('video')
          ) {
            toast.error(
              'Invalid file type. Please select either an image or video file.'
            );
            return;
          }
        }
      } else if (e.target.name === 'certificates') {
        if (file) {
          if (
            !file.type.startsWith('image') &&
            !file.type.startsWith('application')
          ) {
            toast.error(
              'Invalid file type. Please select either an image or pdf file.'
            );
            return;
          }
        }
      }

      const result: any = await handleUploadFile(e);
      if (result) {
        const { type, url, name } = result;
        if (e.target.name === 'productImage') {
          setFormData((prev: any) => ({ ...prev, [e.target.name]: url }));
        } else if (e.target.name === 'imageVideos') {
          if (url) {
            const temp: any = [];
            if (formData?.imageVideos?.length > 0) {
              formData?.imageVideos?.forEach((item: any) => {
                if (item) {
                  temp.push({
                    id: item?.url,
                    name: item?.url.split('/')[
                      item?.url.split('/')?.length - 1
                    ],
                    type: item?.type,
                    url: item?.url,
                  });
                }
              });
            }
            temp.push({
              id: url,
              name: url.split('/')[url.split('/')?.length - 1],
              type: type,
              url: url,
            });
            setMedias(temp);
            setFormData((prev: any) => ({ ...prev, [e.target.name]: temp }));
          }
        } else if (e.target.name === 'certificates') {
          if (url) {
            const temp: any = [];
            if (formData?.certificates?.length > 0) {
              formData?.certificates?.forEach((item: any) => {
                if (item) {
                  temp.push({
                    id: item?.url,
                    name: item?.url.split('/')[
                      item?.url.split('/')?.length - 1
                    ],
                    type: item?.type,
                    url: item?.url,
                  });
                }
              });
            }
            temp.push({
              id: url,
              name: url.split('/')[url.split('/')?.length - 1],
              type: type,
              url: url,
            });
            setFormData((prev: any) => ({ ...prev, [e.target.name]: temp }));
          }
        }
      } else {
        if (e.target.name === 'productImage') {
          setFormData((prev: any) => ({ ...prev, productImage: '' }));
        }
      }
    }
  };

  const onSubmit = async (e: any) => {
    setSubmit(true);
    const toastId = toast.loading('Loading...');
    try {
      const newData: { [key: string]: string } = {};

      attributes.forEach((attribute) => {
        const { label, value } = attribute;
        if (value !== undefined && value !== '') {
          newData[label] = value;
        }
      });
      let input: any = {
        productInfo: {
          description: formData?.description,
          documents: formData?.imageVideos ? formData?.imageVideos : "",
          farmId: formData?.farmName,
          images: formData?.productImage,
          productName: formData?.productName,
          productCategoryId: formData?.category,
          productSubCategoryId: formData?.subCategory,
        },
        tradeInfo: {
          actualPrice: formData?.actualPrice,
          discountedPrice: formData?.discountedPrice,
          minimumQuantity: formData?.minimumQuantity,
          // ask bckend to accept of object of certification
          // productCertification: formData.certificates[0]?.url,
          stock: formData?.availableQuantity,
          unitType: formData?.unitType,
        },
        keySpecification: newData,
      };
      if (id) input = { ...input, id: id };
      const { data } = await createProduct({
        variables: {
          input: input,
          sellerId: currentSellerId?.userId,
        },
      });
      setTimeout(() => {
        window.location.href = '/app/product';
      }, 2000);
      toast.success(`Product ${id ? 'updated' : 'added'} successfully.`);
    } catch (error) {
      toast.dismiss(toastId);
      toast.error('Something went wrong !');
      console.log(error);
    } finally {
      {
        toast.dismiss(toastId);
        setSubmit(false);
      }
    }
  };

  const removeCertificate = (id: any) => {
    const filter = formData.certificates?.filter((item: any) => item !== id);
    setFormData((prev: any) => ({ ...prev, certificates: filter }));
  };

  const removeImageVideo = (id: any) => {
    const filter = formData.imageVideos?.filter((item: any) => item !== id);
    setFormData((prev: any) => ({ ...prev, imageVideos: filter }));
  };

  async function getProductData() {
    console.log("functionssss")
    try {
      setLoading(true);
      let res: any = await API.graphql({
        query: getProduct,
        variables: { id },
      });
      const data: any = res.data.getProduct;
      console.log(data, "data of apisssssss")
      // setFormData({
      //   category: {
      //     label: data?.productCategory?.name,
      //     value: data?.productCategoryId,
      //   },
      //   subcategory: {
      //     label: data?.productSubCategory?.name,
      //     value: data?.productSubCategoryId,
      //   },
      //   productName: data?.name,
      //   productImage: data?.image,
      //   imageVideos: data?.images ? JSON.parse(data?.images) : [],
      //   description: data?.description,
      //   unitType: data?.unitType,
      //   availableQuantity: data?.stock,
      //   saleType: data?.unitPrice === 0 ? 'saleByBulk' : 'saleByQuantity',
      //   taxExempt: data?.taxExempt ? 'yes' : 'no',
      //   actualPrice: data?.unitPrice || 0,
      //   discountedPrice: data?.listPrice || 0,
      //   certificates: data?.documents ? JSON.parse(data?.documents) : [],
      //   dispatchTime: data?.leadTime,
      // });
      // if (data?.images) {
      //   setMedias(JSON.parse(data?.images));
      // }
      // if (data?.attributes) {
      //   setAttributes(JSON.parse(data?.attributes));
      // }
      // let keys = data?.keywords.map((item: any) => {
      //   return { label: item, value: item };
      // });
      // setKeywords(keys);
      // if (data?.tierPrice) {
      //   setTierPrice(JSON.parse(data?.tierPrice));
      // }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  const { data: farmData } = useQuery(GET_FARM_DETAILS, {
    variables: {
      sellerId: currentSellerId?.userId,
    },
  });

  const { data: productCategoryData } = useQuery(GET_PRODUCT_CATEGORY, {
    variables: {
      sellerId: currentSellerId?.userId,
    },
  });

  const { data: productSubCategoryData } = useQuery(
    GET_PRODUCT_SUB_CATEGORIES,
    {
      variables: {
        sellerId: currentSellerId?.userId,
      },
    }
  );

  const farmDataList = farmData?.getFarmDetails?.data;
  const productCategoryList = productCategoryData?.listProductCategories?.data;
  const productSubCategoryList =
    productSubCategoryData?.listProductSubCategories?.data;

  const handleGetData = () => {
    setFarmDetail(farmDataList);
    setCategoryList(productCategoryList);
    setSubCategoryList(productSubCategoryList);
  };

  useEffect(() => {
    handleGetData();
  }, [farmDataList, productCategoryList, productSubCategoryList]);

  useEffect(() => {
    // Decode the JWT token when the component mounts
    var getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setCurrentSellerId(decoded);
    }
  }, []);

  useEffect(() => {
    if (id) {
      getProductData();
    }
  }, [id]);

  const unitData = [
    {
      name: 'Tons',
      value: 'Tons',
    },
    {
      name: 'Kilogram',
      value: 'Kilogram',
    },
    {
      name: 'Meters',
      value: 'Meters',
    },
    {
      name: 'Units',
      value: 'Units',
    },
  ];

  const handleClose = () => {
    setShowFarmModal(false);
  };

  if (loading)
    return (
      <div
        className="d-flex justify-content-center align-items-lg-center"
        style={{ height: '30rem' }}
      >
        <div className="spinner-border primary" role="status"></div>
      </div>
    );

  const getCurrentDate = () => {
    const today = new Date();
    let month = (today.getMonth() + 1).toString().padStart(2, '0');
    let day = today.getDate().toString().padStart(2, '0');

    return `${today.getFullYear()}-${month}-${day}`;
  };

  return (
    <>
      <div className="container-fluid">
        <div className="row">
          <div className="col-md-12 mx-auto">
            <div className="row mb-8">
              <div className="col-md-12">
                <div className="d-md-flex justify-content-between align-items-center">
                  <div>
                    <h2>{id ? 'Edit' : 'Add New'} Product</h2>
                  </div>
                </div>
              </div>
            </div>
            <Formik
              initialValues={formData}
              enableReinitialize
              validationSchema={createProductValidation}
              onSubmit={onSubmit}
            >
              {({
                values,
                errors,
                touched,
                handleChange,
                handleSubmit,
                /* and other goodies */
              }) => (
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-lg-7">
                      <div className="card p-5 mt-5">
                        <div className="col-lg-12">
                          <h4 className="mb-4">Product Information</h4>
                          <div className="form-group pb-3">
                            <label className="form-label">
                              Product Name{' '}
                              <span className="text-danger">*</span>
                            </label>
                            <input
                              className="form-control "
                              type="text"
                              name="productName"
                              value={formData?.productName}
                              onChange={(e) => {
                                setFormData((prev: any) => ({
                                  ...prev,
                                  productName: e.target.value,
                                }));
                              }}
                            />
                            {errors.productName && touched.productName && (
                              <p className="text-danger">
                                {errors.productName}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="row">
                          <div className="col-lg-6">
                            <div className="form-group pb-3">
                              <label className="form-label">
                                Category <span className="text-danger">*</span>
                              </label>
                              <select
                                className="form-select"
                                aria-label="Default select example"
                                onChange={(e) => {
                                  setFormData((prev: any) => ({
                                    ...prev,
                                    category: e.target.value,
                                  }));
                                }}
                                name="category"
                              >
                                <option value=""></option>
                                {categoryList?.map((item, index) => (
                                  <option value={item.name} key={index}>
                                    {item.name ? item.name : ''}
                                  </option>
                                ))}
                              </select>
                              {errors.category && touched.category && (
                                <p className="text-danger">{errors.category}</p>
                              )}
                            </div>
                          </div>

                          <div className="col-lg-6">
                            <div className="form-group pb-3">
                              <label className="form-label">
                                Subcategory{' '}
                                <span className="text-danger">*</span>
                              </label>

                              <select
                                className="form-select"
                                aria-label="Default select example"
                                name="subCategory"
                                onChange={(e) => {
                                  setFormData((prev: any) => ({
                                    ...prev,
                                    subCategory: e.target.value,
                                  }));
                                }}
                              >
                                <option value=""></option>
                                {subCategoryList?.map((item, index) => (
                                  <option value={item.name} key={index}>
                                    {item.name ? item.name : ''}
                                  </option>
                                ))}
                              </select>

                              {errors.subCategory && touched.subCategory && (
                                <p className="text-danger">
                                  {errors.subCategory}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="row">
                          <div className="col-lg-6">
                            <div className="form-group pb-3">
                              <label className="form-label">
                                Farm Name<span className="text-danger">*</span>
                              </label>
                              <select
                                className="form-select"
                                aria-label="Default select example"
                                onChange={(e) => {
                                  if (e.target.value === 'Add Farm') {
                                    setShowFarmModal(true);
                                  } else {
                                    setFormData((prev: any) => ({
                                      ...prev,
                                      farmName: e.target.value,
                                    }));
                                  }
                                }}
                                name="farmName"
                              >
                                <option value="">Select your farm</option>
                                {farmDetail?.map((item, index) => (
                                  <option value={item.farmName} key={index}>
                                    {item.farmName ? item.farmName : ''}
                                  </option>
                                ))}
                                <option value="Add Farm">Add New Farm</option>
                              </select>
                              {errors.farmName && touched.farmName && (
                                <p className="text-danger">{errors.farmName}</p>
                              )}
                            </div>
                          </div>

                          <div className="col-lg-6">
                            <div className="form-group pb-3">
                              <label className="form-label">
                                Product Description{' '}
                                <span className="text-danger">*</span>
                              </label>
                              <textarea
                                className="form-control "
                                name="description"
                                value={formData?.description}
                                onChange={(e) => {
                                  setFormData((prev: any) => ({
                                    ...prev,
                                    description: e.target.value,
                                  }));
                                }}
                              ></textarea>
                              {errors.description && touched.description && (
                                <p className="text-danger">
                                  {errors.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="col-lg-12">
                          <div className="form-group pb-3">
                            <label className="form-label">
                              Product Cover Image{' '}
                              <span className="text-danger">*</span>
                            </label>
                            <input
                              className="form-control "
                              type="file"
                              name="productImage"
                              accept="image/*"
                              onChange={handleChangeImage}
                            />
                            {errors.productImage && touched.productImage && (
                              <p className="text-danger">
                                {errors.productImage}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="col-lg-12 pb-3 d-flex flex-wrap gap-2">
                          {formData?.productImage && (
                            <div className="position-relative ">
                              <a href={formData?.productImage} target="_blank">
                                <img
                                  alt="product_image"
                                  src={formData?.productImage}
                                  height={100}
                                  width={160}
                                  style={{
                                    cursor: 'pointer',
                                    objectFit: 'cover',
                                    borderRadius: 7,
                                  }}
                                />
                              </a>
                              {formData.productImage && (
                                <i
                                  className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                  // key={item?.id}
                                  onClick={() => {
                                    setFormData((prevFormData: any) => ({
                                      ...prevFormData,
                                      productImage: null,
                                    }));
                                  }}
                                ></i>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="col-lg-12">
                          <div className="form-group pb-3">
                            <label className="form-label">
                              Other Images and Videos
                            </label>
                            <input
                              className="form-control "
                              type="file"
                              accept="image/*,video/*"
                              name="imageVideos"
                              onChange={handleChangeImage}
                            />
                          </div>
                        </div>

                        <div className="col-lg-12 pb-3 d-flex flex-wrap gap-2">
                          {formData?.imageVideos?.map((item: any, index: any) =>
                            item?.type === 'image' ? (
                              <div key={index} className="position-relative ">
                                <a href={item?.url} target="_blank">
                                  <img
                                    alt="product_image"
                                    src={item?.url}
                                    height={100}
                                    width={160}
                                    style={{
                                      cursor: 'pointer',
                                      objectFit: 'cover',
                                      borderRadius: 7,
                                    }}
                                  />
                                </a>
                                <i
                                  className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                  onClick={() => removeImageVideo(item)}
                                ></i>
                              </div>
                            ) : (
                              <div key={index} className="position-relative">
                                <a href={item?.url} target="_blank" key={index}>
                                  <video
                                    autoPlay
                                    muted
                                    loop
                                    className="d-block "
                                    style={{ width: '160px', height: '100px' }}
                                  >
                                    <source src={item?.url} type="video/mp4" />
                                  </video>
                                </a>
                                <i
                                  className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                  onClick={() => removeImageVideo(item)}
                                ></i>
                              </div>
                            )
                          )}
                        </div>

                        <div className="row">
                          <h4>Trade Information</h4>
                          <div className="col-lg-6">
                            <div className="form-group pb-3">
                              <label className="form-label">
                                Unit<span className="text-danger">*</span>
                              </label>
                              <div className="custom-select-dropdown">
                                <select
                                  className="form-control"
                                  name="unit"
                                  onChange={(e) => {
                                    setFormData((prev: any) => ({
                                      ...prev,
                                      unit: e.target.value,
                                    }));
                                  }}
                                >
                                  <option value="">Select Unit</option>
                                  {unitData?.map((item, index) => (
                                    <option value={item.name} key={index}>
                                      {item.name ? item.name : ''}
                                    </option>
                                  ))}
                                </select>
                                <img
                                  src={dropdown.src}
                                  className="dropdown-icon"
                                  alt="dropdown"
                                />
                              </div>
                              {errors.unit && touched.unit && (
                                <p className="text-danger">{errors.unit}</p>
                              )}
                            </div>
                          </div>
                          <div className="col-lg-6">
                            <div className="form-group pb-3">
                              <label className="form-label">
                                Available Quantity{' '}
                                <span className="text-danger">*</span>
                              </label>
                              <input
                                placeholder="e.g. 0 to 100"
                                className="form-control"
                                type="number"
                                name="availableQuantity"
                                value={formData?.availableQuantity}
                                onChange={(e) => {
                                  setFormData((prev: any) => ({
                                    ...prev,
                                    availableQuantity: e.target.value,
                                  }));
                                }}
                              />
                              {errors.availableQuantity &&
                                touched.availableQuantity && (
                                  <p className="text-danger">
                                    {errors.availableQuantity}
                                  </p>
                                )}
                            </div>
                          </div>
                          <div className="col-lg-6 quantity_container">
                            <div className="form-group pb-3">
                              <label className="form-label">
                                Minimum Quantity (In above selected Unit)
                              </label>
                              <input
                                className="form-control"
                                type="number"
                                name="availableQuantity"
                                value={formData?.minimumQuantity}
                                onChange={(e) => {
                                  setFormData((prev: any) => ({
                                    ...prev,
                                    minimumQuantity: e.target.value,
                                  }));
                                }}
                              />
                            </div>
                          </div>
                          <>
                            <div className="col-lg-6">
                              <div className="form-group pb-3">
                                <label className="form-label">
                                  Actual Price{' '}
                                  <span className="text-danger">*</span>
                                </label>
                                <input
                                  className="form-control"
                                  type="number"
                                  name="actualPrice"
                                  value={formData?.actualPrice}
                                  onChange={(e) => {
                                    setFormData((prev: any) => ({
                                      ...prev,
                                      actualPrice: e.target.value,
                                    }));
                                  }}
                                />
                                {errors.actualPrice && touched.actualPrice && (
                                  <p className="text-danger">
                                    {errors.actualPrice}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="col-lg-6">
                              <div className="form-group pb-3">
                                <label className="form-label">
                                  Discounted Price{' '}
                                  <span className="text-danger">*</span>
                                </label>
                                <input
                                  className="form-control"
                                  type="number"
                                  name="discountedPrice"
                                  value={formData?.discountedPrice}
                                  onChange={(e) => {
                                    setFormData((prev: any) => ({
                                      ...prev,
                                      discountedPrice: e.target.value,
                                    }));
                                  }}
                                />
                                {errors.discountedPrice &&
                                  touched.discountedPrice && (
                                    <p className="text-danger">
                                      {errors.discountedPrice}
                                    </p>
                                  )}
                              </div>
                            </div>
                          </>
                        </div>

                        <div className="col-lg-12 mt-2">
                          <div className="form-group pb-3">
                            <label className="form-label">
                              Product Certificates
                            </label>
                            <input
                              className="form-control"
                              type="file"
                              accept="image/*,.pdf"
                              name="certificates"
                              onChange={handleChangeImage}
                            />
                          </div>
                        </div>
                        <div className="col-lg-12 pb-3 d-flex gap-1">
                          {formData?.certificates?.map((item: any, i: any) => (
                            <div key={i}>
                              {item?.type === 'image' ? (
                                <div className="position-relative ">
                                  <a href={item?.url} target="_blank">
                                    <img
                                      alt="docx"
                                      src={item?.url}
                                      height={50}
                                      width={80}
                                      style={{
                                        cursor: 'pointer',
                                        objectFit: 'cover',
                                        borderRadius: 7,
                                      }}
                                    />
                                  </a>
                                  <i
                                    className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                    onClick={() => removeCertificate(item)}
                                  ></i>
                                </div>
                              ) : (
                                <div className="position-relative ">
                                  <a href={item?.url} target="_blank">
                                    <img
                                      alt="docx"
                                      src={
                                        'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                                      }
                                      height={50}
                                      width={50}
                                      style={{
                                        cursor: 'pointer',
                                        objectFit: 'contain',
                                        borderRadius: 7,
                                      }}
                                    />
                                  </a>
                                  <i
                                    className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                    onClick={() => removeCertificate(item)}
                                  ></i>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        <div className="row mt-3">
                          <h4>Logistics Information</h4>
                          <div className="col-lg-12">
                            <div className="form-group pb-3">
                              <label className="form-label">
                                Expected Pick up duration (Hours)
                              </label>
                              <div className="col-lg-3">
                                <div className="form-group pb-3">
                                  <div className="d-flex justify-content-center align-items-center">
                                    <input
                                      placeholder="4"
                                      className="form-control"
                                      type="number"
                                      name="minDuration"
                                      value={formData?.minDuration}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          minDuration: e.target.value,
                                        }));
                                      }}
                                    />
                                    <p className="m-4"> To</p>
                                    <input
                                      placeholder="8"
                                      className="form-control"
                                      type="number"
                                      name="maxDuration"
                                      value={formData?.maxDuration}
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          maxDuration: e.target.value,
                                        }));
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="col-lg-4">
                      <div className="card p-5 mt-5">
                        <div className="col-lg-12">
                          <h4>Key Specification</h4>
                          <p style={{ fontSize: '15px' }}>
                            Product attributes are quantifiable or descriptive
                            aspects of a product (such as, color). For example,
                            if you were to create an attribute for color, with
                            the values of blue, green, yellow, and so on, you
                            may want to apply this attribute to shirts, which
                            you sell in various colors (you can adjust a price
                            or weight for any of existing attribute values). You
                            can add attribute for your product using existing
                            list of attributes, or if you need to create a new
                            one.
                          </p>
                          <div className="row mt-5">
                            {attributes?.map((item: any, index: any) => (
                              <div className="col-lg-6" key={index}>
                                <div className="form-group mt-5 pb-3">
                                  <label className="form-label">
                                    {item?.name}{' '}
                                    {item?.name === 'Shelf Life'
                                      ? '(days)'
                                      : ' '}{' '}
                                    {item?.type === 'date' && (
                                      <span className="text-danger">*</span>
                                    )}{' '}
                                  </label>
                                  {item?.type === 'date' ? (
                                    <>
                                      {item?.name === 'Manufactured Date' ? (
                                        <input
                                          className="form-control cursor-pointer"
                                          // required
                                          type="date"
                                          value={item.value}
                                          max={getCurrentDate()}
                                          onChange={(e) => {
                                            let temp = [...attributes];
                                            temp[index].value = e.target.value;
                                            setAttributes(temp);
                                          }}
                                        />
                                      ) : (
                                        <input
                                          className="form-control cursor-pointer"
                                          type="date"
                                          min={getCurrentDate()}
                                          value={item.value}
                                          onChange={(e) => {
                                            let temp = [...attributes];
                                            temp[index].value = e.target.value;
                                            setAttributes(temp);
                                          }}
                                        />
                                      )}
                                    </>
                                  ) : // Static data
                                  item?.type === 'storage_type' ? (
                                    <select
                                      className="form-select"
                                      aria-label="Default select example"
                                      onChange={(selectedOption) => {
                                        let temp = [...attributes];
                                        if (
                                          selectedOption &&
                                          typeof selectedOption.target.value ===
                                            'string'
                                        ) {
                                          temp[index].value =
                                            selectedOption.target.value;
                                          setAttributes(temp);
                                        }
                                      }}
                                    >
                                      <option value="">Select Storage</option>
                                      <option value="cold-storage">
                                        Cold Storage
                                      </option>
                                    </select>
                                  ) : (
                                    <input
                                      placeholder={item.placeholder}
                                      className="form-control"
                                      type="text"
                                      value={item?.value}
                                      onChange={(e) => {
                                        let temp = [...attributes];
                                        temp[index].value = e.target.value;
                                        setAttributes(temp);
                                      }}
                                    />
                                  )}
                                  {/* {index > 10 && (
                              <div className='text-end text-danger cursor-pointer' onClick={() => {
                                let temp = [...attributes]
                                temp = temp.filter((x: any, idx: number) => idx !== index)
                                setAttributes(temp)
                              }}><i className="bi bi-trash"></i></div>
                            )} */}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="col-lg-12">
                          <div className="form-group pb-1">
                            <label className="form-label">
                              Product Keywords{' '}
                              <span className="text-danger">*</span>
                            </label>
                            <CreatableSelect
                              // required={true}
                              isMulti
                              theme={selectColor}
                              defaultValue={keywords}
                              onChange={(e: any) => setKeywords(e)}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex justify-content-center mt-5">
                    <button
                      className="btn btn-dark"
                      disabled={submit}
                      type="submit"
                    >
                      {id ? 'Update' : 'Create'} Product
                    </button>
                  </div>
                </form>
              )}
            </Formik>
          </div>
        </div>
      </div>
      {showFarmModal && <AddFarm onClose={handleClose} />}
    </>
  );
};

export default CreateProductLayout;

const searchProductSubCategories = /* GraphQL */ `
  query SearchProductSubCategories(
    $filter: SearchableProductSubCategoryFilterInput
    $sort: [SearchableProductSubCategorySortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableProductSubCategoryAggregationInput]
  ) {
    searchProductSubCategories(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        name
        productCategory {
          id
          name
        }
      }
    }
  }
`;

const createProduct = /* GraphQL */ `
  mutation CreateProduct(
    $input: CreateProductInput!
    $condition: ModelProductConditionInput
  ) {
    createProduct(input: $input, condition: $condition) {
      id
      code
      name
      description
      image
      images
      documents
      listPrice
      unitPrice
      tierPrice
      unitType
      taxCategoryId
      attributes
      weight
      active
      verified
      taxExempt
      keywords
      leadTime
      rating
      stock
      sellerId
      seller {
        id
        name
        profile
        image
        taxId
        active
        verified
        phone
        email
        website
        address
        attributes
        images
        documents
        rating
        bank
        age
        gender
        createdAt
        updatedAt
        __typename
      }
      productCategoryId
      productCategory {
        id
        productType
        name
        image
        active
        sort
        createdAt
        updatedAt
        __typename
      }
      productSubCategoryId
      productSubCategory {
        id
        name
        image
        active
        sort
        productCategoryId
        createdAt
        updatedAt
        __typename
      }
      feedbacks {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;

const getProduct = /* GraphQL */ `
  query GetProduct($id: ID!) {
    getProduct(id: $id) {
      id
      code
      name
      description
      image
      images
      documents
      listPrice
      unitPrice
      tierPrice
      unitType
      taxCategoryId
      attributes
      weight
      active
      verified
      taxExempt
      keywords
      leadTime
      rating
      stock
      sellerId
      seller {
        id
        name
      }
      productCategoryId
      productCategory {
        id
        productType
        name
        image
        active
        sort
      }
      productSubCategoryId
      productSubCategory {
        id
        name
        image
        active
        sort
        productCategoryId
        createdAt
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;

const updateProduct = /* GraphQL */ `
  mutation UpdateProduct(
    $input: UpdateProductInput!
    $condition: ModelProductConditionInput
  ) {
    updateProduct(input: $input, condition: $condition) {
      id
    }
  }
`;

const searchProductCategories = /* GraphQL */ `
  query SearchProductCategories(
    $filter: SearchableProductCategoryFilterInput
    $sort: [SearchableProductCategorySortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableProductCategoryAggregationInput]
  ) {
    searchProductCategories(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        name
      }
    }
  }
`;
