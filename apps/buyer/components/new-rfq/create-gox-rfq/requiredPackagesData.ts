import { RequiredPackageData } from './RequiredPackageItem';
import { useQuery } from '@apollo/client';
import { GET_ORDER_PACKAGE_ASSIGNMENTS } from '../../../graphql/queries/order.js';
import { useMemo } from 'react';

// Nested dimension sub-types
export interface BoxDimensions {
  dimensionUnit: string;
  length: number;
  width: number;
  height: number;
  weightUnit: string;
  weightPerBox: number;
  numberOfBoxes: number;
}

export interface BagDimensions {
  weightUnit: string;
  weightPerBag: number;
  numberOfBags: number;
}

export interface BarrelDimensions {
  dimensionUnit: string;
  diameter: number;
  height: number;
  weightUnit: string;
  weightPerBarrel: number;
  numberOfBarrels: number;
}

export interface ContainerDimensions {
  dimensionUnit: string;
  length: number;
  width: number;
  height: number;
  weightUnit: string;
  weightPerContainer: number;
  numberOfContainers: number;
}

export interface PackageData {
  packageType: string;
  boxDimensions: BoxDimensions | null;
  bagDimensions: BagDimensions | null;
  barrelDimensions: BarrelDimensions | null;
  containerDimensions: ContainerDimensions | null;
}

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
  packageType: string;
  isDeliveredToBuyer: boolean;
  packageData: PackageData;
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
  packageType: string;
  isDeliveredToBuyer: boolean;
  packageData: PackageData;
}

export interface DimensionPackage {
  packageType: string;
  count: number;
  packageData: PackageData;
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

// Extract flat dimension fields from the nested packageData based on packageType
const extractDimensions = (
  packageData: PackageData | null | undefined
): {
  dimensionUnit: string;
  length: string;
  width: string;
  height: string;
  weightUnit: string;
  weight: string;
  boxCount: number;
} => {
  if (!packageData) {
    return { dimensionUnit: '', length: '', width: '', height: '', weightUnit: '', weight: '', boxCount: 1 };
  }

  const { packageType, boxDimensions, bagDimensions, barrelDimensions, containerDimensions } = packageData;

  switch (packageType) {
    case 'Box':
      return {
        dimensionUnit: boxDimensions?.dimensionUnit ?? '',
        length: String(boxDimensions?.length ?? ''),
        width: String(boxDimensions?.width ?? ''),
        height: String(boxDimensions?.height ?? ''),
        weightUnit: boxDimensions?.weightUnit ?? '',
        weight: String(boxDimensions?.weightPerBox ?? ''),
        boxCount: boxDimensions?.numberOfBoxes ?? 1,
      };
    case 'Bag':
      return {
        dimensionUnit: '',
        length: '',
        width: '',
        height: '',
        weightUnit: bagDimensions?.weightUnit ?? '',
        weight: String(bagDimensions?.weightPerBag ?? ''),
        boxCount: bagDimensions?.numberOfBags ?? 1,
      };
    case 'Barrel':
      return {
        dimensionUnit: barrelDimensions?.dimensionUnit ?? '',
        length: String(barrelDimensions?.diameter ?? ''),
        width: '',
        height: String(barrelDimensions?.height ?? ''),
        weightUnit: barrelDimensions?.weightUnit ?? '',
        weight: String(barrelDimensions?.weightPerBarrel ?? ''),
        boxCount: barrelDimensions?.numberOfBarrels ?? 1,
      };
    case 'Container':
      return {
        dimensionUnit: containerDimensions?.dimensionUnit ?? '',
        length: String(containerDimensions?.length ?? ''),
        width: String(containerDimensions?.width ?? ''),
        height: String(containerDimensions?.height ?? ''),
        weightUnit: containerDimensions?.weightUnit ?? '',
        weight: String(containerDimensions?.weightPerContainer ?? ''),
        boxCount: containerDimensions?.numberOfContainers ?? 1,
      };
    default:
      return { dimensionUnit: '', length: '', width: '', height: '', weightUnit: '', weight: '', boxCount: 1 };
  }
};

// Convert assigned package to RequiredPackageData format
const assignedToRequiredPackageData = (
  pkg: AssignedPackage,
  index: number
): RequiredPackageData => {
  const dims = extractDimensions(pkg.packageData);
  return {
    id: `assigned-${pkg.transxId || index}`,
    packageName: pkg.packageType || pkg.packageName,
    packageType: pkg.packageType,
    ...dims,
  };
};

// Convert unassigned package to RequiredPackageData format
const unassignedToRequiredPackageData = (
  pkg: UnassignedPackage,
  index: number
): RequiredPackageData => {
  const dims = extractDimensions(pkg.packageData);
  return {
    id: `unassigned-${index}`,
    packageName: pkg.packageType || pkg.packageName,
    packageType: pkg.packageType,
    ...dims,
  };
};

// Convert dimension package to RequiredPackageData format
const dimensionToRequiredPackageData = (
  dim: DimensionPackage,
  prefix: string,
  index: number
): RequiredPackageData => {
  const dims = extractDimensions(dim.packageData);
  return {
    id: `${prefix}-${index}`,
    packageName: dim.packageType,
    packageType: dim.packageType,
    ...dims,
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

      // Use unassignedByDimension (grouped) when available, otherwise fall back to individual packages
      const unassignedDims: DimensionPackage[] = apiData.unassignedByDimension || [];
      const packagesLeftToAssign: RequiredPackageData[] = unassignedDims.length > 0
        ? unassignedDims.map((dim: DimensionPackage, index: number) =>
            dimensionToRequiredPackageData(dim, 'unassigned-dim', index)
          )
        : (apiData.unassignedPackages || []).map((pkg: UnassignedPackage, index: number) =>
            unassignedToRequiredPackageData(pkg, index)
          );

      // Use assignedByDimension (grouped) when available, otherwise fall back to individual packages
      const assignedDims: DimensionPackage[] = apiData.assignedByDimension || [];
      const packagesAlreadyAssigned: RequiredPackageData[] = assignedDims.length > 0
        ? assignedDims.map((dim: DimensionPackage, index: number) =>
            dimensionToRequiredPackageData(dim, 'assigned-dim', index)
          )
        : (apiData.assignedPackages || []).map((pkg: AssignedPackage, index: number) =>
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
  packageTypeName: string;
  dimensionUnit: string;
  length: string;
  width: string;
  height: string;
  diameter: string;
  weightUnit: string;
  weight: string;
  numberOfBoxes: string;
} => {
  const isBarrel = pkg.packageType === 'Barrel';
  return {
    packageTypeName: pkg.packageType || '',
    dimensionUnit: pkg.dimensionUnit,
    length: isBarrel ? '' : pkg.length,
    width: pkg.width,
    height: pkg.height,
    diameter: isBarrel ? pkg.length : '',
    weightUnit: pkg.weightUnit,
    weight: pkg.weight,
    numberOfBoxes: String(pkg.boxCount),
  };
};
