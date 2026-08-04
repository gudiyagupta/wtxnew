/**
 * Types for Farm Verification feature
 */

// PENDING/APPROVED/REVOKED/REJECTED/EXPIRED mirror the API status enum.
// NOT_APPLIED is client-only: the API has no record at all in that case.
export enum VerificationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REVOKED = 'REVOKED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
  NOT_APPLIED = 'NOT_APPLIED',
}

// Matches the API's verificationType field, which scopes a verification record
// to either the seller account or an individual farm.
export enum VerificationType {
  ACCOUNT_LEVEL = 'AccountLevel',
  FARM_LEVEL = 'FarmLevel',
}

export interface UploadedFile {
  id: string;
  name: string;
  type: string;
  url: string;
  desc?: string;
}

export interface FarmVerificationFormData {
  ownershipProof: UploadedFile | null;
  complianceCertificates: UploadedFile[];
  farmPhotos: UploadedFile[];
  farmVideo: UploadedFile | null;
  consent: boolean;
}

export interface FarmInfo {
  id: string;
  farmName: string;
  farmNumber?: string;
  location: {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  wtxApprovedFarm?: boolean;
  wtxFarmStatus?: string;
  verificationStatus?: string;
  verificationExpiryDate?: string;
  applicationSubmitDate?: string;
}

export interface FarmApplicationData {
  ownerShipProof?: string | null;
  complianceCertificate?: string[] | null;
  farmVideo?: string | null;
  otherDocuments?: string[] | null;
}

export interface WtxVerificationData {
  id: string | null;
  sellerId: string;
  verificationType?: VerificationType | string | null;
  farmId: string;
  farmName: string;
  sellerName?: string;
  status: string;
  farmApplicationData?: FarmApplicationData;
  approvedBy?: string;
  expiredAt?: string;
  approvedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FileUploadConfig {
  label: string;
  description: string;
  required: boolean;
  accept: string;
  maxSizeMB: number;
  maxFiles?: number;
  multiple?: boolean;
}

