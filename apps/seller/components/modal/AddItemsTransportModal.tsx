'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuery, useMutation } from '@apollo/client';
import { X, Thermometer, Droplets } from 'lucide-react';
import moment from 'moment';
import toast from 'react-hot-toast';
import { GET_MATCHING_BOXES_FOR_TRANSX_RFQ, ASSIGN_BOXES_TO_TRANSX_RFQ } from 'apps/seller/graphql/queries/order';
import styles from './AddItemsTransportModal.module.css';

export interface PackageItem {
  unit?: string;
  transxId?: string;
  length?: number;
  width?: number;
  weight?: number;
  isDeliveredToBuyer?: boolean;
  packageName: string;
  measurementUnit?: string;
  height?: number;
  boxCount?: number;
}

interface AddItemsTransportModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId?: string;
  refetchOrder?:any;
  rfqId?: string;
  packages?: PackageItem[]; // Keep for backward compatibility
  items?: any[]; // Keep for backward compatibility
  onConfirm?: (selectedBoxes: string[]) => void;
}

const AddItemsTransportModal: React.FC<AddItemsTransportModalProps> = ({
  isOpen,
  onClose,
  orderId,
  rfqId,
  refetchOrder,
  packages = [],
  items = [],
  onConfirm,
}) => {
  const [mounted, setMounted] = useState(false);
  const [selectedBoxes, setSelectedBoxes] = useState<Set<string>>(new Set());

  // Fetch matching boxes using the API
  const { data: boxesData, loading: boxesLoading, refetch: refetchBoxes } = useQuery(
    GET_MATCHING_BOXES_FOR_TRANSX_RFQ,
    {
      variables: {
        orderId: orderId || null,
        rfqId: rfqId || null,
      },
      skip: !isOpen || !orderId || !rfqId,
      fetchPolicy: 'network-only',
    }
  );

  const [assignBoxes, { loading: assigningBoxes }] = useMutation(ASSIGN_BOXES_TO_TRANSX_RFQ);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      // Clear selection when modal opens - user will select boxes themselves
      setSelectedBoxes(new Set());
      // Refetch boxes when modal opens
      if (orderId && rfqId) {
        refetchBoxes();
      }
    }
  }, [isOpen, orderId, rfqId, refetchBoxes]);

  const handleCheckboxChange = (box: string) => {
    setSelectedBoxes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(box)) {
        newSet.delete(box);
      } else {
        newSet.add(box);
      }
      return newSet;
    });
  };

  const handleConfirm = async () => {
    if (selectedBoxes.size === 0) {
      toast.error('Please select at least one box');
      return;
    }

    // If orderId and rfqId are provided, use the API mutation
    if (orderId && rfqId) {
      try {
        const { data } = await assignBoxes({
          variables: {
            input: {
              orderId: orderId,
              rfqId: rfqId,
              packageNames: Array.from(selectedBoxes),
            },
          },
        });

        if (data?.assignBoxesToTransxRFQ?.success) {
          toast.success(
            data.assignBoxesToTransxRFQ.message || 
            `${data.assignBoxesToTransxRFQ.assignedCount || selectedBoxes.size} box(es) assigned successfully`
          );
          if (onConfirm) {
            onConfirm(Array.from(selectedBoxes));
          }
          onClose();
          // Refetch boxes to update the list
          refetchOrder();
          refetchBoxes();
        } else {
          toast.error(data?.assignBoxesToTransxRFQ?.message || 'Failed to assign boxes');
        }
      } catch (error: any) {
        console.error('Error assigning boxes:', error);
        toast.error(error?.message || 'Failed to assign boxes');
      }
    } else {
      // Fallback to old behavior if no orderId/rfqId
      if (onConfirm) {
        onConfirm(Array.from(selectedBoxes));
      }
      onClose();
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '--';
    try {
      return moment(dateString).format('h:mm:ss A D MMM YYYY');
    } catch {
      return '--';
    }
  };

  if (!mounted || !isOpen) return null;

  const apiPackages = boxesData?.getMatchingBoxesForTransxRFQ?.requiredPackages || [];
  const hasApiData = orderId && rfqId;

  const getPackageDimensions = (pkg: any) => {
    switch (pkg.packageType) {
      case 'Box': {
        const d = pkg.boxDimensions;
        return d
          ? { dimensions: `${d.length} × ${d.width} × ${d.height} ${d.dimensionUnit?.toLowerCase() || 'cm'}`, weight: `${d.weightPerBox} ${d.weightUnit?.toLowerCase() || 'kg'}` }
          : { dimensions: '--', weight: '--' };
      }
      case 'Bag': {
        const d = pkg.bagDimensions;
        return d
          ? { dimensions: '--', weight: `${d.weightPerBag} ${d.weightUnit?.toLowerCase() || 'kg'}` }
          : { dimensions: '--', weight: '--' };
      }
      case 'Barrel': {
        const d = pkg.barrelDimensions;
        return d
          ? { dimensions: `${d.diameter} × ${d.diameter} × ${d.height} ${d.dimensionUnit?.toLowerCase() || 'cm'}`, weight: `${d.weightPerBarrel} ${d.weightUnit?.toLowerCase() || 'kg'}` }
          : { dimensions: '--', weight: '--' };
      }
      case 'Container': {
        const d = pkg.containerDimensions;
        return d
          ? { dimensions: `${d.length} × ${d.width} × ${d.height} ${d.dimensionUnit?.toLowerCase() || 'cm'}`, weight: `${d.weightPerContainer} ${d.weightUnit?.toLowerCase() || 'kg'}` }
          : { dimensions: '--', weight: '--' };
      }
      default:
        return { dimensions: '--', weight: '--' };
    }
  };
  
  const selectedCount = selectedBoxes.size;
  const isLoading = boxesLoading || assigningBoxes;
  const apiMessage = boxesData?.getMatchingBoxesForTransxRFQ?.message;

  return createPortal(
    <div
      className={styles.modalOverlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>Add Items with this transport</h3>
          <button className={styles.closeButton} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.modalBody}>
          {isLoading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#667085' }}>
              Loading packages...
            </div>
          ) : hasApiData && apiPackages.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#667085' }}>
              {apiMessage || 'No packages available'}
            </div>
          ) : !hasApiData && packages.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#667085' }}>
              No packages available
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Package</th>
                    <th>Transx ID</th>
                    <th>Dimensions</th>
                    <th>Weight</th>
                    <th>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {hasApiData
                    ? apiPackages.map((pkg: any, index: number) => {
                        const { dimensions, weight } = getPackageDimensions(pkg);
                        return (
                          <tr key={index} className={styles.tableRow}>
                            <td className={styles.boxCell}>
                              <label className={styles.checkboxLabel}>
                                <input
                                  type="checkbox"
                                  checked={selectedBoxes.has(pkg.packageName)}
                                  onChange={() => handleCheckboxChange(pkg.packageName)}
                                  className={styles.checkbox}
                                />
                                <span>{pkg.packageName}</span>
                              </label>
                            </td>
                            <td className={styles.trackerInfoCell}>
                              {pkg.transxId || '--'}
                            </td>
                            <td className={styles.temperatureCell}>
                              <div className={styles.temperatureData}>
                                <div className={styles.tempItem}>
                                  <span>{dimensions}</span>
                                </div>
                              </div>
                            </td>
                            <td className={styles.lastUpdateCell}>{weight}</td>
                            <td className={styles.statusCell}>
                              <span className={`${styles.statusBadge} ${styles.statusActive}`}>
                                {pkg.packageType || '--'}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    : packages.map((pkg, index) => (
                        <tr key={index} className={styles.tableRow}>
                          <td className={styles.boxCell}>
                            <label className={styles.checkboxLabel}>
                              <input
                                type="checkbox"
                                checked={selectedBoxes.has(pkg.packageName)}
                                onChange={() => handleCheckboxChange(pkg.packageName)}
                                className={styles.checkbox}
                              />
                              <span>{pkg.packageName}</span>
                            </label>
                          </td>
                          <td className={styles.trackerInfoCell}>
                            {pkg.transxId || '--'}
                          </td>
                          <td className={styles.temperatureCell}>
                            <div className={styles.temperatureData}>
                              <div className={styles.tempItem}>
                                <span>
                                  {pkg.length} × {pkg.width} × {pkg.height} {pkg.measurementUnit || 'cm'}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className={styles.lastUpdateCell}>
                            {pkg.weight} {pkg.unit || 'kg'}
                          </td>
                          <td className={styles.statusCell}>
                            <span
                              className={`${styles.statusBadge} ${
                                !pkg.isDeliveredToBuyer
                                  ? styles.statusActive
                                  : styles.statusNotFound
                              }`}
                            >
                              {pkg.isDeliveredToBuyer ? 'Delivered' : 'Active'}
                            </span>
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button
            className={styles.confirmButton}
            onClick={handleConfirm}
            disabled={selectedCount === 0 || isLoading}
          >
            {isLoading 
              ? 'Processing...' 
              : `${selectedCount} Box${selectedCount !== 1 ? 'es' : ''} Selected`}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default AddItemsTransportModal;

