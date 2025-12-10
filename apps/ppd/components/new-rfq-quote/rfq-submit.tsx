'use client';

import React, { useState, useMemo } from 'react';
import { Formik, FormikHelpers } from 'formik';
import * as yup from 'yup';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useQuery, useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { GET_RFQ_VIEW_DETAIL, GET_USER_DATA } from '../../graphql/queries/index';
import { SEND_QUOTE_BY_PPD, UPDATE_QUOTE_BY_PPD } from '../../graphql/mutation/query/index';
import Cookies from 'js-cookie';

// Components
import RfqHeader from './components/RfqHeader';
import QuoteDetailsSection from './components/QuoteDetailsSection';
import RequiredMaterialsTable from './components/RequiredMaterialsTable';
import AddressSelection from './components/AddressSelection';
import PackageDimensionsTable from './components/PackageDimensionsTable';
import TrackerRequirement from './components/TrackerRequirement';
import AdditionalNotes from './components/AdditionalNotes';
import ConfirmationModal from './components/ConfirmationModal';
import TopPanel from './components/TopPanel';

// Styles
import styles from './rfq-quote.module.css';

// Validation Schema
const rfqValidationSchema = yup.object({
  productQuotePrice: yup.number().required('Product Quote Price is required').positive('Must be positive'),
  estimatedPreparationTime: yup.number().required('Estimated Preparation Time is required').positive('Must be positive'),
  totalEstimatedValue: yup.number().required('Total Estimated Value is required').positive('Must be positive'),
  requiredMaterials: yup.array().of(
    yup.object({
      materialName: yup.string().required('Material name is required'),
      unitType: yup.string().required('Unit type is required').notOneOf(['Select'], 'Please select a unit type'),
      quantity: yup.number().required('Quantity is required').positive('Must be positive'),
      provider: yup.string().required('Provider is required').notOneOf(['Select'], 'Please select a provider'),
      mandatory: yup.string().required('Mandatory field is required').notOneOf(['Select'], 'Please select an option'),
    })
  ).min(1, 'At least one material is required'),
  pickupDeliveryAddress: yup.string().required('Pickup/Delivery Address is required'),
  packageDimensions: yup.array().of(
    yup.object({
      length: yup.number().required('Length is required').positive('Must be positive'),
      width: yup.number().required('Width is required').positive('Must be positive'),
      height: yup.number().required('Height is required').positive('Must be positive'),
      unit: yup.string().required('Unit is required'),
      weight: yup.number().required('Weight is required').positive('Must be positive'),
      noOfBoxes: yup.number().required('Number of boxes is required').positive('Must be positive').integer('Must be a whole number'),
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
  mandatory: string;
}

interface PackageDimension {
  length: string;
  width: string;
  height: string;
  unit: string;
  weight: string;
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
  selectedService: string;
  requiredMaterials: Material[];
  pickupDeliveryAddress: string;
  packageDimensions: PackageDimension[];
  trackerRequirement: TrackerRequirement;
  additionalNotes: string;
  furtherNegotiation: boolean;
  supportingDocs: { id: string; name: string; file?: File }[];
}

const RfqSubmit = () => {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const rfqId = params?.id as string;
  const isUpdateMode = searchParams?.get('mode') === 'update';
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteCallback, setDeleteCallback] = useState<(() => void) | null>(null);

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
  const userId = Cookies.get('userId');

  // Fetch user data to get addresses
  const { data: userData } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId || '',
    },
    skip: !userId,
  });

  // Mutations for sending/updating quote
  const [sendQuotation, { loading: submitLoading }] = useMutation(SEND_QUOTE_BY_PPD);
  const [updateQuotation, { loading: updateLoading }] = useMutation(UPDATE_QUOTE_BY_PPD);

  // Get initial values - populate from API if in update mode
  const initialValues: FormValues = useMemo(() => {
    if (isUpdateMode && rfqData) {
      return {
        productQuotePrice: rfqData.productQuotePrice?.toString() || '',
        estimatedPreparationTime: rfqData.estimatedDeliveryTime?.[0]?.toString() || rfqData.estimateTime?.toString() || '',
        totalEstimatedValue: rfqData.totalEstimatedValue?.toString() || rfqData.overallPrice?.toString() || '',
        selectedService: '',
        requiredMaterials: rfqData.additionalRequiredProduct?.length > 0
          ? rfqData.additionalRequiredProduct.map((material: any) => ({
              materialName: material.name || '',
              unitType: material.unit || 'Select',
              quantity: material.quantity?.toString() || '',
              provider: material.provider || 'Select',
              mandatory: material.mandatory === true || material.mandatory === 'true' ? 'true' : 'false',
            }))
          : [{ 
              materialName: '', 
              unitType: 'Select', 
              quantity: '', 
              provider: 'Select',
              mandatory: 'Select'
            }],
        pickupDeliveryAddress: rfqData?.pickUpAddress ? 'rfq-pickup-addr' : '',
        packageDimensions: rfqData.packageDimensions?.length > 0
          ? rfqData.packageDimensions.map((pkg: any) => ({
              length: pkg.length?.toString() || '',
              width: pkg.width?.toString() || '',
              height: pkg.height?.toString() || '',
              unit: pkg.measurementUnit || pkg.unit || 'meters',
              weight: pkg.weight?.toString() || '',
              noOfBoxes: pkg.boxCount?.toString() || '',
            }))
          : [{ 
              length: '', 
              width: '', 
              height: '', 
              unit: 'meters', 
              weight: '', 
              noOfBoxes: '' 
            }],
        trackerRequirement: {
          requiredTrackers: rfqData.integrityTracker ? 20 : 0,
          perBox: 'Per Box',
          totalTrackers: rfqData.integrityTracker ? 20 : 0,
          cost: rfqData.integrityTracker ? 2000 : 0,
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
    selectedService: '',
    requiredMaterials: [{ 
      materialName: '', 
      unitType: 'Select', 
      quantity: '', 
      provider: 'Select',
      mandatory: 'Select'
    }],
    pickupDeliveryAddress: '',
    packageDimensions: [{ 
      length: '', 
      width: '', 
      height: '', 
      unit: 'meters', 
      weight: '', 
      noOfBoxes: '' 
    }],
    trackerRequirement: {
      requiredTrackers: 20,
      perBox: 'Per Box',
      totalTrackers: 20,
      cost: 2000,
    },
    additionalNotes: '',
    furtherNegotiation: false,
    supportingDocs: [],
    };
  }, [isUpdateMode, rfqData]);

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
      
      // Map form values to API input structure
      const input: any = {
        openRFQPPDId: rfqId,
        productQuotePrice: values.productQuotePrice ? parseFloat(values.productQuotePrice) : null,
        totalEstimatedValue: values.totalEstimatedValue ? parseFloat(values.totalEstimatedValue) : null,
        overallPrice: values.totalEstimatedValue ? parseFloat(values.totalEstimatedValue) : null,
        estimatedDeliveryTime: values.estimatedPreparationTime ? [parseInt(values.estimatedPreparationTime)] : null,
        furtherNegotiationPossible: values.furtherNegotiation,
        additionalNotes: values.additionalNotes || null,
        
        // Map required materials
        additionalRequiredProduct: values.requiredMaterials
          .filter((material) => material.materialName && material.unitType !== 'Select')
          .map((material) => ({
            name: material.materialName || null,
            unit: material.unitType !== 'Select' ? material.unitType : null,
            quantity: material.quantity ? parseFloat(material.quantity) : null,
            provider: material.provider !== 'Select' ? material.provider : null,
            mandatory: material.mandatory !== 'Select' ? material.mandatory === 'true' : null,
            productId: null,
            HSNCode: null,
            image: null,
            price: null,
          })),
        
        // Map package dimensions
        packageDimensions: values.packageDimensions
          .filter((pkg) => pkg.length && pkg.width && pkg.height)
          .map((pkg) => ({
            length: pkg.length ? parseFloat(pkg.length) : null,
            width: pkg.width ? parseFloat(pkg.width) : null,
            height: pkg.height ? parseFloat(pkg.height) : null,
            unit: pkg.unit || null,
            measurementUnit: pkg.unit || null,
            weight: pkg.weight ? parseFloat(pkg.weight) : null,
            boxCount: pkg.noOfBoxes ? parseInt(pkg.noOfBoxes) : null,
          })),
        
        // Address fields - will be populated from selected address
        pickupAddress: null,
        materialsDeliveryAddress: null,
      };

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
          additionalRequiredProduct: values.requiredMaterials
            .filter((material) => material.materialName && material.unitType !== 'Select')
            .map((material) => ({
              name: material.materialName || null,
              unit: material.unitType !== 'Select' ? material.unitType : null,
              quantity: material.quantity ? parseFloat(material.quantity) : null,
              provider: material.provider !== 'Select' ? material.provider : null,
              mandatory: material.mandatory !== 'Select' ? material.mandatory === 'true' : null,
            })),
          packageDimensions: values.packageDimensions
            .filter((pkg) => pkg.length && pkg.width && pkg.height)
            .map((pkg) => ({
              length: pkg.length ? parseFloat(pkg.length) : null,
              width: pkg.width ? parseFloat(pkg.width) : null,
              height: pkg.height ? parseFloat(pkg.height) : null,
              unit: pkg.unit || null,
              measurementUnit: pkg.unit || null,
              weight: pkg.weight ? parseFloat(pkg.weight) : null,
              boxCount: pkg.noOfBoxes ? parseInt(pkg.noOfBoxes) : null,
            })),
        };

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

        const { data: result } = await updateQuotation({
          variables: {
            input: updateInput,
          },
        });

        if (result?.updateQuotation?.success) {
          toast.success(result.updateQuotation.message || 'Quote updated successfully!');
          router.push(`/app/onGoing-rfq-view-quote/${rfqId}`);
        } else {
          toast.error(result?.updateQuotation?.message || 'Failed to update quote');
        }
      } else {
        const { data: result } = await sendQuotation({
          variables: {
            input,
          },
        });

        if (result?.sendQuotation?.success) {
          toast.success(result.sendQuotation.message || 'Quote submitted successfully!');
          router.push(`/app/onGoing-rfq-view-quote/${rfqId}`);
        } else {
          toast.error(result?.sendQuotation?.message || 'Failed to submit quote');
        }
      }
    } catch (error: any) {
      console.error('Error submitting quote:', error);
      toast.error(error.message || 'Failed to submit quote. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.inner}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            <div>Loading...</div>
          </div>
        </div>
      </div>
    );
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
      <RfqHeader onBack={handleBack} />
        <TopPanel rfqData={rfqData} />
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
              <QuoteDetailsSection 
                values={values}
                errors={errors}
                touched={touched}
              />

              <RequiredMaterialsTable 
                values={values}
                errors={errors}
                onDeleteConfirmation={handleDeleteConfirmation}
              />

              <AddressSelection 
                values={values}
                errors={errors}
                touched={touched}
                setFieldValue={setFieldValue}
                rfqData={rfqData}
              />

              <PackageDimensionsTable 
                values={values}
                onDeleteConfirmation={handleDeleteConfirmation}
              />

              <TrackerRequirement values={values} />

              <AdditionalNotes 
                values={values}
                errors={errors}
                touched={touched}
                setFieldValue={setFieldValue}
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
                  onClick={submitForm}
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
            onClose={() => setShowDeleteModal(false)}
          />
        )}
      </div>
    </div>
  );
};

export default RfqSubmit;