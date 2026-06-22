import { RequiredPackageData } from './RequiredPackageItem';
import { useQuery } from '@apollo/client';
import { GET_ORDER_PACKAGE_ASSIGNMENTS } from '../../../graphql/queries/order.js';
import { useMemo } from 'react';

// API Response structure from GraphQL
export interface PackageAssignmentAPIResponse {
  success: boolean;
  message: string;
  title: string;
  assignedPackages: AssignedPackage[];
  unassignedPackages: UnassignedPackage[];
  assignedByDimension: DimensionPackage[];
  unassignedByDimension: DimensionPackage[];
  totalPackages: number;
  assignedCount: number;
  unassignedCount: number;
}

export interface AssignedPackage {
  packageName: string;
  length: number;
  width: number;
  height: number;
  weight: number;
  unit: string;
  measurementUnit: string;
  isDeliveredToBuyer: boolean;
  transxId: string;
  transxOrderId: string;
  rfqId: string;
  deliveryAddress: {
    country: string;
    zipCode: string;
    city: string;
    contactName: string | null;
    addressLine1: string;
    addressLine2: string | null;
    state: string;
    contactPhone: string | null;
  };
  expectedPickupDate: string;
  expectedDeliveryDate: string;
  transportedBy: string;
}

export interface UnassignedPackage {
  packageName: string;
  length: number;
  width: number;
  height: number;
  weight: number;
  unit: string;
  measurementUnit: string;
  isDeliveredToBuyer: boolean;
}

export interface DimensionPackage {
  length: number;
  width: number;
  height: number;
  weight: number;
  unit: string;
  measurementUnit: string;
  count: number;
}

// Response structure that mirrors the expected API response
export interface RequiredPackagesResponse {
  success: boolean;
  data: {
    projectName: string;
    poId: string;
    packagesLeftToAssign: RequiredPackageData[];
    packagesAlreadyAssigned: RequiredPackageData[];
    unassignedCount: number;
  };
}

// Convert assigned package to RequiredPackageData format
const assignedToRequiredPackageData = (
  pkg: AssignedPackage,
  index: number
): RequiredPackageData => {
  return {
    id: `assigned-${pkg.transxId || index}`,
    packageName: pkg.packageName || `${pkg.length}x${pkg.width}x${pkg.height} ${pkg.measurementUnit}`,
    dimensionUnit: pkg.measurementUnit,
    length: String(pkg.length),
    width: String(pkg.width),
    height: String(pkg.height),
    weightUnit: pkg.unit,
    weight: String(pkg.weight),
    boxCount: 1,
  };
};

// Convert unassigned package to RequiredPackageData format
const unassignedToRequiredPackageData = (
  pkg: UnassignedPackage,
  index: number
): RequiredPackageData => {
  return {
    id: `unassigned-${index}`,
    packageName: pkg.packageName || `${pkg.length}x${pkg.width}x${pkg.height} ${pkg.measurementUnit}`,
    dimensionUnit: pkg.measurementUnit,
    length: String(pkg.length),
    width: String(pkg.width),
    height: String(pkg.height),
    weightUnit: pkg.unit,
    weight: String(pkg.weight),
    boxCount: 1,
  };
};

// Convert dimension package to RequiredPackageData format
const dimensionToRequiredPackageData = (
  dim: DimensionPackage,
  prefix: string,
  index: number
): RequiredPackageData => {
  return {
    id: `${prefix}-${index}`,
    packageName: `${dim.length}x${dim.width}x${dim.height} ${dim.measurementUnit}`,
    dimensionUnit: dim.measurementUnit,
    length: String(dim.length),
    width: String(dim.width),
    height: String(dim.height),
    weightUnit: dim.unit,
    weight: String(dim.weight),
    boxCount: dim.count,
  };
};

