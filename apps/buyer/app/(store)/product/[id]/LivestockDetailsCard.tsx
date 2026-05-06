import React, { useMemo, useState } from 'react';
import moment from 'moment';
import AttachmentViewer from 'apps/buyer/components/message/attachment-viewer';

type ProductShape = {
  name?: string;
  productType?: string;
  attributes?: {
    productType?: string;
    category?: string;
    subCategory?: string;
    subcategory?: string;
    variety?: string;
    species?: string;
    breed?: string;
    productHealthDocument?: unknown;
    averageWeightKg?: number | string;
    livestockWeight?: number | string;
    age?: number | string;
    livestockAge?: number | string;
    ageUnit?: string;
    gender?: string;
    livestockGender?: string;
    intendedUse?: string | string[];
    livestockIntendedUse?: string | string[];
    vaccinationStatus?: string;
    lastVetCheckDate?: unknown;
    vetCheckDate?: unknown;
    healthConditionDescription?: unknown;
    healthCondition?: unknown;
    pickupWindow?: unknown;
    loadingFacilityAvailable?: boolean | string;
    loadingFacility?: boolean | string;
    holdingPenAvailable?: boolean | string;
    holdingPen?: boolean | string;
    specialHandlingInstructions?: unknown;
    specialHandling?: unknown;
    healthCertificates?: unknown;
    customAttributes?: unknown;
  };
  productSubCategory?: {
    name?: string;
  };
  productCategory?: {
    name?: string;
  };
  livestockAge?: number | string;
  livestockWeight?: number | string;
  livestockIntendedUse?: string | string[];
  livestockGender?: string;
  vaccinationStatus?: string;
  vetCheckDate?: unknown;
  healthCondition?: unknown;
  pickupWindow?: unknown;
  loadingFacility?: boolean;
  holdingPen?: boolean;
  specialHandling?: unknown;
  healthCertificates?: unknown;
  productHealthDocument?: unknown;
};

type LivestockCustomAttributes = {
  category?: string;
  subCategory?: string;
  subcategory?: string;
  species?: string;
  breed?: string;
  productHealthDocument?: unknown;
  age?: number | string;
  ageUnit?: string;
  averageWeightKg?: number | string;
  intendedUse?: string | string[];
  gender?: string;
  vaccinationStatus?: string;
  lastVetCheckDate?: unknown;
  healthConditionDescription?: unknown;
  pickupWindow?: unknown;
  loadingFacilityAvailable?: boolean;
  holdingPenAvailable?: boolean;
  specialHandlingInstructions?: unknown;
  healthCertificates?: unknown;
};

type HealthCertificateLink = {
  id?: string;
  url: string;
  name: string;
};

type LivestockDetailsCardProps = {
  product: ProductShape;
};

const COLLAPSED_TEXT_LIMIT = 170;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const getFirstDefinedValue = <T,>(...values: Array<T | null | undefined>) =>
  values.find(
    (value) =>
      value !== undefined &&
      value !== null &&
      !(typeof value === 'string' && value.trim() === '')
  );

export const isLivestockProductType = (product?: ProductShape) => {
  const normalizedProductType = String(
    getFirstDefinedValue(product?.productType, product?.attributes?.productType) || ''
  ).toLowerCase();
  return normalizedProductType === 'livestock';
};

const parseLivestockCustomAttributes = (
  product: ProductShape
): LivestockCustomAttributes => {
  const customAttributes = product?.attributes?.customAttributes;
  if (!customAttributes) return {};

  try {
    const parsed =
      typeof customAttributes === 'string'
        ? JSON.parse(customAttributes)
        : customAttributes;
    if (!isRecord(parsed)) return {};
    const livestock = parsed.livestock;
    return isRecord(livestock) ? (livestock as LivestockCustomAttributes) : {};
  } catch {
    return {};
  }
};

const toYesNoValue = (value: unknown) =>
  value === true
    ? 'Yes'
    : value === false
      ? 'No'
      : typeof value === 'string'
        ? value.trim().toLowerCase() === 'true'
          ? 'Yes'
          : value.trim().toLowerCase() === 'false'
            ? 'No'
            : '-'
        : '-';

const formatReadableDate = (value: unknown, format = 'DD MMM YYYY') => {
  if (!value) return '-';
  const parsed = moment(value);
  return parsed.isValid() ? parsed.format(format) : String(value);
};

const formatDateValue = (value: unknown) => {
  if (!value) return '-';
  const parsed = moment(value);
  return parsed.isValid() ? parsed.format('DD-MMM-YYYY') : String(value);
};

const formatLongTextValue = (value: unknown) => {
  if (
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '')
  ) {
    return '-';
  }

  if (Array.isArray(value)) {
    return value.map((item) => String(item)).join(', ');
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
};

const formatAgeValue = (
  product: ProductShape,
  attributes: ProductShape['attributes'],
  livestockCustomAttributes: LivestockCustomAttributes
) => {
  const age = getFirstDefinedValue(
    attributes?.livestockAge,
    attributes?.age,
    product?.livestockAge,
    livestockCustomAttributes?.age
  );
  const ageUnit = getFirstDefinedValue(attributes?.ageUnit, livestockCustomAttributes?.ageUnit);
  if (!age && age !== 0) return '-';

  if (typeof age === 'string' && ageUnit) {
    const hasUnitAlready = age.toLowerCase().includes(String(ageUnit).toLowerCase());
    if (hasUnitAlready) return age;
  }

  return `${age}${ageUnit ? ` ${ageUnit}` : ''}`.trim();
};

const formatWeightValue = (
  product: ProductShape,
  attributes: ProductShape['attributes'],
  livestockCustomAttributes: LivestockCustomAttributes
) => {
  const weight = getFirstDefinedValue(
    attributes?.livestockWeight,
    attributes?.averageWeightKg,
    product?.livestockWeight,
    livestockCustomAttributes?.averageWeightKg
  );
  if (!weight && weight !== 0) return '-';

  if (typeof weight === 'string') {
    const normalized = weight.toLowerCase();
    if (normalized.includes('kg') || normalized.includes('kilogram')) {
      return weight;
    }
  }

  return `${weight} kg`;
};

const formatIntendedUseValue = (
  product: ProductShape,
  attributes: ProductShape['attributes'],
  livestockCustomAttributes: LivestockCustomAttributes
) => {
  const intendedUse = getFirstDefinedValue(
    attributes?.livestockIntendedUse,
    attributes?.intendedUse,
    product?.livestockIntendedUse,
    livestockCustomAttributes?.intendedUse
  );
  if (!intendedUse) return '-';

  if (Array.isArray(intendedUse)) {
    return intendedUse.map((value) => String(value)).join(', ');
  }

  return String(intendedUse);
};

