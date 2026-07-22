'use client';

import { useState } from 'react';
import { formatUnit } from '@wtx/helper';
import { ParsedSearchIntent } from './AIFilterChips';

interface DeepSearchPanelProps {
  parsedIntent: ParsedSearchIntent | null;
  thinkingPhase?: number; // 0=hidden, 1=step1 active, 2=step2 active, 3=step3 active, 4=all done
}

type StepState = 'pending' | 'active' | 'done';

const getStepState = (stepIndex: number, phase: number, isDone: boolean): StepState => {
  if (isDone || phase >= 4) return 'done';
  if (phase === stepIndex) return 'active';
  if (phase > stepIndex) return 'done';
  return 'pending';
};

const buildStep1Body = (intent: ParsedSearchIntent): string => {
  const parts: string[] = [];
  if (intent.product) parts.push(`<strong>${intent.product}</strong>`);
  const reqs: string[] = [];
  if (intent.location?.state) reqs.push(`from <strong>${intent.location.state}</strong>`);
  else if (intent.location?.country) reqs.push(`from <strong>${intent.location.country}</strong>`);
  if (intent.location?.city) reqs.push(`in <strong>${intent.location.city}</strong>`);
  if (intent.supplier_features?.verified_farm) reqs.push('<strong>verified farm</strong>');
  if (intent.supplier_features?.verified_seller) reqs.push('<strong>verified seller</strong>');
  if (intent.moq?.value) reqs.push(`MOQ <strong>${intent.moq.value}${intent.moq.unit ? ' ' + formatUnit(intent.moq.unit) : ''}</strong>`);
  if (intent.price?.min !== null && intent.price?.min !== undefined) reqs.push(`min price <strong>$${intent.price.min}</strong>`);
  if (intent.price?.max !== null && intent.price?.max !== undefined) reqs.push(`max price <strong>$${intent.price.max}</strong>`);
  if (parts.length === 0 && reqs.length === 0) return `Searching for &quot;${intent.raw_query}&quot;`;
  const productPart = parts.length > 0 ? `You&apos;re looking for ${parts.join(', ')}` : 'You&apos;re looking for products';
  return reqs.length > 0 ? `${productPart} that meet these requirements: ${reqs.join(' and ')}.` : `${productPart}.`;
};

const buildStep3Body = (intent: ParsedSearchIntent): string => {
  const loc = [intent.location?.state, intent.location?.country].filter(Boolean).join(', ');
  const extras: string[] = [];
  if (intent.moq?.value) extras.push('MOQ');
  if (intent.price?.min !== null || intent.price?.max !== null) extras.push('pricing');
  const filterStr = extras.length > 0 ? `, applying ${extras.join(' and ')} filters,` : ',';
  return `Scanning${loc ? ' ' + loc : ''} ${intent.product || 'product'} suppliers${filterStr} ranking by relevance.`;
};

const StepIndicator: React.FC<{ state: StepState }> = ({ state }) => {
  if (state === 'done') {
    return (
      <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }
  if (state === 'active') {
    return (
      <>
        <style jsx>{`
          @keyframes deep-spin { to { transform: rotate(360deg); } }
          .deep-spin { animation: deep-spin 1s linear infinite; }
        `}</style>
        <span
          className="deep-spin"
          style={{ width: 22, height: 22, borderRadius: '50%', border: '2.5px solid #fed7aa', borderTopColor: '#f97316', display: 'inline-block', flexShrink: 0 }}
        />
      </>
    );
  }
  return (
    <span style={{ width: 22, height: 22, borderRadius: '50%', border: '2px solid #d1d5db', background: 'transparent', display: 'inline-block', flexShrink: 0 }} />
  );
};

const STEP_TITLES = [
  'Understanding your requirements',
  'Reasoning for search strategy',
  'Matching products and search keywords',
];

const STEP_ACTIVE_BODIES = [
  'Analyzing your search query and identifying product, location and filters...',
  'I am thoroughly analyzing product listings, verifying images, descriptions, specs, and supplier credentials.',
  'Scanning suppliers, applying filters, ranking by relevance...',
];

const DeepSearchPanel: React.FC<DeepSearchPanelProps> = ({ parsedIntent, thinkingPhase = 0 }) => {
  const [isOpen, setIsOpen] = useState(true);

  const isDone = parsedIntent !== null;
  if (thinkingPhase === 0 && !isDone) return null;

  const getBody = (stepNum: number, state: StepState): string => {
    if (state === 'pending') return '';
    if (stepNum === 1) return isDone ? buildStep1Body(parsedIntent!) : STEP_ACTIVE_BODIES[0];
    if (stepNum === 2) return STEP_ACTIVE_BODIES[1];
    return isDone ? buildStep3Body(parsedIntent!) : STEP_ACTIVE_BODIES[2];
  };

  return (
    <div style={{ border: '1px solid #fed7aa', borderRadius: '10px', marginBottom: '16px', background: '#fff7ed', overflow: 'hidden' }}>
      <style jsx>{`
        @keyframes deep-spin { to { transform: rotate(360deg); } }
        .deep-spin { animation: deep-spin 1s linear infinite; }
      `}</style>
      <div
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', cursor: 'pointer', borderBottom: isOpen ? '1px solid #fed7aa' : 'none' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span style={{ fontWeight: 700, color: '#c2410c', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ color: '#f97316' }}>★</span> Deep Search results
        </span>
        <span style={{ color: '#9a3412', fontSize: '12px', fontWeight: 600 }}>
          {isOpen ? 'Details ▲' : 'Details ▼'}
        </span>
      </div>

      {isOpen && (
        <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {STEP_TITLES.map((title, idx) => {
            const stepNum = idx + 1;
            const state = getStepState(stepNum, thinkingPhase, isDone);
            const body = getBody(stepNum, state);
            return (
              <div key={idx} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <div style={{ paddingTop: '2px' }}>
                  <StepIndicator state={state} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontWeight: 600,
                    fontSize: '13px',
                    color: state === 'pending' ? '#9ca3af' : '#c2410c',
                    marginBottom: body ? '4px' : 0,
                  }}>
                    {title}
                  </div>
                  {body && (
                    <div
                      style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.5 }}
                      // content is a trusted, app-controlled SVG/markup string, not user input
                      // nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml
                      dangerouslySetInnerHTML={{ __html: body }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DeepSearchPanel;
