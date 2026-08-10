'use client';
// third party
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import React, { useState, useEffect, useMemo } from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
import {
  PageHeader,
  Badge,
  RFQDetailsCard,
  ChangeRequestCard,
  QuotationFormCard,
  PickupAddressCard,
  TrackerRequirementCard,
  AdditionalNotesCard,
  ContentCard,
  PackageDimensionsForm,
  FIELD_KEY_MAP,
  type GoxPackage,
  type PackageType,
} from '@wtx/shared/ui';
import { OpenRfqSkeleton } from './OpenRfqSkeleton';
import { useQuery, useLazyQuery, useMutation } from '@apollo/client';
import Select from 'react-select';
// custom
import backButton from '../../../../assets/Chevron-left.png';
import trash from '../../../../assets/trash.png';
import openRfqFormValidation from '../../../../validations/openRfqFormValidation';
import {
  attachmentProps,
  businessAddressProps,
  businessProps,
  Product,
  RfqProps,
} from '../interfaces';
import useOpenRfqQuote from '../useOpenRfqQuote';
import { formatDate } from 'apps/seller/utils/functions';
import AddressComponent from '../AddressComponent';
import { PACKAGE_DETAILS_REQUIRED } from 'apps/seller/constants/error_constants';
import { GET_PACKAGE_TYPES } from 'apps/seller/graphql/queries';
import { trackMixpanelEvent } from 'apps/seller/utils';
import Filters from '../../../../components/modal/view-full-screen';
import { TRACK_OPEN_RFQ_QUOTE_SUBMIT } from 'apps/seller/constants';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';
import { RecommendedDimensions } from 'apps/seller/components';
// api
import { GET_SELLER_RFQ_DETAIL, GET_ONGOING_ACCEPRED_QUOTE_DETAIL } from 'apps/seller/graphql/queries/rfq';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { ADD_STEP1_ADDRESS } from 'apps/seller/graphql/mutation';
import Cookies from 'js-cookie';
import { AddSellerQuoteRecommendation } from 'apps/seller/utils/axiosClient';
import { CHECK_PRODUCT_STOCK } from 'apps/seller/graphql/queries';
import { GET_TRACKER_INVENTORY } from 'apps/seller/graphql/queries/tracker';
import StockWarningModal from '../../../../components/modal/StockWarningModal';
import moment from 'moment';
import { Edit3, MessageCircle } from 'lucide-react';
import BuyerProfileModal from '../../../../components/new-rfq/BuyerProfileModal';
import { getCalendarDayDifference } from '@wtx/helper';
import {
  buildSmartFillNotes,
  buildSmartFillPackage,
  fieldValue,
  flattenSmartFillAttributes,
  matchSmartFillProduct,
  parseSmartFillDays,
  parseSmartFillNumber,
  shouldFill,
  SmartFillCard,
} from 'apps/seller/components/SmartFill';
import type {
  SmartFillDataPayload,
} from 'apps/seller/components/SmartFill/types';

const SMART_FILL_ENABLED = process.env.NEXT_PUBLIC_SMART_FILL_ENABLED === 'true';