// Hook to fetch required packages using Apollo Client
// Hook to fetch required packages using Apollo Client
export const useOrderPackageAssignments = (poId: string | null) => {
  const { data, loading, error } = useQuery(GET_ORDER_PACKAGE_ASSIGNMENTS, {
    variables: { poId },
    skip: !poId,
    fetchPolicy: 'network-only',
  });

  const result = useMemo(() => {
    const transformData = (): RequiredPackagesResponse => {
      if (!data?.getOrderPackageAssignments) {
        return {
          success: false,
          data: {
            projectName: '',
            poId: poId || '',
            packagesLeftToAssign: [],
            packagesAlreadyAssigned: [],
            unassignedCount: 0,
          },
        };
      }

      const apiData = data.getOrderPackageAssignments;

      if (!apiData.success) {
        return {
          success: false,
          data: {
            projectName: '',
            poId: poId || '',
            packagesLeftToAssign: [],
            packagesAlreadyAssigned: [],
            unassignedCount: 0,
          },
        };
      }

      // Transform unassigned packages → packages that can be assigned
      // Use unassignedByDimension (grouped) when available, otherwise fall back to individual packages
      const unassignedDims: DimensionPackage[] = apiData.unassignedByDimension || [];
      const packagesLeftToAssign: RequiredPackageData[] = unassignedDims.length > 0
        ? unassignedDims.map((dim: DimensionPackage, index: number) => ({
            ...dimensionToRequiredPackageData(dim, 'unassigned-dim', index),
            packageName: `Package ${index + 1}`,
          }))
        : apiData.unassignedPackages.map((pkg: UnassignedPackage, index: number) =>
            unassignedToRequiredPackageData(pkg, index)
          );

      // Transform assigned packages → packages already assigned to an order
      // Use assignedByDimension (grouped) when available, otherwise fall back to individual packages
      const assignedDims: DimensionPackage[] = apiData.assignedByDimension || [];
      const packagesAlreadyAssigned: RequiredPackageData[] = assignedDims.length > 0
        ? assignedDims.map((dim: DimensionPackage, index: number) => ({
            ...dimensionToRequiredPackageData(dim, 'assigned-dim', index),
            packageName: `Package ${index + 1}`,
          }))
        : apiData.assignedPackages.map((pkg: AssignedPackage, index: number) =>
            assignedToRequiredPackageData(pkg, index)
          );

      return {
        success: true,
        data: {
          projectName: apiData.title || 'Order Packages',
          poId: poId || '',
          packagesLeftToAssign,
          packagesAlreadyAssigned,
          unassignedCount: apiData.unassignedCount ?? 0,
        },
      };
    };

    return {
      data: transformData(),
      loading,
      error,
    };
  }, [data, loading, error, poId]);

  return result;
};

// Legacy async function for backward compatibility
export const fetchRequiredPackages = async (
  poId: string
): Promise<RequiredPackagesResponse> => {
  // Handle null/undefined poId
  if (!poId) {
    return {
      success: false,
      data: {
        projectName: '',
        poId: '',
        packagesLeftToAssign: [],
        packagesAlreadyAssigned: [],
        unassignedCount: 0,
      },
    };
  }

  // Return mock data for now - actual implementation uses the hook
  return {
    success: true,
    data: {
      projectName: 'Order Packages',
      poId: poId,
      packagesLeftToAssign: [],
      packagesAlreadyAssigned: [],
      unassignedCount: 0,
    },
  };
};

// Helper to convert RequiredPackageData to Package format for the form
export const convertToPackageFormData = (
  pkg: RequiredPackageData
): {
  dimensionUnit: string;
  length: string;
  width: string;
  height: string;
  weightUnit: string;
  weight: string;
  numberOfBoxes: string;
} => {
  return {
    dimensionUnit: pkg.dimensionUnit,
    length: pkg.length,
    width: pkg.width,
    height: pkg.height,
    weightUnit: pkg.weightUnit,
    weight: pkg.weight,
    numberOfBoxes: String(pkg.boxCount),
  };
};