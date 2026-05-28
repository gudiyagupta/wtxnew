'use client';

import { useState } from 'react';
import { ParsedSearchIntent } from './AIFilterChips';

interface DeepSearchPanelProps {
  parsedIntent: ParsedSearchIntent | null;
}

const DeepSearchPanel: React.FC<DeepSearchPanelProps> = ({ parsedIntent }) => {
  const [isOpen, setIsOpen] = useState(true);

  if (!parsedIntent) return null;

  const detectedEntities: string[] = [];
  if (parsedIntent.product) detectedEntities.push(`Product: ${parsedIntent.product}`);
  if (parsedIntent.location.country) detectedEntities.push(`Country: ${parsedIntent.location.country}`);
  if (parsedIntent.location.state) detectedEntities.push(`State: ${parsedIntent.location.state}`);
  if (parsedIntent.location.city) detectedEntities.push(`City: ${parsedIntent.location.city}`);
  if (parsedIntent.supplier_features.verified_farm) detectedEntities.push('Verified Farm: Yes');
  if (parsedIntent.supplier_features.verified_seller) detectedEntities.push('Verified Seller: Yes');
  if (parsedIntent.product_type) detectedEntities.push(`Product Type: ${parsedIntent.product_type.replace('_', ' ')}`);
  if (parsedIntent.harvest_status) detectedEntities.push(`Harvest Status: ${parsedIntent.harvest_status.replace('_', ' ')}`);
  if (parsedIntent.quantity.value) detectedEntities.push(`Quantity: ${parsedIntent.quantity.value}${parsedIntent.quantity.unit ? ' ' + parsedIntent.quantity.unit : ''}`);
  if (parsedIntent.price.min !== null || parsedIntent.price.max !== null) {
    detectedEntities.push(`Price: ${parsedIntent.price.min ?? '—'} to ${parsedIntent.price.max ?? '—'}`);
  }

  const matchingKeywords: string[] = [];
  if (parsedIntent.product) matchingKeywords.push(parsedIntent.product);
  if (parsedIntent.location.country) matchingKeywords.push(parsedIntent.location.country);
  if (parsedIntent.location.state) matchingKeywords.push(parsedIntent.location.state!);
  if (parsedIntent.location.city) matchingKeywords.push(parsedIntent.location.city!);

  return (
    <div style={{ border: '1px solid #e9d5ff', borderRadius: '8px', marginBottom: '16px', background: '#faf5ff', overflow: 'hidden' }}>
      <style jsx>{`
        .deep-panel-body {
          max-height: 300px;
          overflow: hidden;
          transition: max-height 0.3s ease;
        }
        .deep-panel-body.collapsed {
          max-height: 0;
        }
      `}</style>
      <div
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', cursor: 'pointer', background: '#f3e8ff' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span style={{ fontWeight: 600, color: '#6d28d9', fontSize: '14px' }}>🤖 AI Search Analysis</span>
        <span style={{ color: '#7c3aed', fontSize: '12px' }}>{isOpen ? '▲ Hide' : '▼ Show'}</span>
      </div>
      <div className={`deep-panel-body${isOpen ? '' : ' collapsed'}`}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #e9d5ff' }}>
          <div style={{ fontWeight: 600, fontSize: '13px', color: '#5b21b6', marginBottom: '6px' }}>Understanding Your Requirements</div>
          {detectedEntities.length > 0 ? (
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#374151' }}>
              {detectedEntities.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          ) : (
            <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>No specific entities detected.</p>
          )}
        </div>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #e9d5ff' }}>
          <div style={{ fontWeight: 600, fontSize: '13px', color: '#5b21b6', marginBottom: '6px' }}>Reasoning for Search Strategy</div>
          <p style={{ fontSize: '13px', color: '#374151', margin: 0 }}>
            Searching for &quot;{parsedIntent.raw_query}&quot; with auto-applied filters to surface the most relevant products matching your intent.
          </p>
        </div>
        <div style={{ padding: '12px 16px' }}>
          <div style={{ fontWeight: 600, fontSize: '13px', color: '#5b21b6', marginBottom: '6px' }}>Matching Keywords</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {matchingKeywords.map((kw, i) => (
              <span key={i} style={{ fontSize: '12px', padding: '2px 8px', background: '#ede9fe', color: '#5b21b6', borderRadius: '12px' }}>{kw}</span>
            ))}
            {matchingKeywords.length === 0 && <span style={{ fontSize: '13px', color: '#6b7280' }}>None detected</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeepSearchPanel;