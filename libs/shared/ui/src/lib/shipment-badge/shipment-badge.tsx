'use client';

import { Globe } from 'lucide-react';

export function buildShipmentBadge(pickupAddress?: any, deliveryAddress?: any): string | undefined {
  const pickup = pickupAddress;
  const delivery = Array.isArray(deliveryAddress) ? deliveryAddress[0] : deliveryAddress;
  if (!pickup && !delivery) return undefined;
  const pickupCountry = pickup?.country ?? '';
  const deliveryCountry = delivery?.country ?? '';
  const isInt = pickupCountry && deliveryCountry && pickupCountry !== deliveryCountry;
  const from = isInt ? pickupCountry : (pickup?.state ?? pickupCountry);
  const to = isInt ? deliveryCountry : (delivery?.state ?? deliveryCountry);
  if (!from && !to) return undefined;
  const label = isInt ? 'International Shipment' : 'Domestic Shipment';
  return `${label}${from ? ` — ${from}` : ''}${to ? ` → ${to}` : ''}`;
}

interface ShipmentBadgeProps {
  pickupAddress?: any;
  deliveryAddress?: any;
}

export function ShipmentBadge({ pickupAddress, deliveryAddress }: ShipmentBadgeProps) {
  const badge = buildShipmentBadge(pickupAddress, deliveryAddress);
  if (!badge) return null;
  return (
    <div style={{ padding: '10px 19px 0' }}>
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: '4px',
        fontSize: '12px', fontWeight: 500, color: '#1d4ed8',
        background: '#eff6ff', border: '1px solid #bfdbfe',
        borderRadius: '20px', padding: '2px 10px', whiteSpace: 'nowrap',
      }}>
        <Globe size={12} />
        {badge}
      </span>
    </div>
  );
}
