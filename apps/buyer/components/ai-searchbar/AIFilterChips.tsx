'use client';

export interface ParsedSearchIntent {
  product: string | null;
  location: {
    country: string | null;
    state: string | null;
    city: string | null;
    zipcode: string | null;
  };
  supplier_features: {
    verified_farm: boolean | null;
    verified_seller: boolean | null;
  };
  product_type: 'future_harvest' | 'ready_stock' | null;
  harvest_status: 'harvested' | 'not_harvested' | null;
  moq: { value: number | null; unit: string | null };
  quantity: { value: number | null; unit: string | null };
  price: { min: number | null; max: number | null };
  raw_query: string;
}

interface AIFilterChipsProps {
  filters: ParsedSearchIntent | null;
  onRemoveFilter: (key: string) => void;
}

const AIFilterChips: React.FC<AIFilterChipsProps> = ({ filters, onRemoveFilter }) => {
  if (!filters) return null;

  const chips: Array<{ key: string; label: string; value: string }> = [];

  if (filters.product) chips.push({ key: 'product', label: 'Product', value: filters.product });
  if (filters.location.country) chips.push({ key: 'location.country', label: 'Country', value: filters.location.country });
  if (filters.location.state) chips.push({ key: 'location.state', label: 'State', value: filters.location.state });
  if (filters.location.city) chips.push({ key: 'location.city', label: 'City', value: filters.location.city });
  if (filters.location.zipcode) chips.push({ key: 'location.zipcode', label: 'Zipcode', value: filters.location.zipcode });
  if (filters.supplier_features.verified_farm) chips.push({ key: 'supplier_features.verified_farm', label: 'Verified Farm', value: 'Yes' });
  if (filters.supplier_features.verified_seller) chips.push({ key: 'supplier_features.verified_seller', label: 'Verified Seller', value: 'Yes' });
  if (filters.product_type) chips.push({ key: 'product_type', label: 'Type', value: filters.product_type.replace('_', ' ') });
  if (filters.harvest_status) chips.push({ key: 'harvest_status', label: 'Harvest', value: filters.harvest_status.replace('_', ' ') });
  if (filters.moq?.value) chips.push({ key: 'moq', label: 'MOQ', value: `${filters.moq.value}${filters.moq.unit ? ' ' + filters.moq.unit : ''}` });
  if (filters.quantity.value) chips.push({ key: 'quantity', label: 'Quantity', value: `${filters.quantity.value}${filters.quantity.unit ? ' ' + filters.quantity.unit : ''}` });
  if (filters.price.min !== null || filters.price.max !== null) {
    const priceStr = filters.price.min !== null && filters.price.max !== null
      ? `$${filters.price.min} - $${filters.price.max}`
      : filters.price.min !== null ? `From $${filters.price.min}` : `Up to $${filters.price.max}`;
    chips.push({ key: 'price', label: 'Price', value: priceStr });
  }

  if (chips.length === 0) return null;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginTop: '8px', marginBottom: '8px', animation: 'fadeInUp 0.3s ease' }}>
      <style jsx>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .ai-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 20px;
          background: #ede9fe;
          color: #5b21b6;
          font-size: 13px;
          font-weight: 500;
          border: 1px solid #c4b5fd;
          animation: fadeInUp 0.3s ease;
        }
        .ai-chip-remove {
          cursor: pointer;
          font-size: 14px;
          line-height: 1;
          color: #7c3aed;
          background: none;
          border: none;
          padding: 0 0 0 2px;
        }
        .ai-chip-remove:hover { color: #4c1d95; }
      `}</style>
      <span style={{ fontSize: '11px', fontWeight: 700, background: '#7c3aed', color: 'white', padding: '2px 8px', borderRadius: '4px', letterSpacing: '0.05em' }}>
        AI APPLIED
      </span>
      {chips.map((chip) => (
        <span key={chip.key} className="ai-chip">
          <span style={{ color: '#6d28d9', fontSize: '11px' }}>{chip.label}:</span>
          {chip.value}
          <button className="ai-chip-remove" onClick={() => onRemoveFilter(chip.key)} aria-label={`Remove ${chip.label} filter`}>✕</button>
        </span>
      ))}
    </div>
  );
};

export default AIFilterChips;
