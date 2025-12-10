'use client';

import React, { useState } from 'react';
import { Formik, FormikHelpers } from 'formik';
import * as yup from 'yup';
import { useRouter } from 'next/navigation';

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
  selectedService: yup.string().required('Service selection is required'),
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
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteCallback, setDeleteCallback] = useState<(() => void) | null>(null);

  const initialValues: FormValues = {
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
      unit: 'CM', 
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

  const onSubmit = (values: FormValues, { setSubmitting }: FormikHelpers<FormValues>) => {
    console.log('Form submitted:', values);
    setTimeout(() => {
      alert('Form submitted successfully!');
      setSubmitting(false);
    }, 1000);
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.inner}>
      <RfqHeader onBack={handleBack} />
        <TopPanel />
        <Formik
          initialValues={initialValues}
          validationSchema={rfqValidationSchema}
          onSubmit={onSubmit}
          validateOnChange={true}
          validateOnBlur={true}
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
                  disabled={isSubmitting}
                  onClick={submitForm}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit'}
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