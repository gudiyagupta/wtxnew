/* eslint-disable*/
'use client';
import { Storage } from 'aws-amplify';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { KeyboardEventHandler, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import Select from 'react-select';
import { Formik } from 'formik';
import CreatableSelect from 'react-select/creatable';
import { useMutation, useQuery, useLazyQuery } from '@apollo/client';
import DatePicker from 'react-datepicker';
import { DATEPICKER_ICON } from 'apps/seller/assets';
import 'react-datepicker/dist/react-datepicker.css';
import moment from 'moment';
// custom
import AddFarm from '../../../../components/modal/add-farm';
import { Spinner } from '@wtx/shared/ui';
import createProductValidation from '../../../../validations/createProductValidation';
// api
import {
  GET_FARM_DETAILS,
  GET_PRODUCT_CATEGORY,
  GET_PRODUCT_DETAILS,
  GET_PRODUCT_SUB_CATEGORIES,
  GET_STORAGE_DETAILS,
  LIST_ADMIN_PRODUCT_NAMES,
} from '../../../../graphql/queries/product';
import {
  CHECK_PRODUCT_DUPLICATION,
  CREATE_PRODUCT,
  PRODUCT_REQUEST_ACTION,
  UPDATE_PRODCUT,
} from '../../../../graphql/mutation/product';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { getKycStatus } from 'apps/seller/utils/functions';
import AddressModal from 'apps/seller/components/integrityTracker/addressModal';
import { Category, farm, Option, subCategory } from '../interface';
import { trackMixpanelEvent, unitsDropdownOption } from 'apps/seller/utils';
import SampleProductComponent from './SampleProductComponent';
import {
  SELLER_AI_PRODUCT_URL,
  TRACK_PRODUCT_CREATED,
  TRACK_PRODUCT_REQUEST_CUSTOM_PRODUCT,
  TRACK_PRODUCT_UPDATED,
} from 'apps/seller/constants';
import TextEditor from 'apps/seller/components/text-editor/TextEditor';
import Cookies from 'js-cookie';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import ProductAIUploadModal from 'apps/seller/components/ProductModal/productAiUpload';
import { Button } from 'react-bootstrap';

const components = {
  DropdownIndicator: null,
};

const createOption = (label: string) => ({
  label,
  value: label,
});

const CreateProductLayout = () => {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const fileref = useRef<any>(null);
  const VideoRef = useRef<any>(null);
  const CertificateRef = useRef<any>(null);
  const productInputRef = useRef<any>(null);
  // api
  const [createProduct, { loading: createProductLoading }] =
    useMutation(CREATE_PRODUCT);
  const [checkProductDuplication] = useMutation(CHECK_PRODUCT_DUPLICATION);
  const [updateProduct, { loading: updateProductLoading }] =
    useMutation(UPDATE_PRODCUT);
  const [productRequestAction, { loading: productRequestLoading }] =
    useMutation(PRODUCT_REQUEST_ACTION);

  const { data: adminProductListData } = useQuery(LIST_ADMIN_PRODUCT_NAMES);
  const [disbaledproduct,setdisbaledProduct]=useState(false)
  const [loading, setLoading] = useState(id ? true : false);
  const [AIData,setAIData]=useState<any>(null)
  const [continueModal,setContinueModal]=useState<any>(false)
  const [spinner, showSpinner] = useState<boolean>(false);
  const [showKybPopup, setShowKybPopup] = useState(false);
  const [addedexistingproduct,setAddedexistingproduct]=useState(false)
  const [adminProductNamesList, setAdminProductNamesList] = useState<any>([
    { id: '', label: 'Other', value: 'Other' },
  ]);
  const [dateRange, setDateRange] = useState<{
    fromDate: Date | any;
    toDate: Date | any;
  }>({
    fromDate: null,
    toDate: null,
  });

  // formatted date range for payload
  const [formattedDateRange, setFormattedDateRange] = useState<{
    fromDate: string | null;
    toDate: string | null;
  }>({
    fromDate: null,
    toDate: null,
  });

  const [currentSellerId, setCurrentSellerId] = useState<any>(null);
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [farmDetail, setFarmDetail] = useState<farm[]>([]);
  const [requestApproval, setRequestApproval] = useState<boolean>(false);
  const [selectedAdminProduct, setSelectedAdminProduct] = useState<any>();
  const [productStatus, setProductStatus] = useState<string>('');
  const [buttonText, setButtonText] = useState<string>('');
  const [disableForm, setDisableForm] = useState<boolean>(false);
 const [AIDescriptionLoading, setAidescriptionloading] = useState<boolean>(false);
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [subCategoryList, setSubCategoryList] = useState<subCategory[]>([]);
  const [storageList, setStorageList] = useState<Storage[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [matchProductId,setMatchProductId]=useState('')
  const [selectedFarmName, setSelectedFarmName] = useState('');
  const [selectedUnitType, setSelectedUnitType] = useState('');
  const [showaiUploadModal,setShowAiUploadModal]=useState(false)
  const [selectedStorageType, setSelectedStorageType] = useState('');
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [textline1,setTextline1]=useState('')
  const [textline2,setTextline2]=useState('')
  const [aitype,setaitype]=useState<any>('')
  const [showOnboardingAlert, SetShowOnboardingAlert] =
    useState<boolean>(false);
  const ModeType = searchParams.get('mode');
  const [cities, setCities] = useState<any>([]);
  const [error, setError] = useState({
    manufacturerDate: '',
    expiryDate: '',
    productKeywords: '',
    discountedPrice: '',
    quantity: '',
    attribute: '',
    value: '',
    storageType: '',
  });

  const [formData, setFormData] = useState({
    category: '',
    subCategory: '',
    productName: '',
    productImage: '',
    minQuantity: '',
    unit: '',
    imageVideos: [],
    description: '',
    unitType: '',
    availableQuantity: '',
    actualPrice: '',
    discountedPrice: '',
    farmName: '',
    certificates: [],
    minDuration: '',
    maxDuration: '',
    sampleAvailability: false,
    samplePricePerPiece: '', // float
    sampleUnit: '', // unit type
    sampleQuantityMax: '', // int
    sampleDescription: '', // string
    listingType: 'current',
    // harvestStatus: '',
    futureStartDate: null, // required for future
    futureEndDate: null,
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
      name: 'HS Code',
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

  const handleAdminProducts = () => {
    const adminProducts = adminProductListData?.listProductAddedByAdmin?.data;

    const tempList = adminProducts?.map((item: any) => ({
      id: item?.id,
      label: item?.productName,
      value: item?.productName,
    }));
    setAdminProductNamesList([...tempList, ...adminProductNamesList]);
  };

  // update list of admin product list
  useEffect(() => {
    if (
      adminProductListData &&
      adminProductListData?.listProductAddedByAdmin?.data?.length > 0
    ) {
      handleAdminProducts();
    }
  }, [adminProductListData]);
  useEffect(() => {
    // productStatus === 'accepted'
    if (productStatus === 'pending') {
      setDisableForm(true);
    } else if (productStatus === 'rejected') {
      if (selectedAdminProduct?.value !== 'Other') {
        setButtonText('Create Product');
      } else {
        setButtonText('Submit Request');
      }
    } else if (requestApproval) {
      setButtonText('Submit Request');
    } else if (id) {
      setButtonText('Update Product');
      setdisbaledProduct(true)
    } else {
      setButtonText('Create Product');
    }
  }, [productStatus, selectedAdminProduct, requestApproval]);

  // country and state logic
  useEffect(() => {
    // Get list of countries and states logic start here
    const requestOptions: any = {
      method: 'GET',
      redirect: 'follow',
    };

    fetch(
      'https://countriesnow.space/api/v0.1/countries/states',
      requestOptions
    )
      .then((response) => response.json())
      .then((result) => {
        setCountriesAndStates(result?.data);
      })
      .catch((error) => console.log('error', error));
    // Get list of countries and states logic end here
  }, []);

  // Get list of cities based on country and state
  const fetchCity = (country: string, state: string) => {
    const mappingOfCountryCode = countriesAndStates.find(
      (item: any) => item?.iso2 === country
    );
    const mappingOfStateCode = mappingOfCountryCode?.states?.find(
      (item1: any) => item1?.state_code === state
    );
    const raw = {
      country: mappingOfCountryCode?.name,
      state: mappingOfStateCode?.name,
    };

    const requestOptions: any = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(raw),
    };

    fetch(
      'https://countriesnow.space/api/v0.1/countries/state/cities',
      requestOptions
    )
      .then((response) => response.json())
      .then((result) => {
        setCities(result?.data);
      })
      .catch((error) => console.log('error', error));
  };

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
          setFormData((prev: any) => ({
            ...prev,
            productImage: formData.productImage,
          }));
        }
      }
    }
  };

  const [keywords, setKeywords] = useState<readonly Option[]>([]);
  const [inputValue, setInputValue] = useState('');

  //  create a string keyword object to send in payload
  const createKeywordObject = (array: any) => {
    return array.map((item: any) => item.label);
  };

  const handleUpdateKeyboard = (array: string[]) => {
    // split strings and map to objects
    const keywordArray = array.map((item) => ({
      label: item,
      value: item,
    }));

    // Update the keywords
    setKeywords(keywordArray);
  };

  const handleKeyDown: KeyboardEventHandler = (event) => {
    if (!inputValue) return;
    switch (event.key) {
      case 'Enter':
      case 'Tab':
        setKeywords((prev) => [...prev, createOption(inputValue.trim())]);
        setInputValue('');
        event.preventDefault();
    }
  };

  const handleRedirectToProductList = () => {
    setTimeout(() => {
      router.push('/app/product');
    }, 2000);
  };
  const handleDuplicateAction = async () => {
    setContinueModal(false);

    const input = productInputRef.current;

    try {
      if (requestApproval) {
        const { data } = await productRequestAction({
          variables: {
            input,
          },
        });

        trackMixpanelEvent(TRACK_PRODUCT_REQUEST_CUSTOM_PRODUCT, {
          success: data?.createProductRequest?.success,
        });

        if (data?.createProductRequest?.success) {
          toast.success(data?.createProductRequest?.message);
          handleRedirectToProductList();
        } else {
          toast.error(data?.createProductRequest?.message);
        }
        return;
      }

      const productIdForUpdate = id;

      if (productIdForUpdate) {
        const { data } = await updateProduct({
          variables: {
            input,
            productId: productIdForUpdate,
          },
        });

        trackMixpanelEvent(TRACK_PRODUCT_UPDATED, {
          success: data?.updateProduct?.success,
        });

        if (data?.updateProduct?.success) {
          toast.success(data?.updateProduct?.message);
          handleRedirectToProductList();
        } else {
          toast.error(data?.updateProduct?.message);
        }
      } else {
        const { data } = await createProduct({
          variables: {
            input,
            sellerId: currentSellerId,
          },
        });

        trackMixpanelEvent(TRACK_PRODUCT_CREATED, {
          success: data?.createProduct?.success,
        });

        if (data?.createProduct?.success) {
          toast.success(data?.createProduct?.message);
          handleRedirectToProductList();
        } else {
          toast.error(data?.createProduct?.message);
        }
      }
    } catch (err: any) {
      toast.error(err?.networkError?.result?.errors?.[0]?.message);
    } finally {
     
      productInputRef.current = null;
    }
  };

  // handle form submit
  const onSubmit = async (e: any) => {
    // check for user Kyb is done or not
    if (getKycStatus(sellerData?.kyc)) {
      setShowKybPopup(true);
      return;
    }
    const manufacturedDate = attributes.find(
      (attr) => attr.label === 'manufacturerDate'
    );
    const expiryDate = attributes.find((attr) => attr.label === 'expiryDate');
    const storageTypeAttr = attributes.find((attr) => attr.label === 'storageTypeId');
    const attributeProduct = attributes.find(
      (attr) => attr.label === 'customAttributes'
    );
    const hsnCode = attributes.find((attr) => attr.label === 'hsnCode');
    const productValue = attributes.find((attr) => attr.label === 'value');
    const keywordsData = createKeywordObject(keywords);
    let manufacturerDateError = '';
    let expiryDateError = '';
    let productKeywordsError = '';
    let discountedPriceError = '';
    let quantityError = '';
    let attributeError = '';
    let valueError = '';
    let storageTypeError = '';

    if (!manufacturedDate || !manufacturedDate.value.trim()) {
      manufacturerDateError = 'Manufactured Date is required';
    }
    if(!storageTypeAttr || !storageTypeAttr.value.trim()) {
      storageTypeError = 'Storage Type is required';
    }
    if (parseInt(formData.discountedPrice) > parseInt(formData.actualPrice)) {
      discountedPriceError =
        "Discounted Price can't be greater than actual price";
    }
    if (parseInt(formData.minQuantity) > parseInt(formData.availableQuantity)) {
      quantityError =
        "Minimum quantity can't be greater than available quantity";
    }
    if (!expiryDate || !expiryDate.value.trim()) {
      expiryDateError = 'Expiry Date is required';
    } else if (manufacturedDate && manufacturedDate.value.trim() && expiryDate.value.trim()) {
      // Check if expiry date is after manufacture date
      const mfgDate = new Date(manufacturedDate.value);
      const expDate = new Date(expiryDate.value);
      
      if (expDate <= mfgDate) {
        expiryDateError = 'Expiry Date must be at least 1 day after Manufacture Date';
      }
    }
    if (!keywordsData || keywordsData.length === 0) {
      productKeywordsError = 'Product Keywords are required';
    }
    if (!keywordsData || !keywordsData.every((kw: any) => /^[a-zA-Z0-9,\s]*$/.test(kw))) {
  productKeywordsError = 'Product Keywords can only contain text or numbers.';
} 
// Check number of keywords
else if (keywordsData.length > 10) {
  productKeywordsError = 'You can enter a maximum of 10 keywords.';
} 
// Check length of each keyword
else if (keywordsData.some((kw: any) => kw.length > 50)) {
  productKeywordsError = 'Each keyword can be a maximum of 50 characters.';
}
     // if (!attributeProduct || !/^[a-zA-Z0-9\s]*$/.test(attributeProduct.value)) {
    //   attributeError = 'Attribute can only contain text or numbers.';
    // }
    // if (!productValue || !/^[a-zA-Z0-9\s]*$/.test(productValue.value)) {
    //   valueError = 'Value can only contain text or numbers.';
    // }
    // show errors
    if (
      manufacturerDateError ||
      expiryDateError ||
      storageTypeError ||
      productKeywordsError ||
      quantityError ||
      discountedPriceError ||
      attributeError ||
      valueError
    ) {
      setError({
        ...error,
        manufacturerDate: manufacturerDateError,
        expiryDate: expiryDateError,
        storageType: storageTypeError,
        productKeywords: productKeywordsError,
        discountedPrice: discountedPriceError,
        quantity: quantityError,
        attribute: attributeError,
        value: valueError,
      });
      return;
    }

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
          productName: formData?.productName,
          ...(!requestApproval && {
            productSubCategoryId: formData?.subCategory || '',
          }),
          ...(!requestApproval && {
            productCategoryId: formData?.category || '',
          }),
          farmId: formData?.farmName,
          description: formData?.description,
          image: formData?.productImage,
          images: formData?.imageVideos,
        },
        tradeInfo: 
        {
          documents: formData?.certificates ? formData?.certificates : '',
          unitPrice: Number(parseFloat(formData?.actualPrice).toFixed(2)),
          discountedPrice: Number(
            parseFloat(formData?.discountedPrice).toFixed(2)
          ),
          minQuantity: parseInt(formData?.minQuantity),

          stock: parseInt(formData?.availableQuantity),
          unitType: formData?.unitType.toLowerCase(),
          pickupTime: {
            minimum: parseInt(formData?.minDuration),
            maximum: parseInt(formData?.maxDuration),
          },
        },
        keySpecification: {
          ...newData,
          keywords: keywordsData,
        },
        sampleProductInfo: {
          sampleAvailability: formData?.sampleAvailability,
          ...(formData?.sampleAvailability && {
            samplePricePerPiece: Number(
              parseFloat(formData?.samplePricePerPiece)?.toFixed(2)
            ),
            sampleUnit: formData?.sampleUnit,
            sampleQuantityMax: parseInt(formData?.sampleQuantityMax),
            sampleDescription: formData?.sampleDescription,
          }),
        },
        ...(formData?.listingType === 'future'
          ? {
              isFutureHarvest: true,
              futureHarvestStatus: 'pending',
              futureHarvestDateRange: {
                startDate: dateRange.fromDate,
                endDate: dateRange.toDate,
              },
            }
          : {
              isFutureHarvest: formData?.listingType === 'future',
            }),
      };

      const { data } = await checkProductDuplication({
        variables: {
          input: input,
          sellerId: currentSellerId,
          ...(id && { productId: id }),
        },
      });

      // handle response
      if (data?.checkProductDuplication?.success) {
        productInputRef.current = input;
        handleDuplicateAction();
      } 
      else if (!data?.checkProductDuplication?.success && data?.checkProductDuplication?.warning ){
        if(data?.checkProductDuplication?.data)
        {
          setTextline1("You already have a listing for this product.")
          setTextline2("Do you want to edit the existing listing, please click yes.")
          setMatchProductId(data?.checkProductDuplication?.data?.id)
          setContinueModal(true)
          setAddedexistingproduct(false)
        }
        else{
          setTextline1("This product appears to be very similar to an existing listing ")
          setTextline2("in your inventory. Do you still want to proceed ?.")
          setContinueModal(true)
          setAddedexistingproduct(true)
          productInputRef.current = input;
        }
      

      }
       else {
        toast.error(data?.checkProductDuplication?.message);
      }
    } catch (err: any) {
      // product request

      toast.dismiss(toastId);
      toast.error(err?.networkError?.result?.errors?.[0]?.message);
      console.log(err);
    } finally {
      {
        toast.dismiss(toastId);
      }
    }
  };

  const removeCertificate = (id: any) => {
    const filter = formData.certificates?.filter((item: any) => item !== id);
    setFormData((prev: any) => ({ ...prev, certificates: filter }));
    CertificateRef.current.value = null;
  };

  const removeImageVideo = (id: any) => {
    const filter = formData.imageVideos?.filter((item: any) => item !== id);
    setFormData((prev: any) => ({ ...prev, imageVideos: filter }));
    VideoRef.current.value = null;
  };

  const { data: getProductDetails } = useQuery(GET_PRODUCT_DETAILS, {
    variables: {
      sellerId: currentSellerId,
      productId: id,
    },
    fetchPolicy: 'network-only',
    skip: !currentSellerId || !id,
  });
  const { data: profileData } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: currentSellerId,
    },
    skip: !currentSellerId,
  });
  const sellerData = profileData?.getSellerDetailsById?.data;

  const { data: productCategoryData } = useQuery(GET_PRODUCT_CATEGORY);

  // api - get product subcategory
  const [
    fetchProductSubCategories,
    { data: productSubCategoryData, refetch: refetchSubcategoryList },
  ] = useLazyQuery(GET_PRODUCT_SUB_CATEGORIES);

  const { data: productStorageData } = useQuery(GET_STORAGE_DETAILS, {
    variables: {},
  });

  const { data: farmData, refetch: refetchFarmData } = useQuery(
    GET_FARM_DETAILS,
    {
      variables: {
        sellerId: currentSellerId,
      },
      skip: !currentSellerId,
    }
  );

  const farmDataList = farmData?.getFarmDetails?.data;
  const productCategoryList = productCategoryData?.listProductCategories?.data;
  const productSubCategoryList =
    productSubCategoryData?.listProductSubCategories?.data;
  const storageDataList = productStorageData?.getStorageDetails?.data;

  // handle get sub category
  const handleFetchSubCategories = (categoryId: string) => {
    if (categoryId) {
      fetchProductSubCategories({
        variables: {
          categoryId,
        },
      });
    }
  };
  const handleGetData = () => {
    setFarmDetail(farmDataList);
    setCategoryList(productCategoryList);
    setSubCategoryList(productSubCategoryList);
    setStorageList(storageDataList);
  };

  // function to handle get subcategory based on category id
  const handleGetSubCategoryList = (categoryId: string) => {
    setSelectedCategory(categoryId);
    if (categoryId) handleFetchSubCategories(categoryId);
  };

  useEffect(() => {
    handleGetData();
  }, [
    farmDataList,
    productCategoryList,
    productSubCategoryList,
    storageDataList,
  ]);

  useEffect(() => {
    if (getProductDetails) {
      setLoading(true);
      getProductData();
      // setting productName on edit page
      const setProductName = getProductDetails?.getProductDetailsById?.data;
      const dropdownData = {
        id: setProductName?.id,
        label: setProductName?.productName,
        value: setProductName?.productName,
      };
      setSelectedAdminProduct(dropdownData);
    }
  }, [getProductDetails]);
  useEffect(()=>{
    if(ModeType==='ai' && AIData){
    setLoading(true);
     getAIProductData()
    const setProductName = AIData;
      const dropdownData = {
        id: setProductName?.id,
        label: setProductName?.productName,
        value: setProductName?.productName,
      };
      setSelectedAdminProduct(dropdownData);
    }
  },[ModeType,AIData,aitype])

  useEffect(() => {
    if (getProductDetails && getProductDetails.getProductDetailsById) {
      const productDetails = getProductDetails.getProductDetailsById.data;
      setProductStatus(productDetails?.productStatus);
      setSelectedCategory(productDetails?.productCategoryId);
      setSelectedSubCategory(productDetails?.productSubCategoryId);
      setSelectedFarmName(productDetails?.farmId);
      setSelectedUnitType(productDetails?.unitType);
      setSelectedStorageType(productDetails?.attributes?.storageTypeId);

      if (productDetails?.productCategoryId) {
        handleGetSubCategoryList(productDetails?.productCategoryId);
      }
      if (productDetails?.productStatus === 'rejected') {
        setSelectedAdminProduct({ id: '', label: 'Other', value: 'Other' });
        setRequestApproval(true);
      } else if (productDetails?.productStatus === 'pending') {
        setRequestApproval(true);
        const temp = adminProductNamesList?.length
          ? adminProductNamesList?.filter(
              (item: any) =>
                item?.productName === productDetails?.productDetails
            )
          : [];
        setSelectedAdminProduct(temp);
      }
    }
  }, [getProductDetails]);
  // Showing the status of kyc/kyb to user
  useEffect(() => {
    if (!sellerData) return;

    if (!sellerData.onboardedStatus) {
      SetShowOnboardingAlert(true);
      setShowKybPopup(false);
      return;
    }
    if (
      sellerData &&
      getKycStatus(sellerData?.kyc) &&
      sellerData?.onboardedStatus
    ) {
      SetShowOnboardingAlert(false);
      setShowKybPopup(true);
    }
  }, [sellerData]);
