'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { RequiredPackageData } from './RequiredPackageItem';
import { useOrderPackageAssignments, convertToPackageFormData, RequiredPackagesResponse } from './requiredPackagesData';
import RequiredPackageItem from './RequiredPackageItem';
import styles from './RequiredPackagesModal.module.css';

interface Package {
  id: number;
  dimensionUnit: string;
  length: string;
  width: string;
  height: string;
  weightUnit: string;
  weight: string;
  numberOfBoxes: string;
}

interface RequiredPackagesModalProps {
  open: boolean;
  onClose: () => void;
  poId: string | null;
  currentPackages: Package[];
  onSelectPackage: (packageData: {
    dimensionUnit: string;
    length: string;
    width: string;
    height: string;
    weightUnit: string;
    weight: string;
    numberOfBoxes: string;
  }) => void;
}

const RequiredPackagesModal: React.FC<RequiredPackagesModalProps> = ({
  open,
  onClose,
  poId,
  currentPackages,
  onSelectPackage,
}) => {
  const [portalRoot, setPortalRoot] = useState<HTMLDivElement | null>(null);
  const [data, setData] = useState<RequiredPackagesResponse['data'] | null>(null);
  // Track which packages have been selected in this session (persisted until modal closes)
  // Also includes packages that were pre-existing in currentPackages
  const [usedPackageIds, setUsedPackageIds] = useState<Set<string>>(new Set());
  // Track which packages are checked (selected via checkbox) but not yet submitted
  const [checkedPackageIds, setCheckedPackageIds] = useState<Set<string>>(new Set());

  // Use Apollo Client hook for GraphQL query
  const { data: apiData, loading, error } = useOrderPackageAssignments(poId);

  // Reset used and checked packages when modal opens (fresh session)
  useEffect(() => {
    if (open) {
      setUsedPackageIds(new Set());
      setCheckedPackageIds(new Set());
    }
  }, [open]);

  // Sync API data to local state when it changes
  useEffect(() => {
    if (apiData?.data) {
      setData(apiData.data);
    }
  }, [apiData]);

  // When data loads, initialize usedPackageIds by matching with currentPackages
  useEffect(() => {
    if (data && data.packagesLeftToAssign && currentPackages.length > 0) {
      const existingPackageIds = new Set<string>();
      data.packagesLeftToAssign.forEach((pkg) => {
        // Check if this package matches any existing form package by dimensions
        const matchExists = currentPackages.some(
          (formPkg) =>
            formPkg.length === pkg.length &&
            formPkg.width === pkg.width &&
            formPkg.height === pkg.height &&
            formPkg.dimensionUnit === pkg.dimensionUnit &&
            formPkg.weight === pkg.weight &&
            formPkg.weightUnit === pkg.weightUnit
        );
        if (matchExists) {
          existingPackageIds.add(pkg.id);
        }
      });
      setUsedPackageIds(existingPackageIds);
    }
  }, [data, currentPackages]);

  useEffect(() => {
    let root = document.querySelector(
      '[data-required-packages-modal-root="true"]'
    ) as HTMLDivElement | null;

    if (!root) {
      root = document.createElement('div');
      root.setAttribute('data-required-packages-modal-root', 'true');
      document.body.appendChild(root);
    }

    setPortalRoot(root);
  }, []);

  useEffect(() => {
    if (!open) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [open]);

  // Get available packages (not yet used/submitted in this session)
  const availablePackages = data?.packagesLeftToAssign.filter(pkg => !usedPackageIds.has(pkg.id)) || [];

  // Get packages that were submitted in this session (shown as disabled)
  const selectedPackages = data?.packagesLeftToAssign.filter(pkg => usedPackageIds.has(pkg.id)) || [];

  // Toggle checkbox selection for a package
  const handlePackageToggle = (pkg: RequiredPackageData) => {
    setCheckedPackageIds(prev => {
      const next = new Set(prev);
      if (next.has(pkg.id)) {
        next.delete(pkg.id);
      } else {
        next.add(pkg.id);
      }
      return next;
    });
  };

  // Submit all checked packages when button is clicked
  const handleAddSelected = () => {
    if (checkedPackageIds.size === 0) {
      onClose();
      return;
    }
    const pkgsToAdd = availablePackages.filter(pkg => checkedPackageIds.has(pkg.id));
    pkgsToAdd.forEach(pkg => {
      setUsedPackageIds(prev => new Set([...prev, pkg.id]));
      const packageFormData = convertToPackageFormData(pkg);
      onSelectPackage(packageFormData);
    });
    setCheckedPackageIds(new Set());
    onClose();
  };

  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  if (!portalRoot || !open) {
    return null;
  }

  const modalContent = (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Required Packages"
      onClick={handleOverlayClick}
    >
      <div className={styles.modal}>
        <button
          type="button"
          className={styles.closeButton}
          aria-label="Close"
          onClick={onClose}
        >
          <span aria-hidden="true">&times;</span>
        </button>

        <header className={styles.header}>
          <h2 className={styles.title}>Required Packages</h2>
          {data && (
            <div className={styles.projectInfo}>
              <span className={styles.projectName}>{data.projectName}</span>
              <span className={styles.poId}>[PO ID: {data.poId}]</span>
            </div>
          )}
        </header>

        <div className={styles.content}>
          {loading && (
            <div className={styles.loading}>
              <div className={styles.spinner}></div>
              <span>Loading packages...</span>
            </div>
          )}

          {error && (
            <div className={styles.error}>
              <i className="bi bi-exclamation-triangle"></i>
              <span>{error?.message || 'An error occurred'}</span>
            </div>
          )}

          {!loading && !error && data && (
            <>
              {availablePackages.length > 0 && (
                <div className={styles.section}>
                  <h3 className={styles.sectionTitle}>
                    <i className="bi bi-box-seam"></i>
                    Packages left to assign ({data.unassignedCount > 0 ? data.unassignedCount : availablePackages.length})
                  </h3>
                  <div className={styles.packageList}>
                    {availablePackages.map((pkg) => (
                      <RequiredPackageItem
                        key={pkg.id}
                        package={pkg}
                        onClick={handlePackageToggle}
                        isUsed={false}
                        isAssigned={false}
                        isChecked={checkedPackageIds.has(pkg.id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {selectedPackages.length > 0 && (
                <>
                  {availablePackages.length > 0 && <div className={styles.divider}></div>}
                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>
                      <i className="bi bi-check-circle"></i>
                      Packages added to form
                    </h3>
                    <div className={styles.packageList}>
                      {selectedPackages.map((pkg) => (
                        <RequiredPackageItem
                          key={pkg.id}
                          package={pkg}
                          onClick={() => {}}
                          isUsed={true}
                          isAssigned={false}
                          isChecked={false}
                        />
                      ))}
                    </div>
                    <p className={styles.hint}>
                      These packages have been added
                    </p>
                  </div>
                </>
              )}

              {data.packagesLeftToAssign.length > 0 &&
                data.packagesAlreadyAssigned.length > 0 && (
                  <div className={styles.divider}></div>
                )}

              {data.packagesAlreadyAssigned.length > 0 && (
                <div className={styles.section}>
                  <h3 className={styles.sectionTitle}>
                    <i className="bi bi-archive"></i>
                    Packages already assigned on this order
                  </h3>
                  <div className={styles.packageList}>
                    {data.packagesAlreadyAssigned.map((pkg) => (
                      <RequiredPackageItem
                        key={pkg.id}
                        package={pkg}
                        onClick={() => {}}
                        isAssigned={true}
                        isChecked={false}
                      />
                    ))}
                  </div>
                </div>
              )}

              {data.packagesLeftToAssign.length === 0 &&
                data.packagesAlreadyAssigned.length === 0 && (
                  <div className={styles.empty}>
                    <i className="bi bi-inbox"></i>
                    <span>No packages found for this order</span>
                  </div>
                )}
            </>
          )}

          {!loading && !error && !data && !poId && (
            <div className={styles.empty}>
              <i className="bi bi-exclamation-circle"></i>
              <span>No PO ID provided</span>
            </div>
          )}
        </div>

        <footer className={styles.footer}>
          <button
            type="button"
            className={styles.doneButton}
            onClick={handleAddSelected}
          >
            Add Selected Packages ({checkedPackageIds.size})
          </button>
        </footer>
      </div>
    </div>
  );

  return createPortal(modalContent, portalRoot);
};

export default RequiredPackagesModal;
