'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Formik, FormikHelpers } from 'formik';
import * as yup from 'yup';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useQuery, useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import moment from 'moment';
import { GET_PPD_SERVICES, GET_RFQ_VIEW_DETAIL, GET_USER_DATA, GET_PACKAGE_TYPES } from '../../graphql/queries/index';
import { SEND_QUOTE_BY_PPD, UPDATE_QUOTE_BY_PPD, ADD_STEP1_ADDRESS, GET_TOTAL_COST } from '../../graphql/mutation/query/index';
import { AddPpdQuoteRecommendation } from 'apps/ppd/utils/axiosClient';
import Cookies from 'js-cookie';
import { getCalendarDayDifference } from '@wtx/helper';
import {
  PageHeader,
  Badge,
  RFQDetailsCard,
  QuotationFormCard,
  PickupAddressCard,
  Address,
  TrackerRequirementCard,
  PackageDimensionsForm,
  FIELD_KEY_MAP,
  AdditionalNotesCard,
  type GoxPackage as Package,
  type PackageType,
} from '@wtx/shared/ui';

// Components
import RequiredMaterialsTable from './components/RequiredMaterialsTable';
import ConfirmationModal from './components/ConfirmationModal';
import BuyerProfileModal from './components/BuyerProfileModal';
import ServiceMultiSelect from './components/ServiceMultiSelect';
import SelectedServicesList from './components/SelectedServicesList';
// Styles
import styles from './rfq-quote.module.css';
import { RfqSubmitSkeleton } from './RfqSubmitSkeleton';

// Validation Schema
const rfqValidationSchema = yup.object({
  productQuotePrice: yup.number().required('Service Quote Price is required').positive('Must be positive'),
  estimatedPreparationTime: yup.number().required('Estimated Preparation Time is required').positive('Must be positive'),
  totalEstimatedValue: yup.number().required('Total Estimated Value is required').positive('Must be positive'),
  selectedServices: yup.array().of(yup.string()).max(1, 'You can select only 1 service'),
  requiredMaterials: yup.array().of(
    yup.object({
      materialName: yup.string().required('Material name is required'),
      unitType: yup.string().required('Unit type is required').notOneOf(['Select'], 'Please select a unit type'),
      quantity: yup.number().required('Quantity is required').positive('Must be positive'),
      provider: yup.string().required('Provider is required').notOneOf(['Select'], 'Please select a provider'),
    })
  ).min(1, 'At least one material is required')
    .test('unique-names', 'Material names must be unique', (materials) => {
      if (!materials || materials.length === 0) return true;
      const names = materials
        .filter((m: { materialName?: string }) => m?.materialName?.trim())
        .map((m: { materialName: string }) => m.materialName.trim().toLowerCase());
      const uniqueNames = new Set(names);
      return names.length === uniqueNames.size;
    }),
  pickupDeliveryAddress: yup.string().required('Pickup/Delivery Address is required'),
  packageDimensions: yup.array().of(
    yup.object({
      packageTypeId: yup.string().required('Package type is required'),
      weight: yup.number().required('Weight is required').positive('Must be positive'),
      numberOfBoxes: yup.number().required('Number of boxes/units is required').positive('Must be positive').integer('Must be a whole number'),
    })
  ).min(1, 'At least one package dimension is required'),
  trackerRequirement: yup.object({
    requiredTrackers: yup.number().required('Required trackers is required').min(0),
    perBox: yup.string().required('Per box selection is required'),
    totalTrackers: yup.number().required('Total trackers is required').min(0),
    cost: yup.number().required('Cost is required').min(0),
  }),
  additionalNotes: yup.string().max(500, 'Notes cannot exceed 500 characters'),
  furtherNegotiation: yup.boolean(),
});

// Form values interface
interface Material {
  materialName: string;
  unitType: string;
  quantity: string;
  provider: string;
}

interface PackageDimension {
  length: string;
  width: string;
  height: string;
  unit: string;
  weight: string;
  weightUnit: string;
  noOfBoxes: string;
}


interface TrackerRequirement {
  requiredTrackers: number;
  perBox: string;
  totalTrackers: number;
  cost: number;
}

interface FormValues {
  productQuotePrice: string;
  estimatedPreparationTime: string;
  totalEstimatedValue: string;
  selectedServices: string[];
  requiredMaterials: Material[];
  pickupDeliveryAddress: string;
  packageDimensions: Package[];
  trackerRequirement: TrackerRequirement;
  additionalNotes: string;
  furtherNegotiation: boolean;
  supportingDocs: { id: string; name: string; file?: File }[];
}

const getTotalBoxesFromPackages = (packages: Package[] = []): number =>
  packages.reduce(
    (sum, pkg) => sum + (parseInt(String(pkg.numberOfBoxes), 10) || 0),
    0
  );

const getTrackerOnPayloadValue = (trackerOnLabel?: string): 'PerBox' | 'PerPallet' =>
  trackerOnLabel === 'Per Pallet' ? 'PerPallet' : 'PerBox';