useEffect(()=>{
  if(ModeType==="ai"){
    setShowAiUploadModal(true)
  }
},[ModeType])
  const getProductData = () => {
    showSpinner(true);
    try {
      const res = getProductDetails?.getProductDetailsById?.data;
      setFormData({
        ...formData,
        productName: res?.productName,
        category: res?.productCategoryId || '',
        subCategory: res?.productSubCategoryId || '',
        farmName: res?.farmId,
        productImage: res?.image,
        minQuantity: res?.minQuantity,
        unit: res?.unitPrice,
        imageVideos: res?.images ? res?.images : [],
        description: res?.description,
        unitType: res?.unitType,
        availableQuantity: res?.stock,
        actualPrice: res?.unitPrice,
        discountedPrice: res?.discountedPrice,
        certificates: res?.documents ? res?.documents : [],
        minDuration: res?.pickupTime?.minimum,
        maxDuration: res?.pickupTime?.maximum,
        // sample product
        sampleAvailability: res?.sampleAvailability || false,
        samplePricePerPiece: res?.samplePricePerPiece || '',
        sampleUnit: res?.sampleUnit || '',
        sampleQuantityMax: res?.sampleQuantityMax || '',
        sampleDescription: res?.sampleDescription || '',
        listingType: res?.isFutureHarvest ? 'future' : 'current',
          futureStartDate: res?.futureHarvestDateRange?.startDate,
                                            futureEndDate:res?.futureHarvestDateRange?.endDate,
        // harvestStatus: res?.futureHarvestStatus || '',
      });
      setDateRange({
        fromDate: res?.futureHarvestDateRange?.startDate,
        toDate: res?.futureHarvestDateRange?.endDate,
        
      });
  

      const updatedAttributes = attributes.map((attribute) => {
        const { label } = attribute;

        if (label === 'storageTypeId' || res.attributes.hasOwnProperty(label)) {
          return {
            ...attribute,
            value:
              label === 'storageTypeId'
                ? res.attributes['storageTypeId']
                  ? res.attributes.storageTypeId
                  : ''
                : res.attributes[label],
          };
        }
        return attribute;
      });
      setAttributes(updatedAttributes);
      handleUpdateKeyboard(res.keywords);
      showSpinner(false);
    } catch (error) {
      console.log(error);
      showSpinner(false);
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };
  const getAIProductData = () => {
    showSpinner(true);
    try {
      const res = AIData;
      setFormData({
        ...formData,
        productName: res.id !=='null' ? res?.productName : res?.product_name,
        category: res.categoryId|| '',
        subCategory: res?.subCategoryId || '',
        farmName: res?.farmId,
        productImage:  res?.images?.[0]?.url||'',
        minQuantity: res?.min_quantity,
        unit: res?.unitPrice,
        description: res?.product_description||res?.description,
        unitType: res?.units,
        availableQuantity: res?.available_quantity,
        actualPrice: res?.actual_price,
        discountedPrice: res?.discounted_price,
      });
      setSelectedUnitType(res?.units);
    
 if(res.id==='null'){

        setSelectedAdminProduct({ id: '', label: 'Other', value: 'Other' });
          setRequestApproval(true);
      }
      else{
         setSelectedCategory(res?.categoryId);
        setSelectedSubCategory(res?.subCategoryId);
       if (res?.categoryId) {
        handleGetSubCategoryList(res?.categoryId);
      }
      }
     // mapping of frontend label -> API response key
const apiKeyMap: Record<string, string> = {
  sku: "sku",
  brand: "brand",
  shelfLife: "shelf_life",
  placeOfOrigin: aitype==="image"?"place_of_origin":"placeoforigin",
  productType: "product_type",
  cultivationType: "cultivation_type",
  variety: "variety",
  packing: aitype==="image"?"packing_type":'packagingdetails',
  customAttributes: "attributes", // special case
  value: "attributes", // special case
};

const updatedAttributes = attributes.map((attribute) => {
  const apiKey = apiKeyMap[attribute.label];


  if (!apiKey) return attribute; // no mapping → return as-is

  // Handle nested attributes (dynamic key/values)
  if (apiKey === "attributes") {
    return {
      ...attribute,
      value: Object.entries(res.attributes || {})
        .map(([key, val]) => `${key}: ${val}`)
        .join(", "), // e.g. "color: Red, grade: A, size: Medium"
    };
  }

  return {
    ...attribute,
    value: res[apiKey] ?? attribute.value,
  };
});

setAttributes(updatedAttributes);

      handleUpdateKeyboard(aitype==="image"?res.product_keywords:res?.keywords);
     
   
      showSpinner(false);
    } catch (error) {
      console.log(error);
      showSpinner(false);
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };
  // useEffect(() => {
  //   if(ModeType==='ai' && AIData) {
  //     const productDetails = AIData;
  //     setProductStatus(productDetails?.productStatus);
  //     setSelectedCategory(productDetails?.categoryId);
  //     setSelectedSubCategory(productDetails?.subCategoryId);
  //     setSelectedFarmName(productDetails?.farmId);
  //     setSelectedUnitType(productDetails?.units);
  //     setSelectedStorageType(productDetails?.attributes?.storageTypeId);

  //     if (productDetails?.categoryId) {
  //       handleGetSubCategoryList(productDetails?.categoryId);
  //     }
  //     if (productDetails?.id === null) {
  //       setSelectedAdminProduct({ id: '', label: 'Other', value: 'Other' });
  //       setRequestApproval(true);
  //     } else if (productDetails?.id) {
  //       setRequestApproval(true);
  //       const temp = adminProductNamesList?.length
  //         ? adminProductNamesList?.filter(
  //             (item: any) =>
  //               item?.productName === productDetails?.productName
  //           )
  //         : [];
  //       setSelectedAdminProduct(temp);
  //     }
  //   }
  // }, [AIData,ModeType]);
  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setCurrentSellerId(getToken);
    }
  }, []);

  const handleSelectFarm = (e: any) => {
    if (e.target.value === 'Add Farm') {
      setShowFarmModal(true);
    } else {
      setFormData((prev: any) => ({
        ...prev,
        farmName: e.target.value,
      }));
    }
  };

  // To empty the value in dropdown of farm
  const resetDropdownValue = () => {
    const dropdown = document.getElementById('farmName') as HTMLSelectElement;
    if (dropdown !== null) {
      dropdown.selectedIndex = 0;
    }
  };

  const handleCloseModal = async () => {
    setShowFarmModal(false);
    resetDropdownValue();
    await refetchFarmData();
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

  // Get minimum expiry date (1 day after manufacture date)
  const getMinExpiryDate = () => {
    const manufacturedDate = attributes.find(
      (attr) => attr.label === 'manufacturerDate'
    );
    
    if (manufacturedDate && manufacturedDate.value && manufacturedDate.value.trim() !== ' ') {
      const mfgDate = new Date(manufacturedDate.value);
      // Add 1 day to manufacture date
      mfgDate.setDate(mfgDate.getDate() + 1);
      
      let month = (mfgDate.getMonth() + 1).toString().padStart(2, '0');
      let day = mfgDate.getDate().toString().padStart(2, '0');
      
      return `${mfgDate.getFullYear()}-${month}-${day}`;
    }
    
    // If no manufacture date selected, return current date
    return getCurrentDate();
  };

  // handle selected product from dropdown
  const handleSelectAdminProduct = (item: any) => {
    if (item?.value !== 'Other') {
      setRequestApproval(false);
      setFormData((prev: any) => ({
        ...prev,
        productName: item?.value,
      }));
    } else {
      setRequestApproval(true);
      if (id) {
        setFormData((prev: any) => ({
          ...prev,
          productName: '',
        }));
      } else {
        setFormData((prev: any) => ({
          ...prev,
          productName: '',
        }));
      }
    }
    setSelectedAdminProduct(item);

    const matchedProduct =
      adminProductListData?.listProductAddedByAdmin?.data?.find(
        (product: any) => product?.id === item?.id
      );

    setSelectedCategory(matchedProduct?.categoryId);
    handleFetchSubCategories(matchedProduct?.categoryId);
    setSelectedSubCategory(matchedProduct?.subCategoryId);

    setFormData((prev: any) => ({
      ...prev,
      category: matchedProduct?.categoryId || '',
      subCategory: matchedProduct?.subCategoryId || '',
    }));
  };
const handleGenerateDescription= async () => {
  try {
    setAidescriptionloading(true);
 
    const payload = {
      product_name: formData?.productName ,
      category: formData?.category ,
      description: formData?.description ,
      // trade_info: formData?.trade_info || "Export quality, bulk orders accepted",
      // logistics_info: formData?.logistics_info || "Delivered in temperature-controlled packaging",
      // product_details: formData?.product_details || "Golden yellow, naturally ripened, sweet taste",
    };

    const res = await fetch(
      `${SELLER_AI_PRODUCT_URL}generate-description`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      throw new Error(`API error: ${res.status}`);
    }

    const data = await res.json();
    if (data?.product_description) {
      setFormData((prev: any) => ({
        ...prev,
        description: data.product_description,
      }));
    }
  } catch (error) {
    console.error("Error generating description:", error);
    toast.error('Error generating description')
    // alert("Failed to generate description. Please try again.");
  } finally {
    setAidescriptionloading(false);
  }
};
console.log("AIDATA",AIData)
  return (
    <>
      <Spinner show={spinner}>
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-12 mx-auto">
              <div className="row mb-8">
                <div className="col-md-12">
                  <div className="d-md-flex justify-content-between align-items-center">
                    <div>
                      <h2>{id ? 'Edit' : 'Add New'} Product</h2>
                    </div>
                       {
                              id &&
                                      <div className="d-flex justify-content-center mt-5 mb-4">
                        <Button
                          className="btn btn-dark"
                         
                          onClick={()=>{
                            window.location.href=`/app/product/prompt-setting?id=${id}`
                          }}
                        >
                         
                          Predictive Prompt Settings
                        </Button>
                      </div>
                            }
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
                  setFieldValue,
                }) => {
                  return (
                    <form onSubmit={handleSubmit}>
                      <div className="row">
                        <div className="col-lg-7">
                          <div className="card p-5 product-card">
                            <div className="row">
                              <h4 className="mb-4">Product Information</h4>
                              <div className="col-lg-12">
                                <div className="form-group pb-3">
                                  <label className="form-label">
                                    Select Listing{' '}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <select
                                    className="form-select"
                                    aria-label="Default select example"
                                    value={formData.listingType}
                                    onChange={(e) => {
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        listingType: e.target.value,
                                      }));
                                    }}
                                  >
                                    <option value="current">
                                      Current Listing
                                    </option>
                                    <option value="future">
                                      Future Listing
                                    </option>
                                  </select>
                                  {errors.listingType &&
                                    touched.listingType && (
                                      <p className="text-danger">
                                        {errors.listingType}
                                      </p>
                                    )}
                                </div>
                              </div>

                              {/* Show checkbox only if Future Listing */}
                              {/* {formData.listingType === 'future' && (
                                <>
                                  <div>
                                    <label className="form-label">
                                      Select Status Type{' '}
                                      <span className="text-danger">*</span>
                                    </label>
                                  </div>

                                  <div className="col-lg-6">
                                    <div className="form-check mb-3">
                                      <input
                                        type="radio"
                                        className="form-check-input"
                                        id="harvested"
                                        name="harvestStatus"
                                        value="harvested"
                                        checked={
                                          formData.harvestStatus === 'harvested'
                                        }
                                        disabled={id !== undefined}
                                        onChange={(e) =>
                                          setFormData((prev: any) => ({
                                            ...prev,
                                            harvestStatus: e.target.value,
                                          }))
                                        }
                                      />
                                      <label
                                        className="form-check-label"
                                        htmlFor="harvested"
                                      >
                                        Harvested
                                      </label>
                                    </div>
                                  </div>

                                  <div className="col-lg-6">
                                    <div className="form-check mb-3">
                                      <input
                                        type="radio"
                                        className="form-check-input"
                                        id="pending"
                                        name="harvestStatus"
                                        value="pending"
                                        checked={
                                          formData.harvestStatus === 'pending'
                                        }
                                        disabled={id !== undefined}
                                        onChange={(e) =>
                                          setFormData((prev: any) => ({
                                            ...prev,
                                            harvestStatus: e.target.value,
                                          }))
                                        }
                                      />
                                      <label
                                        className="form-check-label"
                                        htmlFor="notHarvested"
                                      >
                                        Not Harvested
                                      </label>
                                    </div>
                                  </div>
                                  {errors.harvestStatus &&
                                    touched.harvestStatus && (
                                      <p className="text-danger">
                                        {errors.harvestStatus}
                                      </p>
                                    )}
                                </>
                              )} */}

                              {/* Show future date only if harvested checkbox is checked */}
                              {formData.listingType === 'future' && (
                                <>
                                  <label className="form-label">
                                    Select Ready Date Range{' '}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <div className="row mb-2">
                                    {/* Start Date */}
                                    <div className="col-lg-6">
                                      <DatePicker
                                        selected={dateRange.fromDate}
          
                                        onChange={(date: Date) => {
                                          if (!date) return;
                                          const formatted = moment(date)
                                            .startOf('day')
                                            .toISOString();

                                          setDateRange((prev) => ({
                                            ...prev,
                                            fromDate: date,
                                          }));
                                          setFormData((prev: any) => ({
                                            ...prev,
                                            futureStartDate: formatted,
                                          }));
                                        }}
                                        placeholderText="From"
                                        className="form-control"
                                        dateFormat="yyyy-MM-dd"
                                        minDate={moment().add(1, "day").toDate()}
                                        icon={
                                          <img
                                            src={DATEPICKER_ICON?.src}
                                            alt="datePicker"
                                            className="cursor-pointer"
                                          />
                                        }
                                        toggleCalendarOnIconClick
                                        showIcon
                                      />
                                      {errors.futureStartDate &&
                                        touched.futureStartDate && (
                                          <p className="text-danger">
                                            {errors.futureStartDate}
                                          </p>
                                        )}
                                    </div>

                                    {/* End Date */}
                                    <div className="col-lg-6">
                                      <DatePicker
                                        selected={dateRange.toDate}
                                        onChange={(date: Date) => {
                                          if (!date) return;
                                          const diffDays = moment(date).diff(
                                            moment(dateRange.fromDate),
                                            'days'
                                          );
                                          if (diffDays > 30) {
                                            alert(
                                              'You can only select up to 30 days from start date'
                                            );
                                            return;
                                          }

                                          const formatted = moment(date)
                                            .endOf('day')
                                            .toISOString();

                                          setDateRange((prev) => ({
                                            ...prev,
                                            toDate: date,
                                          }));
                                          setFormData((prev: any) => ({
                                            ...prev,
                                            futureEndDate: formatted,
                                          }));
                                        }}
                                        placeholderText="To"
                                        className="form-control"
                                        dateFormat="yyyy-MM-dd"
                                        minDate={
                                          dateRange?.fromDate || undefined
                                        }
                                        maxDate={
                                          dateRange?.fromDate
                                            ? moment(dateRange.fromDate)
                                                .add(30, 'days')
                                                .toDate()
                                            : undefined
                                        }
                                        icon={
                                          <img
                                            src={DATEPICKER_ICON.src}
                                            alt="datePicker"
                                            className="cursor-pointer"
                                          />
                                        }
                                        toggleCalendarOnIconClick
                                        showIcon
                                      />
                                      {errors.futureEndDate &&
                                        touched.futureEndDate && (
                                          <p className="text-danger">
                                            {errors.futureEndDate}
                                          </p>
                                        )}
                                    </div>
                                  </div>
                                </>
                              )}
                            </div>

                            <div className="row mt-1">
                              {/* product name dropdown */}
                              {/* productStatus !== 'accepted' && */}
                              {productStatus !== 'pending' && (
                                <div
                                  className={`${
                                    requestApproval ? 'col-lg-6' : 'col-lg-12'
                                  } form-group pb-3`}
                                >
                                  <label className="form-label">
                                    Product Name{' '}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <Select
                                    value={selectedAdminProduct}
                                    onChange={(e) => {
                                      handleSelectAdminProduct(e);
                                    }}
                                    placeholder="Select Product"
                                    options={adminProductNamesList}
                                    // isDisabled={!id}
                                    isDisabled={disbaledproduct}
                                  />
                                  {errors.productName &&
                                    touched.productName && (
                                      <p className="text-danger">
                                        {errors.productName}
                                      </p>
                                    )}
                                </div>
                              )}
                              {/* enter product name */}
                              {(requestApproval ||
                                productStatus === 'pending') && (
                                <div className="col-lg-6 form-group pb-3">
                                  <label className="form-label">
                                    Enter Product Name{' '}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <input
                                    className="form-control "
                                    type="text"
                                    name="productName"
                                    value={formData?.productName}
                                    disabled={disableForm}
                                    onChange={(e) => {
                                      const inputValue = e.target.value;
                                      // prevent to enter char > 50
                                      if (inputValue.length <= 50) {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          productName: inputValue,
                                        }));
                                      }
                                    }}
                                  />
                                  {errors.productName &&
                                    touched.productName && (
                                      <p className="text-danger">
                                        {errors.productName}
                                      </p>
                                    )}
                                </div>
                              )}
                            </div>

                            {/* category */}
                            {!requestApproval && (
                              <div className="row">
                                <div className="col-lg-6">
                                  <div className="form-group pb-3">
                                    <label className="form-label">
                                      Category{' '}
                                      <span className="text-danger">*</span>
                                    </label>
                                    <select
                                      className="form-select"
                                      aria-label="Default select example"
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          category: e.target.value,
                                        }));
                                        handleGetSubCategoryList(
                                          e.target.value
                                        );
                                      }}
                                      // defaultValue={getProductDetails?.getProductDetailsById?.data?.productCategoryName}
                                      // selected={selectedCategory}
                                      defaultValue={selectedCategory}
                                      disabled
                                    >
                                      <option value="">Select Category</option>
                                      {categoryList?.map((item, index) => (
                                        <option
                                          value={item.id}
                                          key={index}
                                          selected={
                                            item.id === selectedCategory
                                          }
                                        >
                                          {item.name ? item.name : ''}
                                        </option>
                                      ))}
                                    </select>
                                    {errors.category && touched.category && (
                                      <p className="text-danger">
                                        {errors.category}
                                      </p>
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
                                      defaultValue={selectedSubCategory}
                                      disabled
                                    >
                                      {selectedSubCategory !== '' ? (
                                        ''
                                      ) : (
                                        <option value="">
                                          Select subcategory
                                        </option>
                                      )}

                                      {subCategoryList &&
                                        subCategoryList?.map((item, index) => (
                                          <option
                                            value={item.id}
                                            key={index}
                                            selected={
                                              item.id === selectedSubCategory
                                            }
                                          >
                                            {item.name ? item.name : ''}
                                          </option>
                                        ))}
                                    </select>

                                    {errors.subCategory &&
                                      touched.subCategory && (
                                        <p className="text-danger">
                                          {errors.subCategory}
                                        </p>
                                      )}
                                  </div>
                                </div>
                              </div>
                            )}
                            <div className="row">
                              <div className="col-lg-12">
                                <div className="form-group pb-3">
                                  <label className="form-label">
                                    Farm Name
                                    <span className="text-danger">*</span>
                                  </label>
                                  <select
                                    className="form-select"
                                    aria-label="Default select example"
                                    onChange={(e) => {
                                      handleSelectFarm(e);
                                    }}
                                    id="farmName"
                                    // defaultValue={getProductDetails?.getProductDetailsById?.data?.farmName}
                                    name="farmName"
                                    defaultValue={selectedFarmName}
                                    disabled={disableForm}
                                  >
                                    <option value="">Select your farm</option>
                                    {farmDetail?.map((item, index) => (
                                      <option
                                        value={item.id}
                                        key={index}
                                        selected={item.id === selectedFarmName}
                                      >
                                        {item.farmName ? item.farmName : ''}
                                      </option>
                                    ))}
                                    <option value="Add Farm">
                                      Add New Farm
                                    </option>
                                  </select>
                                  {errors.farmName && touched.farmName && (
                                    <p className="text-danger">
                                      {errors.farmName}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="col-lg-12">
                                <div className="form-group pb-3">
                                  <label
                                    className="form-label-custom"
                                    htmlFor="name"
                                  >
                                    <span className="form-label-custom me-1">
                                      Product Description
                                    </span>
                                    <span className="text-danger">*{' '}</span>
                                    <Tooltip>
                                      Add detailed, formatted product info
                                      (grade, variety, specs, certifications).
                                      Max 5000 chars.
                                    </Tooltip>
                                  </label>
                                  <TextEditor
                                    defaultContent={values?.description}
                                    type="product"
                                    onChange={(val: string) => {
                                      setFieldValue('description', val);
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        description: val,
                                      }));
                                    }}
                                  />

                                  {/* <textarea
                                    className="form-control "
                                    name="description"
                                    value={formData?.description}
                                    onChange={(e) => {
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        description: e.target.value,
                                      }));
                                    }}
                                    disabled={disableForm}
                                  ></textarea> */}
                                  {errors.description &&
                                    touched.description && (
                                      <p className="text-danger">
                                        {errors.description}
                                      </p>
                                    )}
                      <div className="d-flex justify-content-end mt-3">
          <button
            type="button"
             className="btn btn-dark"
            onClick={handleGenerateDescription}
            disabled={AIDescriptionLoading}
          >
            {AIDescriptionLoading ? "Generating..." : "Generate Description using AI"}
          </button>
        </div>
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
                                  className="form-control file_choose"
                                  type="file"
                                  name="productImage"
                                  accept="image/*"
                                  ref={fileref}
                                  onChange={handleChangeImage}
                                  disabled={disableForm}
                                />
                                {errors.productImage &&
                                  touched.productImage && (
                                    <p className="text-danger">
                                      {errors.productImage}
                                    </p>
                                  )}
                              </div>
                            </div>

                            <div className="col-lg-12 pb-3 d-flex flex-wrap gap-2">
                              {formData?.productImage && (
                                <div className="position-relative ">
                                  <a
                                    href={formData?.productImage}
                                    target="_blank"
                                    aria-disabled={disableForm}
                                  >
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
                                        fileref.current.value = null;
                                      }}
                                      aria-disabled={disableForm}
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
                                  className="form-control file_choose"
                                  type="file"
                                  accept="image/*,video/*"
                                  ref={VideoRef}
                                  name="imageVideos"
                                  onChange={handleChangeImage}
                                  disabled={disableForm}
                                />
                              </div>
                            </div>

                            <div className="col-lg-12 pb-3 d-flex flex-wrap gap-2">
                              {formData?.imageVideos?.map(
                                (item: any, index: any) =>
                                  item?.type === 'image' ? (
                                    <div
                                      key={index}
                                      className="position-relative "
                                    >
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
                                        aria-disabled={disableForm}
                                      ></i>
                                    </div>
                                  ) : (
                                    <div
                                      key={index}
                                      className="position-relative"
                                    >
                                      <a
                                        href={item?.url}
                                        target="_blank"
                                        key={index}
                                      >
                                        <video
                                          autoPlay
                                          muted
                                          loop
                                          className="d-block "
                                          style={{
                                            width: '160px',
                                            height: '100px',
                                          }}
                                        >
                                          <source
                                            src={item?.url}
                                            type="video/mp4"
                                          />
                                        </video>
                                      </a>
                                      <i
                                        className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                        onClick={() => removeImageVideo(item)}
                                        aria-disabled={disableForm}
                                      ></i>
                                    </div>
                                  )
                              )}
                            </div>

                            <div className="row mt-3">
                              <h4>Trade Information</h4>
                              <div className="col-lg-6">
                                <div className="form-group pb-3">
                                  <label className="form-label">
                                    Units<span className="text-danger">*</span>
                                  </label>
                                  <div className="custom-select-dropdown">
                                    <select
                                      className="form-control"
                                      name="unitType"
                                      onChange={(e) => {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          unitType: e.target.value,
                                        }));
                                      }}
                                      defaultValue={selectedUnitType}
                                      disabled={disableForm}
                                    >
                                      <option value="">Select Units</option>
                                      {unitsDropdownOption?.map(
                                        (item, index: number) => (
                                          <option
                                            value={item?.value}
                                            key={index}
                                            selected={
                                              item?.value === selectedUnitType
                                            }
                                            disabled={disableForm}
                                          >
                                            {item?.label ? item?.label : ''}
                                          </option>
                                        )
                                      )}
                                    </select>
                                  </div>
                                  {errors.unitType && touched.unitType && (
                                    <p className="text-danger">
                                      {errors.unitType}
                                    </p>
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
                                    placeholder="e.g. 1 to 9999999999"
                                    className="form-control"
                                    type="number"
                                    name="availableQuantity"
                                    value={formData?.availableQuantity}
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
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          availableQuantity: inputValue,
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
                                    disabled={disableForm}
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
                                    Minimum Quantity{' '}
                                    <span className="text-msg">
                                      (In above selected Unit)
                                    </span>
                                    <span className="text-danger">*</span>
                                  </label>
                                  <input
                                    className="form-control"
                                    type="number"
                                    name="minQuantity"
                                    value={formData?.minQuantity}
                                    min="1"
                                    disabled={disableForm}
                                    onChange={(e) => {
                                      const inputValue = e.target.value;
                                      // Check if the input is not negative
                                      if (
                                        parseFloat(inputValue) >= 0 ||
                                        inputValue === '' ||
                                        inputValue === '-'
                                      ) {
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          minQuantity: inputValue,
                                        }));
                                      }
                                    }}
                                  />
                                  {errors.minQuantity &&
                                    touched.minQuantity && (
                                      <p className="text-danger">
                                        {errors.minQuantity}
                                      </p>
                                    )}
                                  {error.quantity && (
                                    <p className="text-danger">
                                      {error.quantity}
                                    </p>
                                  )}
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
                                      type="text"
                                      name="actualPrice"
                                      value={formData?.actualPrice}
                                      disabled={disableForm}
                                      onChange={(e) => {
                                        let inputValue = e.target.value;
                                        // Remove any non-numeric characters except period
                                        inputValue = inputValue.replace(
                                          /[^0-9.]/g,
                                          ''
                                        );
                                        // Check if there is more than one decimal point
                                        const decimalCount =
                                          inputValue.split('.').length - 1;
                                        if (decimalCount <= 1) {
                                          // Check if there are more than two digits after the decimal point
                                          const decimalIndex =
                                            inputValue.indexOf('.');
                                          if (
                                            decimalIndex !== -1 &&
                                            inputValue.substring(
                                              decimalIndex + 1
                                            ).length > 2
                                          ) {
                                            // If there are more than two digits, truncate the input
                                            inputValue = inputValue.substring(
                                              0,
                                              decimalIndex + 3
                                            );
                                          }
                                          setFormData((prev: any) => ({
                                            ...prev,
                                            actualPrice: inputValue,
                                          }));
                                        }
                                      }}
                                    />
                                    {errors.actualPrice &&
                                      touched.actualPrice && (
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
                                    </label>
                                    <input
                                      className="form-control"
                                      type="text" // Change type to text to allow custom input handling
                                      name="discountedPrice"
                                      value={formData?.discountedPrice}
                                      disabled={disableForm}
                                      onChange={(e) => {
                                        let inputValue = e.target.value;
                                        // Remove any non-numeric characters except period
                                        inputValue = inputValue.replace(
                                          /[^0-9.]/g,
                                          ''
                                        );
                                        // Check if there is more than one decimal point
                                        const decimalCount =
                                          inputValue.split('.').length - 1;
                                        if (decimalCount <= 1) {
                                          // Check if there are more than two digits after the decimal point
                                          const decimalIndex =
                                            inputValue.indexOf('.');
                                          if (
                                            decimalIndex !== -1 &&
                                            inputValue.substring(
                                              decimalIndex + 1
                                            ).length > 2
                                          ) {
                                            // If there are more than two digits, truncate the input
                                            inputValue = inputValue.substring(
                                              0,
                                              decimalIndex + 3
                                            );
                                          }
                                          setFormData((prev: any) => ({
                                            ...prev,
                                            discountedPrice: inputValue,
                                          }));
                                        }
                                      }}
                                    />

                                    {/* <input
                                    className="form-control"
                                    type="number"
                                    name="discountedPrice"
                                    value={formData?.discountedPrice}
                                    onChange={(e) => {
                                      const inputValue = e.target.value;
                                      // Check if the input is not negative

                                      setFormData((prev: any) => ({
                                        ...prev,
                                        discountedPrice: inputValue,
                                      }));
                                    }}
                                  /> */}
                                  </div>
                                  {error.discountedPrice && (
                                    <p className="text-danger">
                                      {error.discountedPrice}
                                    </p>
                                  )}
                                </div>
                              </>
                            </div>

                            <div className="col-lg-12 mt-4">
                              <div className="form-group pb-3">
                                <label className="form-label">
                                  Product Certificates
                                </label>
                                <input
                                  className="form-control file_choose"
                                  type="file"
                                  accept="image/*,.pdf"
                                  ref={CertificateRef}
                                  name="certificates"
                                  onChange={handleChangeImage}
                                  disabled={disableForm}
                                />
                              </div>
                            </div>
                            <div className="col-lg-12 pb-3 d-flex gap-1">
                              {formData?.certificates?.map(
                                (item: any, i: any) => (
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
                                          onClick={() =>
                                            removeCertificate(item)
                                          }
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
                                          onClick={() =>
                                            removeCertificate(item)
                                          }
                                        ></i>
                                      </div>
                                    )}
                                  </div>
                                )
                              )}
                            </div>

                            <div className="row mt-3">
                              <h4>Logistics Information</h4>
                              <div className="col-lg-12">
                                <div className="form-group pb-3">
                                  <label className="form-label">
                                    Expected Pick up duration (Hours){''}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <div className="col-lg-4">
                                    <div className="form-group pb-3">
                                      <div className="d-flex justify-content-center align-items-center">
                                        <input
                                          placeholder="4"
                                          className="form-control"
                                          // maxLength={2}
                                          maxLength={2}
                                          type="number"
                                          name="minDuration"
                                          value={formData?.minDuration}
                                          min="1"
                                          disabled={disableForm}
                                          onChange={(e) => {
                                            const inputValue = e.target.value;
                                            // Check if the input is not negative
                                            if (
                                              parseFloat(inputValue) >= 0 ||
                                              inputValue === '' ||
                                              inputValue === '-'
                                            ) {
                                              setFormData((prev: any) => ({
                                                ...prev,
                                                minDuration: inputValue,
                                              }));
                                            }
                                          }}
                                          required
                                        />
                                        <p className="m-4"> To</p>
                                        <input
                                          placeholder="8"
                                          className="form-control"
                                          type="number"
                                          name="maxDuration"
                                          maxLength={2}
                                          min="1"
                                          disabled={disableForm}
                                          onChange={(e) => {
                                            const inputValue = e.target.value;
                                            // Check if the input is not negative
                                            if (
                                              parseFloat(inputValue) >= 0 ||
                                              inputValue === '' ||
                                              inputValue === '-'
                                            ) {
                                              setFormData((prev: any) => ({
                                                ...prev,
                                                maxDuration: inputValue,
                                              }));
                                            }
                                          }}
                                          value={formData?.maxDuration}
                                          required
                                        />
                                      </div>
                                    </div>
                                  </div>
                                  {(errors.minDuration &&
                                    touched.minDuration) ||
                                  (errors.maxDuration &&
                                    touched.maxDuration) ? (
                                    <p className="text-danger">
                                      {errors.minDuration || errors.maxDuration}
                                    </p>
                                  ) : null}
                                  {/* {errors.maxDuration && touched.maxDuration && (
                                  <p className="text-danger">
                                    {errors.maxDuration}
                                  </p>
                                )} */}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="col-lg-5">
                          <div className="card p-5 product-card">
                            <div className="col-lg-12">
                              <div className="row">
                                {attributes?.map((item: any, index: any) => (
                                  <div className="col-lg-6 mt-4" key={index}>
                                    <div className="form-group  pb-3">
                                      <label className="form-label">
                                        {item?.name}{' '}
                                        {item?.name === 'Shelf Life'
                                          ? '(days)'
                                          : ' '}{' '}
                                        {(item?.type === 'date' ||
                                          item?.name === 'Storage Type' ||
                                          item?.name === 'Manufacture Date' ||
                                          item?.name === 'Expiry Date') && (
                                          <span className="text-danger">*</span>
                                        )}
                                      </label>
                                      {item?.type === 'date' ? (
                                        <>
                                          {item?.name ===
                                          'Manufactured Date' ? (
                                            <>
                                              <input
                                                className="form-control cursor-pointer"
                                                // required
                                                type="date"
                                                value={item.value}
                                                max={getCurrentDate()}
                                                onChange={(e) => {
                                                  let temp = [...attributes];
                                                  temp[index].value =
                                                    e.target.value;
                                                  setAttributes(temp);
                                                }}
                                                disabled={disableForm}
                                              />
                                              {error.manufacturerDate && (
                                                <p className="text-danger">
                                                  {error.manufacturerDate}
                                                </p>
                                              )}
                                            </>
                                          ) : item?.name === 'Expiry Date' ? (
                                            <>
                                              <input
                                                className="form-control cursor-pointer"
                                                type="date"
                                                min={getMinExpiryDate()}
                                                value={item.value}
                                                onChange={(e) => {
                                                  let temp = [...attributes];
                                                  temp[index].value =
                                                    e.target.value;
                                                  setAttributes(temp);
                                                }}
                                                name="expiryDate"
                                                disabled={disableForm}
                                              />
                                              {error.expiryDate && (
                                                <p className="text-danger">
                                                  {error.expiryDate}
                                                </p>
                                              )}
                                            </>
                                          ) : (
                                            ''
                                          )}
                                        </>
                                      ) : item?.type === 'storage_type' ? (
                                        <>
                                        <select
                                          className="form-select"
                                          aria-label="Default select example"
                                          onChange={(selectedOption) => {
                                            let temp = [...attributes];
                                            if (
                                              selectedOption &&
                                              typeof selectedOption.target
                                                .value === 'string'
                                            ) {
                                              temp[index].value =
                                                selectedOption.target.value;
                                              setAttributes(temp);
                                              setError({...error, storageType: ''});
                                            }
                                          }}
                                          id="storageType"
                                          name="storageType"
                                          defaultValue={selectedStorageType}
                                          disabled={disableForm}
                                        >
                                          <option value="">
                                            Select Storage Type
                                          </option>
                                          {storageList?.map((item, index) => (
                                            <option
                                              value={item.id}
                                              key={index}
                                              selected={
                                                item.id === selectedStorageType
                                              }
                                            >
                                              {item.type ? item.type : ''}
                                            </option>
                                          ))}
                                        </select>
                                        {error.storageType && (
                                          <p className="text-danger">
                                            {error.storageType}
                                          </p>
                                        )}
                                        </>
                                      ) : item?.type === 'shelf_life' ? (
                                        <input
                                          placeholder={item.placeholder}
                                          className="form-control"
                                          type="number"
                                          value={item?.value}
                                          min="0"
                                          disabled={disableForm}
                                          onChange={(e) => {
                                            const inputValue = e.target.value;
                                            // Check if the input is not negative and not zero
                                            if (
                                              (parseFloat(inputValue) > 0 ||
                                                inputValue === '') &&
                                              inputValue !== '-' &&
                                              inputValue !== '0'
                                            ) {
                                              let temp = [...attributes];
                                              temp[index].value = inputValue;
                                              setAttributes(temp);
                                            }
                                          }}

                                          // onChange={(e) => {
                                          //   const inputValue = e.target.value;
                                          //   // Check if the input is not negative
                                          //   if (
                                          //     parseFloat(inputValue) >= 0 ||
                                          //     inputValue === '' ||
                                          //     inputValue === '-'
                                          //   ) {
                                          //     let temp = [...attributes];
                                          //     temp[index].value = inputValue;
                                          //     setAttributes(temp);
                                          //   }
                                          // }}
                                        />
                                      ) : item?.label === 'customAttributes' ? (
                                        <>
                                          <input
                                            placeholder={item.placeholder}
                                            className="form-control"
                                            type="text"
                                            value={item?.value}
                                            disabled={disableForm}
                                            onChange={(e) => {
                                              let temp = [...attributes];
                                              temp[index].value =
                                                e.target.value;
                                              setAttributes(temp);
                                            }}
                                          />
                                          {error.attribute && (
                                            <p className="text-danger">
                                              {error.attribute}
                                            </p>
                                          )}
                                        </>
                                      ) : item?.label === 'value' ? (
                                        <>
                                          <input
                                            placeholder={item.placeholder}
                                            className="form-control"
                                            type="text"
                                            value={item?.value}
                                            disabled={disableForm}
                                            onChange={(e) => {
                                              let temp = [...attributes];
                                              temp[index].value =
                                                e.target.value;
                                              setAttributes(temp);
                                            }}
                                          />
                                          {error.value && (
                                            <p className="text-danger">
                                              {error.value}
                                            </p>
                                          )}
                                        </>
                                      ) : (
                                        <>
                                          <input
                                            placeholder={item.placeholder}
                                            className="form-control"
                                            type={
                                              item?.label === 'hsnCode'
                                                ? 'number'
                                                : 'text'
                                            }
                                            value={item?.value}
                                            disabled={disableForm}
                                            onChange={(e) => {
                                              let temp = [...attributes];
                                              temp[index].value =
                                                e.target.value;
                                              setAttributes(temp);
                                            }}
                                            onKeyPress={(e) => {
                                              if (item?.label === 'hsnCode') {
                                                // allow only digits for hsnCode
                                                const charCode = e.charCode;
                                                if (
                                                  charCode < 48 ||
                                                  charCode > 57
                                                ) {
                                                  e.preventDefault();
                                                }
                                                // prevent if legnth > 14 for hsnCode
                                                if (
                                                  item?.value &&
                                                  item?.value?.length > 13
                                                ) {
                                                  e.preventDefault();
                                                }
                                              }
                                            }}
                                          />
                                        </>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="col-lg-12">
                              <div className="form-group mt-2">
                                <label className="form-label">
                                  Product Keywords{' '}
                                  <span className="text-danger">*</span>
                                </label>
                                <CreatableSelect
                                  components={components}
                                  inputValue={inputValue}
                                  isClearable
                                  isMulti
                                  menuIsOpen={false}
                                  onChange={(newValue) => setKeywords(newValue)}
                                  onInputChange={(newValue) =>
                                    setInputValue(newValue)
                                  }
                                  onKeyDown={handleKeyDown}
                                  placeholder="Type keyword and press enter"
                                  value={keywords}
                                  className="product_keyword"
                                  isDisabled={disableForm}
                                />
                                {error.productKeywords && (
                                  <p className="text-danger">
                                    {error.productKeywords}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* sample product */}
                            <SampleProductComponent
                              disableForm={disableForm}
                              formData={formData}
                              setFormData={setFormData}
                              values={values}
                              errors={errors}
                              touched={touched}
                            />
                         
                          
                          </div>
                        </div>
                      </div>

                      {/* {productStatus === 'accepted' && ( */}
                      <div className="d-flex justify-content-center mt-5 mb-4">
                        <button
                          className="btn btn-dark"
                          disabled={
                            createProductLoading ||
                            updateProductLoading ||
                            productRequestLoading ||
                            disableForm
                          }
                          type="submit"
                        >
                          {createProductLoading ? (
                            <>
                              <span
                                className="spinner-border spinner-border-sm loader-btn"
                                role="status"
                                aria-hidden="true"
                              ></span>
                              <span className="sr-only px-3">Loading...</span>
                            </>
                          ) : (
                            buttonText
                          )}
                        </button>
                      </div>
                      {/* )} */}
                    </form>
                  );
                }}
              </Formik>
            </div>
          </div>
        </div>
      </Spinner>
      {showFarmModal && (
        <AddFarm
          onClose={handleCloseModal}
   handleGetFarmData={() => refetchFarmData({ sellerId: currentSellerId })}
          setShowFarmModal={setShowFarmModal}
          cities={cities}
          countriesAndStates={countriesAndStates}
          setCities={setCities}
          fetchCity={fetchCity}
        />
      )}
         <ProductAIUploadModal
              show={showaiUploadModal}
              onHide={() => {
                setShowAiUploadModal(false);
              }}
              onSuccess={(data)=>{
               setAIData(data)
              }}
              setaitype={setaitype}

            />
      
      {showOnboardingAlert && (
        <AlertWarningModal
          variant="kyc"
          title="Complete Onboarding"
          primaryCtaLabel="Start"
          handleAlert={() => {
            SetShowOnboardingAlert(false);
            window.location.href = '/app/profile';
          }}
          handleClose={() => {
            SetShowOnboardingAlert(false);
          }}
          textLine1="Please complete your onboarding before listing product."
          textLine2="Click Start to continue."
        />
      )}
        {continueModal && (
        <AlertWarningModal
        handleAlert={() => {
          if (addedexistingproduct) {
            handleDuplicateAction();
          } else {
            setContinueModal(false);
            window.location.href = `/app/product/edit/${matchProductId}`;
          }
        }}
          handleClose={() => {
            setContinueModal(false);
          }}
          textLine1={textline1}
          textLine2={textline2}
        />
      )}
      {showKybPopup && <AddressModal onClose={() => setShowKybPopup(false)} />}
    </>
  );
};

export default CreateProductLayout;