const formatPickupWindow = (
  product: ProductShape,
  attributes: ProductShape['attributes'],
  livestockCustomAttributes: LivestockCustomAttributes
) => {
  const windowValue = getFirstDefinedValue(
    attributes?.pickupWindow,
    product?.pickupWindow,
    livestockCustomAttributes?.pickupWindow
  );
  if (!windowValue) return '-';

  let rangeData: Record<string, unknown> = {};
  if (typeof windowValue === 'string') {
    try {
      const parsedWindow = JSON.parse(windowValue);
      if (!isRecord(parsedWindow)) return windowValue;
      rangeData = parsedWindow;
    } catch {
      const rangeMatch = windowValue.match(
        /(\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\s*(?:to|-)\s*(\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/i
      );
      if (rangeMatch) {
        const [, startRaw, endRaw] = rangeMatch;
        return `${formatReadableDate(startRaw, 'DD MMM')} - ${formatReadableDate(endRaw, 'DD MMM')}`;
      }
      return windowValue;
    }
  } else if (isRecord(windowValue)) {
    rangeData = windowValue;
  } else {
    return String(windowValue);
  }

  const startDate = rangeData.startDate || rangeData.from || rangeData.minimum || null;
  const endDate = rangeData.endDate || rangeData.to || rangeData.maximum || null;

  if (!startDate && !endDate) return '-';

  const formattedStart = startDate ? formatReadableDate(startDate, 'DD MMM') : '-';
  const formattedEnd = endDate ? formatReadableDate(endDate, 'DD MMM') : '-';

  return `${formattedStart} - ${formattedEnd}`;
};

const getHealthCertificateLinks = (
  product: ProductShape,
  attributes: ProductShape['attributes'],
  livestockCustomAttributes: LivestockCustomAttributes
): HealthCertificateLink[] => {
  const certificates = getFirstDefinedValue(
    attributes?.healthCertificates,
    attributes?.productHealthDocument,
    product?.healthCertificates,
    product?.productHealthDocument,
    livestockCustomAttributes?.healthCertificates,
    livestockCustomAttributes?.productHealthDocument
  );

  if (!certificates) return [];

  if (Array.isArray(certificates)) {
    return certificates
      .map((item, index: number) => {
        if (typeof item === 'string') {
          return { url: item, name: `Health Document ${index + 1}` };
        }

        if (!isRecord(item)) {
          return { url: '', name: `Health Document ${index + 1}` };
        }

        return {
          url: String(item.url || item.fileUrl || ''),
          name: String(item.name || `Health Document ${index + 1}`),
        };
      })
      .filter((item) => item.url);
  }

  if (typeof certificates === 'string') {
    return [{ url: certificates, name: 'Product Health Document' }];
  }

  if (isRecord(certificates) && certificates.url) {
    return [
      {
        url: String(certificates.url),
        name: String(certificates.name || 'Product Health Document'),
      },
    ];
  }

  return [];
};

const LongTextCell = ({ value }: { value: unknown }) => {
  const [expanded, setExpanded] = useState(false);
  const fullText = formatLongTextValue(value);
  const showToggle = fullText !== '-' && fullText.length > COLLAPSED_TEXT_LIMIT;
  const displayText =
    expanded || !showToggle
      ? fullText
      : `${fullText.slice(0, COLLAPSED_TEXT_LIMIT).trimEnd()}...`;

  return (
    <td className="attr-value long-text-cell" colSpan={3}>
      <div className="long-text-content">{displayText}</div>
      {showToggle && (
        <button
          type="button"
          className="livestock-more-btn"
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? 'Less' : 'More'}
        </button>
      )}
    </td>
  );
};

export default function LivestockDetailsCard({ product }: LivestockDetailsCardProps) {
  const attributes = product?.attributes;
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [viewerInitialIndex, setViewerInitialIndex] = useState(0);
  const livestockCustomAttributes = useMemo(
    () => parseLivestockCustomAttributes(product),
    [product?.attributes?.customAttributes]
  );

  const healthCertificateLinks = useMemo(
    () => getHealthCertificateLinks(product, attributes, livestockCustomAttributes),
    [product, attributes, livestockCustomAttributes]
  );

  const viewerItems = useMemo(
    () =>
      healthCertificateLinks.map((doc, index) => ({
        id: doc.id || `health-doc-${index + 1}`,
        url: doc.url,
        type: 'document',
        name: doc.name,
      })),
    [healthCertificateLinks]
  );

  return (
    <div className="quotation-card livestock-details-wrapper">
      <div className="table-responsive">
        <table className="quotation-table livestock-table">
          <tbody>
            <tr>
              <td className="attr-name livestock-attr-name">Species</td>
              <td className="attr-value livestock-attr-value">
                {getFirstDefinedValue(
                  product?.name,
                  attributes?.species,
                  livestockCustomAttributes?.species,
                  product?.productSubCategory?.name
                ) || '-'}
              </td>
              <td className="attr-name divider-left livestock-attr-name">Breed</td>
              <td className="attr-value livestock-attr-value">
                {getFirstDefinedValue(
                  attributes?.subCategory,
                  attributes?.subcategory,
                  livestockCustomAttributes?.subCategory,
                  livestockCustomAttributes?.subcategory,
                  product?.productSubCategory?.name,
                  attributes?.breed,
                  livestockCustomAttributes?.breed,
                  product?.attributes?.variety
                ) || '-'}
              </td>
            </tr>
            <tr>
              <td className="attr-name livestock-attr-name">Average Weight</td>
              <td className="attr-value livestock-attr-value">
                {formatWeightValue(product, attributes, livestockCustomAttributes)}
              </td>
              <td className="attr-name divider-left livestock-attr-name">Age</td>
              <td className="attr-value livestock-attr-value">
                {formatAgeValue(product, attributes, livestockCustomAttributes)}
              </td>
            </tr>
            <tr>
              <td className="attr-name livestock-attr-name">Gender</td>
              <td className="attr-value livestock-attr-value">
                {getFirstDefinedValue(
                  attributes?.livestockGender,
                  attributes?.gender,
                  product?.livestockGender,
                  livestockCustomAttributes?.gender
                ) || '-'}
              </td>
              <td className="attr-name divider-left livestock-attr-name">Intended Use</td>
              <td className="attr-value livestock-attr-value">
                {formatIntendedUseValue(product, attributes, livestockCustomAttributes)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="livestock-highlight-card mt-3">
        <h6 className="mb-3 fw-semibold livestock-section-title">
          <span className="livestock-section-dot" />
          Health & Compliance
        </h6>
        <div className="table-responsive">
          <table className="quotation-table livestock-table">
            <tbody>
              <tr>
                <td className="attr-name livestock-attr-name">Vaccination Status</td>
                <td className="attr-value livestock-attr-value">
                  {getFirstDefinedValue(
                    attributes?.vaccinationStatus,
                    product?.vaccinationStatus,
                    livestockCustomAttributes?.vaccinationStatus
                  ) || '-'}
                </td>
                <td className="attr-name divider-left livestock-attr-name">Last Vet Check</td>
                <td className="attr-value livestock-attr-value">
                  {formatDateValue(
                    getFirstDefinedValue(
                      attributes?.vetCheckDate,
                      attributes?.lastVetCheckDate,
                      product?.vetCheckDate,
                      livestockCustomAttributes?.lastVetCheckDate
                    )
                  )}
                </td>
              </tr>
              <tr>
                <td className="attr-name livestock-attr-name">Health Condition</td>
                <LongTextCell
                  value={getFirstDefinedValue(
                    attributes?.healthCondition,
                    attributes?.healthConditionDescription,
                    product?.healthCondition,
                    livestockCustomAttributes?.healthConditionDescription
                  )}
                />
              </tr>
            </tbody>
          </table>
        </div>
        {!!healthCertificateLinks.length && (
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-2 livestock-cert-row">
            <span className="text-secondary livestock-cert-label">
              {`Health Certificates (${healthCertificateLinks.length})`}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary livestock-cert-btn"
              onClick={() => {
                setViewerInitialIndex(0);
                setIsViewerOpen(true);
              }}
            >
              Open Document Viewer
            </button>
          </div>
        )}
      </div>

      <div className="livestock-highlight-card mt-3">
        <h6 className="mb-3 fw-semibold livestock-section-title">Logistics Information</h6>
        <div className="table-responsive">
          <table className="quotation-table livestock-table">
            <tbody>
              <tr>
                <td className="attr-name livestock-attr-name">Pickup Window</td>
                <td className="attr-value livestock-attr-value">
                  {formatPickupWindow(product, attributes, livestockCustomAttributes)}
                </td>
                <td className="attr-name divider-left livestock-attr-name">Loading Facility</td>
                <td className="attr-value livestock-attr-value">
                  {toYesNoValue(
                    getFirstDefinedValue(
                      attributes?.loadingFacility,
                      attributes?.loadingFacilityAvailable,
                      product?.loadingFacility,
                      livestockCustomAttributes?.loadingFacilityAvailable
                    )
                  )}
                </td>
              </tr>
              <tr>
                <td className="attr-name livestock-attr-name">Holding Pen</td>
                <td className="attr-value livestock-attr-value">
                  {toYesNoValue(
                    getFirstDefinedValue(
                      attributes?.holdingPen,
                      attributes?.holdingPenAvailable,
                      product?.holdingPen,
                      livestockCustomAttributes?.holdingPenAvailable
                    )
                  )}
                </td>
                <td className="attr-name divider-left livestock-attr-name"></td>
                <td className="attr-value livestock-attr-value"></td>
              </tr>
              <tr>
                <td className="attr-name livestock-attr-name">Special Handling</td>
                <LongTextCell
                  value={getFirstDefinedValue(
                    attributes?.specialHandling,
                    attributes?.specialHandlingInstructions,
                    product?.specialHandling,
                    livestockCustomAttributes?.specialHandlingInstructions
                  )}
                />
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <AttachmentViewer
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
        attachments={viewerItems}
        initialIndex={viewerInitialIndex}
      />
    </div>
  );
}
