'use client';

import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import { Formik } from 'formik';
import { useMutation, useQuery, useLazyQuery } from '@apollo/client';
import Select from 'react-select';
import toast from 'react-hot-toast';
import {
  PageHeader,
  Badge,
  RFQDetailsCard,
  QuotationFormCard,
  ContentCard,
  PickupAddressCard,
  PackageDimensionsForm,
  FIELD_KEY_MAP,
  type GoxPackage,
  type PackageType,
  AdditionalNotesCard,
  TrackerRequirementCard,
} from '@wtx/shared/ui';
import { InvitedRfqSkeleton } from './InvitedRfqSkeleton';
import Filters from '../../../../components/modal/view-full-screen';
import {
  GET_TOTAL_COST,
  INVITED_RFQ_SEND_QUOTE_FORM,
} from '../../../../graphql/mutation/rfq';
import { GET_SELLER_RFQ_DETAIL } from '../../../../graphql/queries/rfq';
import rfqQuoteFormValidation from '../../../../validations/rfqQuoteFormValidation';
import { GET_PRODUCT_DETAILS } from '../../../../graphql/queries/product';
import { formatDate } from 'apps/seller/utils/functions';
import {
  businessProps,
  InvitedRfqProps,
} from '../../open-rfq-quote-form/interfaces';
import AddressComponent from '../../open-rfq-quote-form/AddressComponent';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { FETCH_PLAID_DETAILS } from 'apps/seller/graphql/queries/plaid';
import BankConfirmationModal from 'apps/seller/components/integrityTracker/bankConfirmationModal';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_INVITED_RFQ_QUOTE_SUBMIT } from 'apps/seller/constants';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';
import { RecommendedDimensions } from 'apps/seller/components';
import Cookies from 'js-cookie';
import { CHECK_PRODUCT_STOCK, GET_PACKAGE_TYPES } from 'apps/seller/graphql/queries';
import { GET_TRACKER_INVENTORY } from 'apps/seller/graphql/queries/tracker';
import StockWarningModal from '../../../../components/modal/StockWarningModal';
import { PACKAGE_DETAILS_REQUIRED } from 'apps/seller/constants/error_constants';
import trash from '../../../../assets/trash.png';
import BuyerProfileModal from '../../../../components/new-rfq/BuyerProfileModal';
import { getCalendarDayDifference } from '@wtx/helper';
import {
  buildSmartFillNotes,
  buildSmartFillPackage,
  fieldValue,
  parseSmartFillDays,
  parseSmartFillNumber,
  shouldFill,
  SmartFillCard,
} from 'apps/seller/components/SmartFill';
import type { SmartFillDataPayload } from 'apps/seller/components/SmartFill/types';

const SMART_FILL_ENABLED = process.env.NEXT_PUBLIC_SMART_FILL_ENABLED === 'true';

