import {
  RefreshCw,
  FileCheck,
  Eye,
  TrendingUp,
  Clock,
  MapPin,
  Award,
  PackageCheck,
  MessageSquare,
  Sprout,
  Factory,
  Truck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export const heroImg =
  'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=1600&q=80';
export const farmImg =
  'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80';
export const logisticsImg =
  'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80';
export const processingImg =
  'https://images.unsplash.com/photo-1565793298595-6a879b1d9492?auto=format&fit=crop&w=1200&q=80';

export interface VerifyPillar {
  title: string;
  body: string;
}

export const verifyPillars: VerifyPillar[] = [
  {
    title: 'Entity verification',
    body: 'Legal business registration documents, jurisdiction, operating address. No PO-box-only operations. No shell companies. No "DBA" stacks obscuring who\'s actually behind the listing.',
  },
  {
    title: 'Ultimate beneficial owner (UBO)',
    body: 'Anyone holding 25% or more of the entity is identified, documented, and screened personally. No anonymous ownership hiding behind a corporate veil.',
  },
  {
    title: 'Sanctions, AML & PEP screening',
    body: 'Every entity and every UBO runs against OFAC, EU consolidated lists, UN sanctions lists, and politically-exposed-persons databases. Continuously. Not just at onboarding.',
  },
  {
    title: 'Industry-specific credentials',
    body: 'USDA Farm Numbers, USDA Organic, EU Organic, JAS, Fair Trade, GLOBALG.A.P., HACCP, BRC, SQF, kosher and halal certifications, cold-chain credentials — reviewed by the WTX verification team, not auto-accepted on upload.',
  },
  {
    title: 'Operational capacity',
    body: 'For sellers: farm details, growing capacity, harvest windows, processing capability. For PPDs: facility specs, equipment, throughput, cold-chain. For logistics: fleet size, mode coverage, certifications.',
  },
  {
    title: 'Transaction history',
    body: 'Once a supplier transacts on the platform, every order they fulfill builds an auditable performance record visible to future buyers — delivery rates, dispute rates, on-time performance.',
  },
];

export interface ContinuousCheck {
  icon: LucideIcon;
  title: string;
  body: string;
}

export const continuousChecks: ContinuousCheck[] = [
  {
    icon: RefreshCw,
    title: 'Continuous sanctions & AML monitoring',
    body: 'Accounts re-screened against updated watchlists in real time.',
  },
  {
    icon: FileCheck,
    title: 'Re-verification on material change',
    body: 'Ownership change, address change, banking change, certification expiry — each triggers a fresh review.',
  },
  {
    icon: Eye,
    title: 'Adverse media monitoring',
    body: 'Public news flags reviewed against the supplier file.',
  },
  {
    icon: TrendingUp,
    title: 'Performance monitoring',
    body: "Disputes, late deliveries, and quality failures aggregate against the supplier's record.",
  },
  {
    icon: Clock,
    title: 'Periodic full re-verification',
    body: 'Every supplier re-clears the full stack on a scheduled cadence.',
  },
];

export interface StorefrontItem {
  icon: LucideIcon;
  label: string;
}

export const storefrontItems: StorefrontItem[] = [
  { icon: MapPin, label: 'Farm or facility details with map and operating address' },
  { icon: Award, label: 'Certifications with issuing body, document, and expiry date' },
  { icon: FileCheck, label: 'Business registration linked to the entity' },
  { icon: PackageCheck, label: 'Product catalog with current and future availability' },
  { icon: TrendingUp, label: 'Performance metrics as transaction history accumulates' },
  { icon: MessageSquare, label: 'In-storefront chat — direct communication with the verified entity' },
];

export const protections = [
  'Sending funds to a shell company',
  'Discovering after delivery that "the farm" is actually a trading desk',
  'Hitting an OFAC violation through an unscreened counterparty',
  "A certification document that doesn't match anything the issuing body has on file",
  'A supplier whose business registration lapsed two years ago',
  "A dispute against a counterparty you can't legally identify",
];

export interface SupplierTrack {
  icon: LucideIcon;
  title: string;
  body: string;
  image: string;
  loginUrl: string;
}

export const supplierTracks: SupplierTrack[] = [
  {
    icon: Sprout,
    title: 'Seller network',
    body: 'Farmers, cooperatives, producers.',
    image: farmImg,
    loginUrl: `${process.env.NEXT_PUBLIC_BASE_URL_SELLER ?? ''}/login`,
  },
  {
    icon: Factory,
    title: 'PPD network',
    body: 'Processors, packers, distributors.',
    image: processingImg,
    loginUrl: `${process.env.NEXT_PUBLIC_BASE_URL_PPD ?? ''}/login`,
  },
  {
    icon: Truck,
    title: 'GoX network',
    body: 'Logistics & cold-chain providers.',
    image: logisticsImg,
    loginUrl: `${process.env.NEXT_PUBLIC_BASE_URL_TRANSX ?? ''}/login`,
  },
];

export const onboardingData = [
  { name: 'Other B2B platforms', minutes: 5, fill: '#FF5561' },
  { name: 'WTX (under 72h)', minutes: 4320, fill: '#034189' },
];
