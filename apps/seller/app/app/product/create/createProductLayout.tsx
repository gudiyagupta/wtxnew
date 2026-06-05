/* eslint-disable*/
'use client';
import { Storage } from 'aws-amplify';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  KeyboardEventHandler,
  forwardRef,
  useEffect,
  useRef,
  useState,
} from 'react';
import toast from 'react-hot-toast';
import Select from 'react-select';
import { Formik } from 'formik';
import CreatableSelect from 'react-select/creatable';
import { useMutation, useQuery, useLazyQuery } from '@apollo/client';
import DatePicker from 'react-datepicker';
import { DATEPICKER_ICON } from 'apps/seller/assets';
import 'react-datepicker/dist/react-datepicker.css';
import moment from 'moment';
import './createProductLayout.css';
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
import ProductLimitModal from 'apps/seller/components/modal/ProductLimitModal';
import ProductAIUploadModal from 'apps/seller/components/ProductModal/productAiUpload';
import { Button } from 'react-bootstrap';
import { FaChevronDown } from 'react-icons/fa6';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';

const components = {
  DropdownIndicator: null,
};

const createOption = (label: string) => ({
  label,
  value: label,
});

type DateInputProps = {
  value?: string;
  placeholder: string;
  iconSrc: string;
  disabled?: boolean;
  invalid?: boolean;
  onClick?: () => void;
};

const LogisticsDateInput = forwardRef<HTMLInputElement, DateInputProps>(
  ({ value, placeholder, iconSrc, disabled, invalid, onClick }, ref) => {
    const showPlaceholder =
      !value || value.trim() === '' || value.trim() === ' ';

    return (
      <div
        className={`logistics-input-shell logistics-input-shell--date ${
          showPlaceholder ? 'is-empty' : ''
         } ${disabled ? 'is-disabled' : ''} ${invalid ? 'field-invalid' : ''}`}
        onClick={disabled ? undefined : onClick}
      >
        <input
          className="logistics-input"
          ref={ref}
          readOnly
          disabled={disabled}
          value={showPlaceholder ? '' : value}
          placeholder=""
        />
        {showPlaceholder && (
          <span className="logistics-date-placeholder">{placeholder}</span>
        )}
        <img
          src={iconSrc}
          alt=""
          className="logistics-date-icon"
          onClick={disabled ? undefined : onClick}
        />
      </div>
    );
  }
);

LogisticsDateInput.displayName = 'LogisticsDateInput';

const DEFAULT_DUPLICATE_LISTING_LINE1 =
  'You already have a listing for this product.';
const DEFAULT_DUPLICATE_LISTING_LINE2 =
  'Do you want to edit the existing listing?';
const DEFAULT_SIMILAR_LISTING_LINE1 =
  'This product appears to be very similar to an existing listing in your inventory.';
const DEFAULT_SIMILAR_LISTING_LINE2 = 'Do you still want to proceed?';
const DEFAULT_LISTING_LIMIT_MESSAGE =
  'You have already listed this product 5 times. To keep the marketplace clear, we limit each seller to a maximum of 5 active or pending listings per product. Please edit or remove an existing listing before creating a new one.';

type DuplicationModalCase = 'exact-duplicate' | 'similar' | 'limit' | null;

const isProductListingLimitMessage = (message: string) => {
  const lower = message.toLowerCase();
  return (
    lower.includes('maximum of 5') ||
    lower.includes('5 times') ||
    lower.includes('listed this product 5') ||
    lower.includes('edit or remove an existing listing')
  );
};

const isDuplicateExistingListingMessage = (message: string) => {
  const lower = message.toLowerCase();
  return (
    lower.includes('already have a listing') ||
    lower.includes('listing for this product') ||
    lower.includes('edit the existing listing')
  );
};

const isSimilarListingMessage = (message: string) => {
  const lower = message.toLowerCase();
  return (
    lower.includes('very similar') ||
    lower.includes('similar to an existing listing') ||
    (lower.includes('similar') && lower.includes('proceed'))
  );
};

const DEFAULT_DUPLICATE_LISTING_MESSAGE = `${DEFAULT_DUPLICATE_LISTING_LINE1} ${DEFAULT_DUPLICATE_LISTING_LINE2}`;
const DEFAULT_SIMILAR_LISTING_MESSAGE = `${DEFAULT_SIMILAR_LISTING_LINE1} ${DEFAULT_SIMILAR_LISTING_LINE2}`;

const resolveDuplicationModalCase = (
  message: string,
  existingListingId?: string | null,
  warning?: boolean
): DuplicationModalCase => {
  if (isProductListingLimitMessage(message)) {
    return 'limit';
  }

  if (isSimilarListingMessage(message)) {
    return 'similar';
  }

  if (existingListingId || isDuplicateExistingListingMessage(message)) {
    return 'exact-duplicate';
  }

  if (warning) {
    return 'similar';
  }

  return null;
};

const getDuplicateListingModalCopy = (apiMessage: string) => {
  const trimmed = apiMessage.trim();
  return {
    line1: trimmed || DEFAULT_DUPLICATE_LISTING_MESSAGE,
    line2: '',
  };
};

const getSimilarListingModalCopy = (apiMessage: string) => {
  const trimmed = apiMessage.trim();
  return {
    line1: trimmed || DEFAULT_SIMILAR_LISTING_MESSAGE,
    line2: '',
  };
};

const getListingLimitModalMessage = (apiMessage: string) => {
  const trimmed = apiMessage.trim();
  return trimmed || DEFAULT_LISTING_LIMIT_MESSAGE;
};