const RfqSubmit = () => {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const rfqId = params?.id as string;
  const isUpdateMode = searchParams?.get('mode') === 'update';
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteCallback, setDeleteCallback] = useState<(() => void) | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    contactName: '',
    addressLableName: '',
    phoneNumber: '',
    email: '',
    isDefault: false,
  });
  const addressLine1Ref = useRef<HTMLInputElement | null>(null);
  const autocompleteRef = useRef<any>(null);

  // Format date function for RFQDetailsCard
  const formatDate = (dateValue: any, format: string = 'MM/DD/YYYY, HH:mm'): string => {
    if (!dateValue) return 'N/A';
    
    try {
      const date = moment.utc(dateValue);
      if (!date.isValid()) return 'N/A';
      
      if (format === 'MM/DD/YYYY, HH:mm') {
        return date.format('MM/DD/YYYY, HH:mm');
      }
      
      return date.format(format);
    } catch {
      return 'N/A';
    }
  };

  // Fetch RFQ details
  const { data, loading, error } = useQuery(GET_RFQ_VIEW_DETAIL, {
    variables: {
      input: {
        id: rfqId,
        type: true,
      },
    },
    skip: !rfqId,
    errorPolicy: 'all',
  });

  const rfqData = data?.getRfqViewDetail?.data;
  // console.log("🚀 ~ RfqSubmit ~ rfqData:", rfqData)
  const userId = Cookies.get('userId');

  const { data: servicesData } = useQuery(GET_PPD_SERVICES, {
    variables: { page: 1, limit: 100, status: 'active' },
    fetchPolicy: 'network-only',
  });

  const { data: packageTypesData, loading: packageTypesLoading } = useQuery(GET_PACKAGE_TYPES);
  const packageTypes: PackageType[] = (packageTypesData?.getPackageTypes?.data ?? []).filter(
    (t: PackageType) => t.isActive
  );

  const [packageErrors, setPackageErrors] = useState<
    Record<number, Partial<Record<keyof Package, string>>>
  >({});

  const activeServices = useMemo(() => {
    const items = servicesData?.getPpdServices?.items ?? [];
    return items.filter((item: any) => (item.status || '').toLowerCase() === 'active');
  }, [servicesData]);

  // Fetch user data to get addresses
  const { data: userData, refetch: refetchUserData } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId || '',
    },
    skip: !userId,
  });

  // Mutations for address management
  const [addAddressMutation] = useMutation(ADD_STEP1_ADDRESS);

  // Mutation for getting tracker cost
  const [getTotalCostMutation] = useMutation(GET_TOTAL_COST);

  // Mutations for sending/updating quote
  const [sendQuotation, { loading: submitLoading }] = useMutation(SEND_QUOTE_BY_PPD);
  const [updateQuotation, { loading: updateLoading }] = useMutation(UPDATE_QUOTE_BY_PPD);

  // Get initial values - populate from API if in update mode
  const initialValues: FormValues = useMemo(() => {
    if (isUpdateMode && rfqData) {
      const mappedPackageDimensions: Package[] = rfqData.packageData?.length > 0
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ? rfqData.packageData.map((pkg: any, index: number) => {
            const typeName = (pkg.packageType || '').toLowerCase();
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
          })
        : [{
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
          }];

      const totalTrackersFromPackages = getTotalBoxesFromPackages(
        mappedPackageDimensions
      );

      return {
        productQuotePrice: rfqData.productQuotePrice?.toString() || '',
        estimatedPreparationTime: rfqData.estimatedDeliveryTime?.[0]?.toString() || rfqData.estimateTime?.toString() || '',
        totalEstimatedValue: rfqData.totalEstimatedValue?.toString() || rfqData.overallPrice?.toString() || '',
        selectedServices: Array.isArray(rfqData.connectedPPDServiceIds)
          ? rfqData.connectedPPDServiceIds
          : [],
        requiredMaterials: rfqData.additionalRequiredProduct?.length > 0
          ? rfqData.additionalRequiredProduct.map((material: any) => ({
              materialName: material.name || '',
              unitType: material.unit || 'Select',
              quantity: material.quantity?.toString() || '',
              provider: material.provider || 'Select',
            }))
          : [{ 
              materialName: '', 
              unitType: 'Select', 
              quantity: '', 
              provider: 'Select'
            }],
        pickupDeliveryAddress: rfqData?.pickUpAddress ? 'rfq-pickup-addr' : '',
        packageDimensions: mappedPackageDimensions,
        trackerRequirement: {
          requiredTrackers: 0,
          perBox: 'Per Box',
          totalTrackers: totalTrackersFromPackages,
          cost: 0,
        },
        additionalNotes: rfqData.quoteAdditionalNotes || rfqData.additionalNotes || '',
        furtherNegotiation: rfqData.furtherNegotiationPossible || false,
        supportingDocs: rfqData.attachments?.map((att: any) => ({
          id: att.id || '',
          name: att.name || '',
        })) || [],
      };
    }

    // Default values for new quote
    return {
    productQuotePrice: '',
    estimatedPreparationTime: '',
    totalEstimatedValue: '',
    selectedServices: [],
    requiredMaterials: [{ 
      materialName: '', 
      unitType: 'Select', 
      quantity: '', 
      provider: 'Select'
    }],
    pickupDeliveryAddress: '',
    packageDimensions: [{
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
    }],
    trackerRequirement: {
      requiredTrackers: 0,
      perBox: 'Per Box',
      totalTrackers: 0,
      cost: 0,
    },
    additionalNotes: '',
    furtherNegotiation: true,
    supportingDocs: [],
    };
  }, [isUpdateMode, rfqData, packageTypes]);

  const handleDeleteConfirmation = (callback: () => void) => {
    setDeleteCallback(() => callback);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (deleteCallback) {
      deleteCallback();
    }
    setShowDeleteModal(false);
    setDeleteCallback(null);
  };

  const onSubmit = async (values: FormValues, { setSubmitting }: FormikHelpers<FormValues>) => {
    try {
      // Get selected address details - we'll need to get this from AddressSelection
      // For now, using the pickupDeliveryAddress ID to find the address
      // The address will be passed through the form or we can get it from rfqData
      const selectedAddressId = values.pickupDeliveryAddress;
      
      // Resolve a unit field: use state value if set, otherwise fall back to
      // the first option defined on the package type.
      const resolveUnit = (pkg: Package, fieldKey: 'weightUnit' | 'dimensionUnit'): string | null => {
        if (pkg[fieldKey]) return pkg[fieldKey] as string;
        const pt = packageTypes.find((t) => t.id === pkg.packageTypeId);
        return pt?.fields.find((f) => f.key === fieldKey)?.options?.[0] ?? null;
      };

      // Build packageData — one entry per package with type-specific nested dims
      const packageData = values.packageDimensions.map((pkg) => {
        const typeName = (pkg.packageTypeName || '').toLowerCase();
        const packageType = pkg.packageTypeName
          ? pkg.packageTypeName.charAt(0).toUpperCase() + pkg.packageTypeName.slice(1).toLowerCase()
          : null;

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

      // Map form values to API input structure
      const input: any = {
        openRFQPPDId: rfqId,
        productQuotePrice: values.productQuotePrice ? parseFloat(values.productQuotePrice) : null,
        totalEstimatedValue: values.totalEstimatedValue ? parseFloat(values.totalEstimatedValue) : null,
        overallPrice: values.totalEstimatedValue ? parseFloat(values.totalEstimatedValue) : null,
        estimatedDeliveryTime: values.estimatedPreparationTime ? [parseInt(values.estimatedPreparationTime)] : null,
        furtherNegotiationPossible: values.furtherNegotiation,
        additionalNotes: values.additionalNotes || null,
        connectedPPDServiceIds: values.selectedServices,

        // Map required materials
        additionalRequiredProduct: values.requiredMaterials
          .filter((material) => material.materialName && material.unitType !== 'Select')
          .map((material) => ({
            name: material.materialName || null,
            unit: material.unitType !== 'Select' ? material.unitType : null,
            quantity: material.quantity ? parseFloat(material.quantity) : null,
            provider: material.provider !== 'Select' ? material.provider : null,
            productId: null,
            HSNCode: null,
            image: null,
            price: null,
          })),

        packageData,

        // Address fields - will be populated from selected address
        pickupAddress: null,
        materialsDeliveryAddress: null,
      };

      const trackerRequired = parseInt(
        String(values.trackerRequirement?.totalTrackers || 0),
        10
      ) || 0;
      const trackerCost = Number(values.trackerRequirement?.cost || 0);
      const shouldIncludeTrackerFields =
        (rfqData?.integrityTracker !== 'No' && rfqData?.integrityTracker !== false) ||
        trackerRequired > 0 ||
        trackerCost > 0;

      if (shouldIncludeTrackerFields) {
        input.trackerRequired = trackerRequired;
        input.trackerCost = trackerCost;
        input.trackerOn = getTrackerOnPayloadValue(
          values.trackerRequirement?.perBox
        );
      }

      // Get address details from selected address ID
      let selectedAddress: any = null;
      
      // Check if it's RFQ pickup address
      if (selectedAddressId === 'rfq-pickup-addr' && rfqData?.pickUpAddress) {
        selectedAddress = typeof rfqData.pickUpAddress === 'string' 
          ? JSON.parse(rfqData.pickUpAddress) 
          : rfqData.pickUpAddress;
      } 
      // Otherwise, get from user addresses
      else if (selectedAddressId && userData?.getUser?.data?.step1Data?.addresses) {
        const userAddresses = userData.getUser.data.step1Data.addresses;
        const addressIndex = selectedAddressId.replace('user-addr-', '');
        const index = parseInt(addressIndex);
        if (!isNaN(index) && userAddresses[index]) {
          selectedAddress = userAddresses[index];
        }
      }

      // Map address to API format
      if (selectedAddress) {
        const addressFormat = {
          addressLableName: selectedAddress.addressLableName || null,
          addressLine1: selectedAddress.addressLine1 || selectedAddress.address_line1 || null,
          addressLine2: selectedAddress.addressLine2 || selectedAddress.address_line2 || null,
          city: selectedAddress.city || null,
          contactName: selectedAddress.contactName || null,
          contactPerson: null,
          country: selectedAddress.country || null,
          email: selectedAddress.email || null,
          firmName: null,
          isDefault: selectedAddress.isDefault ?? null,
          latitude: selectedAddress.latitude || null,
          longitude: selectedAddress.longitude || null,
          phone: selectedAddress.phone || null,
          phoneNumber: selectedAddress.phoneNumber || null,
          pincode: selectedAddress.zipCode || selectedAddress.zip_code || selectedAddress.pincode || null,
          state: selectedAddress.state || null,
        };

        input.pickupAddress = addressFormat;
        input.materialsDeliveryAddress = addressFormat;
      }

      // Use update mutation if in update mode, otherwise use send mutation
      if (isUpdateMode) {
        const updateInput: any = {
          id: rfqData?.quoteId,
          openRFQPPDId: rfqId,
          overallPrice: values.totalEstimatedValue ? parseFloat(values.totalEstimatedValue) : null,
          estimatedDeliveryTime: values.estimatedPreparationTime ? [parseInt(values.estimatedPreparationTime)] : null,
          additionalNotes: values.additionalNotes || null,
          furtherNegotiationPossible: values.furtherNegotiation,
          connectedPPDServiceIds: values.selectedServices,
          additionalRequiredProduct: values.requiredMaterials
            .filter((material) => material.materialName && material.unitType !== 'Select')
            .map((material) => ({
              name: material.materialName || null,
              unit: material.unitType !== 'Select' ? material.unitType : null,
              quantity: material.quantity ? parseFloat(material.quantity) : null,
              provider: material.provider !== 'Select' ? material.provider : null,
            })),
          packageData,
        };
        console.log("🚀 ~ onSubmit ~ updateInput:", updateInput)

        // Add address if selected
        if (selectedAddress) {
          const addressFormat = {
            addressLine1: selectedAddress.addressLine1 || selectedAddress.address_line1 || null,
            addressLine2: selectedAddress.addressLine2 || selectedAddress.address_line2 || null,
            city: selectedAddress.city || null,
            state: selectedAddress.state || null,
            country: selectedAddress.country || null,
            pincode: selectedAddress.zipCode || selectedAddress.zip_code || selectedAddress.pincode || null,
            phone: selectedAddress.phone || null,
            longitude: selectedAddress.longitude || null,
            latitude: selectedAddress.latitude || null,
            firmName: null,
            contactPerson: null,
          };
          updateInput.pickupAddress = addressFormat;
          updateInput.materialsDeliveryAddress = addressFormat;
        }

        // const { data: result } = await updateQuotation({
        //   variables: {
        //     input: updateInput,
        //   },
        // });

        // if (result?.updateQuotation?.success) {
        //   toast.success(result.updateQuotation.message || 'Quote updated successfully!');
        //   router.push('/app/ongoing-rfq');
        // } else {
        //   const errorMsg = result?.updateQuotation?.errors?.[0]
        //     || result?.updateQuotation?.message
        //     || 'Failed to update quote';
        //   toast.error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
        // }
      } else {
        const { data: result } = await sendQuotation({
          variables: {
            input,
          },
        });

        if (result?.sendQuotation?.success) {
          toast.success(result.sendQuotation.message || 'Quote submitted successfully!');
             AddPpdQuoteRecommendation({
                      rfqId: data?.getRfqViewDetail?.data?.id,
                      quoteId: result?.sendQuotation?.quoteId,
                      rfqType: 'Ppd',
                    });
        } else {
          const errorMsg = result?.sendQuotation?.errors?.[0]
            || result?.sendQuotation?.message
            || 'Failed to submit quote';
          toast.error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
        }
      }
    } catch (error: any) {
      console.error('Error submitting quote:', error);
      const errorMessage = typeof error?.message === 'string'
        ? error.message
        : error?.networkError?.message
          || error?.graphQLErrors?.[0]?.message
          || 'Failed to submit quote. Please try again.';
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const validatePackagesDimensions = (pkgs: Package[]): boolean => {
    const errors: Record<number, Partial<Record<keyof Package, string>>> = {};
    let hasErrors = false;
    pkgs.forEach((pkg, index) => {
      const pkgErrors: Partial<Record<keyof Package, string>> = {};
      if (!pkg.packageTypeId) {
        pkgErrors.packageTypeId = 'Package type is required';
        hasErrors = true;
      } else {
        const selectedType = packageTypes.find((t) => t.id === pkg.packageTypeId);
        if (selectedType) {
          selectedType.fields.forEach((field) => {
            if (field.fieldType === 'number') {
              const mappedKey = (FIELD_KEY_MAP[field.key] || field.key) as keyof Package;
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

  const handleBack = () => {
    router.back();
  };

  const handleViewProfile = () => {
    if (!rfqData?.buyerId) {
      console.error('Buyer ID not available');
      return;
    }
    setIsProfileModalOpen(true);
  };

  const handleCloseProfileModal = () => {
    setIsProfileModalOpen(false);
  };

  // Format address for comparison
  const areAddressesEqual = (addr1: any, addr2: any): boolean => {
    return (
      addr1.addressLine1 === addr2.addressLine1 &&
      addr1.city === addr2.city &&
      addr1.state === addr2.state &&
      addr1.country === addr2.country &&
      addr1.zipCode === addr2.zipCode
    );
  };

  // Load addresses from API and transform to PickupAddressCard format
  useEffect(() => {
    if (!userData?.getUser?.data?.step1Data?.addresses) return;

    const userAddresses = userData.getUser.data.step1Data.addresses || [];
    const registeredBusinessName = userData.getUser.data.step1Data.registeredBusinessName || '';

    // Convert API addresses to PickupAddressCard format
    const formattedAddresses: Address[] = userAddresses.map((addr: any, index: number) => ({
      id: `user-addr-${index}`,
      companyName: registeredBusinessName || undefined,
      addressLine1: addr.addressLine1 || '',
      addressLine2: addr.addressLine2 || undefined,
      city: addr.city || '',
      state: addr.state || '',
      country: addr.country || '',
      zipCode: addr.zipCode || '',
      contactName: addr.contactName || undefined,
      phone: addr.phone || undefined,
      email: addr.email || undefined,
      addressLableName: addr.addressLableName || undefined,
      phoneNumber: addr.phoneNumber || undefined,
      isDefault: addr.isDefault || false,
    }));

    // Add pickUpAddress from RFQ if it exists and is not already in the list
    if (rfqData?.pickUpAddress) {
      let pickupAddr: any;
      if (typeof rfqData.pickUpAddress === 'string') {
        try {
          pickupAddr = JSON.parse(rfqData.pickUpAddress);
        } catch {
          pickupAddr = null;
        }
      } else {
        pickupAddr = rfqData.pickUpAddress;
      }

      if (pickupAddr && (pickupAddr.addressLine1 || pickupAddr.address_line1)) {
        const pickupFormatted: Address = {
          id: 'rfq-pickup-addr',
          companyName: registeredBusinessName || undefined,
          addressLine1: pickupAddr.addressLine1 || pickupAddr.address_line1 || '',
          addressLine2: pickupAddr.addressLine2 || pickupAddr.address_line2 || undefined,
          city: pickupAddr.city || '',
          state: pickupAddr.state || '',
          country: pickupAddr.country || '',
          zipCode: pickupAddr.zipCode || pickupAddr.zip_code || pickupAddr.postal_code || '',
          contactName: pickupAddr.contactName || pickupAddr.contactPerson || undefined,
          phone: pickupAddr.phone || undefined,
          email: pickupAddr.email || undefined,
        };

        // Check if pickup address already exists in user addresses
        const exists = formattedAddresses.some((addr) =>
          areAddressesEqual(addr, pickupFormatted)
        );

        if (!exists) {
          formattedAddresses.unshift(pickupFormatted);
        }
      }
    }

    setAddresses(formattedAddresses);

    // Pre-select the pickup address from RFQ
    if (rfqData?.pickUpAddress && formattedAddresses.length > 0) {
      let pickupAddr: any;
      if (typeof rfqData.pickUpAddress === 'string') {
        try {
          pickupAddr = JSON.parse(rfqData.pickUpAddress);
        } catch {
          pickupAddr = null;
        }
      } else {
        pickupAddr = rfqData.pickUpAddress;
      }

      if (pickupAddr) {
        const selectedAddr = formattedAddresses.find((addr) =>
          areAddressesEqual(addr, {
            addressLine1: pickupAddr.addressLine1 || pickupAddr.address_line1 || '',
            city: pickupAddr.city || '',
            state: pickupAddr.state || '',
            country: pickupAddr.country || '',
            zipCode: pickupAddr.zipCode || pickupAddr.zip_code || pickupAddr.postal_code || '',
          })
        );
        if (selectedAddr && !initialValues.pickupDeliveryAddress) {
          // This will be handled in Formik's initialValues
        }
      }
    }
  }, [userData, rfqData]);

  // Handle address selection
  const handleAddressSelect = (address: Address, setFieldValue: (field: string, value: any) => void) => {
    setFieldValue('pickupDeliveryAddress', address.id);
  };

  // Handle adding new address
  const handleAddNewAddress = () => {
    setShowAddAddressForm(true);
  };

  // Save new address
  const handleSaveAddress = async () => {
    const { addressLine1, city, state, country, zipCode, addressLine2, contactName, addressLableName, phoneNumber, email, isDefault } = newAddress;
    if (!addressLine1 || !city || !state || !country || !zipCode) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      const { data } = await addAddressMutation({
        variables: {
          input: {
            addresses: [
              {
                addressLine1: addressLine1.trim(),
                addressLine2: addressLine2?.trim() || null,
                city: city.trim(),
                state: state.trim(),
                country: country.trim(),
                zipCode: zipCode.trim(),
                contactName: contactName?.trim() || null,
                addressLableName: addressLableName?.trim() || null,
                phoneNumber: phoneNumber?.trim() || null,
                email: email?.trim() || null,
                isDefault: isDefault || false,
              },
            ],
            address: {
              addressLine1: addressLine1.trim(),
              addressLine2: addressLine2?.trim() || null,
              city: city.trim(),
              state: state.trim(),
              country: country.trim(),
              zipCode: zipCode.trim(),
              contactName: contactName?.trim() || null,
              addressLableName: addressLableName?.trim() || null,
              phoneNumber: phoneNumber?.trim() || null,
              email: email?.trim() || null,
              isDefault: isDefault || false,
            },
          },
        },
      });

      if (data?.addStep1Address?.success) {
        toast.success('Address added successfully!');
        await refetchUserData();
        setShowAddAddressForm(false);
        setNewAddress({
          addressLine1: '',
          addressLine2: '',
          city: '',
          state: '',
          country: '',
          zipCode: '',
          contactName: '',
          addressLableName: '',
          phoneNumber: '',
          email: '',
          isDefault: false,
        });
      } else {
        const errorMsg = data?.addStep1Address?.errors?.[0]
          || data?.addStep1Address?.message
          || 'Failed to add address';
        toast.error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
      }
    } catch (error: any) {
      console.error('Error adding address:', error);
      const errorMsg = typeof error?.message === 'string'
        ? error.message
        : error?.networkError?.message
          || error?.graphQLErrors?.[0]?.message
          || 'Failed to add address';
      toast.error(errorMsg);
    }
  };

  // Initialize Google Places Autocomplete for address line 1
  useEffect(() => {
    if (!showAddAddressForm) {
      // Cleanup when form is hidden
      if (autocompleteRef.current) {
        (window as any).google?.maps?.event?.clearInstanceListeners?.(autocompleteRef.current);
        autocompleteRef.current = null;
      }
      return;
    }

    // Wait for the input element to be available
    const initAutocomplete = () => {
      if (!addressLine1Ref.current) {
        // Retry after a short delay if ref isn't ready
        setTimeout(initAutocomplete, 100);
        return;
      }

      if (typeof window === 'undefined' || !(window as any)?.google?.maps?.places) {
        console.warn('Google Maps Places API not loaded');
        return;
      }

      // Clean up existing autocomplete if any
      if (autocompleteRef.current) {
        (window as any).google?.maps?.event?.clearInstanceListeners?.(autocompleteRef.current);
      }

      const parsePlace = (place: google.maps.places.PlaceResult) => {
        const addressComponents: any = {
          country: '',
          state: '',
          city: '',
          zipCode: '',
        };
        const lineParts: string[] = [];
        const extraParts: string[] = [];

        place.address_components?.forEach((component) => {
          const type = component.types[0];
          if (type === 'country') addressComponents.country = component.long_name;
          else if (type === 'administrative_area_level_1') addressComponents.state = component.long_name;
          else if (type === 'locality' || type === 'sublocality') addressComponents.city = component.long_name;
          else if (type === 'postal_code') addressComponents.zipCode = component.long_name;
          else if (['street_number', 'route', 'neighborhood', 'premise'].includes(type))
            lineParts.push(component.long_name);
          else if (['subpremise', 'intersection', 'landmark', 'sublocality_level_1'].includes(type))
            extraParts.push(component.long_name);
        });

        setNewAddress((prev) => ({
          ...prev,
          addressLine1: lineParts.length ? lineParts.join(' ') : place.formatted_address || prev.addressLine1,
          addressLine2: extraParts.join(' '),
          country: addressComponents.country || prev.country,
          state: addressComponents.state || prev.state,
          city: addressComponents.city || prev.city,
          zipCode: addressComponents.zipCode || prev.zipCode,
        }));
      };

      try {
        autocompleteRef.current = new (window as any).google.maps.places.Autocomplete(addressLine1Ref.current, {
          fields: ['formatted_address', 'address_components', 'name'],
          types: ['address'],
        });
        autocompleteRef.current.addListener('place_changed', () => {
          const place = autocompleteRef.current.getPlace();
          if (place) parsePlace(place);
        });
      } catch (error) {
        console.error('Error initializing Google Places Autocomplete:', error);
      }
    };

    // Initialize with a small delay to ensure DOM is ready
    const timeoutId = setTimeout(initAutocomplete, 100);

    // Cleanup function
    return () => {
      clearTimeout(timeoutId);
      if (autocompleteRef.current) {
        try {
          (window as any).google?.maps?.event?.clearInstanceListeners?.(autocompleteRef.current);
        } catch (error) {
          // Ignore cleanup errors
        }
        autocompleteRef.current = null;
      }
    };
  }, [showAddAddressForm]);

  // Calculate expiry status and days left
  const getExpiryStatus = () => {
    if (!rfqData?.expiryDate && !rfqData?.expectedDeliveryDate) return null;

    const diffDays = getCalendarDayDifference(
      rfqData.expiryDate || rfqData.expectedDeliveryDate
    );
    if (diffDays === null) return null;
    const isExpired = diffDays < 0;

    return {
      isExpired,
      daysLeft: isExpired ? 0 : diffDays,
    };
  };

  const expiryStatus = getExpiryStatus();

  // Map rfqData to RFQDetailsCard format
  const rfqDetailsForCard = useMemo(() => {
    if (!rfqData) return null;
    
    return {
      id: rfqData.id,
      productName: rfqData.productName,
      categoryName: rfqData.categoryName,
      createdAt: rfqData.createdAt,
      expiryDate: rfqData.expiryDate || rfqData.expectedDeliveryDate,
      expectedDeliveryDate: rfqData.expectedDeliveryDate,
      quantity: rfqData.quantity,
      unit: rfqData.unit,
      detailRequirements: rfqData.detailRequirements,
      integrityTracker: rfqData.integrityTracker,
      expectedPrice: rfqData.expectedPrice,
      productUnitPrice: rfqData.productUnitPrice,
      price: rfqData.price,
      buyerData: {
        image: rfqData.buyerImage,
        buyerName: rfqData.businessName || rfqData.buyerName,
        buyerRating: rfqData.buyerRating,   
        address: rfqData.buyerAddress ? [rfqData.buyerAddress] : [],
      },
    };
  }, [rfqData]);

  const attachmentsForCard = useMemo(() => {
    if (!rfqData?.attachments) return [];
    return rfqData.attachments.map((att: any) => ({
      url: att.url || att.link,
      type: att.type,
      name: att.name || att.desc,
    }));
  }, [rfqData]);

  const businessDetailsForCard = useMemo(() => {
    if (!rfqData) return undefined;
    return {
      businessName: rfqData.businessName || rfqData.buyerName,
      companyName: rfqData.businessName || rfqData.buyerName,
      rating: rfqData.buyerRating,
      ratingValue: rfqData.buyerRating,
      address: rfqData.buyerAddress ? [rfqData.buyerAddress] : [],
    };
  }, [rfqData]);

  const preferredVendorLocationForCard = useMemo(() => {
    const details = rfqData?.preferredLocationDetails;
    if (Array.isArray(details) && details.length > 0) {
      return details
        .map((d: any) => [d?.city, d?.state, d?.country].filter(Boolean).join(', '))
        .filter(Boolean)
        .join(' | ');
    }

    const preferredLocation = rfqData?.preferredLocation;
    if (!preferredLocation) return undefined;

    if (typeof preferredLocation === 'string') {
      return preferredLocation;
    }

    if (Array.isArray(preferredLocation)) {
      return preferredLocation
        .map((location: any) => {
          if (typeof location === 'string') {
            return location;
          }
          return [location?.city, location?.state, location?.country].filter(Boolean).join(', ');
        })
        .filter(Boolean)
        .join(', ');
    }

    if (typeof preferredLocation === 'object') {
      return [preferredLocation.city, preferredLocation.state, preferredLocation.country]
        .filter(Boolean)
        .join(', ');
    }

    return undefined;
  }, [rfqData]);

  if (loading) {
    return <RfqSubmitSkeleton />;
  }

  if (error) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.inner}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            <div>Error loading RFQ details. Please try again.</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.inner}>
        <PageHeader 
          title={rfqData?.productName || "Post your Quotation"}
          onBack={handleBack}
          leftBadges={
            <>
              <Badge variant="active">Active</Badge>
              <Badge variant="default">Open RFQ</Badge>
              <Badge variant="default">For PPD</Badge>
            </>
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
            ) : null
          }
        />
        {rfqDetailsForCard && (
          <RFQDetailsCard
            rfqDetails={rfqDetailsForCard}
            attachments={attachmentsForCard}
            businessDetails={businessDetailsForCard}
            formatDate={formatDate}
            onViewProfile={handleViewProfile}
            preferredVendorLocation={preferredVendorLocationForCard}
            preferredVendorLocationDisplay="inline"
            preferredLocationDetails={rfqData?.preferredLocationDetails}
            expectedDeliveryDate={rfqData?.expectedDeliveryDate}
          />
        )}
        <Formik
          initialValues={initialValues}
          validationSchema={rfqValidationSchema}
          onSubmit={onSubmit}
          validateOnChange={true}
          validateOnBlur={true}
          enableReinitialize={true}
        >
          {({ values, errors, touched, isSubmitting, handleSubmit, submitForm, setFieldValue }) => (
            <form onSubmit={handleSubmit} className={styles.form}>
              <QuotationFormCard
                productQuotePrice={values.productQuotePrice}
                productQuotePricePlaceholder="Service Quote Price ($)*"
                onProductQuotePriceChange={(value) => setFieldValue('productQuotePrice', value)}
                estimatedPreparationTime={values.estimatedPreparationTime}
                onEstimatedPreparationTimeChange={(value) => {
                  if (value.length <= 3) {
                    setFieldValue('estimatedPreparationTime', value);
                  }
                }}
                totalEstimatedValue={values.totalEstimatedValue}
                onTotalEstimatedValueChange={(value) => setFieldValue('totalEstimatedValue', value)}
                productQuotePriceError={touched.productQuotePrice ? errors.productQuotePrice as string : undefined}
                productQuotePriceTouched={!!touched.productQuotePrice}
                estimatedPreparationTimeError={touched.estimatedPreparationTime ? errors.estimatedPreparationTime as string : undefined}
                estimatedPreparationTimeTouched={!!touched.estimatedPreparationTime}
                totalEstimatedValueError={touched.totalEstimatedValue ? errors.totalEstimatedValue as string : undefined}
                totalEstimatedValueTouched={!!touched.totalEstimatedValue}
                productSelectComponent={
                  <div className={styles.serviceSelect}>
                    <ServiceMultiSelect
                      options={activeServices.map((service: any) => ({
                        id: service.id,
                        title: service.title,
                      }))}
                      selectedIds={values.selectedServices}
                      maxSelected={1}
                      onSelect={(id) => {
                        if (values.selectedServices.includes(id)) return;
                        if (values.selectedServices.length >= 1) {
                          toast.error('You can select only 1 service');
                          return;
                        }
                        setFieldValue('selectedServices', [...values.selectedServices, id]);
                      }}
                      errorMessage={
                        touched.selectedServices && errors.selectedServices
                          ? (errors.selectedServices as string)
                          : undefined
                      }
                    />
                    <SelectedServicesList
                      services={activeServices.filter((service: any) => values.selectedServices.includes(service.id))}
                      onRemove={(id) => {
                        setFieldValue(
                          'selectedServices',
                          values.selectedServices.filter((serviceId) => serviceId !== id)
                        );
                      }}
                    />
                  </div>
                }
              />

              <RequiredMaterialsTable 
                values={values}
                errors={errors}
                onDeleteConfirmation={handleDeleteConfirmation}
              />

              {/* Address Selection Error */}
              {errors.pickupDeliveryAddress && touched.pickupDeliveryAddress && (
                <div style={{ color: '#ef4444', fontSize: '14px', marginBottom: '8px' }}>
                  {typeof errors.pickupDeliveryAddress === 'string' ? errors.pickupDeliveryAddress : ''}
                </div>
              )}

              <PickupAddressCard
                addresses={addresses}
                selectedAddressId={values.pickupDeliveryAddress}
                onAddressSelect={(address) => handleAddressSelect(address, setFieldValue)}
                onAddNewAddress={handleAddNewAddress}
                showAddAddressForm={showAddAddressForm}
                addAddressFormContent={
                  showAddAddressForm ? (
                    <div style={{ padding: '16px', borderTop: '1px solid #e5e7eb', background: '#fff', borderRadius: '8px' }}>
                      {/* Row 1: Label Name & Address Line 1 */}
                      <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                        <input
                          className={styles.inputControl}
                          placeholder="Address Line 1*"
                          ref={addressLine1Ref}
                          value={newAddress.addressLine1}
                          onChange={(e) => setNewAddress((p) => ({ ...p, addressLine1: e.target.value }))}
                          style={{ order: 2, flex: 1 }}
                        />
                        <input
                          className={styles.inputControl}
                          placeholder="Label Name (e.g. Home, Office)"
                          value={newAddress.addressLableName}
                          onChange={(e) => setNewAddress((p) => ({ ...p, addressLableName: e.target.value }))}
                          style={{ order: 1, flex: 1 }}
                        />
                      </div>
                      {/* Row 2: Address Line 2 & City */}
                      <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr', marginBottom: '10px' }}>
                        <input
                          className={styles.inputControl}
                          placeholder="Address Line 2"
                          value={newAddress.addressLine2}
                          onChange={(e) => setNewAddress((p) => ({ ...p, addressLine2: e.target.value }))}
                        />
                        <input
                          className={styles.inputControl}
                          placeholder="City*"
                          value={newAddress.city}
                          onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
                        />
                      </div>
                      {/* Row 3: State, Country*/}
                      <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr', marginBottom: '10px' }}>
                        <input
                          className={styles.inputControl}
                          placeholder="State*"
                          value={newAddress.state}
                          onChange={(e) => setNewAddress((p) => ({ ...p, state: e.target.value }))}
                        />
                        <input
                          className={styles.inputControl}
                          placeholder="Country*"
                          value={newAddress.country}
                          onChange={(e) => setNewAddress((p) => ({ ...p, country: e.target.value }))}
                        />
                      </div>
                      {/* Row 4: Contact Name & Zip code */}
                      <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr', marginBottom: '10px' }}>
                      <input
                          className={styles.inputControl}
                          placeholder="Zip / Postal Code*"
                          value={newAddress.zipCode}
                          onChange={(e) => setNewAddress((p) => ({ ...p, zipCode: e.target.value }))}
                        />
                        <input
                          className={styles.inputControl}
                          placeholder="Contact Name"
                          value={newAddress.contactName}
                          onChange={(e) => setNewAddress((p) => ({ ...p, contactName: e.target.value }))}
                        />
                      </div>
                      {/* Row 5: Email & Contact number */}
                      <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr', marginBottom: '12px', alignItems: 'center' }}>
                        <input
                          className={styles.inputControl}
                          placeholder="Email"
                          value={newAddress.email}
                          onChange={(e) => setNewAddress((p) => ({ ...p, email: e.target.value }))}
                        />
                        <input
                          className={styles.inputControl}
                          placeholder="Phone Number"
                          value={newAddress.phoneNumber}
                          onChange={(e) => setNewAddress((p) => ({ ...p, phoneNumber: e.target.value }))}
                        />
                        
                      </div>
                      {/* Buttons & Set as Default */}
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#374151', cursor: 'pointer', fontWeight: 500 }}>
                          <input
                            type="checkbox"
                            checked={newAddress.isDefault}
                            onChange={(e) => setNewAddress((p) => ({ ...p, isDefault: e.target.checked }))}
                            style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#0369a1' }}
                          />
                          Set as Default
                        </label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button
                            type="button"
                            className={styles.submitButton}
                            onClick={handleSaveAddress}
                            style={{ padding: '10px 16px' }}
                          >
                            Save Address
                          </button>
                          <button
                            type="button"
                            className={styles.cancelButton}
                            onClick={() => {
                              setShowAddAddressForm(false);
                              setNewAddress({
                                addressLine1: '',
                                addressLine2: '',
                                city: '',
                                state: '',
                                country: '',
                                zipCode: '',
                                contactName: '',
                                addressLableName: '',
                                phoneNumber: '',
                                email: '',
                                isDefault: false,
                              });
                            }}
                            style={{ padding: '10px 16px' }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : null
                }
              />

              <PackageDimensionsForm
                packages={values.packageDimensions}
                packageTypes={packageTypes}
                packageTypesLoading={packageTypesLoading}
                onChange={(index, field, value) => {
                  const updated = [...values.packageDimensions];
                  updated[index] = { ...updated[index], [field]: value };
                  setFieldValue('packageDimensions', updated);
                  if (field === 'numberOfBoxes') {
                    const totalBoxes = getTotalBoxesFromPackages(updated);
                    setFieldValue('trackerRequirement', {
                      ...values.trackerRequirement,
                      totalTrackers: totalBoxes,
                      cost: totalBoxes <= 0 ? 0 : values.trackerRequirement.cost,
                    });
                  }
                  setPackageErrors((prev) => {
                    const next = { ...prev };
                    if (next[index]) {
                      const entry = { ...next[index] };
                      delete entry[field];
                      next[index] = entry;
                    }
                    return next;
                  });
                }}
                onTypeChange={(index, packageTypeId, packageTypeName) => {
                  const selectedType = packageTypes.find((t) => t.id === packageTypeId);
                  const resetFields: Partial<Package> = {
                    packageTypeId,
                    packageTypeName,
                    dimensionUnit: '',
                    length: '',
                    width: '',
                    height: '',
                    diameter: '',
                    weightUnit: '',
                    weight: '',
                    numberOfBoxes: '',
                  };
                  if (packageTypeId && selectedType) {
                    selectedType.fields.forEach((field) => {
                      const mappedKey = (FIELD_KEY_MAP[field.key] || field.key) as keyof Package;
                      if (field.fieldType === 'dropdown' && field.options && field.options.length > 0) {
                        (resetFields as unknown as Record<keyof Package, string>)[mappedKey] = field.options[0];
                      }
                    });
                  }
                  const updated = [...values.packageDimensions];
                  updated[index] = { ...updated[index], ...resetFields };
                  setFieldValue('packageDimensions', updated);
                  setPackageErrors((prev) => ({ ...prev, [index]: {} }));
                }}
                onAdd={() => {
                  setFieldValue('packageDimensions', [
                    ...values.packageDimensions,
                    {
                      id: values.packageDimensions.length + 1,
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
                }}
                onRemove={(index) => {
                  handleDeleteConfirmation(() => {
                    const updated = values.packageDimensions.filter((_, i) => i !== index);
                    setFieldValue('packageDimensions', updated);
                    const totalBoxes = getTotalBoxesFromPackages(updated);
                    setFieldValue('trackerRequirement', {
                      ...values.trackerRequirement,
                      totalTrackers: totalBoxes,
                      cost: totalBoxes <= 0 ? 0 : values.trackerRequirement.cost,
                    });
                    setPackageErrors((prev) => {
                      const next: typeof prev = {};
                      Object.entries(prev).forEach(([k, v]) => {
                        const ki = parseInt(k);
                        if (ki < index) next[ki] = v;
                        else if (ki > index) next[ki - 1] = v;
                      });
                      return next;
                    });
                  });
                }}
                packageErrors={packageErrors}
                error={
                  touched.packageDimensions && errors.packageDimensions
                    ? typeof errors.packageDimensions === 'string'
                      ? errors.packageDimensions
                      : 'Package dimensions are required'
                    : undefined
                }
              />

              {rfqData?.integrityTracker !== 'No' && rfqData?.integrityTracker !== false && (
                <TrackerRequirementCard
                  requiredTrackersOn={values.trackerRequirement.perBox === 'Per Box' ? 'per_box' : 'per_pallet'}
                  onRequiredTrackersOnChange={(value) => {
                    setFieldValue('trackerRequirement', {
                      ...values.trackerRequirement,
                      perBox: value === 'per_box' ? 'Per Box' : 'Per Pallet',
                    });
                  }}
                  totalTrackersRequired={values.trackerRequirement.totalTrackers.toString()}
                  onTotalTrackersRequiredChange={(value) => {
                    const trackerValue = parseInt(value) || 0;
                    setFieldValue('trackerRequirement', {
                      ...values.trackerRequirement,
                      totalTrackers: trackerValue,
                      // Reset cost to 0 if tracker value is 0 or empty
                      cost: trackerValue <= 0 ? 0 : values.trackerRequirement.cost,
                    });
                  }}
                  trackerCost={values.trackerRequirement.cost.toString()}
                  integrityTrackerRequired={rfqData?.integrityTracker !== false}
                  trackerDetailsError={touched.trackerRequirement && errors.trackerRequirement ? (typeof errors.trackerRequirement === 'string' ? errors.trackerRequirement : undefined) : undefined}
                  onGetTotalCost={async (trackerRequired: number) => {
                    try {
                      // Only call API if trackerRequired is a valid number
                      if (!trackerRequired || trackerRequired <= 0) {
                        setFieldValue('trackerRequirement', {
                          ...values.trackerRequirement,
                          cost: 0,
                        });
                        return;
                      }

                      const { data } = await getTotalCostMutation({
                        variables: {
                          input: {
                            trackerRequired: trackerRequired,
                          },
                        },
                      });

                      if (data?.getTotalCost?.success && data?.getTotalCost?.data) {
                        const totalCost = data.getTotalCost.data.totalTrackerCost || data.getTotalCost.data.trackerFee || 0;
                        // Update the cost in the form
                        setFieldValue('trackerRequirement', {
                          ...values.trackerRequirement,
                          cost: totalCost,
                        });
                      } else {
                        console.error('Failed to get total cost:', data?.getTotalCost?.message);
                        const errorMsg = data?.getTotalCost?.errors?.[0]
                          || data?.getTotalCost?.message
                          || 'Failed to get tracker cost';
                        toast.error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
                      }
                    } catch (error: any) {
                      console.error('Error getting total cost:', error);
                      const errorMsg = typeof error?.message === 'string'
                        ? error.message
                        : error?.networkError?.message
                          || error?.graphQLErrors?.[0]?.message
                          || 'Failed to get tracker cost';
                      toast.error(errorMsg);
                    }
                  }}
                />
              )}

              <AdditionalNotesCard
                notes={values.additionalNotes}
                onNotesChange={(value) => setFieldValue('additionalNotes', value)}
                documents={values.supportingDocs.map((doc) => ({
                  id: doc.id,
                  name: doc.name,
                  file: doc.file,
                }))}
                onAddDocument={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*,.pdf,.doc,.docx';
                  input.onchange = (e: any) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const newDoc = {
                        id: `doc-${Date.now()}`,
                        name: file.name,
                        file: file,
                      };
                      setFieldValue('supportingDocs', [...values.supportingDocs, newDoc]);
                    }
                  };
                  input.click();
                }}
                onRemoveDocument={(id) => {
                  setFieldValue('supportingDocs', values.supportingDocs.filter((doc) => doc.id !== id));
                }}
                notesError={touched.additionalNotes && errors.additionalNotes ? (typeof errors.additionalNotes === 'string' ? errors.additionalNotes : undefined) : undefined}
                notesTouched={!!touched.additionalNotes}
              />

              {/* Submit Buttons */}
              <div className={styles.footerButtons}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    id="furtherNegotiation"
                    name="furtherNegotiation"
                    type="checkbox"
                    checked={values.furtherNegotiation}
                    onChange={(e) => setFieldValue('furtherNegotiation', e.target.checked)}
                  />
                  <label htmlFor="furtherNegotiation" style={{ margin: 0, color: '#111827' }}>
                    Further Negotiation Possible
                  </label>
                </div>
                <div>
                <button 
                  type="button" 
                  className={styles.cancelButton}
                  onClick={handleBack}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={styles.submitButton}
                  disabled={isSubmitting || submitLoading || updateLoading}
                  onClick={() => {
                    validatePackagesDimensions(values.packageDimensions);
                    submitForm();
                  }}
                >
                  {isSubmitting || submitLoading || updateLoading 
                    ? (isUpdateMode ? 'Updating...' : 'Submitting...') 
                    : (isUpdateMode ? 'Update Quote' : 'Submit')}
                </button>
              </div>
              </div>
            </form>
          )}
        </Formik>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <ConfirmationModal
            title="Confirm Deletion"
            subtitle="Are you sure you want to delete this item?"
            onConfirm={confirmDelete}
            onClose={() => {
              setShowDeleteModal(false);
              setDeleteCallback(null);
            }}
          />
        )}

        {/* Buyer Profile Modal */}
        {rfqData?.buyerId && (
          <BuyerProfileModal
            isOpen={isProfileModalOpen}
            onClose={handleCloseProfileModal}
            buyerId={rfqData.buyerId}
            userType="buyer"
          />
        )}

      </div>
    </div>
  );
};

export default RfqSubmit;