const RfqOpenSendQuote = (props: any) => {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const type = searchParams.get('type');
  const mode = searchParams.get('mode');
  const isOngoingUpdate = mode === 'ongoingUpdate';
  const {
    currentSeller,
    setcurrentSeller,
    sendForm,
    updateOngoingQuote,
    productListData,
    productId,
    setProductId,
    productDetailData,
    productDetailDataLoading,
    categoryData,
    subCategoryData,
    _farmData,
    getTotalCost,
    bankListData,
    sendFormLoading
  } = useOpenRfqQuote();

  const [productList, setProductList] = useState<Product[]>();
  const [rfqDetails, setRfqDetails] = useState<RfqProps>();
  const [businessDetails, setBusinessDetails] = useState<businessProps>();
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [attachments, setAttachments] = useState<attachmentProps[]>();
  const [showBankConfirmation, setShoBankConfimation] = useState(false);

  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [states, setStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);

  const [businessAddress, setBusinessAddress] =
    useState<businessAddressProps>();
  const [packageErrors, setPackageErrors] = useState<Record<number, Partial<Record<keyof GoxPackage, string>>>>({});
  const [trackerDetailsError, setTrackerDetailsError] = useState('');
  const [hsnCode, setHsnCode] = useState('');
  const [hasShownPopup, setHasShownPopup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSpinner, setShowSpinner] = useState(false);
  const router = useRouter();
  const [open, setOpen] = useState<boolean>(false);
  const [bankList, setBankList] = useState([]);

  // Stock verification state
  const [showStockWarning, setShowStockWarning] = useState(false);
  const [stockWarningMessage, setStockWarningMessage] = useState('');
  const [pendingQuoteData, setPendingQuoteData] = useState<any>(null);

  // Address management state
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [showProductMenu, setShowProductMenu] = useState(false);
  const [supportingDocs, setSupportingDocs] = useState<any[]>([]);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [showSmartFill, setShowSmartFill] = useState(SMART_FILL_ENABLED);
  const [smartFillNoProductMatch, setSmartFillNoProductMatch] = useState(false);
  const [newAddressData, setNewAddressData] = useState({
    addressLableName: '',
    addressLine1: '',
    addressLine2: '',
    country: '',
    city: '',
    state: '',
    zipCode: '',
    companyName: '',
    contactName: '',
    phone: '',
    email: '',
  });

  // fetch seller profile to get step1Data addresses
  const { data: sellerDetailsData, refetch: refetchSellerDetails } = useQuery(GET_USER_DETAILS, {
    variables: { sellerId: currentSeller },
    skip: !currentSeller,
    fetchPolicy: 'network-only',
  });

  const [addStep1Address] = useMutation(ADD_STEP1_ADDRESS);

  // Package types for the new package dimensions form.
  // Memoize so the array identity stays stable across renders — otherwise a new
  // array every render would make the backfill effect below (which depends on
  // `packageTypes` and calls setPackages) loop infinitely and freeze the page,
  // blocking all interaction including sidebar navigation.
  const { data: packageTypesData, loading: packageTypesLoading } = useQuery(GET_PACKAGE_TYPES);
  const packageTypes: PackageType[] = useMemo(
    () => (packageTypesData?.getPackageTypes?.data ?? []).filter((t: PackageType) => t.isActive),
    [packageTypesData]
  );

  // Tracker inventory (for banner visibility)

  const { data: trackerInventoryData } = useQuery(GET_TRACKER_INVENTORY, {
    fetchPolicy: 'network-only',
    skip: !currentSeller,
  });
  const trackerCurrentStock =
    trackerInventoryData?.getTrackerInventory?.data?.currentStock;

  // open rfq list
  const { data: openRfqData, loading: openrfqloading } = useQuery(
    GET_SELLER_RFQ_DETAIL,
    {
      variables: { rfqId: id, rfqType: 'Open' },
      skip: isOngoingUpdate, // Skip if in ongoing mode
    }
  );

  // Ongoing quote data - fetch when mode is ongoingUpdate
  const { data: ongoingQuoteData, loading: ongoingQuoteLoading } = useQuery(
    GET_ONGOING_ACCEPRED_QUOTE_DETAIL,
    {
      variables: {
        rfqId: id,
        status: 'OPEN',
      },
      skip: !isOngoingUpdate || !id,
      fetchPolicy: 'network-only',
    }
  );

  // Stock verification query
  const [checkProductStock] = useLazyQuery(CHECK_PRODUCT_STOCK);
  const matchedItem = isOngoingUpdate
    ? ongoingQuoteData?.getProductByQuoteID?.data
    : openRfqData?.getRFQDetails?.data?.rfqData;
  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  // Populate all farm addresses on initial load (before any product is selected)
  useEffect(() => {
    const allFarms: any[] = _farmData?.getFarmDetails?.data || [];
    if (!allFarms.length) return;
    // Only set if no product selected yet — product selection will re-set with correct ordering
    if (selectedProduct) return;
    const farmAddresses = allFarms
      .filter((farm: any) => farm.location)
      .map((farm: any) => ({
        id: 'default-' + farm.id,
        companyName: farm?.farmName || businessDetails?.businessName || '',
        addressLine1: farm?.location?.addressLine1 || '',
        addressLine2: farm?.location?.addressLine2 || '',
        city: farm?.location?.city || '',
        state: farm?.location?.state || '',
        country: farm?.location?.country || '',
        zipCode: farm?.location?.zipCode || '',
        contactName: businessDetails?.name || (businessDetails as any)?.fullName || '',
        phone: businessDetails?.phone || '',
        email: (businessDetails as any)?.email || '',
      }));
    if (farmAddresses.length > 0) {
      setAddresses(farmAddresses);
    }
  }, [_farmData]);

  useEffect(() => {
    if (matchedItem) {
      fetchDetails(matchedItem);
    }
  }, [matchedItem]);

  // Backfill packageTypeId once packageTypes list is available (timing guard)
  useEffect(() => {
    if (!packageTypes.length) return;
    setPackages((prev) =>
      prev.map((pkg) => {
        if (pkg.packageTypeId || !pkg.packageTypeName) return pkg;
        const matched = packageTypes.find(
          (t: PackageType) => t.name?.toLowerCase() === pkg.packageTypeName.toLowerCase()
        );
        return matched ? { ...pkg, packageTypeId: matched.id } : pkg;
      })
    );
  }, [packageTypes]);

  // Close product menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showProductMenu) {
        const target = event.target as HTMLElement;
        if (!target.closest('[data-product-menu]')) {
          setShowProductMenu(false);
        }
      }
    };

    if (showProductMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProductMenu]);

  const fetchDetails = (matchedItem: any) => {
    setShowSpinner(true);
    try {
      setRfqDetails(matchedItem);
      setAttachments(matchedItem?.attachments);
      setBusinessDetails(matchedItem?.buyerData);
      setBusinessAddress(matchedItem?.buyerData?.address[0]);

      // If in ongoing update mode, populate form with existing quote data
      if ((isOngoingUpdate || type === 'invited') && matchedItem) {
        setFormData((prev) => ({
          ...prev,
          category: matchedItem?.categoryId || '',
          subCategory: matchedItem?.subCategoryId || '',
          product: matchedItem?.productId || '',
          productQuotePrice: matchedItem?.productQuotePrice?.toString() || '',
          estimatedPreparationTime: matchedItem?.estimateTime?.[0]?.toString() || '',
          hsnCode: matchedItem?.HSNCode || '',
          estimatedInvoiceAmount: matchedItem?.overallPrice?.toString() || '',
          addressLine1: matchedItem?.pickUpAddress?.addressLine1 || '',
          addressLine2: matchedItem?.pickUpAddress?.addressLine2 || '',
          country: matchedItem?.pickUpAddress?.country || '',
          city: matchedItem?.pickUpAddress?.city || '',
          state: matchedItem?.pickUpAddress?.state || '',
          zipCode: matchedItem?.pickUpAddress?.zipCode || '',
          additionalNotes: matchedItem?.additionalNotes || '',
          furtherNegotiationPossible: matchedItem?.furtherNegotiationPossible ? 'Yes' : 'No',
          TrackersRequired: matchedItem?.trackerData?.trackerRequired || '',
          trackerCost: matchedItem?.trackerData?.trackerCost || '',
        }));

        // Set selected IDs for dropdowns
        setSelectedCategoryId(matchedItem?.categoryId || '');
        setSelectedSubCategoryId(matchedItem?.subCategoryId || '');
        setProductId(matchedItem?.productId || '');

        // Set packages if available
        if (matchedItem?.packageData?.length > 0) {
          const formattedPackages = matchedItem.packageData.map((pkg: any, index: number) => {
            const typeName = pkg.packageType?.toLowerCase() || '';
            const matchedType = packageTypes.find((t: PackageType) =>
              t.name?.toLowerCase() === typeName
            );

            let dimensionUnit = '';
            let length = '';
            let width = '';
            let height = '';
            let diameter = '';
            let weightUnit = '';
            let weight = '';
            let numberOfBoxes = '';

            if (typeName === 'container' && pkg.containerDimensions) {
              const d = pkg.containerDimensions;
              dimensionUnit = d.dimensionUnit || '';
              length = d.length?.toString() || '';
              width = d.width?.toString() || '';
              height = d.height?.toString() || '';
              weightUnit = d.weightUnit || '';
              weight = d.weightPerContainer?.toString() || '';
              numberOfBoxes = d.numberOfContainers?.toString() || '';
            } else if (typeName === 'bag' && pkg.bagDimensions) {
              const d = pkg.bagDimensions;
              weightUnit = d.weightUnit || '';
              weight = d.weightPerBag?.toString() || '';
              numberOfBoxes = d.numberOfBags?.toString() || '';
            } else if (typeName === 'barrel' && pkg.barrelDimensions) {
              const d = pkg.barrelDimensions;
              dimensionUnit = d.dimensionUnit || '';
              diameter = d.diameter?.toString() || '';
              height = d.height?.toString() || '';
              weightUnit = d.weightUnit || '';
              weight = d.weightPerBarrel?.toString() || '';
              numberOfBoxes = d.numberOfBarrels?.toString() || '';
            } else if (typeName === 'box' && pkg.boxDimensions) {
              const d = pkg.boxDimensions;
              dimensionUnit = d.dimensionUnit || '';
              length = d.length?.toString() || '';
              width = d.width?.toString() || '';
              height = d.height?.toString() || '';
              weightUnit = d.weightUnit || '';
              weight = d.weightPerBox?.toString() || '';
              numberOfBoxes = d.numberOfBoxes?.toString() || '';
            }

            return {
              id: index + 1,
              packageTypeId: matchedType?.id || '',
              packageTypeName: pkg.packageType || '',
              dimensionUnit,
              length,
              width,
              height,
              diameter,
              weightUnit,
              weight,
              numberOfBoxes,
            };
          });
          setPackages(formattedPackages);
        }

        // Set pickup address for address selector
        if (matchedItem?.pickUpAddress) {
          const pickupAddress = {
            id: 'ongoing-pickup-address',
            companyName: matchedItem.pickUpAddress.companyName || matchedItem.pickUpAddress.firmName || matchedItem?.buyerData?.businessName || '',
            addressLine1: matchedItem.pickUpAddress.addressLine1 || '',
            addressLine2: matchedItem.pickUpAddress.addressLine2 || '',
            city: matchedItem.pickUpAddress.city || '',
            state: matchedItem.pickUpAddress.state || '',
            country: matchedItem.pickUpAddress.country || '',
            zipCode: matchedItem.pickUpAddress.zipCode || '', 
            contactName: matchedItem.pickUpAddress.contactPerson || matchedItem.pickUpAddress.contactName || matchedItem?.buyerData?.fullName || '',
            phone: matchedItem.pickUpAddress.phoneNumber || matchedItem.pickUpAddress.phone || matchedItem?.buyerData?.phone || '',
            email: matchedItem.pickUpAddress.email || matchedItem?.buyerData?.registeredEmail || '',
          };
          setAddresses([pickupAddress]);
          setSelectedAddressId(pickupAddress.id);
        }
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
    furtherNegotiationPossible: 'Yes',
    TrackersRequired: '',
    trackerCost: '',
  });

  // UI-only: basis for tracker requirement (Per Box / Per Pallet)
  const [requiredTrackersOn, setRequiredTrackersOn] = useState<'per_box' | 'per_pallet'>('per_box');

  // Supporting documents handlers (UI only)
  const handleAddSupportingDocs = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = (e: any) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;

      setSupportingDocs((prev: any[]) => [
        ...prev,
        ...files.map((file: any) => ({
          id: `${Date.now()}-${file.name}-${Math.random().toString(36).slice(2)}`,
          file,
        })),
      ]);
    };
    input.click();
  };

  const handleRemoveSupportingDoc = (id: string) => {
    setSupportingDocs((prev: any[]) => prev.filter((doc) => doc.id !== id));
  };

  const [packages, setPackages] = useState<GoxPackage[]>([
    {
      id: 1,
      packageTypeId: '',
      packageTypeName: '',
      dimensionUnit: '',
      length: '',
      width: '',
      height: '',
      diameter: '',
      weightUnit: '',
      weight: '',
      numberOfBoxes: '',
    },
  ]);

  const totalTrackersRequiredFromBoxes = (() => {
    const totalBoxes = packages.reduce((sum, pkg) => {
      const boxCount = parseInt(pkg.numberOfBoxes || '0', 10);
      return Number.isNaN(boxCount) ? sum : sum + boxCount;
    }, 0);

    return totalBoxes > 0 ? totalBoxes.toString() : '';
  })();

  useEffect(() => {
    if (!rfqDetails?.integrityTracker) {
      return;
    }

    setFormData((prev: any) => {
      const shouldClearTrackerCost =
        !totalTrackersRequiredFromBoxes && prev.trackerCost;

      if (
        prev.TrackersRequired === totalTrackersRequiredFromBoxes &&
        !shouldClearTrackerCost
      ) {
        return prev;
      }

      return {
        ...prev,
        TrackersRequired: totalTrackersRequiredFromBoxes,
        ...(shouldClearTrackerCost ? { trackerCost: '' } : {}),
      };
    });
  }, [totalTrackersRequiredFromBoxes, rfqDetails?.integrityTracker]);

  // function to call api - get total cost
  const handleGetTotalCost = async (trackerRequired: number) => {
    try {
      const { data } = await getTotalCost({
        variables: {
          input: {
            trackerRequired: trackerRequired,
          },
        },
      });
      if (data?.getTotalCost?.success) {
        setFormData((prev: any) => ({
          ...prev,
          trackerCost: data?.getTotalCost?.data?.totalTrackerCost,
        }));
      } else {
        toast.error(data?.getTotalCost?.message || 'Failed to get tracker cost');
      }
    } catch (error: any) {
      console.error('Error fetching tracker cost:', error);
      toast.error(error?.message || 'Failed to get tracker cost');
    }
  };

  const addPackage = () => {
    const newPackage: GoxPackage = {
      id: packages.length + 1,
      packageTypeId: '',
      packageTypeName: '',
      dimensionUnit: '',
      length: '',
      width: '',
      height: '',
      diameter: '',
      weightUnit: '',
      weight: '',
      numberOfBoxes: '',
    };
    setPackages([...packages, newPackage]);
  };

  const removePackage = (index: number) => {
    setPackages(packages.filter((_, i) => i !== index));
  };

  const handlePackageChange = (index: number, field: keyof GoxPackage, value: string) => {
    const updatedPackages = [...packages];
    (updatedPackages[index] as any)[field] = value;
    setPackages(updatedPackages);
  };

  const handlePackageTypeChange = (index: number, packageTypeId: string, packageTypeName: string) => {
    const selectedType = packageTypes.find((t) => t.id === packageTypeId);
    const dimensionUnitField = selectedType?.fields.find((f) => f.key === 'dimensionUnit');
    const weightUnitField = selectedType?.fields.find((f) => f.key === 'weightUnit');

    const updatedPackages = [...packages];
    updatedPackages[index] = {
      ...updatedPackages[index],
      packageTypeId,
      packageTypeName,
      dimensionUnit: dimensionUnitField?.options?.[0] ?? '',
      length: '',
      width: '',
      height: '',
      diameter: '',
      weightUnit: weightUnitField?.options?.[0] ?? '',
      weight: '',
      numberOfBoxes: '',
    };
    setPackages(updatedPackages);
  };

  const handleFurtherNegotiationChange = (e: any) => {
    setFormData((prev) => ({
      ...prev,
      furtherNegotiationPossible: e.target.value,
    }));
  };

  // Calculate expiry status and days left
  const getExpiryStatus = () => {
    if (!rfqDetails?.expiryDate) return null;

    const diffDays = getCalendarDayDifference(rfqDetails.expiryDate);
    if (diffDays === null) return null;
    const isExpired = diffDays < 0;

    return {
      isExpired,
      daysLeft: isExpired ? 0 : diffDays,
    };
  };

  const expiryStatus = getExpiryStatus();

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
    fetchData();
  }, []);

  const getCities = async (e: string, country: string) => {
    const raw = {
      country: country,
      state: e,
    };

    const requestOptions: any = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(raw),
    };

    await fetch(
      'https://countriesnow.space/api/v0.1/countries/state/cities',
      requestOptions
    )
      .then((response) => response.json())
      .then((result) => {
        setCities(result?.data);
      })
      .catch((error) => console.log('error', error));
  };

  // Initialize Google Places Autocomplete for pickup address form
  useEffect(() => {
    if (!showAddAddressForm) return;

    const checkGoogleAndInit = () => {
      // Check if Google Maps API is loaded
      if (typeof window === 'undefined' || !(window as any).google?.maps?.places) {
        return false;
      }

      // Wait for the input element to be rendered
      const addressInput = document.getElementById('addressLine1') as HTMLInputElement;
      if (!addressInput) {
        return false;
      }

      // Initialize autocomplete
      const autocomplete: any = new google.maps.places.Autocomplete(addressInput, {
        fields: ['address_components', 'formatted_address'],
      });

      let state: any;
      let country: any;

      google.maps.event.addListener(autocomplete, 'place_changed', async () => {
        const place = autocomplete.getPlace();
        if (!place.address_components) return;

        let address: any = place.address_components;
        let newAdd: any = [];
        let newAdd1: any = [];
        let temp: any;
        const requestOptions = {
          method: 'GET',
          redirect: 'follow' as RequestRedirect,
        };

        try {
          const response = await fetch(
            'https://countriesnow.space/api/v0.1/countries/states',
            requestOptions
          );
          const result = await response.json();
          temp = result?.data;
          setCountriesAndStates(result?.data);
        } catch (error) {
          console.log('error', error);
        }

        for (const item of place.address_components) {
          switch (item.types[0]) {
            case 'floor': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'neighborhood': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'premise': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'room': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'route': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'street_number': {
              newAdd.push(item?.long_name);
              break;
            }
            case 'subpremise': {
              newAdd.push(item?.long_name);
              break;
            }

            case 'intersection': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'landmark': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_1': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_2': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_3': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_4': {
              newAdd1.push(item?.long_name);
              break;
            }
            case 'sublocality_level_5': {
              newAdd1.push(item?.long_name);
              break;
            }

            case 'country': {
              country = item?.long_name;
              setNewAddressData((prev) => ({
                ...prev,
                addressLine1:
                  newAdd.length > 0 ? newAdd.join(' ') : place.formatted_address || address[0]?.long_name || '',
                addressLine2: newAdd1.join(' '),
                country: item.long_name,
              }));
              break;
            }
            case 'administrative_area_level_1': {
              state = item?.long_name;
              setNewAddressData((prev) => ({
                ...prev,
                state: item.long_name,
              }));
              break;
            }
            case 'locality': {
              setNewAddressData((prev) => ({
                ...prev,
                city: item.long_name,
              }));
              break;
            }
            case 'postal_code': {
              setNewAddressData((prev) => ({
                ...prev,
                zipCode: item.long_name,
              }));
              break;
            }
            default:
              break;
          }
        }

        // Update states and cities after parsing address
        if (country && temp) {
          let selectedCountryData: any = temp.find(
            (item: any) => item?.name === country
          );
          if (selectedCountryData) {
            setStates(selectedCountryData?.states || []);
            // Also trigger handleCountryChange to ensure states dropdown is populated
            handleCountryChange(country);
            if (state) {
              getCities(state, country);
            }
          }
        }
      });

      return true;
    };

    // Try to initialize immediately
    if (checkGoogleAndInit()) {
      return;
    }

    // If not ready, check periodically
    const interval = setInterval(() => {
      if (checkGoogleAndInit()) {
        clearInterval(interval);
      }
    }, 100);

    // Cleanup interval after 5 seconds
    const timeout = setTimeout(() => {
      clearInterval(interval);
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [showAddAddressForm, getCities]);

  const handleCountryChange = (e: string) => {
    const selectedCountry = e;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === selectedCountry
    );
    setStates(selectedCountryData?.states || []);
    setCities([]);
  };

  const fetchData = async () => {
    const requestOptions = {
      method: 'GET',
      redirect: 'follow' as RequestRedirect,
    };

    try {
      const response = await fetch(
        'https://countriesnow.space/api/v0.1/countries/states',
        requestOptions
      );
      const result = await response.json();
      setCountriesAndStates(result?.data);
    } catch (error) {
      console.log('error', error);
    }
  };

  useEffect(() => {
    if (productListData) {
      const tempList = productListData?.map((item: any) => ({
        id: item?.id,
        label: item?.productName,
        value: item?.productName,
      }));
      setProductList(tempList);
    }
  }, [productListData]);

  // function to validate tracker requirements data
  const validateTrackerData = (values: any) => {
    if (rfqDetails?.integrityTracker === true) {
      // if integrityTracker is true -> compulsory
      if (
        !values?.TrackersRequired ||
        !formData?.trackerCost
      ) {
        setTrackerDetailsError('Tracker Details are required');
        return false;
      }
    } else if (rfqDetails?.integrityTracker === false) {
      // if integrityTracker is false -> fields are optional
      // but if seller still fills any data, all data will be compulsory
      const filledAny =
        values?.TrackersRequired ||
        formData?.trackerCost;
      const filledAll =
        values?.TrackersRequired &&
        formData?.trackerCost;

      if (filledAny && !filledAll) {
        setTrackerDetailsError(
          'Tracker Details are optional for this quote but if any tracker detail is provided, all fields must be filled'
        );
        return false;
      }
    }
    return true;
  };
  const validatePackages = (): boolean => {
    const errors: Record<number, Partial<Record<keyof GoxPackage, string>>> = {};
    let hasErrors = false;
    packages.forEach((pkg, index) => {
      const pkgErrors: Partial<Record<keyof GoxPackage, string>> = {};
      if (!pkg.packageTypeId) {
        pkgErrors.packageTypeId = 'Package type is required';
        hasErrors = true;
      } else {
        const selectedType = packageTypes.find((t) => t.id === pkg.packageTypeId);
        if (selectedType) {
          selectedType.fields.forEach((field) => {
            if (field.fieldType === 'number') {
              const mappedKey = (FIELD_KEY_MAP[field.key] || field.key) as keyof GoxPackage;
              const val = pkg[mappedKey] as string;
              if (!val || !String(val).trim()) {
                pkgErrors[mappedKey] = `${field.label} is required`;
                hasErrors = true;
              }
            }
          });
        }
      }
      if (Object.keys(pkgErrors).length > 0) {
        errors[index] = pkgErrors;
      }
    });
    setPackageErrors(errors);
    return !hasErrors;
  };

  // function to handle submit open RFQ send quote form
  const onSubmit = async (values: any) => {
    setTrackerDetailsError('');

    if (!validatePackages()) return;

    // check for tracker data validation
    const validateTracker = validateTrackerData(values);
    if (validateTracker === false) {
      return;
    }

    // Bank-account readiness is validated on the previous page (new-rfq)
    // via fetchPaymentDetails, so it is no longer re-checked here.

    // Resolve a unit field: use state value if set, otherwise fall back to the
    // first option defined on the package type (handles the case where the user
    // never touched the unit dropdown, which stays empty in state even though
    // the form visually shows the first option as default).
    const resolveUnit = (pkg: GoxPackage, fieldKey: 'weightUnit' | 'dimensionUnit'): string | null => {
      if (pkg[fieldKey]) return pkg[fieldKey];
      const pt = packageTypes.find((t) => t.id === pkg.packageTypeId);
      return pt?.fields.find((f) => f.key === fieldKey)?.options?.[0] ?? null;
    };

    // Prepare packageData array — one entry per package with packageType and only the relevant dimension key
    const packageData = packages.map((pkg) => {
      const typeName = pkg.packageTypeName.toLowerCase();
      const packageType = pkg.packageTypeName.charAt(0).toUpperCase() + pkg.packageTypeName.slice(1).toLowerCase();

      if (typeName === 'bag') {
        return {
          packageType,
          bagDimensions: {
            numberOfBags: parseFloat(pkg.numberOfBoxes) || null,
            weightPerBag: parseFloat(pkg.weight) || null,
            weightUnit: resolveUnit(pkg, 'weightUnit'),
          },
        };
      }
      if (typeName === 'barrel') {
        return {
          packageType,
          barrelDimensions: {
            diameter: parseFloat(pkg.diameter) || null,
            dimensionUnit: resolveUnit(pkg, 'dimensionUnit'),
            height: parseFloat(pkg.height) || null,
            numberOfBarrels: parseFloat(pkg.numberOfBoxes) || null,
            weightPerBarrel: parseFloat(pkg.weight) || null,
            weightUnit: resolveUnit(pkg, 'weightUnit'),
          },
        };
      }
      if (typeName === 'box') {
        return {
          packageType,
          boxDimensions: {
            dimensionUnit: resolveUnit(pkg, 'dimensionUnit'),
            height: parseFloat(pkg.height) || null,
            length: parseFloat(pkg.length) || null,
            numberOfBoxes: parseFloat(pkg.numberOfBoxes) || null,
            weightPerBox: parseFloat(pkg.weight) || null,
            weightUnit: resolveUnit(pkg, 'weightUnit'),
            width: parseFloat(pkg.width) || null,
          },
        };
      }
      if (typeName === 'container') {
        return {
          packageType,
          containerDimensions: {
            dimensionUnit: resolveUnit(pkg, 'dimensionUnit'),
            height: parseFloat(pkg.height) || null,
            length: parseFloat(pkg.length) || null,
            numberOfContainers: parseFloat(pkg.numberOfBoxes) || null,
            weightPerContainer: parseFloat(pkg.weight) || null,
            weightUnit: resolveUnit(pkg, 'weightUnit'),
            width: parseFloat(pkg.width) || null,
          },
        };
      }
      return { packageType };
    });

    // Currently selected pickup address (used to enrich the pickUpAddress payload)
    const selectedPickupAddress = addresses.find((addr) => addr.id === selectedAddressId);

    const input: any = {
      productId: productId,
      categoryId: selectedCategoryId,
      subCategoryId: selectedSubCategoryId,
      productQuotePrice: parseFloat(values.productQuotePrice),
      estimateTime: [parseInt(values.estimatedPreparationTime)],
      HSNCode: values.hsnCode,
      overallPrice: parseFloat(values.estimatedInvoiceAmount),
      pickUpAddress: {
        zipCode: values.zipCode,
        state: values.state,
        country: values.country,
        city: values.city,
        addressLine2: values.addressLine2,
        addressLine1: values.addressLine1,
        addressLableName: selectedPickupAddress?.addressLableName || '',
        contactName: selectedPickupAddress?.contactName || '',
        email: selectedPickupAddress?.email || '',
        phoneNumber: selectedPickupAddress?.phone || '',
        contactPhone: selectedPickupAddress?.phone || '',
        isDefault:
          typeof selectedPickupAddress?.isDefault === 'boolean'
            ? selectedPickupAddress.isDefault
            : null,
      },
      additionalNotes: values.additionalNotes,
      furtherNegotiationPossible:
        values.furtherNegotiationPossible === 'Yes' ? true : false,
      packageData,
    };

    // check if integrityTracker is true or any tracker data is provided
    const filledAnyTrackerData =
      values?.TrackersRequired ||
      formData?.trackerCost;

    if (rfqDetails?.integrityTracker === true || filledAnyTrackerData) {
      // Convert trackerOn value to "Per Box" or "Per Pallet"
      const trackerOnLabel = requiredTrackersOn === 'per_box' ? 'Per Box' : 'Per Pallet';

      input.trackerData = {
        trackerRequired: parseFloat(values?.TrackersRequired),
        trackerOn: trackerOnLabel,
        trackerCost: parseFloat(formData?.trackerCost),
      };
    }

    // Prepare quote data
    const quoteData = {
      rfqId: id,
      input: input,
      sellerId: currentSeller,
    };

    // Store for potential use in warning modal
    setPendingQuoteData(quoteData);

    // Check stock before submitting quote
    setLoading(true);
    const stockCheckToastId = toast.loading('Checking stock...');

    try {
      const stockCheckResult = await checkProductStock({
        variables: {
          productId: productId,
          newQuoteQuantity: parseFloat(rfqDetails?.quantity || '0'), // Send the quantity from RFQ details
        },
      });

      toast.dismiss(stockCheckToastId);
      setLoading(false);

      // Check if stock check failed
      if (stockCheckResult.data?.checkProductStock?.success === false) {
        toast.error(stockCheckResult.data?.checkProductStock?.message);
        return;
      }

      // Check if there's a warning (success is true but warning is true)
      if (stockCheckResult.data?.checkProductStock?.warning === true) {
        setStockWarningMessage(stockCheckResult.data?.checkProductStock?.message);
        setShowStockWarning(true);
        return;
      }

      // If stock check passes, proceed with quote submission
      await submitQuote(quoteData);
    } catch (error: any) {
      toast.dismiss(stockCheckToastId);
      setLoading(false);
      toast.error('Error checking stock: ' + error.message);
      return;
    }
  };

  // Function to actually submit the quote
  const submitQuote = async (quoteData?: any) => {
    const dataToSubmit = quoteData || pendingQuoteData;
    if (!dataToSubmit) return;

    setLoading(true);
    const toastId = toast.loading('Loading...');
    try {
      let responseData: any;

      if (isOngoingUpdate) {
        // Update existing ongoing RFQ quote
        const { data } = await updateOngoingQuote({
          variables: {
            rfqId: id,
            sellerId: currentSeller,
            input: dataToSubmit.input,
          },
        });
        responseData = data?.insertOngoingDiscussionRFQDetailsById;

        if (responseData?.success === false) {
          toast.dismiss(toastId);
          toast.error(responseData?.message || 'Failed to update quote');
        } else {
          toast.dismiss(toastId);
          toast.success(responseData?.message || 'Quote updated successfully');
          AddSellerQuoteRecommendation({
            rfqId: id,
            quoteId: data?.insertOngoingDiscussionRFQDetailsById?.quoteId,
            rfqType: 'Seller',
          });

        }
      } else {
        // api calling - send open RFQ quote
        const { data } = await sendForm({
          variables: dataToSubmit,
        });

        // track mixpanel event
        trackMixpanelEvent(TRACK_OPEN_RFQ_QUOTE_SUBMIT, {
          success: data?.insertOpenRFQQuote?.success,
        });

        if (data?.insertOpenRFQQuote?.success === false) {
          toast.dismiss(toastId);
          if (!data?.insertOpenRFQQuote?.isBankAdded) {
            setShoBankConfimation(true);
          } else {
            toast.error(data?.insertOpenRFQQuote?.message);
          }
        } else {
          // setShoBankConfimation(true);
          toast.dismiss(toastId);
          toast.success(data?.insertOpenRFQQuote?.message);
          AddSellerQuoteRecommendation({
            rfqId: id,
            quoteId: data?.insertOpenRFQQuote?.quoteId,
            rfqType: 'Seller',
          });
        }
      }
      setLoading(false);
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err?.message || 'Something went wrong!');
      setLoading(false);
    }
  };

  // Handler for stock warning modal cancel
  const handleStockWarningCancel = () => {
    setShowStockWarning(false);
    setStockWarningMessage('');
    setPendingQuoteData(null);
  };

  // Handler for stock warning modal proceed
  const handleStockWarningProceed = async () => {
    setShowStockWarning(false);
    await submitQuote();
  };

  useEffect(() => {
    if (productDetailData?.getProductDetailsById?.data) {
      fetchProductInfo();
    }
  }, [productDetailData?.getProductDetailsById?.data]);

  const fetchProductInfo = () => {
    setShowSpinner(true);
    try {
      const res = productDetailData?.getProductDetailsById?.data;
      if (res) {
        // check farmData & call api for state cities
        const matchedFarm = _farmData?.getFarmDetails?.data.find(
          (item: any) => item.id === res?.farmId
        );

        if (matchedFarm?.location?.country) {
          // get states
          handleCountryChange(matchedFarm?.location?.country);
          // get cities
          if (matchedFarm?.location?.state) {
            getCities(
              matchedFarm?.location?.state,
              matchedFarm?.location?.country
            );
          }
        }

        setSelectedProduct(res?.id);
        setHsnCode(res?.attributes?.hsnCode);

        setFormData((prev) => ({
          ...prev,
          product: res?.id,
          addressLine1: matchedFarm?.location?.addressLine1,
          addressLine2: matchedFarm?.location?.addressLine2,
          country: matchedFarm?.location?.country,
          city: matchedFarm?.location?.city,
          state: matchedFarm?.location?.state,
          zipCode: matchedFarm?.location?.zipCode,
          hsnCode: res?.attributes?.hsnCode,
        }));

        // Build address list: product farm address first, then all step1Data seller addresses
        const step1Addresses: any[] = sellerDetailsData?.getSellerDetailsById?.data?.step1Data?.addresses || [];
        const registeredBusinessName = sellerDetailsData?.getSellerDetailsById?.data?.step1Data?.registeredBusinessName || '';
        const sellerAddresses = step1Addresses.map((addr: any, index: number) => ({
          id: `seller-addr-${index}`,
          companyName: '',
          addressLableName: addr?.addressLableName || '',
          isDefault: addr?.isDefault || false,
          addressLine1: addr?.addressLine1 || '',
          addressLine2: addr?.addressLine2 || '',
          city: addr?.city || '',
          state: addr?.provinceState || '',
          country: addr?.country || '',
          zipCode: addr?.zipPostalCode || '',
          contactName: addr?.contactName || '',
          phone: addr?.phoneNumber || '',
          email: addr?.email || '',
        }));

        if (matchedFarm?.location) {
          const defaultAddress = {
            id: 'default-' + matchedFarm.id,
            companyName: matchedFarm?.farmName || registeredBusinessName || businessDetails?.businessName || '',
            addressLine1: matchedFarm?.location?.addressLine1 || '',
            addressLine2: matchedFarm?.location?.addressLine2 || '',
            city: matchedFarm?.location?.city || '',
            state: matchedFarm?.location?.state || '',
            country: matchedFarm?.location?.country || '',
            zipCode: matchedFarm?.location?.zipCode || '',
            contactName: (rfqDetails as any)?.sellerName || businessDetails?.name || (businessDetails as any)?.fullName || '',
            phone: (rfqDetails as any)?.phone || businessDetails?.phone || '',
            email: (businessDetails as any)?.email || '',
          };
          // Farm address first, then seller step1Data addresses (excluding duplicates by addressLine1)
          const remainingSellerAddresses = sellerAddresses.filter(
            (addr) => addr.addressLine1 !== defaultAddress.addressLine1
          );
          setAddresses([defaultAddress, ...remainingSellerAddresses]);
          setSelectedAddressId(defaultAddress.id);
        } else if (sellerAddresses.length > 0) {
          setAddresses(sellerAddresses);
          setSelectedAddressId(sellerAddresses[0].id);
        }
      }

      setShowSpinner(false);
    } catch (error) {
      console.log(error);
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
    }
  };

  // update category & subcategory once product details found
  useEffect(() => {
    if (productDetailData?.getProductDetailsById?.data) {
      const productResponse = productDetailData?.getProductDetailsById?.data;

      // update formdata
      setFormData((prev) => ({
        ...prev,
        category: productResponse?.productCategoryId,
        subCategory: productResponse?.productSubCategoryId,
      }));

      // update Category States
      if (categoryData) {
        const matchedCategory = categoryData?.listProductCategories?.data.find(
          (item: any) => item.id === productResponse?.productCategoryId
        );

        setSelectedCategory(matchedCategory?.name);
        setSelectedCategoryId(matchedCategory?.id);
      }

      // update Sub-Category States
      if (subCategoryData) {
        const matchedSubCategory =
          subCategoryData?.listProductSubCategories?.data.find(
            (item: any) => item.id === productResponse?.productSubCategoryId
          );

        setSelectedSubCategory(matchedSubCategory?.name);
        setSelectedSubCategoryId(matchedSubCategory?.id);
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        category: '',
        subCategory: '',
      }));
    }
  }, [
    subCategoryData,
    categoryData,
    productDetailData?.getProductDetailsById?.data,
  ]);

  // api call - get total cost based on tracker inputs
  // Removed duplicate useEffect - API call is now handled in TrackerRequirementCard with debouncing

  // Smart Fill: pre-fill form from extracted document data; pass null to undo.
  // Accepts the structured per-field-confidence payload defined in
  // apps/seller/components/SmartFill/types.ts.
  const handleSmartFillApply = (extracted: SmartFillDataPayload | null) => {
    if (!extracted) {
      // Undo — reset pre-filled fields to empty
      setFormData((prev: any) => ({
        ...prev,
        product: '',
        productQuotePrice: '',
        estimatedPreparationTime: '',
        estimatedInvoiceAmount: '',
        additionalNotes: '',
      }));
      setProductId('');
      setSelectedProduct('');
      setSmartFillNoProductMatch(false);
      setPackages([
        {
          id: 1,
          packageTypeId: '',
          packageTypeName: '',
          dimensionUnit: '',
          length: '',
          width: '',
          height: '',
          diameter: '',
          weightUnit: '',
          weight: '',
          numberOfBoxes: '',
        },
      ]);
      return;
    }

    const d = extracted;
    const priceField = d.productQuotePrice;
    const prepField = d.estimatedPreparationTime;
    const totalField = d.totalAmount;
    const productNameField = d.productName;
    const descriptionField = d.productDescription;

    const quotePrice = shouldFill(priceField)
      ? parseSmartFillNumber(fieldValue(priceField))
      : '';
    const preparationDays = shouldFill(prepField)
      ? parseSmartFillDays(fieldValue(prepField))
      : '';
    const totalAmount = shouldFill(totalField)
      ? parseSmartFillNumber(fieldValue(totalField))
      : '';

    const keywords = Array.isArray(d.keywords) ? d.keywords : [];

    // Product matching always searches over EVERYTHING the LLM saw, even
    // manual_required values, because we just want to suggest a product
    // — not auto-fill a field.
    const productNameAny = String(fieldValue(productNameField) ?? '');
    const descriptionAny = String(fieldValue(descriptionField) ?? '');
    const tradeAttributesAny = flattenSmartFillAttributes(d.tradeAttributes);
    const blobText = [
      descriptionAny,
      keywords.join(' '),
      Object.values(tradeAttributesAny).join(' '),
    ].join(' ');

    const matchedProduct = matchSmartFillProduct(
      { productName: productNameAny, blobText },
      productList
    );
    const selectedSmartFillProduct = matchedProduct?.product ?? null;
    const smartFillProductMatchFailed =
      Boolean(productNameAny.trim()) &&
      (productList?.length ?? 0) > 0 &&
      !selectedSmartFillProduct;
    setSmartFillNoProductMatch(smartFillProductMatchFailed);

    const smartFillNotes = buildSmartFillNotes(d);

    setFormData((prev: any) => ({
      ...prev,
      ...(quotePrice ? { productQuotePrice: quotePrice } : {}),
      ...(preparationDays ? { estimatedPreparationTime: preparationDays } : {}),
      ...(totalAmount ? { estimatedInvoiceAmount: totalAmount } : {}),
      ...(selectedSmartFillProduct?.id ? { product: selectedSmartFillProduct.id } : {}),
      ...(smartFillNotes ? { additionalNotes: smartFillNotes } : {}),
    }));

    if (selectedSmartFillProduct?.id) {
      setProductId(selectedSmartFillProduct.id);
      setSelectedProduct(selectedSmartFillProduct.id);
    }

    const builtPackage = buildSmartFillPackage(d);
    if (builtPackage) {
      const goxPackage: GoxPackage = {
        id: builtPackage.id,
        packageTypeId: '',
        packageTypeName: '',
        dimensionUnit: builtPackage.dimension.unit,
        length: builtPackage.dimension.length,
        width: builtPackage.dimension.width,
        height: builtPackage.dimension.height,
        diameter: '',
        weightUnit: builtPackage.weight.unit,
        weight: builtPackage.weight.noOfboxes,
        numberOfBoxes: builtPackage.numberOfBoxes,
      };
      setPackages([goxPackage]);
    }
  };

  if (showSpinner || openrfqloading || ongoingQuoteLoading) {
    return <OpenRfqSkeleton />;
  }

  return (
    <section className="mt-12">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-12 col-lg-12">
            <div className="mt-3 rfq_card">
              <PageHeader
                  title={(rfqDetails as any)?.productName || type === 'invited' && 'Invited RFQ' || (isOngoingUpdate ? 'Update Quote' : 'Open RFQ')}
                  onBack={() => router.back()}
                  leftBadges={
                    expiryStatus && (
                      <Badge variant={expiryStatus.isExpired ? 'expired' : 'active'}>
                        {expiryStatus.isExpired ? 'Expired' : 'Active'}
                      </Badge>
                    )
                  }
                  rightBadges={
                    expiryStatus && !expiryStatus.isExpired && expiryStatus.daysLeft >= 0 ? (
                      <Badge variant="days">
                        {expiryStatus.daysLeft === 0
                          ? 'Expiring today'
                          : expiryStatus.daysLeft === 1
                          ? 'Expiring tomorrow'
                          : `Expiring in ${expiryStatus.daysLeft} More Days`}
                      </Badge>
                    ) : expiryStatus && expiryStatus.isExpired ? (
                      <Badge variant="expired">Expired</Badge>
                    ) : null
                  }
                />
                <div className="row mb-3">
                  <div className="mt-2">
                    {/* RFQ details */}
                    {rfqDetails ? (
                      <RFQDetailsCard
                        rfqDetails={rfqDetails}
                        attachments={attachments}
                        businessDetails={businessDetails}
                        businessAddress={businessAddress}
                        formatDate={formatDate}
                        preferredVendorLocation={rfqDetails?.preferredLocation}
                        preferredVendorLocationDisplay="inline"
                        preferredLocationDetails={rfqDetails?.preferredLocationDetails}
                        onViewProfile={() => {
                          const buyerId = matchedItem?.buyerId || matchedItem?.buyerData?.id;
                          if (!buyerId) {
                            console.error('Buyer ID not available');
                            return;
                          }
                          setIsProfileModalOpen(true);
                        }}
                      />
                    ) : (
                      <>
                        <span className="text-center">
                          No RFQ details available
                        </span>
                      </>
                    )}

                    {/* Change Request Banner - only show in ongoing update mode */}
                    {isOngoingUpdate && matchedItem?.changeRequest?.length > 0 && (
                      <div className="row mb-3">
                        <div className="col-12">
                          <div className="mb-2 mt-3">
                            <ChangeRequestCard
                              buyerBusinessName={matchedItem?.buyerData?.businessName}
                              changeRequest={matchedItem?.changeRequest}
                              updatedAt={matchedItem?.updatedAt}
                              onUpdateQuotation={() => {
                                // Already on the update page, no action needed
                              }}
                              onReplyOnChat={() => {
                                // TODO: Navigate to chat
                              }}
                              formatRelativeTime={(date) => moment(date).fromNow()}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    <Formik
                      initialValues={formData}
                      enableReinitialize
                      validateOnMount
                      validationSchema={openRfqFormValidation}
                      onSubmit={onSubmit}
                    >
                      {({
                        values,
                        errors,
                        touched,
                        handleBlur,
                        handleChange,
                        handleSubmit,
                        setFieldTouched
                      }) => (
                        <>
                          <form
                            onSubmit={(e) => {
                                setHasAttemptedSubmit(true);
                                handleSubmit(e);
                            }}
                          >
                            {/* Smart Fill — AI document extraction (feature-flagged) */}
                            {showSmartFill && (
                              <div className="mt-4 mb-3">
                                <SmartFillCard
                                  onApply={handleSmartFillApply}
                                  onDismiss={() => setShowSmartFill(false)}
                                />
                              </div>
                            )}

                            {/* Quotation Form Card */}
                            <QuotationFormCard
                              productQuotePricePlaceholder="Unit Price ($)*"
                              productQuotePrice={formData?.productQuotePrice}
                              onProductQuotePriceChange={(value) => {
                                setFormData((prev: any) => ({
                                  ...prev,
                                  productQuotePrice: value,
                                }));
                              }}
                              estimatedPreparationTime={formData?.estimatedPreparationTime}
                              onEstimatedPreparationTimeChange={(value) => {
                                if (value.length <= 3) {
                                  setFormData((prev: any) => ({
                                    ...prev,
                                    estimatedPreparationTime: value,
                                  }));
                                }
                              }}
                              totalEstimatedValue={formData?.estimatedInvoiceAmount}
                              onTotalEstimatedValueChange={(value) => {
                                setFormData((prev: any) => ({
                                  ...prev,
                                  estimatedInvoiceAmount: value,
                                }));
                              }}
                              productQuotePriceError={errors.productQuotePrice}
                              productQuotePriceTouched={touched.productQuotePrice || hasAttemptedSubmit}
                              estimatedPreparationTimeError={errors.estimatedPreparationTime}
                              estimatedPreparationTimeTouched={touched.estimatedPreparationTime || hasAttemptedSubmit}
                              totalEstimatedValueError={errors.estimatedInvoiceAmount}
                              totalEstimatedValueTouched={touched.estimatedInvoiceAmount || hasAttemptedSubmit}
                              productId={productId}
                              productList={(productList || []).map((p: any) => ({
                                id: p.id,
                                label: p.productName || p.label || p.value || '',
                                value: p.id,
                                ...p,
                              }))}
                              onProductSelect={(product) => {
                                if (product) {
                                  setFormData((prev: any) => ({
                                    ...prev,
                                    product: product.id,
                                  }));
                                  setProductId(product.id);
                                } else {
                                  setProductId('');
                                  setFormData((prev: any) => ({
                                    ...prev,
                                    product: '',
                                  }));
                                }
                              }}
                              productError={errors.product}
                              productTouched={touched.product || hasAttemptedSubmit}
                              productDetails={productDetailData?.getProductDetailsById?.data}
                              onRemoveProduct={() => {
                                setProductId('');
                                setFormData((prev: any) => ({
                                  ...prev,
                                  product: '',
                                  category: '',
                                  subCategory: '',
                                  hsnCode: '',
                                }));
                                setSelectedCategory('');
                                setSelectedCategoryId('');
                                setSelectedSubCategory('');
                                setSelectedSubCategoryId('');
                                setHsnCode('');
                                setShowProductMenu(false);
                              }}
                              hsnCode={formData?.hsnCode || hsnCode || productDetailData?.getProductDetailsById?.data?.attributes?.hsnCode}
                              category={selectedCategory}
                              subCategory={selectedSubCategory}
                              productSelectComponent={
                                <div className="row mb-3" key={productId || 'empty'}>
                                  <div className="col-md-12">
                                    {(!productList || productList.length === 0) ? (
                                      <div className="text-center py-4" style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: '12px'
                                      }}>
                                        <img
                                          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2'/%3E%3Crect x='9' y='3' width='6' height='4' rx='2'/%3E%3Cpath d='M9 12h6'/%3E%3Cpath d='M9 16h6'/%3E%3C/svg%3E"
                                          alt="No products"
                                          style={{ width: '64px', height: '64px', opacity: 0.6 }}
                                        />
                                        <div>
                                          <p className="mb-0" style={{ color: '#64748b', fontSize: '14px', fontWeight: 500 }}>
                                            No products are created.
                                          </p>
                                          <a
                                           href="/app/product?openDrawer=true"
                                            style={{
                                              color: '#2563eb',
                                              fontSize: '14px',
                                              fontWeight: 500,
                                              cursor: 'pointer',
                                              textDecoration: 'none'
                                            }}
                                          >
                                            Create New Product
                                          </a>
                                        </div>
                                      </div>
                                    ) : (
                                      <Select
                                        name="product"
                                        placeholder="Select Product"
                                        options={productList}
                                        isDisabled={type === 'invited'} value={productId ? productList?.find(
                                          (item: any) => item?.id === productId
                                        ) : null}
                                        onChange={(e: any) => {
                                          setSmartFillNoProductMatch(false);
                                          if (e) {
                                            setFormData((prev: any) => ({
                                              ...prev,
                                              product: e?.id,
                                            }));
                                            setProductId(e?.id);
                                          } else {
                                            setFormData((prev: any) => ({
                                              ...prev,
                                              product: '',
                                            }));
                                            setProductId('');
                                          }
                                        }}
                                        onBlur={() => setFieldTouched('product', true)}
                                        styles={{
                                          control: (provided, state) => ({
                                            ...provided,
                                            borderColor:
                                              errors.product &&
                                              (touched.product || hasAttemptedSubmit)
                                                ? '#dc3545'
                                                : provided.borderColor,
                                            backgroundColor:
                                              errors.product &&
                                              (touched.product || hasAttemptedSubmit)
                                                ? '#fff5f5'
                                                : provided.backgroundColor,
                                            boxShadow:
                                              errors.product &&
                                              (touched.product || hasAttemptedSubmit)
                                                ? state.isFocused
                                                  ? '0 0 0 1px #dc3545'
                                                  : 'none'
                                                : provided.boxShadow,
                                            '&:hover': {
                                              borderColor:
                                                errors.product &&
                                                (touched.product || hasAttemptedSubmit)
                                                  ? '#dc3545'
                                                  : provided.borderColor,
                                            },
                                          }),
                                        }}
                                        isClearable
                                      />
                                    )}
                                    {smartFillNoProductMatch && (
                                      <p
                                        className="mt-2 mb-0"
                                        style={{ color: '#b45309', fontSize: '13px' }}
                                      >
                                        No matching product found in your catalog — please
                                        select manually.
                                      </p>
                                    )}
                                  </div>
                                </div>
                              }
                            />

                            {/* Pickup Address */}
                            {productId && (
                              <PickupAddressCard
                                addresses={addresses}
                                selectedAddressId={selectedAddressId ?? undefined}
                                onAddressSelect={(address) => {
                                  setSelectedAddressId(address.id || null);
                                  // Update formData with selected address
                                  setFormData((prev: any) => ({
                                    ...prev,
                                    addressLine1: address.addressLine1,
                                    addressLine2: address.addressLine2 || '',
                                    country: address.country,
                                    city: address.city,
                                    state: address.state,
                                    zipCode: address.zipCode,
                                  }));
                                }}
                                onAddNewAddress={() => setShowAddAddressForm(true)}
                                showAddAddressForm={showAddAddressForm}
                                addAddressFormContent={
                                  showAddAddressForm ? (
                                    <div style={{ marginBottom: '20px' }}>
                                      <div className="row">
                                        <div className="col-12 col-md-6 col-lg-5">
                                          <AddressComponent
                                            values={{
                                              addressLableName: newAddressData.addressLableName,
                                              addressLine1: newAddressData.addressLine1,
                                              addressLine2: newAddressData.addressLine2,
                                              country: newAddressData.country,
                                              city: newAddressData.city,
                                              state: newAddressData.state,
                                              zipCode: newAddressData.zipCode,
                                              contactName: newAddressData.contactName,
                                              phone: newAddressData.phone,
                                              email: newAddressData.email,
                                            }}
                                            errors={{}}
                                            touched={{}}
                                            handleChange={(e: any) => {
                                              setNewAddressData((prev: any) => ({
                                                ...prev,
                                                [e.target.name]: e.target.value,
                                              }));
                                            }}
                                            handleCountryChange={handleCountryChange}
                                            countriesAndStates={countriesAndStates}
                                            getCities={getCities}
                                            setFormData={(updater: any) => {
                                              if (typeof updater === 'function') {
                                                setNewAddressData((prev: any) => updater(prev));
                                              } else {
                                                setNewAddressData((prev: any) => ({ ...prev, ...updater }));
                                              }
                                            }}
                                            states={states}
                                            cities={cities}
                                          />
                                          <div className="d-flex gap-2 mt-5">
                                            <button
                                              type="button"
                                              className="btn btn-primary"
                                              onClick={async () => {
                                                // Validate required fields
                                                if (
                                                  newAddressData.addressLine1 &&
                                                  newAddressData.country &&
                                                  newAddressData.city &&
                                                  newAddressData.state &&
                                                  newAddressData.zipCode
                                                ) {
                                                  const newAddress = {
                                                    id: 'address-' + Date.now(),
                                                    companyName: newAddressData.companyName || '',
                                                    addressLableName: newAddressData.addressLableName || '',
                                                    addressLine1: newAddressData.addressLine1,
                                                    addressLine2: newAddressData.addressLine2 || '',
                                                    city: newAddressData.city,
                                                    state: newAddressData.state,
                                                    country: newAddressData.country,
                                                    zipCode: newAddressData.zipCode,
                                                    contactName: newAddressData.contactName || '',
                                                    phone: newAddressData.phone || '',
                                                    email: newAddressData.email || '',
                                                  };
                                                  // Save address to step1Data via API
                                                  try {
                                                    const { data: addAddrData } = await addStep1Address({
                                                      variables: {
                                                        input: {
                                                          addressLableName: newAddressData.addressLableName || null,
                                                          addressLine1: newAddressData.addressLine1,
                                                          addressLine2: newAddressData.addressLine2 || null,
                                                          city: newAddressData.city,
                                                          country: newAddressData.country,
                                                          provinceState: newAddressData.state,
                                                          zipPostalCode: newAddressData.zipCode,
                                                          contactName: newAddressData.contactName || null,
                                                          email: newAddressData.email || null,
                                                          phoneNumber: newAddressData.phone || null,
                                                        },
                                                      },
                                                    });
                                                    if (!addAddrData?.addStep1Address?.success) {
                                                      toast.error(addAddrData?.addStep1Address?.message || 'Failed to save address');
                                                      return;
                                                    }
                                                    refetchSellerDetails();
                                                  } catch (err: any) {
                                                    toast.error(err?.message || 'Failed to save address');
                                                    return;
                                                  }
                                                  setAddresses((prev) => [...prev, newAddress]);
                                                  setSelectedAddressId(newAddress.id);
                                                  // Update formData with new address
                                                  setFormData((prev: any) => ({
                                                    ...prev,
                                                    addressLine1: newAddress.addressLine1,
                                                    addressLine2: newAddress.addressLine2,
                                                    country: newAddress.country,
                                                    city: newAddress.city,
                                                    state: newAddress.state,
                                                    zipCode: newAddress.zipCode,
                                                  }));
                                                  // Reset form
                                                  setNewAddressData({
                                                    addressLableName: '',
                                                    addressLine1: '',
                                                    addressLine2: '',
                                                    country: '',
                                                    city: '',
                                                    state: '',
                                                    zipCode: '',
                                                    companyName: '',
                                                    contactName: '',
                                                    phone: '',
                                                    email: '',
                                                  });
                                                  setShowAddAddressForm(false);
                                                } else {
                                                  toast.error('Please fill all required address fields');
                                                }
                                              }}
                                            >
                                              Save Address
                                            </button>
                                            <button
                                              type="button"
                                              className="btn btn-secondary"
                                              onClick={() => {
                                                setShowAddAddressForm(false);
                                                setNewAddressData({
                                                  addressLableName: '',
                                                  addressLine1: '',
                                                  addressLine2: '',
                                                  country: '',
                                                  city: '',
                                                  state: '',
                                                  zipCode: '',
                                                  companyName: '',
                                                  contactName: '',
                                                  phone: '',
                                                  email: '',
                                                });
                                              }}
                                            >
                                              Cancel
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  ) : null
                                }
                              />
                            )}

                            {/* Package dimension/weight */}
                            <PackageDimensionsForm
                              packages={packages}
                              packageTypes={packageTypes}
                              packageTypesLoading={packageTypesLoading}
                              onChange={handlePackageChange}
                              onTypeChange={handlePackageTypeChange}
                              onAdd={addPackage}
                              onRemove={removePackage}
                              tooltipContent={
                                <Tooltip>
                                  <RecommendedDimensions />
                                </Tooltip>
                              }
                              packageErrors={packageErrors}
                            />


                            {/* Tracker Requirements */}
                            {
                              rfqDetails?.integrityTracker &&

                              <TrackerRequirementCard
                                requiredTrackersOn={requiredTrackersOn}
                                onRequiredTrackersOnChange={(value) => setRequiredTrackersOn(value)}
                                totalTrackersRequired={
                                  rfqDetails?.integrityTracker
                                    ? totalTrackersRequiredFromBoxes
                                    : formData.TrackersRequired
                                }
                                onTotalTrackersRequiredChange={(value) => {
                                  setFormData((prev: any) => ({
                                    ...prev,
                                    TrackersRequired: value,
                                  }));
                                }}
                                trackerCost={formData?.trackerCost}
                                integrityTrackerRequired={rfqDetails?.integrityTracker ? true : false}
                                integrityTrackerMessage="Buyer has set Integrity Tracker as 'No'. If you add trackers, you will be responsible for the charges."
                                inventoryCount={trackerCurrentStock}
                                onPurchaseTracker={() => {
                                  window.location.href = '/app/tracker-manager';
                                }}
                                trackerDetailsError={trackerDetailsError}
                                onGetTotalCost={handleGetTotalCost}
                                /* tooltipContent={
                                  <Tooltip>
                                    At least one tracker is required for each individual pallet.
                                  </Tooltip>
                                } */
                                totalTrackersRequiredReadOnly
                              />
                            }

                            {/* Additional Notes and Supporting Documents */}
                            <AdditionalNotesCard
                              notes={formData?.additionalNotes}
                              onNotesChange={(value) => {
                                setFormData((prev: any) => ({
                                  ...prev,
                                  additionalNotes: value,
                                }));
                              }}
                              documents={supportingDocs}
                              onAddDocument={handleAddSupportingDocs}
                              onRemoveDocument={handleRemoveSupportingDoc}
                              maxDocuments={5}
                              notesError={errors.additionalNotes}
                              notesTouched={touched.additionalNotes}
                              removeIcon={<img src={trash.src} alt="Remove document" style={{ width: '18px', height: '18px' }} />}
                            />
                            {/* Footer Section with Further Negotiation and Action Buttons */}
                            <div
                              style={{
                                borderTop: '1px solid #e5e7eb',
                                paddingTop: '24px',
                                marginTop: '24px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '16px',
                              }}
                            >
                              {/* Further Negotiation Possible */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <label
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    cursor: 'pointer',
                                    margin: 0,
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={formData.furtherNegotiationPossible === 'Yes'}
                                    onChange={(e) => {
                                      handleFurtherNegotiationChange({
                                        target: { value: e.target.checked ? 'Yes' : 'No' },
                                      } as any);
                                    }}
                                    style={{
                                      width: '18px',
                                      height: '18px',
                                      cursor: 'pointer',
                                      accentColor: '#2563eb',
                                    }}
                                  />
                                  <span style={{ color: '#374151', fontSize: '14px', fontWeight: 500 }}>
                                    Further Negotiation Possible
                                    {/* <span className="text-danger">*</span> */}
                                  </span>
                                </label>
                              </div>

                              {/* Action Buttons */}
                              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => router.back()}
                                  style={{
                                    background: '#fff',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '8px',
                                    padding: '10px 24px',
                                    color: '#374151',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#f9fafb';
                                    e.currentTarget.style.borderColor = '#d1d5db';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background = '#fff';
                                    e.currentTarget.style.borderColor = '#e5e7eb';
                                  }}
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  disabled={loading || sendFormLoading}
                                  onClick={() => { validatePackages(); }}
                                  style={{
                                    background: loading || sendFormLoading ? '#183B59' : '#183B59',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '10px 24px',
                                    color: '#fff',
                                    fontWeight: 500,
                                    cursor: loading || sendFormLoading ? 'not-allowed' : 'pointer',
                                    fontSize: '14px',
                                  }}
                                  onMouseEnter={(e) => {
                                    if (!loading && !sendFormLoading) {
                                      e.currentTarget.style.background = '#1d4ed8';
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    if (!loading && !sendFormLoading) {
                                      e.currentTarget.style.background = '#2563eb';
                                    }
                                  }}
                                >
                                  {!loading && !sendFormLoading ? (
                                    isOngoingUpdate ? 'Update Quote' : 'Submit'
                                  ) : (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <span
                                        className="spinner-border spinner-border-sm"
                                        role="status"
                                        aria-hidden="true"
                                        style={{ width: '14px', height: '14px', borderWidth: '2px' }}
                                      ></span>
                                      {isOngoingUpdate ? 'Updating...' : 'Loading...'}
                                    </span>
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Error message for Further Negotiation */}
                            {errors.furtherNegotiationPossible &&
                              touched.furtherNegotiationPossible && (
                                <p className="text-danger mt-2 mb-0">
                                  {errors.furtherNegotiationPossible}
                                </p>
                              )}
                          </form>
                        </>
                      )}
                    </Formik>
                  </div>
                  {open && (
                    <Filters
                      onClose={() => setOpen(false)}
                      content={rfqDetails?.detailRequirements}
                      isParse
                    />
                  )}
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stock Warning Modal */}
      <StockWarningModal
        show={showStockWarning}
        message={stockWarningMessage}
        onCancel={handleStockWarningCancel}
        onProceed={handleStockWarningProceed}
        isLoading={loading}
      />

      {/* Buyer Profile Modal */}
      {(matchedItem?.buyerId || matchedItem?.buyerData?.id) && (
        <BuyerProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          buyerId={matchedItem?.buyerId || matchedItem?.buyerData?.id}
          userType="buyer"
        />
      )}
    </section>
  );
};

export default RfqOpenSendQuote;