const parseDateString = (value?: string) => {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const CreateProductLayout = () => {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);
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
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [duplicateModalMode, setDuplicateModalMode] = useState<
    'similar' | 'edit-existing' | null
  >(null);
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
  const [submitAttempted, setSubmitAttempted] = useState(false);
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
  const [originalProductName, setOriginalProductName] = useState('');
  const [showaiUploadModal,setShowAiUploadModal]=useState(false)
  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [textline1,setTextline1]=useState('')
  const [textline2,setTextline2]=useState('')
  const [duplicateModalTitle, setDuplicateModalTitle] = useState('')
  const [showLimitModal, setShowLimitModal] = useState(false)
  const [limitModalMessage, setLimitModalMessage] = useState('')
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
    listingType: '',
    // harvestStatus: '',
    futureStartDate: null, // required for future
    futureEndDate: null,
  });

  const [medias, setMedias] = useState<Array<{ id: any; name: any; type: string; url: any }>>([]);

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

  const hasInputValue = (value: string | number | null | undefined) => {
    if (value === null || value === undefined) {
      return false;
    }

    if (typeof value === 'string') {
      return value.trim().length > 0;
    }

    return true;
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

  const handleUploadFile = async (file: File) => {
    let toastId;
    try {
      toastId = toast.loading('Uploading...');
      const fileExtension = file.name.split('.').pop();
      const stored = await Storage.put(
        `WTX-${Math.random().toString(36).substring(2, 15)}.${fileExtension}`,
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
  };

  const handleChangeImage = async (e: any) => {
    const { files, name } = e.target;
    if (!files || files.length === 0) return;

    if (name === 'productMedia') {
      const selectedFiles = Array.from(files as FileList) as File[];
      const invalidFile = selectedFiles.find(
        (file) => !file.type.startsWith('image')
      );
      if (invalidFile) {
        toast.error('Invalid file type. Please select image files only.');
        return;
      }

      const uploads = await Promise.all(
        selectedFiles.map((file) => handleUploadFile(file))
      );
      const validUploads = uploads.filter(Boolean);
      if (validUploads.length === 0) return;

      const existingMedia = formData?.imageVideos ? [...formData.imageVideos] : [];
      const newMedia = validUploads
        .filter((item: any) => item?.url)
        .map((item: any) => ({
          id: item.url,
          name: item.url.split('/')[item.url.split('/')?.length - 1],
          type: 'image',
          url: item.url,
        }));

      // Set cover image only if not already set
      if (!formData.productImage && newMedia.length > 0) {
        setFormData((prev: any) => ({ ...prev, productImage: newMedia[0].url }));
      }

      const updatedMedia = [...existingMedia, ...newMedia];
      setMedias(updatedMedia);
      setFormData((prev: any) => ({
        ...prev,
        imageVideos: updatedMedia,
      }));
      fileref.current.value = null;
      return;
    }

    if (name === 'certificates') {
      const file = files[0];
      if (!file) return;
      if (
        !file.type.startsWith('image') &&
        !file.type.startsWith('application')
      ) {
        toast.error(
          'Invalid file type. Please select either an image or pdf file.'
        );
        return;
      }

      const result: any = await handleUploadFile(file);
      if (result?.url) {
        const { type, url } = result;
        const temp: any = [];
        if (formData?.certificates?.length > 0) {
          formData?.certificates?.forEach((item: any) => {
            if (item) {
              temp.push({
                id: item?.url,
                name: item?.url.split('/')[item?.url.split('/')?.length - 1],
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
        setFormData((prev: any) => ({ ...prev, [name]: temp }));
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

  const isRichTextEmpty = (value?: string) => {
    if (!value) return true;
    const plainText = value
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .trim();
    return plainText.length === 0;
  };

  const validateManualFields = () => {
    const manufacturedDate = attributes.find(
      (attr) => attr.label === 'manufacturerDate'
    );
    const expiryDate = attributes.find((attr) => attr.label === 'expiryDate');
    const storageTypeAttr = attributes.find(
      (attr) => attr.label === 'storageTypeId'
    );
    const keywordsData = createKeywordObject(keywords);

    let manufacturerDateError = '';
    let expiryDateError = '';
    let productKeywordsError = '';
    let discountedPriceError = '';
    let quantityError = '';
    let storageTypeError = '';

    if (!manufacturedDate || !manufacturedDate.value.trim()) {
      manufacturerDateError = 'Manufactured Date is required';
    }

    if (!storageTypeAttr || !storageTypeAttr.value.trim()) {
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
    } else if (
      manufacturedDate &&
      manufacturedDate.value.trim() &&
      expiryDate.value.trim()
    ) {
      const mfgDate = new Date(manufacturedDate.value);
      const expDate = new Date(expiryDate.value);

      if (expDate <= mfgDate) {
        expiryDateError =
          'Expiry Date must be at least 1 day after Manufacture Date';
      }
    }

    if (!keywordsData || keywordsData.length === 0) {
      productKeywordsError = 'Product Keywords are required';
    }

    if (
      !keywordsData ||
      !keywordsData.every((kw: any) => /^[a-zA-Z0-9,\s]*$/.test(kw))
    ) {
      productKeywordsError =
        'Product Keywords can only contain text or numbers.';
    } else if (keywordsData.length > 10) {
      productKeywordsError = 'You can enter a maximum of 10 keywords.';
    } else if (keywordsData.some((kw: any) => kw.length > 50)) {
      productKeywordsError =
        'Each keyword can be a maximum of 50 characters.';
    }

    const nextErrorState = {
      ...error,
      manufacturerDate: manufacturerDateError,
      expiryDate: expiryDateError,
      storageType: storageTypeError,
      productKeywords: productKeywordsError,
      discountedPrice: discountedPriceError,
      quantity: quantityError,
      attribute: '',
      value: '',
    };

    setError(nextErrorState);
    return nextErrorState;
  };

  const focusFirstInvalidField = () => {
    const formElement = formRef.current;
    if (!formElement) return;

    const invalidElement = formElement.querySelector('.field-invalid');
    if (!(invalidElement instanceof HTMLElement)) return;

    const focusableTarget = invalidElement.matches(
      'input, select, textarea, button, [contenteditable="true"], [tabindex]'
    )
      ? invalidElement
      : invalidElement.querySelector(
          'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [contenteditable="true"], [tabindex]'
        );

    const targetElement =
      focusableTarget instanceof HTMLElement ? focusableTarget : invalidElement;

    if (targetElement === invalidElement && !targetElement.hasAttribute('tabindex')) {
      targetElement.setAttribute('tabindex', '-1');
    }

    invalidElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    targetElement.focus({ preventScroll: true });
  };

  const scheduleFocusFirstInvalidField = () => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        focusFirstInvalidField();
      });
    });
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

  const showListingLimitModal = (apiMessage: string) => {
    setLimitModalMessage(getListingLimitModalMessage(apiMessage));
    setShowLimitModal(true);
  };

  const showExactDuplicateModal = (
    apiMessage: string,
    existingListingId?: string
  ) => {
    const { line1, line2 } = getDuplicateListingModalCopy(apiMessage);

    setDuplicateModalTitle('Duplicate Listing Detected');
    setTextline1(line1);
    setTextline2(line2);
    setMatchProductId(existingListingId || '');
    setDuplicateModalMode('edit-existing');
    setContinueModal(true);
  };

  const showSimilarListingModal = (apiMessage: string) => {
    const { line1, line2 } = getSimilarListingModalCopy(apiMessage);

    setDuplicateModalTitle('Similar Listing Found');
    setTextline1(line1);
    setTextline2(line2);
    setDuplicateModalMode('similar');
    setContinueModal(true);
  };

  const handleDuplicateAction = async (productIdOverride?: string) => {
    setContinueModal(false);
    setDuplicateModalMode(null);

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

      const productIdForUpdate = productIdOverride || id;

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
    const manualErrors = validateManualFields();
    const keywordsData = createKeywordObject(keywords);

    if (
      manualErrors.manufacturerDate ||
      manualErrors.expiryDate ||
      manualErrors.storageType ||
      manualErrors.productKeywords ||
      manualErrors.quantity ||
      manualErrors.discountedPrice
    ) {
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

      const duplicationMessage = data?.checkProductDuplication?.message || '';
      const existingListingId = data?.checkProductDuplication?.data?.id;
      const duplicationWarning = data?.checkProductDuplication?.warning;
      const duplicationSuccess = data?.checkProductDuplication?.success;

      if (duplicationSuccess) {
        productInputRef.current = input;
        handleDuplicateAction();
        return;
      }

      const modalCase = resolveDuplicationModalCase(
        duplicationMessage,
        existingListingId,
        duplicationWarning
      );

      if (modalCase === 'limit') {
        showListingLimitModal(duplicationMessage);
        return;
      }

      if (modalCase === 'exact-duplicate') {
        productInputRef.current = input;
        showExactDuplicateModal(duplicationMessage, existingListingId);
        return;
      }

      if (modalCase === 'similar') {
        productInputRef.current = input;
        showSimilarListingModal(duplicationMessage);
        return;
      }

      // Edit flow: allow update when at listing limit but product name unchanged
      if (id) {
        const isSameProductName =
          originalProductName &&
          formData?.productName &&
          originalProductName.toLowerCase() === formData.productName.toLowerCase();

        if (
          isProductListingLimitMessage(duplicationMessage) &&
          isSameProductName
        ) {
          productInputRef.current = input;
          handleDuplicateAction(id);
          return;
        }
      }

      if (duplicationMessage) {
        toast.error(duplicationMessage);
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

  const removeImageVideo = (media: any) => {
    setFormData((prev: any) => {
      const filtered = prev.imageVideos?.filter(
        (item: any) => item?.url !== media?.url
      );
      const nextCover =
        prev.productImage === media?.url
          ? filtered && filtered.length > 0
            ? filtered[0].url
            : null
          : prev.productImage;

      return {
        ...prev,
        imageVideos: filtered,
        productImage: nextCover,
      };
    });
    if (VideoRef?.current) {
      VideoRef.current.value = null;
    }
    if (fileref?.current) {
      fileref.current.value = null;
    }
  };

  const setCoverImage = (url: string) => {
    setFormData((prev: any) => ({
      ...prev,
      productImage: url,
    }));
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

  useEffect(() => {
    if (showaiUploadModal) return;

    if (document.body.style.overflow === 'hidden') {
      document.body.style.removeProperty('overflow');
    }
    if (document.body.style.overflowY === 'hidden') {
      document.body.style.removeProperty('overflow-y');
    }
    if (document.documentElement.style.overflow === 'hidden') {
      document.documentElement.style.removeProperty('overflow');
    }
    if (document.documentElement.style.overflowY === 'hidden') {
      document.documentElement.style.removeProperty('overflow-y');
    }
    if (document.body.style.paddingRight) {
      document.body.style.removeProperty('padding-right');
    }
  }, [showaiUploadModal]);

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
      setOriginalProductName(res?.productName || '');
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

  const handleGenerateDescription = async () => {
    try {
      setAidescriptionloading(true);

      const payload = {
        product_name: formData?.productName,
        category: formData?.category,
        description: formData?.description,
      };

      const res = await fetch(
        `${SELLER_AI_PRODUCT_URL}generate-description`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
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
      console.error('Error generating description:', error);
      toast.error('Error generating description');
    } finally {
      setAidescriptionloading(false);
    }
  };
  return (
    <>
      <Spinner show={spinner}>
        <div className="container-fluid" style={{marginTop: '2rem',   padding:"20px"}}>
          <div className="row">
            <div className="col-md-12 mx-auto">
              <div className="row mb-4">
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
                  submitCount,
                }) => {
                  const imagePreviews = (() => {
                    const list: any[] = formData?.imageVideos ? [...formData.imageVideos] : [];
                    if (
                      formData.productImage &&
                      !list.some((item: any) => item?.url === formData.productImage)
                    ) {
                      list.unshift({
                        id: formData.productImage,
                        url: formData.productImage,
                        type: 'image',
                        name: formData.productImage.split('/')[
                          formData.productImage.split('/')?.length - 1
                        ],
                      });
                    }
                    return list;
                  })();
                  const listingTypeInvalid = Boolean(
                    (submitAttempted || submitCount > 0) &&
                      !['current', 'future'].includes(formData.listingType)
                  );
                  const productImageInvalid = Boolean(
                    (submitAttempted || submitCount > 0) && !formData.productImage
                  );
                  const productNameInvalid = Boolean(
                    (submitAttempted || submitCount > 0) &&
                      !formData.productName?.trim()
                  );
                  const farmNameInvalid = Boolean(
                    (submitAttempted || submitCount > 0) && !formData.farmName
                  );
                  const descriptionInvalid = Boolean(
                    (submitAttempted || submitCount > 0) &&
                      isRichTextEmpty(formData.description)
                  );
                  const unitTypeInvalid = Boolean(
                    (submitAttempted || submitCount > 0) && !formData.unitType
                  );
                  const availableQuantityInvalid = Boolean(
                    (submitAttempted || submitCount > 0) &&
                      !formData.availableQuantity
                  );
                  const minQuantityInvalid = Boolean(
                    ((submitAttempted || submitCount > 0) &&
                      !formData.minQuantity) ||
                      error.quantity
                  );
                  const actualPriceInvalid = Boolean(
                    (submitAttempted || submitCount > 0) && !formData.actualPrice
                  );
                  const productKeywordInvalid = Boolean(
                    error.productKeywords ||
                      ((submitAttempted || submitCount > 0) && keywords.length === 0)
                  );
                  const minDurationInvalid = Boolean(
                    (submitAttempted || submitCount > 0) && !formData.minDuration
                  );
                  const maxDurationInvalid = Boolean(
                    (submitAttempted || submitCount > 0) && !formData.maxDuration
                  );
                  return (
                    <form
                     ref={formRef}
                      onSubmit={(event) => {
                        setSubmitAttempted(true);
                        validateManualFields();
                        scheduleFocusFirstInvalidField();
                        handleSubmit(event);
                      }}
                    >
                      <div className="card p-5 product-card mb-4">
                        <div className="row">
                          <div className="col-lg-12">
                            <h4 className="mb-4">Product Images</h4>
                          </div>
                          <div className="col-lg-12 pb-3">
                            <div
                              className={`cp-image-grid ${
                                productImageInvalid ? 'field-invalid' : ''
                              }`}
                            >
                              <label
                                className="cp-image-tile cp-upload-tile"
                                htmlFor="productMediaUpload"
                              >
                                <div className="cp-upload-plus">+</div>
                                <div>Upload Image</div>
                              </label>

                              {imagePreviews?.map((item: any, index: number) => (
                                <div key={index} className="cp-image-tile cp-preview-tile">
                                  <img alt="product_image" src={item?.url} />
                                  {formData.productImage === item?.url ? (
                                    <span className="cp-cover-pill">Cover</span>
                                  ) : (
                                    <button
                                      type="button"
                                      className="cp-cover-btn"
                                      onClick={() => setCoverImage(item?.url)}
                                      disabled={disableForm}
                                    >
                                      Mark as cover
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    className="cp-remove-tile cp-delete-btn"
                                    onClick={() => removeImageVideo(item)}
                                    aria-disabled={disableForm}
                                  >
                                    <i className="bi bi-trash"></i>
                                  </button>
                                </div>
                              ))}

                              <input
                                id="productMediaUpload"
                                className="d-none"
                                type="file"
                                name="productMedia"
                                accept="image/*"
                                multiple
                                ref={fileref}
                                onChange={handleChangeImage}
                                disabled={disableForm}
                              />
                            </div>
                            {productImageInvalid ? (
                              <p className="text-danger mt-2 mb-0">
                                Image is required
                              </p>
                            ) : errors.productImage && touched.productImage ? (
                              <p className="text-danger mt-2 mb-0">
                                {errors.productImage}
                              </p>
                            ) : null}
                            <p className="cp-upload-hint">
                              JPEG, JPG, PNG images, 2 MB max size each.
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-12">
                          <div className="card p-5 product-card">
                            <div className="row">
                              <h4 className="mb-4">Product Information</h4>
                              <div className="pi-grid-two">
                                <div className="form-group pb-3 mb-0">
                                  <label className="form-label visually-hidden">
                                    Select Listing
                                  </label>
                                  <select
                                    className={`form-select pi-input ${
                                      listingTypeInvalid ? 'field-invalid' : ''
                                    }`}
                                    aria-label="Default select example"
                                    value={formData.listingType}
                                    onChange={(e) => {
                                      setFieldValue('listingType', e.target.value);
                                      setFormData((prev: any) => ({
                                        ...prev,
                                        listingType: e.target.value,
                                      }));
                                    }}
                                    disabled={disbaledproduct}
                                  >
                                    <option value="" style={{color: '#393939'}} className="placeholder-option">Select Listing</option>
                                    <option value="current">
                                      Current Listing
                                    </option>
                                    <option value="future">
                                      Future Listing
                                    </option>
                                  </select>
                                  {listingTypeInvalid && (
                                      <p className="text-danger mt-2 mb-0">
                                        Listing Type is required
                                      </p>
                                    )}
                                </div>

                                {/* product name dropdown */}
                                {/* productStatus !== 'accepted' && */}
                                {productStatus !== 'pending' && (
                                  <div className="form-group pb-3 mb-0">
                                    <label className="form-label visually-hidden">
                                      Product Name
                                    </label>
                                    <Select
                                      className={`pi-input-select ${
                                        productNameInvalid ? 'field-invalid' : ''
                                      }`}
                                      classNamePrefix="pi-select"
                                      value={selectedAdminProduct}
                                      onChange={handleSelectAdminProduct}
                                      placeholder="Product Name"
                                      options={adminProductNamesList}
                                      isDisabled={disbaledproduct}
                                      styles={{
                                        menuList: (base) => ({
                                          ...base,
                                          maxHeight: '180px',  
                                          overflowY: 'auto', 
                                        }),
                                      }}
                                    />

                                    {productNameInvalid && (
                                        <p className="text-danger mt-2 mb-0">
                                          Product Name is required
                                        </p>
                                      )}
                                  </div>
                                )}
                                {/* enter product name */}
                                {(requestApproval ||
                                  productStatus === 'pending') && (
                                  <div className="form-group pb-3 mb-0">
                                    <label className="form-label visually-hidden">
                                      Enter Product Name
                                    </label>
                                    <input
                                      className={`form-control pi-input ${
                                        productNameInvalid ? 'field-invalid' : ''
                                      }`}
                                      type="text"
                                      name="productName"
                                      value={formData?.productName}
                                      placeholder="Product Name"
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
                                    {productNameInvalid && (
                                        <p className="text-danger mt-2 mb-0">
                                          Product Name is required
                                        </p>
                                      )}
                                  </div>
                                )}
                              </div>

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
                                        wrapperClassName="future-date-picker"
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
                                        wrapperClassName="future-date-picker"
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

                            {/* category */}
                            {!requestApproval && (
                              <div className="pi-grid-two mt-2">
                                <div className="form-group pb-3 mb-0">
                                  <label className="form-label visually-hidden">
                                    Category
                                  </label>
                                  <div className="pi-select-icon-wrapper">
                                    <select
                                      className="form-select pi-input pi-select-with-icon"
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
                                      defaultValue={selectedCategory}
                                      disabled
                                    >
                                      <option value="" className="placeholder-option"
                                        style={{color: '#393939'}}
                                      >Select Category</option>
                                      {categoryList?.map((item, index) => (
                                        <option
                                          value={item.id}
                                          key={index}
                                          selected={item.id === selectedCategory}
                                        >
                                          {item.name ? item.name : ''}
                                        </option>
                                      ))}
                                    </select>
                                    <FaChevronDown className="pi-select-icon" />
                                  </div>
                                  {errors.category && touched.category && (
                                    <p className="text-danger mt-2 mb-0">
                                      {errors.category}
                                    </p>
                                  )}
                                </div>

                                <div className="form-group pb-3 mb-0">
                                  <label className="form-label visually-hidden">
                                    Subcategory
                                  </label>

                                  <div className="pi-select-icon-wrapper">
                                    <select
                                      className="form-select pi-input pi-select-with-icon"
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
                                        <option value="" 
                                          style={{color: '#393939'}}
                                        >Select Subcategory</option>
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
                                    <FaChevronDown className="pi-select-icon" />
                                  </div>

                                  {errors.subCategory &&
                                    touched.subCategory && (
                                      <p className="text-danger mt-2 mb-0">
                                        {errors.subCategory}
                                      </p>
                                    )}
                                </div>
                              </div>
                            )}
                            <div className="mt-2">
                              <div className="form-group pb-3 mb-0">
                                <label className="form-label visually-hidden">
                                  Farm Name
                                </label>
                                <select
                                  className={`form-select pi-input ${
                                    farmNameInvalid ? 'field-invalid' : ''
                                  }`}
                                  aria-label="Default select example"
                                  onChange={(e) => {
                                    handleSelectFarm(e);
                                  }}
                                  id="farmName"
                                  name="farmName"
                                  defaultValue={selectedFarmName}
                                  disabled={disableForm}
                                >
                                  <option value="" className="placeholder-option" style={{color: '#393939'}}>Select your farm</option>
                                  {farmDetail?.map((item, index) => (
                                    <option
                                      value={item.id}
                                      key={index}
                                      selected={item.id === selectedFarmName}
                                    >
                                      {item.farmName ? item.farmName : ''}
                                    </option>
                                  ))}
                                  <option value="Add Farm">Add New Farm</option>
                                </select>
                            {farmNameInvalid && (
                              <p className="text-danger mt-2 mb-0">
                                Farm Name is required
                              </p>
                            )}
                          </div>
                        </div>

                          <div className="mt-2">
                            <div className="form-group pb-3 mb-0">
                            <div className="d-flex align-items-center gap-1 mb-2">
                              <span className="form-label-custom me-1">
                                Product Description
                              </span>
                            </div>
                            <div>
                                <div
                                  className={`pi-editor-shell position-relative pi-editor-shell--ai ${
                                    descriptionInvalid ? 'field-invalid' : ''
                                  }`}
                                > <div style={{borderBottom:'1px solid lightgray', padding:'5px'}}>
                                    <button
                                      type="button"
                                      className="pi-ghost-btn pi-ai-btn"
                                      onClick={handleGenerateDescription}
                                      disabled={AIDescriptionLoading}
                                      style={{margin:"0px"}}
                                    >
                                      {AIDescriptionLoading
                                        ? 'Generating...'
                                        : 'Generate Description using AI'}
                                    </button>
                                </div>

                                  <TextEditor
                                  defaultContent={values?.description}
                                  type="product"
                                  hideToolbar
                                  onChange={(val: string) => {
                                    setFieldValue('description', val);
                                    setFormData((prev: any) => ({
                                      ...prev,
                                      description: val,
                                    }));
                                  }}
                                />
                            </div>

                            </div>

                            {descriptionInvalid && (
                              <p className="text-danger mt-2 mb-0">
                                Description is required
                              </p>
                            )}
                          </div>
                        </div>

                          </div>
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-12 mt-4">
                          <div className="card product-card trade-card">
                            <div className="trade-card__header">
                              <h4>Trade Information</h4>
                            </div>
                            <div className="trade-grid">
                              <div className="trade-field">
                                <label className="visually-hidden" htmlFor="unitType">
                                  Units
                                </label>
                                <div
                                  className={`trade-input-shell ${
                                    hasInputValue(formData?.unitType || selectedUnitType)
                                      ? 'has-value'
                                      : ''
                                  } ${unitTypeInvalid ? 'field-invalid' : ''}`}
                                >
                                <select
                                  className="trade-input"
                                  value={formData.unitType || ""}
                                  onChange={(e) => {
                                    setFieldValue('unitType', e.target.value);
                                    setFormData(prev => ({ ...prev, unitType: e.target.value }));
                                  }}
                                >
                                  <option value="" disabled hidden>
                                    Select Units
                                  </option>

                                  {unitsDropdownOption.map((item, index) => (
                                    <option key={index} value={item.value} style={{
                                      color: "#8b9097"
                                    }}>
                                      {item.label}
                                    </option>
                                  ))}
                                </select>

                                </div>
                                {unitTypeInvalid && (
                                  <p className="text-danger">Unit is required</p>
                                )}
                              </div>
                              <div className="trade-field">
                                <label className="visually-hidden" htmlFor="availableQuantity">
                                  Available Quantity
                                </label>
                                <div
                                  className={`trade-input-shell ${
                                    hasInputValue(formData?.availableQuantity)
                                      ? 'has-value'
                                      : ''
                                  } ${availableQuantityInvalid ? 'field-invalid' : ''}`}
                                >
                                  <input
                                    className="trade-input"
                                    type="number"
                                    id="availableQuantity"
                                    name="availableQuantity"
                                    value={formData?.availableQuantity}
                                    min="1"
                                    max="9999999999"
                                    step="1"
                                    onChange={(e) => {
                                      const inputValue = e.target.value;
                                      if (
                                        inputValue === '' ||
                                        (parseInt(inputValue) >= 1 && parseInt(inputValue) <= 9999999999)
                                      ) {
                                        setError((prev) => ({
                                          ...prev,
                                          quantity: '',
                                        }));
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          availableQuantity: inputValue,
                                        }));
                                      }
                                    }}
                                    onKeyDown={(event) => {
                                      if (event.key == '.' || event.key === '-') {
                                        event.preventDefault();
                                      }
                                    }}
                                    disabled={disableForm}
                                  />
                                  <span className="trade-input-label">Available Quantity</span>
                                </div>
                                {availableQuantityInvalid && (
                                  <p className="text-danger">
                                    Available quantity is required
                                  </p>
                                )}
                              </div>
                              <div className="trade-field">
                                <label className="visually-hidden" htmlFor="minQuantity">
                                  Minimum Quantity
                                </label>
                                <div
                                  className={`trade-input-shell ${
                                    hasInputValue(formData?.minQuantity)
                                      ? 'has-value'
                                      : ''
                                  } ${minQuantityInvalid ? 'field-invalid' : ''}`}
                                >
                                  <input
                                    className="trade-input"
                                    type="number"
                                    id="minQuantity"
                                    name="minQuantity"
                                    value={formData?.minQuantity}
                                    min="1"
                                    disabled={disableForm}
                                    onChange={(e) => {
                                      const inputValue = e.target.value;
                                      if (parseFloat(inputValue) >= 0 || inputValue === '' || inputValue === '-') {
                                        setError((prev) => ({
                                          ...prev,
                                          quantity: '',
                                        }));
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          minQuantity: inputValue,
                                        }));
                                      }
                                    }}
                                  />
                                  <span className="trade-input-label">Minimum Quantity (In above selected unit)</span>
                                </div>
                                 {((submitAttempted || submitCount > 0) &&
                                  !formData.minQuantity) && (
                                  <p className="text-danger">
                                    Minimum quantity is required
                                  </p>
                                )}
                                {error.quantity && <p className="text-danger">{error.quantity}</p>}
                              </div>
                              <div className="trade-field">
                                <label className="visually-hidden" htmlFor="actualPrice">
                                  Actual Price
                                </label>
                                <div
                                  className={`trade-input-shell ${
                                    hasInputValue(formData?.actualPrice)
                                      ? 'has-value'
                                      : ''
                                  } ${actualPriceInvalid ? 'field-invalid' : ''}`}
                                >
                                  <input
                                    className="trade-input"
                                    type="text"
                                    id="actualPrice"
                                    name="actualPrice"
                                    value={formData?.actualPrice}
                                    disabled={disableForm}
                                    onChange={(e) => {
                                      let inputValue = e.target.value;
                                      inputValue = inputValue.replace(/[^0-9.]/g, '');
                                      const decimalCount = inputValue.split('.').length - 1;
                                      if (decimalCount <= 1) {
                                        const decimalIndex = inputValue.indexOf('.');
                                        if (
                                          decimalIndex !== -1 &&
                                          inputValue.substring(decimalIndex + 1).length > 2
                                        ) {
                                          inputValue = inputValue.substring(0, decimalIndex + 3);
                                        }
                                        setError((prev) => ({
                                          ...prev,
                                          discountedPrice: '',
                                        }));
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          actualPrice: inputValue,
                                        }));
                                      }
                                    }}
                                  />
                                  <span className="trade-input-label">Actual Price</span>
                                </div>
                                {actualPriceInvalid && (
                                  <p className="text-danger">
                                    Actual price is required
                                  </p>
                                )}
                              </div>
                              <div className="trade-field">
                                <label className="visually-hidden" htmlFor="discountedPrice">
                                  Discounted Price
                                </label>
                                <div
                                  className={`trade-input-shell ${
                                    hasInputValue(formData?.discountedPrice)
                                      ? 'has-value'
                                      : ''
                                  }`}
                                >
                                  <input
                                    className="trade-input"
                                    type="text"
                                    id="discountedPrice"
                                    name="discountedPrice"
                                    value={formData?.discountedPrice}
                                    disabled={disableForm}
                                    onChange={(e) => {
                                      let inputValue = e.target.value;
                                      inputValue = inputValue.replace(/[^0-9.]/g, '');
                                      const decimalCount = inputValue.split('.').length - 1;
                                      if (decimalCount <= 1) {
                                        const decimalIndex = inputValue.indexOf('.');
                                        if (
                                          decimalIndex !== -1 &&
                                          inputValue.substring(decimalIndex + 1).length > 2
                                        ) {
                                          inputValue = inputValue.substring(0, decimalIndex + 3);
                                        }
                                        setError((prev) => ({
                                          ...prev,
                                          discountedPrice: '',
                                        }));
                                        setFormData((prev: any) => ({
                                          ...prev,
                                          discountedPrice: inputValue,
                                        }));
                                      }
                                    }}
                                  />
                                  <span className="trade-input-label">Discounted Price</span>
                                </div>
                                {error.discountedPrice && (
                                  <p className="text-danger">{error.discountedPrice}</p>
                                )}
                              </div>
                            </div>
                            <div className="trade-certificates">
                              <span className="trade-certificates__label">Product Certificates</span>
                              <div
                                className={'trade-dropzone' + (disableForm ? ' disabled' : '')}
                              >
                                <input
                                  className="trade-file-input"
                                  type="file"
                                  accept="image/*,.pdf"
                                  ref={CertificateRef}
                                  name="certificates"
                                  onChange={handleChangeImage}
                                  disabled={disableForm}
                                />
                                <button
                                  type="button"
                                  className="trade-upload-btn"
                                  onClick={() => {
                                    if (!disableForm) {
                                      CertificateRef?.current?.click();
                                    }
                                  }}
                                  disabled={disableForm}
                                >
                                  <i className="bi bi-cloud-arrow-up-fill" aria-hidden="true"></i>
                                  <span>Upload File</span>
                                </button>
                              </div>
                              <p className="trade-upload-hint">
                                Upload Limit: Max 5 PDFs, 2MB each.
                              </p>
                              {formData?.certificates?.length > 0 && (
                                <div className="trade-certificates__list">
                                  {formData?.certificates?.map((item: any, i: any) => (
                                    <div key={i}>
                                      {item?.type === 'image' ? (
                                        <div className="position-relative ">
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
                                            onClick={() => {
                                              setLightboxIndex(i);
                                              setLightboxOpen(true);
                                            }}
                                          />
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
                                              src={'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'}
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
                              )}
                            </div>
                          </div>
                        </div>
                      </div>


                      <div className="row mt-3">
                        <div className="col-12 mt-4">
                          <div className="card product-card logistics-card">
                            <div className="logistics-card__header">
                              <h4>Logistics Information</h4>
                            </div>

                            <div className="logistics-duration">
                              <div className="logistics-duration__label">
                                Expected pick up duration (Hours)
                                <span className="text-danger ms-1">*</span>
                              </div>
                              <div className="logistics-duration__inputs">
                                <div
                                  className={`logistics-input-shell logistics-input-shell--compact ${
                                    minDurationInvalid ? 'field-invalid' : ''
                                  }`}
                                >
                                  <input
                                    className="logistics-input"
                                    type="number"
                                    name="minDuration"
                                    value={formData?.minDuration}
                                    min="1"
                                    maxLength={2}
                                    disabled={disableForm}
                                    onChange={(e) => {
                                      const inputValue = e.target.value;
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
                                    placeholder="3"
                                  />
                                </div>
                                <span className="logistics-duration__to">To</span>
                                <div
                                  className={`logistics-input-shell logistics-input-shell--compact ${
                                    maxDurationInvalid ? 'field-invalid' : ''
                                  }`}
                                >
                                  <input
                                    className="logistics-input"
                                    type="number"
                                    name="maxDuration"
                                    value={formData?.maxDuration}
                                    min="1"
                                    maxLength={2}
                                    disabled={disableForm}
                                    onChange={(e) => {
                                      const inputValue = e.target.value;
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
                                    placeholder="7"
                                  />
                                </div>
                              </div>
                            </div>
                            {(minDurationInvalid || maxDurationInvalid) ? (
                              <p className="text-danger">
                                {minDurationInvalid
                                  ? 'Minimum pickup duration is required'
                                  : 'Maximum pickup duration is required'}
                              </p>
                            ) : (errors.minDuration && touched.minDuration) ||
                              (errors.maxDuration && touched.maxDuration) ? (
                              <p className="text-danger">
                                {errors.minDuration || errors.maxDuration}
                              </p>
                            ) : null}

                            <div className="logistics-grid">
                              {attributes?.map((item: any, index: any) => {
                                const placeholderText = (() => {
                                  switch (item?.name) {
                                    case 'Manufactured Date':
                                      return 'Manufactured Date';
                                    case 'Expiry Date':
                                      return 'Expiry Date';
                                    case 'Shelf Life':
                                      return 'Shelf Life (days)';
                                    case 'Storage Type':
                                      return 'Select Store type';
                                    case 'Place of Origin':
                                      return 'Place of Origin';
                                    case 'Product Type':
                                      return 'Product Type';
                                    case 'Cultivation Type':
                                      return 'Cultivation Type';
                                    case 'Variety':
                                      return 'Variety';
                                    case 'Packing':
                                      return 'Packing';
                                    case 'HS Code':
                                      return 'HS Code';
                                    default:
                                      return (
                                        item?.placeholder ||
                                        item?.name ||
                                        item?.label ||
                                        ''
                                      );
                                  }
                                })();

                                const inlinePlaceholder = (() => {
                                  if (item?.name === 'SKU') return 'Enter SKU';
                                  if (item?.name === 'Brand') return 'Enter Brand';
                                  return placeholderText;
                                })();

                                return (
                                  <div className="logistics-field" key={index}>
                                    {item?.type === 'date' ? (
                                      <DatePicker
                                        selected={parseDateString(item?.value)}
                                        onChange={(date: Date | null) => {
                                          const formattedDate = date
                                            ? moment(date).format('YYYY-MM-DD')
                                            : '';
                                          const temp = [...attributes];
                                          temp[index].value = formattedDate;
                                          setAttributes(temp);
                                          if (item?.label === 'manufacturerDate') {
                                            setError((prev) => ({
                                              ...prev,
                                              manufacturerDate: '',
                                            }));
                                          }
                                          if (item?.label === 'expiryDate') {
                                            setError((prev) => ({
                                              ...prev,
                                              expiryDate: '',
                                            }));
                                          }
                                        }}
                                        maxDate={
                                          item?.name === 'Manufactured Date'
                                            ? new Date(getCurrentDate())
                                            : undefined
                                        }
                                        minDate={
                                          item?.name === 'Expiry Date'
                                            ? new Date(getMinExpiryDate())
                                            : undefined
                                        }
                                        placeholderText={placeholderText}
                                        dateFormat="yyyy-MM-dd"
                                        disabled={disableForm}
                                        popperPlacement="bottom-end"
                                      customInput={
                                        <LogisticsDateInput
                                          placeholder={placeholderText}
                                          iconSrc={DATEPICKER_ICON.src}
                                          disabled={disableForm}
                                          invalid={
                                            item?.label === 'manufacturerDate'
                                              ? Boolean(error.manufacturerDate)
                                              : Boolean(error.expiryDate)
                                          }
                                        />
                                        }
                                      />
                                    ) : item?.type === 'storage_type' ? (
                                      <div
                                        className={`logistics-input-shell logistics-input-shell--with-caret ${
                                          error.storageType ? 'field-invalid' : ''
                                        }`}
                                      >
                                        <select
                                          className="logistics-input logistics-select"
                                          onChange={(selectedOption) => {
                                            let temp = [...attributes];
                                            if (
                                              selectedOption &&
                                              typeof selectedOption.target.value === 'string'
                                            ) {
                                              temp[index].value = selectedOption.target.value;
                                              setAttributes(temp);
                                              setError({ ...error, storageType: '' });
                                            }
                                          }}
                                          id="storageType"
                                          name="storageType"
                                          value={item?.value || ''}
                                          disabled={disableForm}
                                        >
                                          <option
                                            value=""
                                            className="placeholder-option"
                                            disabled
                                          >
                                            Select Storage type
                                          </option>
                                          {storageList?.map((storage, idx) => (
                                            <option value={storage.id} key={idx}>
                                              {storage.type ? storage.type : ''}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                    ) : item?.type === 'shelf_life' ? (
                                      <div className="logistics-input-shell">
                                        <input
                                          className="logistics-input"
                                          type="number"
                                          value={item?.value}
                                          min="0"
                                          disabled={disableForm}
                                          placeholder={placeholderText}
                                          onChange={(e) => {
                                            const inputValue = e.target.value;
                                            if (
                                              (parseFloat(inputValue) > 0 || inputValue === '') &&
                                              inputValue !== '-' &&
                                              inputValue !== '0'
                                            ) {
                                              let temp = [...attributes];
                                              temp[index].value = inputValue;
                                              setAttributes(temp);
                                            }
                                          }}
                                        />
                                      </div>
                                    ) : item?.label === 'customAttributes' ? (
                                      <div className="logistics-input-shell">
                                        <input
                                          className="logistics-input"
                                          type="text"
                                          value={item?.value}
                                          disabled={disableForm}
                                          placeholder="Attribute"
                                          onChange={(e) => {
                                            let temp = [...attributes];
                                            temp[index].value = e.target.value;
                                            setAttributes(temp);
                                          }}
                                        />
                                      </div>
                                    ) : item?.label === 'value' ? (
                                      <div className="logistics-input-shell">
                                        <input
                                          className="logistics-input"
                                          type="text"
                                          value={item?.value}
                                          disabled={disableForm}
                                          placeholder="Value"
                                          onChange={(e) => {
                                            let temp = [...attributes];
                                            temp[index].value = e.target.value;
                                            setAttributes(temp);
                                          }}
                                        />
                                      </div>
                                    ) : (
                                      <div className="logistics-input-shell">
                                        <input
                                          className="logistics-input"
                                          type={item?.label === 'hsnCode' ? 'number' : 'text'}
                                          value={item?.value}
                                          disabled={disableForm}
                                          placeholder={
                                            item?.label === 'hsnCode'
                                              ? 'HS Code'
                                              : inlinePlaceholder
                                          }
                                          onChange={(e) => {
                                            let temp = [...attributes];
                                            temp[index].value = e.target.value;
                                            setAttributes(temp);
                                          }}
                                          onKeyPress={(e) => {
                                            if (item?.label === 'hsnCode') {
                                              const charCode = e.charCode;
                                              if (charCode < 48 || charCode > 57) {
                                                e.preventDefault();
                                              }
                                              if (item?.value && item?.value?.length > 13) {
                                                e.preventDefault();
                                              }
                                            }
                                          }}
                                        />
                                      </div>
                                    )}
                                     {item?.label === 'manufacturerDate' && error.manufacturerDate && (
                                      <p className="text-danger mt-2 mb-0">
                                        {error.manufacturerDate}
                                      </p>
                                    )}
                                    {item?.label === 'expiryDate' && error.expiryDate && (
                                      <p className="text-danger mt-2 mb-0">
                                        {error.expiryDate}
                                      </p>
                                    )}
                                    {item?.label === 'storageTypeId' && error.storageType && (
                                      <p className="text-danger mt-2 mb-0">
                                        {error.storageType}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            <div className="logistics-field logistics-field--full">
                              <CreatableSelect
                                components={components}
                                inputValue={inputValue}
                                isClearable
                                isMulti
                                menuIsOpen={false}
                                onChange={(newValue) => {
                                  setKeywords(newValue);
                                  setError((prev) => ({
                                    ...prev,
                                    productKeywords: '',
                                  }));
                                }}
                                onInputChange={(newValue) => {
                                  setInputValue(newValue);
                                  if (error.productKeywords) {
                                    setError((prev) => ({
                                      ...prev,
                                      productKeywords: '',
                                    }));
                                  }
                                }}
                                onKeyDown={handleKeyDown}
                                placeholder="Product Keyword"
                                value={keywords}
                                className={`product_keyword logistics-keyword-input ${
                                  productKeywordInvalid ? 'field-invalid' : ''
                                }`}
                                classNamePrefix="product-keyword"
                                isDisabled={disableForm}
                              />
                              {error.productKeywords && (
                                <p className="text-danger">{error.productKeywords}</p>
                              )}
                            </div>

                          </div>
                        </div>
                      </div>

                      <div className="row mt-3">
                        <div className="col-12 mt-4">
                          <div className="card product-card logistics-card sample-card">
                            <SampleProductComponent
                              disableForm={disableForm}
                              formData={formData}
                              setFormData={setFormData}
                              values={values}
                              errors={errors}
                              touched={touched}
                              submitAttempted={submitAttempted || submitCount > 0}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="d-flex justify-content-end mt-5 mb-4 gap-3">
                        <button
                          className="action-cancel-btn"
                          type="button"
                          onClick={() => router.push('/app/product')}
                          disabled={createProductLoading || updateProductLoading || productRequestLoading}
                        >
                          Cancel
                        </button>
                        <button
                          className="action-cancel-btn" style={{backgroundColor:"#183B59", color:"white", textWrap:"nowrap", paddingLeft:"24px", paddingRight:"24px", width:"fit-content"}}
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
          title={duplicateModalTitle || undefined}
          primaryCtaLabel="Proceed"
          secondaryCtaLabel="Cancel"
          handleAlert={() => {
            if (duplicateModalMode === 'edit-existing') {
              setContinueModal(false);
              setDuplicateModalMode(null);
              productInputRef.current = null;

              if (matchProductId) {
                router.push(`/app/product/edit/${matchProductId}`);
              } else {
                toast.error(
                  'Unable to open the existing listing. Please try again from your product list.'
                );
              }
              return;
            }

            handleDuplicateAction();
          }}
          handleClose={() => {
            setContinueModal(false);
            setDuplicateModalMode(null);
          }}
          textLine1={textline1}
          textLine2={textline2 || undefined}
        />
      )}
      {showKybPopup && <AddressModal onClose={() => setShowKybPopup(false)} />}
      {/* Product Listing Limit Modal */}
      {showLimitModal && (
        <ProductLimitModal
          message={
            limitModalMessage || DEFAULT_LISTING_LIMIT_MESSAGE
          }
          onClose={() => {
            setShowLimitModal(false);
          }}
        />
      )}
      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={lightboxIndex}
        slides={formData?.certificates?.filter((item: any) => item?.type === 'image').map((item: any) => ({
          src: item?.url,
        }))}
        styles={{ container: { backgroundColor: 'rgba(0,0,0,0.95)' } }}
      />
    </>
  );
};

export default CreateProductLayout;