const InvitedRfqSumbitQuote = (props: any) => {
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [showSpinner, setShowSpinner] = useState(false);
  const [showBankConfirmation, setShoBankConfimation] = useState(false);
  const [productId, setProductId] = useState('');
  const [rfqStatus, setRfqStatus] = useState('');
  const [rfqDetails, setRfqDetails] = useState<InvitedRfqProps>();
  const [businessDetails, setBusinessDetails] = useState<businessProps>();
  const [open, setOpen] = useState<boolean>(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Address management state (same as open-rfq-quote-form)
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null
  );
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [newAddressData, setNewAddressData] = useState({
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

  // Supporting documents (same as open-rfq-quote-form)
  const [supportingDocs, setSupportingDocs] = useState<any[]>([]);

  // Tracker requirement - same as open-rfq-quote-form
  const [requiredTrackersOn, setRequiredTrackersOn] = useState<
    'per_box' | 'per_pallet'
  >('per_pallet');

  // Stock verification state
  const [showStockWarning, setShowStockWarning] = useState(false);
  const [stockWarningMessage, setStockWarningMessage] = useState('');
  const [pendingQuoteData, setPendingQuoteData] = useState<any>(null);
  const [showSmartFill, setShowSmartFill] = useState(SMART_FILL_ENABLED);

  // send invite RFQ quote
  const { data: openRfqData, loading: invitedListLoading } = useQuery(
    GET_SELLER_RFQ_DETAIL,
    {
      variables: { rfqId: id, rfqType: 'Invited' },
      skip: !id,
      fetchPolicy: 'network-only',
    }
  );
  const matchedItem = openRfqData?.getRFQDetails?.data?.rfqData;
  const [sendForm] = useMutation(INVITED_RFQ_SEND_QUOTE_FORM);
  // get total cost
  const [getTotalCost] = useMutation(GET_TOTAL_COST);

  // Stock verification query
  const [checkProductStock] = useLazyQuery(CHECK_PRODUCT_STOCK);

  // fetch plaid details
  const { data: bankListData } = useQuery(FETCH_PLAID_DETAILS, {
    variables: {
      userType: 'SELLER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
    fetchPolicy: 'network-only',
  });

  const [error, setError] = useState('');
  const [packageErrors, setPackageErrors] = useState<Record<number, Partial<Record<keyof GoxPackage, string>>>>({});
  const [trackerDetailsError, setTrackerDetailsError] = useState('');

  const [currentSeller, setcurrentSeller] = useState<any>(null);

  // fetch seller profile to get step1Data addresses (same as open-rfq-quote-form)
  const { data: sellerDetailsData } = useQuery(GET_USER_DETAILS, {
    variables: { sellerId: currentSeller },
    skip: !currentSeller,
    fetchPolicy: 'network-only',
  });

  // Tracker inventory (for TrackerRequirementCard - same as open form)
  const { data: trackerInventoryData } = useQuery(GET_TRACKER_INVENTORY, {
    fetchPolicy: 'network-only',
    skip: !currentSeller,
  });
  const trackerCurrentStock =
    trackerInventoryData?.getTrackerInventory?.data?.currentStock;

  // Package types for the new package dimensions form
  const { data: packageTypesData, loading: packageTypesLoading } = useQuery(GET_PACKAGE_TYPES);
  const packageTypes: PackageType[] = useMemo(
    () => (packageTypesData?.getPackageTypes?.data ?? []).filter((t: PackageType) => t.isActive),
    [packageTypesData]
  );

  const { data: productDetailData } = useQuery(
    GET_PRODUCT_DETAILS,
    {
      variables: {
        sellerId: currentSeller,
        productId: productId,
      },
      skip: !currentSeller || !productId,
    }
  );

  const productDetails = productDetailData?.getProductDetailsById?.data;
  const isLivestockProduct = useMemo(() => {
    const unitType = String(productDetails?.unitType || rfqDetails?.unit || '')
      .trim()
      .toLowerCase();
    const productType = String(productDetails?.productType || '')
      .trim()
      .toLowerCase();
    return unitType === 'head' || productType === 'livestock';
  }, [productDetails?.productType, productDetails?.unitType, rfqDetails?.unit]);

  const [countriesAndStates, setCountriesAndStates] = useState<any>([]);
  const [states, setStates] = useState<any>([]);
  const [cities, setCities] = useState<any>([]);
  const [bankList, setBankList] = useState([]);

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  // const [location, setLocation] = useState({
  //   address1: '',
  //   address2: '',
  //   country: '',
  //   state: '',
  //   city: '',
  //   pincode: '',
  // });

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
    noOfPallets: '',
    BoxesPerPallet: '',
    TrackerPerPallet: '',
    TrackersRequired: '',
    trackerCost: '',
  });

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

  // function to call api - get total cost (same as open-rfq-quote-form for TrackerRequirementCard)
  const handleGetTotalCost = async (trackerRequired: number) => {
    try {
      const { data } = await getTotalCost({
        variables: {
          input: {
            trackerRequired,
          },
        },
      });
      if (data?.getTotalCost?.success) {
        setFormData((prev: any) => ({
          ...prev,
          trackerCost: data?.getTotalCost?.data?.totalTrackerCost,
        }));
      } else {
        toast.error(
          data?.getTotalCost?.message || 'Failed to get tracker cost'
        );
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

  const totalTrackersRequiredFromBoxes = (() => {
    const totalBoxes = packages.reduce((sum, pkg) => {
      const boxCount = parseInt(pkg.numberOfBoxes || '0', 10);
      return Number.isNaN(boxCount) ? sum : sum + boxCount;
    }, 0);
    return totalBoxes > 0 ? totalBoxes.toString() : '';
  })();

  useEffect(() => {
    if (isLivestockProduct || !rfqDetails?.integrityTracker) {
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
  }, [totalTrackersRequiredFromBoxes, rfqDetails?.integrityTracker, isLivestockProduct]);

  const handleFurtherNegotiationChange = (e: any) => {
    setFormData({
      ...formData,
      furtherNegotiationPossible: e.target.value,
    });
  };

  // Supporting documents handlers (same as open-rfq-quote-form)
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
          id: `${Date.now()}-${file.name}-${Math.random()
            .toString(36)
            .slice(2)}`,
          file,
        })),
      ]);
    };
    input.click();
  };

  const handleRemoveSupportingDoc = (id: string) => {
    setSupportingDocs((prev: any[]) => prev.filter((doc) => doc.id !== id));
  };

  const handleSmartFillApply = (extracted: SmartFillDataPayload | null) => {
    if (!extracted) {
      setFormData((prev: any) => ({
        ...prev,
        productQuotePrice: '',
        estimatedPreparationTime: '',
        estimatedInvoiceAmount: '',
        additionalNotes: '',
      }));

      if (!isLivestockProduct) {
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
      }
      return;
    }

    const quotePrice = shouldFill(extracted.productQuotePrice)
      ? parseSmartFillNumber(fieldValue(extracted.productQuotePrice))
      : '';
    const preparationDays = shouldFill(extracted.estimatedPreparationTime)
      ? parseSmartFillDays(fieldValue(extracted.estimatedPreparationTime))
      : '';
    const totalAmount =
      !isLivestockProduct && shouldFill(extracted.totalAmount)
        ? parseSmartFillNumber(fieldValue(extracted.totalAmount))
        : '';
    const smartFillNotes = buildSmartFillNotes(extracted);

    setFormData((prev: any) => ({
      ...prev,
      ...(quotePrice ? { productQuotePrice: quotePrice } : {}),
      ...(preparationDays ? { estimatedPreparationTime: preparationDays } : {}),
      ...(totalAmount ? { estimatedInvoiceAmount: totalAmount } : {}),
      ...(smartFillNotes ? { additionalNotes: smartFillNotes } : {}),
    }));

    if (!isLivestockProduct) {
      const builtPackage = buildSmartFillPackage(extracted);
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
    }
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

  // function to validate tracker requirements data (same as open-rfq-quote-form)
  const validateTrackerData = (values: any) => {
    const trackerRequiredValue =
      formData?.TrackersRequired || values?.TrackersRequired;

    if (rfqDetails?.integrityTracker === true) {
      if (!trackerRequiredValue || !formData?.trackerCost) {
        setTrackerDetailsError('Tracker Details are required');
        return false;
      }
    } else if (rfqDetails?.integrityTracker === false) {
      const filledAny = trackerRequiredValue || formData?.trackerCost;
      const filledAll = trackerRequiredValue && formData?.trackerCost;
      if (filledAny && !filledAll) {
        setTrackerDetailsError(
          'Tracker Details are optional for this quote but if any tracker detail is provided, all fields must be filled'
        );
        return false;
      }
    }
    return true;
  };

  // function to handle submit invited RFQ send quote form
  const onSubmit = async (values: any) => {
    setTrackerDetailsError('');
    setError('');

    if (isLivestockProduct) {
      const priceValue = String(formData.productQuotePrice || '').trim();
      const priceNumber = Number(priceValue);
      if (!priceValue || !Number.isFinite(priceNumber) || priceNumber < 1) {
        toast.error('Price Per Head must be at least 1');
        return;
      }
      if (!/^\d+(\.\d{1,2})?$/.test(priceValue)) {
        toast.error('Price Per Head can have up to 2 decimal places');
        return;
      }
    }

    if (!isLivestockProduct) {
      if (!validatePackages()) return;
    }

    if (!isLivestockProduct) {
      // check for tracker data validation
      const validateTracker = validateTrackerData(values);
      if (validateTracker === false) {
        return;
      }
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

    // Prepare packageData — only the dimension key matching the selected packageType is included
    const packageData = !isLivestockProduct
      ? packages.map((pkg) => {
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
        })
      : [];

    const input: any = {
      HSNCode: formData?.hsnCode,
      additionalNotes: formData?.additionalNotes,
      categoryId: formData?.category,
      estimateTime: [parseInt(formData.estimatedPreparationTime)],
      furtherNegotiationPossible:
        formData.furtherNegotiationPossible === 'Yes' ? true : false,
      overallPrice: parseFloat(formData.estimatedInvoiceAmount),
      pickUpAddress: {
        zipCode: formData?.zipCode,
        state: formData?.state,
        country: formData?.country,
        city: formData?.city,
        addressLine2: formData?.addressLine2,
        addressLine1: formData?.addressLine1,
      },
      productId: formData?.product,
      subCategoryId: formData?.subCategory,
      productQuotePrice: parseFloat(formData.productQuotePrice),
    };

    if (!isLivestockProduct) {
      input.packageData = packageData;
    }

    // check if integrityTracker is true or any tracker data is provided (same as open-rfq-quote-form)
    const filledAnyTrackerData =
      formData?.TrackersRequired || formData?.trackerCost;

    if (
      !isLivestockProduct &&
      (rfqDetails?.integrityTracker === true || filledAnyTrackerData)
    ) {
      const trackerOnLabel =
        requiredTrackersOn === 'per_box' ? 'Per Box' : 'Per Pallet';
      input.trackerData = {
        trackerRequired: parseFloat(formData?.TrackersRequired || '0'),
        trackerOn: trackerOnLabel,
        trackerCost: parseFloat(formData?.trackerCost || '0'),
      };
    }

    // Prepare quote data for submission
    const quoteData = {
      rfqId: id,
      input: input,
      sellerId: currentSeller,
    };

    // Store the quote data for later submission (for stock warning modal)
    setPendingQuoteData(quoteData);

    // Check stock before submitting quote
    setLoading(true);
    const stockCheckToastId = toast.loading('Checking stock...');

    try {
      const stockCheckResult = await checkProductStock({
        variables: {
          productId: formData?.product,
          newQuoteQuantity: parseFloat(rfqDetails?.quantity || '0'), // Send the quantity from RFQ details
        },
      });

      toast.dismiss(stockCheckToastId);
      setLoading(false);

      // Debug logging
      console.log(
        'Stock check result:',
        stockCheckResult.data?.checkProductStock
      );

      if (stockCheckResult.data?.checkProductStock?.success === false) {
        toast.error(stockCheckResult.data?.checkProductStock?.message);
        return;
      }

      if (stockCheckResult.data?.checkProductStock?.warning === true) {
        setStockWarningMessage(
          stockCheckResult.data?.checkProductStock?.message
        );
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
      // api calling - send invited RFQ quote
      const { data } = await sendForm({
        variables: dataToSubmit,
      });

      // track mixpanel event
      trackMixpanelEvent(TRACK_INVITED_RFQ_QUOTE_SUBMIT, {
        success: data?.insertInviteRFQQuote?.success,
      });

      if (data?.insertInviteRFQQuote?.success === false) {
        toast.dismiss(toastId);
        if (!data?.insertInviteRFQQuote?.isBankAdded) {
          setShoBankConfimation(true);
        } else {
          toast.error(data?.insertInviteRFQQuote?.message);
        }
      } else {
        toast.dismiss(toastId);
        toast.success(data?.insertInviteRFQQuote?.message);
        setTimeout(() => {
          window.location.href = '/app/ongoing-rfq';
        }, 1000);
      }
      setLoading(false);
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err?.networkError?.result?.errors?.[0]?.message);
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
    await submitQuote(pendingQuoteData);
  };

  const router = useRouter();

  // Calculate expiry status and days left (same as open-rfq-quote-form)
  const getExpiryStatus = () => {
    if (!rfqDetails?.expiryDate) return null;
    const diffDays = getCalendarDayDifference(rfqDetails.expiryDate);
    if (diffDays === null) return null;
    const isExpired = diffDays < 0;
    return { isExpired, daysLeft: isExpired ? 0 : diffDays };
  };
  const expiryStatus = getExpiryStatus();

  // const { data: invitedRfqList, loading: invitedListLoading } = useQuery(
  //   GET__INVITED_RFQ_LIST,
  //   {
  //     variables: {
  //       sellerId: currentSeller,
  //     },
  //     skip: !currentSeller,
  //   }
  // );

  useEffect(() => {
    if (matchedItem) {
      fetchDetails(matchedItem);
    }
  }, [matchedItem]);

   // Re-populate addresses when seller profile data arrives (step1Data.addresses)
   useEffect(() => {
    if (!matchedItem || !sellerDetailsData) return;
    const farm = matchedItem?.farmLocation;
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

    if (farm && (farm.addressLine1 || farm.country || farm.city)) {
      const defaultAddress = {
        id: 'default-' + (matchedItem?.id || ''),
        companyName: registeredBusinessName || (matchedItem?.buyerData as any)?.businessName || '',
        addressLine1: farm.addressLine1 || '',
        addressLine2: farm.addressLine2 || '',
        city: farm.city || '',
        state: farm.state || '',
        country: farm.country || '',
        zipCode: farm.zipCode || '',
        contactName: (matchedItem?.sellerName as string) || (matchedItem?.buyerData as any)?.name || '',
        phone: (matchedItem?.buyerData as any)?.phone || '',
        email: '',
      };
      const remainingSellerAddresses = sellerAddresses.filter(
        (addr) => addr.addressLine1 !== defaultAddress.addressLine1
      );
      setAddresses((prev) => {
        // Keep any manually-added addresses (id starts with 'address-')
        const manualAddresses = prev.filter((a) => a.id?.startsWith('address-'));
        return [defaultAddress, ...remainingSellerAddresses, ...manualAddresses];
      });
      setSelectedAddressId((prev) => prev || defaultAddress.id);
    } else if (sellerAddresses.length > 0) {
      setAddresses((prev) => {
        const manualAddresses = prev.filter((a) => a.id?.startsWith('address-'));
        return [...sellerAddresses, ...manualAddresses];
      });
      setSelectedAddressId((prev) => prev || sellerAddresses[0].id);
    }
  }, [sellerDetailsData, matchedItem]);

  const fetchDetails = (matchedItem: any) => {
    try {
      setShowSpinner(true);

      // if (matchedItem?.farmLocation?.country) {
      // get states
      handleCountryChange(matchedItem?.farmLocation?.country);
      // get cities
      if (matchedItem?.farmLocation?.state) {
        getCities(
          matchedItem?.farmLocation?.state,
          matchedItem?.farmLocation?.country
        );
      }

      setRfqDetails(matchedItem);
      setBusinessDetails(matchedItem?.buyerData);
      setRfqStatus(matchedItem?.status);
      setProductId(matchedItem?.productId);
      const farm = matchedItem?.farmLocation;
      setFormData({
        ...formData,
        product: matchedItem?.productId,
        hsnCode: matchedItem?.HSNCode,
        addressLine1: farm?.addressLine1,
        addressLine2: farm?.addressLine2,
        country: farm?.country,
        city: farm?.city,
        state: farm?.state,
        zipCode: farm?.zipCode,
      });
      // Populate addresses for PickupAddressCard (same as open-rfq-quote-form)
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



      // Populate addresses for PickupAddressCard (same as open form)
      if (farm && (farm.addressLine1 || farm.country || farm.city)) {
        const defaultAddress = {
          id: 'default-' + (matchedItem?.id || Date.now()),
          companyName: registeredBusinessName || (matchedItem?.buyerData as any)?.businessName || '',
          addressLine1: farm.addressLine1 || '',
          addressLine2: farm.addressLine2 || '',
          city: farm.city || '',
          state: farm.state || '',
          country: farm.country || '',
          zipCode: farm.zipCode || '',
          contactName:
            (matchedItem?.sellerName as string) ||
            (matchedItem?.buyerData as any)?.name ||
            '',
          phone: (matchedItem?.buyerData as any)?.phone || '',
          email: '',
        };
        const remainingSellerAddresses = sellerAddresses.filter(
          (addr) => addr.addressLine1 !== defaultAddress.addressLine1
        );
        setAddresses([defaultAddress, ...remainingSellerAddresses]);
        setSelectedAddressId(defaultAddress.id);
      } else if (sellerAddresses.length > 0) {
        setAddresses(sellerAddresses);
        setSelectedAddressId(sellerAddresses[0].id);
      }
      setShowSpinner(false);
      // }
    } catch (error) {
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
    }
  };

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
    fetchData();
  }, []);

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
        setFormData({
          ...formData,
          category: res?.productCategoryId,
          subCategory: res?.productSubCategoryId,
        });
      }
    } catch (error) {
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
    }
  };

  useEffect(() => {
    if (!isLivestockProduct) {
      return;
    }

    const requestedQuantity = Number(rfqDetails?.quantity || 0);
    const perHeadPrice = Number(formData.productQuotePrice || 0);
    const hasValidInputs =
      Number.isFinite(requestedQuantity) &&
      Number.isFinite(perHeadPrice) &&
      requestedQuantity > 0 &&
      perHeadPrice > 0;

    const nextTotal = hasValidInputs
      ? (requestedQuantity * perHeadPrice).toFixed(2)
      : '';

    setFormData((prev: any) => {
      if (prev.estimatedInvoiceAmount === nextTotal) {
        return prev;
      }

      return {
        ...prev,
        estimatedInvoiceAmount: nextTotal,
      };
    });
  }, [isLivestockProduct, formData.productQuotePrice, rfqDetails?.quantity]);

  const handleCountryChange = (e: string) => {
    const selectedCountry = e;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === selectedCountry
    );
    setStates(selectedCountryData?.states || []);
    setCities([]);
  };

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
    setTimeout(() => {
      const autocomplete: any = new google.maps.places.Autocomplete(
        document.getElementById('addressLine1') as HTMLInputElement
      );
      let state: any;
      let country: any;
      google.maps.event.addListener(autocomplete, 'place_changed', async () => {
        const place = autocomplete.getPlace();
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
              setFormData((prev) => ({
                ...prev,
                addressLine1:
                  newAdd.length > 0 ? newAdd.join(' ') : address[0].long_name,
                addressLine2: newAdd1.join(' '),
                country: item.long_name,
              }));
              break;
            }
            case 'administrative_area_level_1': {
              state = item?.long_name;
              setFormData((prev) => ({
                ...prev,
                state: item.long_name,
              }));
              break;
            }
            case 'locality': {
              setFormData((prev) => ({
                ...prev,
                city: item.long_name,
              }));
              break;
            }
            case 'postal_code': {
              setFormData((prev) => ({
                ...prev,
                zipCode: item.long_name,
              }));
              break;
            }
            default:
              break;
          }
        }
        let selectedCountryData: any = await temp.find(
          (item: any) => item?.name === country
        );

        setStates(selectedCountryData?.states || []);
        getCities(state, country);
      });
    }, 1200);
    // autoComplete.addListener("place_changed", handlePlaceSelect)
  }, []);

  // Attach Google Autocomplete to the "Add New Address" form input when it becomes visible
  useEffect(() => {
    if (!showAddAddressForm) return;
    const timer = setTimeout(() => {
      const input = document.getElementById('addressLine1') as HTMLInputElement;
      if (!input) return;
      const autocomplete: any = new google.maps.places.Autocomplete(input);
      let state: any;
      let country: any;
      google.maps.event.addListener(autocomplete, 'place_changed', async () => {
        const place = autocomplete.getPlace();
        if (!place?.address_components) return;
        let newAdd: any[] = [];
        let newAdd1: any[] = [];
        let temp: any;
        try {
          const response = await fetch(
            'https://countriesnow.space/api/v0.1/countries/states',
            { method: 'GET', redirect: 'follow' as RequestRedirect }
          );
          const result = await response.json();
          temp = result?.data;
          setCountriesAndStates(result?.data);
        } catch (error) {
          console.log('error', error);
        }
        for (const item of place.address_components) {
          switch (item.types[0]) {
            case 'floor':
            case 'neighborhood':
            case 'premise':
            case 'room':
            case 'route':
            case 'street_number':
            case 'subpremise':
              newAdd.push(item?.long_name);
              break;
            case 'intersection':
            case 'landmark':
            case 'sublocality':
            case 'sublocality_level_1':
            case 'sublocality_level_2':
            case 'sublocality_level_3':
            case 'sublocality_level_4':
            case 'sublocality_level_5':
              newAdd1.push(item?.long_name);
              break;
            case 'country':
              country = item?.long_name;
              setNewAddressData((prev: any) => ({
                ...prev,
                addressLine1: newAdd.length > 0 ? newAdd.join(' ') : place.address_components[0].long_name,
                addressLine2: newAdd1.join(' '),
                country: item.long_name,
              }));
              break;
            case 'administrative_area_level_1':
              state = item?.long_name;
              setNewAddressData((prev: any) => ({ ...prev, state: item.long_name }));
              break;
            case 'locality':
              setNewAddressData((prev: any) => ({ ...prev, city: item.long_name }));
              break;
            case 'postal_code':
              setNewAddressData((prev: any) => ({ ...prev, zipCode: item.long_name }));
              break;
            default:
              break;
          }
        }
        if (temp) {
          const selectedCountryData = temp.find((item: any) => item?.name === country);
          setStates(selectedCountryData?.states || []);
          getCities(state, country);
        }
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [showAddAddressForm]);

  if (showSpinner || invitedListLoading) {
    return <InvitedRfqSkeleton />;
  }

  return (
    <section className="mt-12">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-12 col-lg-12">
            <div className="mt-3 rfq_card">
              <PageHeader
                  title={rfqDetails?.productName || 'Invited RFQ'}
                  onBack={() => router.back()}
                  leftBadges={
                    <>
                      {expiryStatus && (
                        <Badge
                          variant={
                            expiryStatus.isExpired ? 'expired' : 'active'
                          }
                        >
                          {expiryStatus.isExpired ? 'Expired' : 'Active'}
                        </Badge>
                      )}
                      <Badge variant="default">Invited RFQ</Badge>
                    </>
                  }
                  rightBadges={
                    expiryStatus &&
                    !expiryStatus.isExpired &&
                    expiryStatus.daysLeft >= 0 ? (
                      <Badge variant="days">
                        {expiryStatus.daysLeft === 0
                          ? 'Expiring today'
                          : expiryStatus.daysLeft === 1
                          ? 'Expiring tomorrow'
                          : `Expiring in ${expiryStatus.daysLeft} More Days`}
                      </Badge>
                    ) : expiryStatus?.isExpired ? (
                      <Badge variant="expired">Expired</Badge>
                    ) : null
                  }
                />
                <div className="row mb-3">
                  <div className="mt-2">
                    {rfqDetails ? (
                      <RFQDetailsCard
                        rfqDetails={{
                          ...rfqDetails,
                          detailRequirements: rfqDetails?.additionalNotes,
                        }}
                        attachments={
                          rfqDetails?.isSampleOrder
                            ? rfqDetails?.customizationDetails || []
                            : (rfqDetails as any)?.attachments || []
                        }
                        businessDetails={businessDetails}
                        formatDate={formatDate}
                        businessAddress={businessDetails?.address?.[0]}
                        showpreferredVendorLocation={false}
                        hideIntegrityTrackerRow={isLivestockProduct}
                        hideDeliveryAddress

                        onViewProfile={() => {
                          const buyerId =
                            matchedItem?.buyerId ||
                            (matchedItem as any)?.buyerData?.id;
                          if (buyerId) setIsProfileModalOpen(true);
                        }}
                      />
                    ) : (
                      <span className="text-center">
                        No RFQ details available
                      </span>
                    )}

                    <Formik
                      initialValues={formData}
                      enableReinitialize
                      validationSchema={rfqQuoteFormValidation}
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
                          {showSmartFill && (
                            <div className="mt-4 mb-3">
                              <SmartFillCard
                                onApply={handleSmartFillApply}
                                onDismiss={() => setShowSmartFill(false)}
                              />
                            </div>
                          )}

                          <QuotationFormCard
                            productQuotePrice={formData?.productQuotePrice}
                            onProductQuotePriceChange={(value) => {
                              if (value !== '' && !/^\d*\.?\d{0,2}$/.test(value)) {
                                return;
                              }
                              setFormData((prev: any) => ({
                                ...prev,
                                productQuotePrice: value,
                              }));
                            }}
                            estimatedPreparationTime={
                              formData?.estimatedPreparationTime
                            }
                            onEstimatedPreparationTimeChange={(value) => {
                              if (value.length <= 3) {
                                setFormData((prev: any) => ({
                                  ...prev,
                                  estimatedPreparationTime: value,
                                }));
                              }
                            }}
                            totalEstimatedValue={
                              formData?.estimatedInvoiceAmount
                            }
                            onTotalEstimatedValueChange={(value) => {
                              if (isLivestockProduct) {
                                return;
                              }
                              setFormData((prev: any) => ({
                                ...prev,
                                estimatedInvoiceAmount: value,
                              }));
                            }}
                            productQuotePriceError={errors.productQuotePrice}
                            productQuotePriceTouched={touched.productQuotePrice}
                            estimatedPreparationTimeError={
                              errors.estimatedPreparationTime
                            }
                            estimatedPreparationTimeTouched={
                              touched.estimatedPreparationTime
                            }
                            totalEstimatedValueError={
                              errors.estimatedInvoiceAmount
                            }
                            totalEstimatedValueTouched={
                              touched.estimatedInvoiceAmount
                            }
                            productId={productId}
                            productList={
                              productId && rfqDetails?.productName
                                ? [
                                    {
                                      id: productId,
                                      label: rfqDetails.productName,
                                      value: productId,
                                    },
                                  ]
                                : []
                            }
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
                            productTouched={touched.product}
                            productDetails={
                              productDetailData?.getProductDetailsById?.data
                            }
                            onRemoveProduct={() => {
                              setProductId('');
                              setFormData((prev: any) => ({
                                ...prev,
                                product: '',
                                category: '',
                                subCategory: '',
                                hsnCode: '',
                              }));
                            }}
                            hsnCode={
                              formData?.hsnCode ||
                              productDetailData?.getProductDetailsById?.data
                                ?.attributes?.hsnCode
                            }
                            category={rfqDetails?.categoryName}
                            subCategory={rfqDetails?.subCategoryName}
                            showConnectedProductSummary={isLivestockProduct}
                            connectedProductSummary={
                              isLivestockProduct
                                ? {
                                    productName:
                                      productDetails?.productName ||
                                      rfqDetails?.productName,
                                    farmName: productDetails?.farmName,
                                    requestedQuantity: Number(
                                      rfqDetails?.quantity || 0
                                    ),
                                    availableQuantity: Number(
                                      productDetails?.stock || 0
                                    ),
                                    unitLabel: 'Head',
                                    image:
                                      productDetails?.image ||
                                      (rfqDetails as any)?.productImage,
                                    rating: Number(
                                      productDetails?.rating ||
                                        productDetails?.ratingValue ||
                                        0
                                    ),
                                  }
                                : undefined
                            }
                            productQuotePricePlaceholder={
                              isLivestockProduct
                                ? 'Price Per Head ($)*'
                                : 'Product Quote Price ($)*'
                            }
                            restrictPriceToTwoDecimals={isLivestockProduct}
                            totalEstimatedValueReadOnly={isLivestockProduct}
                            productSelectComponent={
                              isLivestockProduct ? undefined : (
                                <div
                                  className="row mb-3"
                                  key={productId || 'empty'}
                                >
                                  <div className="col-md-12">
                                    <Select
                                      name="product"
                                      placeholder="Select Product"
                                      options={
                                        productId && rfqDetails?.productName
                                          ? [
                                              {
                                                id: productId,
                                                label: rfqDetails.productName,
                                                value: productId,
                                              },
                                            ]
                                          : []
                                      }
                                      isDisabled
                                      value={
                                        productId && rfqDetails?.productName
                                          ? {
                                              id: productId,
                                              label: rfqDetails.productName,
                                              value: productId,
                                            }
                                          : null
                                      }
                                      onChange={(e: any) => {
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
                                      isClearable
                                    styles={{
                                      clearIndicator: (provided) => ({
                                        ...provided,
                                        cursor: 'pointer',
                                      }),
                                    }}
                                    />
                                  </div>
                                </div>
                              )
                            }
                          />

                          {/* Pickup Address - same as open-rfq-quote-form */}
                          <PickupAddressCard
                            addresses={addresses}
                            selectedAddressId={selectedAddressId ?? undefined}
                            onAddressSelect={(address) => {
                              setSelectedAddressId(address.id || null);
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
                                          addressLine1:
                                            newAddressData.addressLine1,
                                          addressLine2:
                                            newAddressData.addressLine2,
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
                                        handleCountryChange={
                                          handleCountryChange
                                        }
                                        countriesAndStates={countriesAndStates}
                                        getCities={getCities}
                                        setFormData={(updater: any) => {
                                          if (typeof updater === 'function') {
                                            setNewAddressData((prev: any) =>
                                              updater(prev)
                                            );
                                          } else {
                                            setNewAddressData((prev: any) => ({
                                              ...prev,
                                              ...updater,
                                            }));
                                          }
                                        }}
                                        states={states}
                                        cities={cities}
                                      />
                                      <div className="d-flex gap-2 mt-5">
                                        <button
                                          type="button"
                                          className="btn btn-primary"
                                          onClick={() => {
                                            if (
                                              newAddressData.addressLine1 &&
                                              newAddressData.country &&
                                              newAddressData.city &&
                                              newAddressData.state &&
                                              newAddressData.zipCode
                                            ) {
                                              const newAddress = {
                                                id: 'address-' + Date.now(),
                                                companyName:
                                                  newAddressData.companyName ||
                                                  '',
                                                addressLine1:
                                                  newAddressData.addressLine1,
                                                addressLine2:
                                                  newAddressData.addressLine2 ||
                                                  '',
                                                city: newAddressData.city,
                                                state: newAddressData.state,
                                                country: newAddressData.country,
                                                zipCode: newAddressData.zipCode,
                                                contactName:
                                                  newAddressData.contactName ||
                                                  '',
                                                phone:
                                                  newAddressData.phone || '',
                                                email:
                                                  newAddressData.email || '',
                                              };
                                              setAddresses((prev) => [
                                                ...prev,
                                                newAddress,
                                              ]);
                                              setSelectedAddressId(
                                                newAddress.id
                                              );
                                              setFormData((prev: any) => ({
                                                ...prev,
                                                addressLine1:
                                                  newAddress.addressLine1,
                                                addressLine2:
                                                  newAddress.addressLine2,
                                                country: newAddress.country,
                                                city: newAddress.city,
                                                state: newAddress.state,
                                                zipCode: newAddress.zipCode,
                                              }));
                                              setNewAddressData({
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
                                              toast.error(
                                                'Please fill all required address fields'
                                              );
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

                          {!isLivestockProduct && (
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
                          )}

                          {/* Tracker Requirements - same as open-rfq-quote-form */}
                          {!isLivestockProduct && rfqDetails?.integrityTracker && (
                            <TrackerRequirementCard
                              requiredTrackersOn={requiredTrackersOn}
                              onRequiredTrackersOnChange={(value) =>
                                setRequiredTrackersOn(value)
                              }
                              totalTrackersRequired={formData.TrackersRequired}
                              totalTrackersRequiredReadOnly={
                                rfqDetails?.integrityTracker === true
                              }
                              onTotalTrackersRequiredChange={(value) => {
                                setFormData((prev: any) => ({
                                  ...prev,
                                  TrackersRequired: value,
                                }));
                              }}
                              trackerCost={formData?.trackerCost}
                              integrityTrackerRequired={
                                rfqDetails?.integrityTracker ? true : false
                              }
                              integrityTrackerMessage="Buyer has set Integrity Tracker as 'No'. If you add trackers, you will be responsible for the charges."
                              inventoryCount={trackerCurrentStock}
                              onPurchaseTracker={() => {
                                window.location.href = '/app/tracker-manager';
                              }}
                              trackerDetailsError={trackerDetailsError}
                              onGetTotalCost={handleGetTotalCost}
                              /* tooltipContent={
                                <Tooltip>
                                  At least one tracker is required for each
                                  individual pallet.
                                </Tooltip>
                              } */
                            />
                          )}

                          {/* Additional Notes and Supporting Documents - same as open-rfq-quote-form */}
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
                            removeIcon={
                              <img
                                src={trash.src}
                                alt="Remove document"
                                style={{ width: '18px', height: '18px' }}
                              />
                            }
                          />

                          {/* Footer Section with Further Negotiation and Action Buttons - same as open-rfq-quote-form */}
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
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                              }}
                            >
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
                                  checked={
                                    formData.furtherNegotiationPossible ===
                                    'Yes'
                                  }
                                  onChange={(e) => {
                                    handleFurtherNegotiationChange({
                                      target: {
                                        value: e.target.checked ? 'Yes' : 'No',
                                      },
                                    } as any);
                                  }}
                                  style={{
                                    width: '18px',
                                    height: '18px',
                                    cursor: 'pointer',
                                    accentColor: '#2563eb',
                                  }}
                                />
                                <span
                                  style={{
                                    color: '#374151',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                  }}
                                >
                                  Further Negotiation Possible
                                </span>
                              </label>
                            </div>

                            <div
                              style={{
                                display: 'flex',
                                gap: '12px',
                                alignItems: 'center',
                              }}
                            >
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
                                disabled={loading}
                                onClick={() => { if (!isLivestockProduct) validatePackages(); }}
                                style={{
                                  background: loading ? '#9ca3af' : '#183B59',
                                  border: 'none',
                                  borderRadius: '8px',
                                  padding: '10px 24px',
                                  color: '#fff',
                                  fontWeight: 500,
                                  cursor: loading ? 'not-allowed' : 'pointer',
                                  fontSize: '14px',
                                }}
                                onMouseEnter={(e) => {
                                  if (!loading) {
                                    e.currentTarget.style.background =
                                      '#1d4ed8';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (!loading) {
                                    e.currentTarget.style.background =
                                      '#183B59';
                                  }
                                }}
                              >
                                {!loading ? (
                                  'Submit Quote'
                                ) : (
                                  <span
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                    }}
                                  >
                                    <span
                                      className="spinner-border spinner-border-sm"
                                      role="status"
                                      aria-hidden="true"
                                      style={{
                                        width: '14px',
                                        height: '14px',
                                        borderWidth: '2px',
                                      }}
                                    />
                                    Loading...
                                  </span>
                                )}
                              </button>
                            </div>
                          </div>

                          {errors.furtherNegotiationPossible &&
                            touched.furtherNegotiationPossible && (
                              <p className="text-danger mt-2 mb-0">
                                {errors.furtherNegotiationPossible}
                              </p>
                            )}
                        </form>
                      )}
                    </Formik>
                  </div>
                </div>
                {showBankConfirmation && (
                  <BankConfirmationModal
                    onClose={() => setShoBankConfimation(false)}
                  />
                )}
                {open && (
                  <Filters
                    onClose={() => setOpen(false)}
                    content={rfqDetails?.additionalNotes}
                    isParse
                  />
                )}
                <StockWarningModal
                  show={showStockWarning}
                  message={stockWarningMessage}
                  onCancel={handleStockWarningCancel}
                  onProceed={handleStockWarningProceed}
                  isLoading={loading}
                />
            </div>
          </div>
        </div>
      </div>

      {(matchedItem?.buyerId || (matchedItem as any)?.buyerData?.id) && (
        <BuyerProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          buyerId={matchedItem?.buyerId || (matchedItem as any)?.buyerData?.id}
          userType="buyer"
        />
      )}
    </section>
  );
};

export default InvitedRfqSumbitQuote;
