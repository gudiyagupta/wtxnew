import type { DocumentItem } from '@wtx/shared/ui';

export type ServiceItem = {
  id: string;
  title: string;
  shortDescription: string;
  slug: string;
  thumbnailUrl?: string | null;
  status: string;
  useCaseCount: number;
  attachedRfqCount?: number;
  publicUrl?: string | null;
};

export type DropdownOption = {
  id: string;
  name: string;
  displayOrder: number;
  isActive: boolean;
};

export type ServiceDropdowns = {
  orderSizes: DropdownOption[];
  marketGeographies: DropdownOption[];
  productTypes: DropdownOption[];
  loading: boolean;
  error?: Error;
};

export type UseCaseItem = {
  id: string;
  title: string;
  orderSize: string;
  productTypes: string[];
  markets: string[];
  description: string;
};

export type UseCasesSectionProps = {
  useCases: UseCaseItem[];
  draft: UseCaseItem;
  editingUseCaseId: string | null;
  error: string;
  orderSizes: DropdownOption[];
  marketGeographies: DropdownOption[];
  productTypes: DropdownOption[];
  dropdownsLoading: boolean;
  onDraftChange: (field: keyof UseCaseItem, value: string | string[]) => void;
  onToggleArray: (field: 'productTypes' | 'markets', value: string) => void;
  onEditUseCase: (id: string) => void;
  onCancelEditUseCase: () => void;
  onAddUseCase: () => void;
  onRemoveUseCase: (id: string) => void;
  getNameById: (id: string, type: 'product' | 'market' | 'orderSize') => string;
};

export type ServiceFormData = {
  title: string;
  shortDescription: string;
  detailDescription: string;
  useCases: UseCaseItem[];
  serviceMedia: DocumentItem[];
  complianceDocs: DocumentItem[];
};

export type ApiServiceUseCase = {
  id: string;
  title: string;
  productTypes: string[];
  orderSizeRange: string;
  marketGeography: string[];
  description: string;
  serviceId?: string;
  ppdId?: string;
  displayOrder?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type ServiceMedia = {
  id: string;
  url: string;
  name: string;
  type: string;
  size: number;
  mimeType: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  displayOrder: number;
  uploadedAt: string;
};

export type ComplianceDocument = {
  id: string;
  url: string;
  name: string;
  type: string;
  size: number;
  mimeType: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  displayOrder: number;
  uploadedAt: string;
};

export type ApiService = {
  id: string;
  ppdId?: string | null;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  slug: string;
  publicUrl: string;
  status: string;
  isDeleted?: boolean;
  deletedAt?: string;
  useCases: ApiServiceUseCase[];
  serviceMedia: ServiceMedia[];
  complianceDocuments: ComplianceDocument[];
  createdAt?: string;
  updatedAt?: string;
  ppdInfo?: {
    id: string;
    name: string;
    logoUrl?: string;
  };
  isOwner?: boolean;
  isAvailable?: boolean;
  unavailableReason?: string;
  viewMode?: string;
};
