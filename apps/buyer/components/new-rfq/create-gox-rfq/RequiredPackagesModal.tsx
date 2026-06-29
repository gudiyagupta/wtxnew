'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { RequiredPackageData } from './RequiredPackageItem';
import { useOrderPackageAssignments, convertToPackageFormData, RequiredPackagesResponse } from './requiredPackagesData';
import RequiredPackageItem from './RequiredPackageItem';
import styles from './RequiredPackagesModal.module.css';

interface Package {
  id: number;
  packageTypeName?: string;
  dimensionUnit: string;
  length: string;
  width: string;
  height: string;
  diameter?: string;
  weightUnit: string;
  weight: string;
  numberOfBoxes: string;
}

interface RequiredPackagesModalProps {
  open: boolean;
  onClose: () => void;
  poId: string | null;
  currentPackages: Package[];
  onSelectPackages: (packageData: {
    packageTypeName: string;
    dimensionUnit: string;
    length: string;
    width: string;
    height: string;
    diameter: string;
    weightUnit: string;
    weight: string;
    numberOfBoxes: string;
  }[]) => void;
}

const RequiredPackagesModal: React.FC<RequiredPackagesModalProps> = ({
  open,
  onClose,
  poId,
  currentPackages,
  onSelectPackages,
}) => {
  const [portalRoot, setPortalRoot] = useState<HTMLDivElement | null>(null);
  const [data, setData] = useState<RequiredPackagesResponse['data'] | null>(null);
  // Track which packages have been selected in this session (persisted until modal closes)
  // Also includes packages that were pre-existing in currentPackages
  const [usedPackageIds, setUsedPackageIds] = useState<Set<string>>(new Set());
  // Track which packages are checked (selected via checkbox) but not yet submitted
  const [checkedPackageIds, setCheckedPackageIds] = useState<Set<string>>(new Set());
  // Track packages that were matched from currentPackages (already added, pre-checked)
  const [preMatchedPackageIds, setPreMatchedPackageIds] = useState<Set<string>>(new Set());

  // Use Apollo Client hook for GraphQL query
  const { data: apiData, loading, error } = useOrderPackageAssignments(poId);

  // Reset used and checked packages when modal opens (fresh session)
  useEffect(() => {
    if (open) {
      setUsedPackageIds(new Set());
      setCheckedPackageIds(new Set());
      setPreMatchedPackageIds(new Set());
    }
  }, [open]);

  // Sync API data to local state when it changes
  useEffect(() => {
    if (apiData?.data && apiData.data !== data) {
      setData(apiData.data);
    }
  }, [apiData?.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // When data loads, initialize usedPackageIds by matching with currentPackages
  useEffect(() => {
    if (!data?.packagesLeftToAssign) return;

    // Start with currently tracked pre-matched packages
    const existingMatches = new Set<string>(preMatchedPackageIds);

    // Only add new matches if currentPackages is provided
    if (currentPackages.length > 0) {
      data.packagesLeftToAssign.forEach((pkg) => {
        if (existingMatches.has(pkg.id)) return;

        const matchExists = currentPackages.some((formPkg) => {
          // A form package without a type cannot match any required package
          if (!formPkg.packageTypeName ||
              formPkg.packageTypeName.toLowerCase() !== (pkg.packageType ?? '').toLowerCase()) {
            return false;
          }
          const weightMatch =
            String(formPkg.weight) === String(pkg.weight) &&
            String(formPkg.weightUnit).toLowerCase() === String(pkg.weightUnit).toLowerCase();
          if (pkg.packageType === 'Bag') {
            return weightMatch && String(formPkg.numberOfBoxes) === String(pkg.boxCount);
          }
          if (pkg.packageType === 'Barrel') {
            return (
              weightMatch &&
              String(formPkg.diameter ?? '') === String(pkg.length) &&
              String(formPkg.height) === String(pkg.height) &&
              String(formPkg.dimensionUnit).toLowerCase() === String(pkg.dimensionUnit).toLowerCase()
            );
          }
          return (
            weightMatch &&
            String(formPkg.length) === String(pkg.length) &&
            String(formPkg.width) === String(pkg.width) &&
            String(formPkg.height) === String(pkg.height) &&
            String(formPkg.dimensionUnit).toLowerCase() === String(pkg.dimensionUnit).toLowerCase()
          );
        });
        if (matchExists) {
          existingMatches.add(pkg.id);
        }
      });
    }

    if (existingMatches.size > preMatchedPackageIds.size) {
      setPreMatchedPackageIds(existingMatches);
      setUsedPackageIds(prev => {
        const next = new Set(prev);
        existingMatches.forEach(id => next.add(id));
        return next;
      });
      setCheckedPackageIds(prev => {
        const next = new Set(prev);
        existingMatches.forEach(id => next.add(id));
        return next;
      });
    }
  }, [data, currentPackages, preMatchedPackageIds]);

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
    // Don't allow toggling off packages that are pre-matched (they stay checked)
    if (preMatchedPackageIds.has(pkg.id)) {
      return;
    }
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
    // Only add packages that are checked but NOT already pre-matched (already added to form)
    const newCheckedIds = [...checkedPackageIds].filter(id => !preMatchedPackageIds.has(id));

    if (newCheckedIds.length === 0) {
      // No new packages to add, just close
      onClose();
      return;
    }
    // Get the packages that are newly checked (not pre-matched)
    const pkgsToAdd = (data?.packagesLeftToAssign || []).filter(pkg => newCheckedIds.includes(pkg.id));
    // Convert to form data array
    const packagesFormData = pkgsToAdd.map(pkg => convertToPackageFormData(pkg));
    // Update usedPackageIds with all new IDs at once
    setUsedPackageIds(prev => {
      const next = new Set(prev);
      pkgsToAdd.forEach(pkg => next.add(pkg.id));
      return next;
    });
    // Also update preMatchedPackageIds so these packages are tracked
    setPreMatchedPackageIds(prev => {
      const next = new Set(prev);
      pkgsToAdd.forEach(pkg => next.add(pkg.id));
      return next;
    });
    // Submit all packages as an array at once
    onSelectPackages(packagesFormData);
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
                        isUsed={usedPackageIds.has(pkg.id)}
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
            Add Selected Packages ({[...checkedPackageIds].filter(id => !preMatchedPackageIds.has(id)).length})
          </button>
        </footer>
      </div>
    </div>
  );

  return createPortal(modalContent, portalRoot);
};

export default RequiredPackagesModal;
