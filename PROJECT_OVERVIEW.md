# World TradeX (WTX) — Project Overview

## What it is

**World TradeX (WTX)** is a B2B trade platform for agricultural and commodity trading, built by **SoluLab**. It digitizes the full lifecycle of a cross-border trade deal — sourcing, quoting, ordering, compliance, payment, and physical shipment — by connecting every party in that transaction through its own dedicated web application. The codebase is an **Nx monorepo**: five Next.js apps sharing common libraries (`libs/shared/ui`, `libs/helper`), each independently built, tested, and deployed.

The platform is part of a family of "X"-branded services referenced throughout the code and env config:
- **WTX** — the trade platform itself (Buyer + Seller)
- **PPD** — Packers, Processors & Distributors (compliance/payments/ops backbone)
- **GoX** — the logistics/shipping side
- **TransX** — the transport-exchange layer GoX RFQs are matched through
- **PayX** — the payments backend behind bank transfers and PayX wallet payments

This doc covers the four platforms actually present in this repo: **Buyer (WTX)**, **Seller**, **PPD**, and **GoX (Logistics)**.

---

## 1. Buyer (WTX) — `apps/buyer`

**Who uses it:** buying companies sourcing agricultural/commodity goods.

**What it does:**
- **Product discovery** — browse/search the catalog (Algolia + Elasticsearch), view supplier storefronts.
- **RFQ (Request for Quotation)** — the platform's central workflow. A buyer posts a sourcing need (open RFQ) or targets a specific seller; sellers respond with quotes (price, lead time, package dimensions).
- **Order lifecycle** — once a quote is accepted, an order is created and tracked through a status stepper (Accepted → Payment Initiated → Payment Verified → On Hold → Process → Deliver to PPD → Processing → Ready for Pickup → In Transit → Delivered).
- **Payments** — pay via PPD (bank transfer/direct payment) or PayX wallet; Stripe and Plaid also integrated for banking flows.
- **Trade documents** — upload/view invoices, certificates of origin, packing lists, commercial invoices — gated by order status (hidden before `ON_HOLD`, since they aren't relevant yet).
- **Logistics arrangement (GoX)** — once a PPD purchase order exists, the buyer can raise a **GoX RFQ** (a separate, shipping-specific RFQ tied to that PO via `ppdPoId`) to get the goods physically moved, or the order can be routed to **FedEx** directly as a "third-party" shipment (own accordion UI, FedEx labels, tracking numbers, per-package trade docs).
- **Disputes & cancellation** — raise a dispute or cancel an order, subject to backend eligibility rules.
- **DSR custody** — a blockchain/NFT-flavored trust layer (`dsr-custody`, `blockchain-explorer`, `nft-card`) for tracing custody of trade documents/warehouse-receipt-style records through the trade.
- **Messaging, notifications, AI assistant** — real-time chat (Socket.io), order/RFQ notifications, and an AI helper for product/trade questions.

**Key data shape:** an order (`getOrder`) carries `sellerPo` / `ppdPo` / `transxPo` sub-objects depending on which party the leg belongs to, plus FedEx-specific fields (`fedexTranxOrder`, `fedexChildOrderMeta`, `logisticsBy: 'ThirdParty'`) when shipped via FedEx instead of a GoX/TransX carrier.

---

## 2. Seller — `apps/seller`

**Who uses it:** suppliers/manufacturers selling agricultural/commodity goods.

**What it does:**
- **Product catalog** — create/manage listings, pricing, inventory, bulk upload, and an **AI Mode** for auto-filling product forms from an uploaded image or PDF (auto-detects Agricultural vs. Livestock product type, category, dimensions, etc.).
- **RFQ response** — view open/invited RFQs from buyers, submit quotes with pricing and lead time.
- **Order fulfillment** — accept orders, prepare shipment, update status through pickup.
- **KYC/KYB onboarding & compliance** — identity/business verification, farm verification for agricultural sellers.
- **Storefront** — a public seller profile/storefront page (`seller-storefront`) for buyers to browse a specific supplier's catalog and ratings.
- **Analytics** — sales, RFQ win-rate, revenue dashboards.
- **Chat & support** — buyer communication, escalation to admin/PPD.

---

## 3. PPD — `apps/ppd`

**"Packers, Processors & Distributors."** This is the platform's **trust, compliance, and settlement backbone** — despite the name suggesting a narrower "payments" role, it functions as a full internal ops console.

**Who uses it:** internal payments/compliance/ops staff (and PPD-partner businesses that provide packing/processing services to buyers/sellers).

**What it does:**
- **Compliance review** — verify KYC/KYB documents submitted by buyers and sellers before they can trade.
- **Purchase orders (`ppdPo`)** — once a buyer-seller (or buyer-PPD) deal is agreed, PPD generates and owns the Purchase Order that most downstream logistics/payment steps key off (`ppdPoId`).
- **Settlements & disbursement** — track payment status, disburse funds to sellers, audit transaction history.
- **Dispute resolution** — intervene in payment-related disputes between buyers and sellers.
- **Services marketplace** — PPD businesses can list value-added services (e.g. "Export-Ready Packaging") that get attached to an order (`connectedPpdServices`), each with its own media/compliance-document snapshot.
- **Logistics-adjacent ops** — despite the name, PPD's own UI also manages drivers, vehicles, carriers, and purchase-order tracking — closer to an internal ops console than "just payments."
- **DSR Custody dashboard** — surfaces custody-chain status (e.g. "In Distribution") for orders it's responsible for.
- **FedEx-managed shipments** — many orders route through PPD as a FedEx "BSPG flow" (Buyer → PPD → FedEx), where PPD's UI shows the FedEx shipment card (tracking numbers, per-package labels, dimensions) directly, without a separate GoX/TransX RFQ.

---

## 4. GoX (Logistics) — `apps/logistics`

**Who uses it:** logistics/freight/carrier partners handling the physical transport leg of a trade.

**What it does:**
- **GoX RFQ fulfillment** — receives and responds to GoX RFQs raised by buyers (tied to a PPD purchase order via `ppdPoId`), which are matched through the **TransX** transport-exchange layer.
- **Shipment execution** — accepts transport jobs, manages pickup/delivery scheduling, tracks shipment status through to delivery.
- **Onboarding** — carrier/company registration and verification, parallel to Buyer/Seller/PPD's own onboarding flows.
- Structurally the simplest of the four apps — mostly marketing/landing content (`gox-landing`) plus the core RFQ-acceptance and tracking flow; it doesn't yet have some features the other three apps have (e.g. no GDPR delete/reactivate flow is implemented here, unlike Buyer/Seller/PPD).

---

## How the four platforms connect (end to end)

```
Buyer creates a product RFQ
        │
        ▼
Seller submits a quote  ──►  Buyer accepts  ──►  Order created
        │
        ▼
PPD generates the Purchase Order (ppdPo), verifies KYC/KYB,
handles payment/settlement, may attach PPD services
        │
        ├──► Shipped via GoX: Buyer raises a GoX RFQ against the ppdPo
        │      → matched through TransX → GoX/carrier picks up and delivers
        │
        └──► Shipped via FedEx directly: order becomes a "third-party"
               FedEx shipment (own accordion UI in Buyer/PPD/Seller — tracking
               numbers, labels, per-package trade documents)
        │
        ▼
Buyer's order tracker reflects both the commercial status (seller/PPD side)
and the physical shipment status (GoX or FedEx side) until Delivered,
at which point PPD settles funds and reviews/disputes can be raised.
```

**PayX** underlies the payment rails (bank transfer or PayX wallet) used at the PPD settlement step; **TransX** is the matching layer behind GoX RFQs, not a separate app in this repo.

---

## Tech stack (all four apps)

- **Framework:** Next.js 13 (App Router), React 18, TypeScript — each app is its own Nx project with its own `project.json`, port, and independent Vercel deployment.
- **State management:** Redux + Redux-Saga (+ Redux Toolkit in newer code), Redux Persist.
- **API layer:** GraphQL via Apollo Client (subscriptions via `graphql-ws`, file uploads via `apollo-upload-client`); each app has its own GraphQL endpoint(s), plus separate named Apollo links for sub-systems like GDPR and PayX.
- **Auth:** Firebase Authentication (email/Google/Apple) + JWT session cookies; a legacy AWS Amplify/AppSync scaffold remains from an earlier prototype.
- **Styling:** mixed Bootstrap/CSS Modules/Tailwind (marketing pages) plus Radix UI + `class-variance-authority` (shadcn/ui-style) in newer components.
- **Search:** Algolia + Elasticsearch.
- **Real-time:** Socket.io for chat, notifications, and live order/RFQ status.
- **Payments:** Stripe, Plaid, and the internal PayX service.
- **Shared code:** `libs/shared/ui` (RFQ cards, order-status steppers, trade-document viewers, the FedEx/third-party-logistics accordion, DSR custody UI) and `libs/helper` (shared utilities) — used across all apps so a fix in one place can (deliberately or not) affect multiple panels; some components have per-app forks or prop-gated variants where behavior needs to diverge.
- **CI/CD:** a GitHub Actions "DevSecOps" pipeline (secret scanning, SAST, TypeScript typecheck, dependency scanning, full build verification) gates merges before Vercel's Git integration auto-deploys.

---

## Core domain concepts

| Concept | Meaning |
|---|---|
| **RFQ** | Request for Quotation — the core buyer→seller (or buyer→GoX) negotiation workflow. |
| **PO / `ppdPo`** | The Purchase Order PPD generates once a deal is agreed; most downstream logistics/payment steps key off its ID. |
| **BSPG flow** | "Buyer → Seller/PPD → GoX" — shorthand used in the code/test data for the end-to-end order path, including FedEx-routed variants ("BSPG Flow (Buyer > PPD) FedEx"). |
| **Trade documents** | Invoices, certificates of origin, packing lists — uploaded per order/shipment, gated by order status. |
| **KYC/KYB** | Identity/business verification for buyers, sellers, and PPD partners before they can trade. |
| **DSR Custody** | A blockchain/NFT-flavored custody-tracking layer for trade documents (e.g. warehouse receipts) — a trust/traceability differentiator beyond a generic marketplace. |
| **GDPR deletion / reactivation** | Buyer/Seller/PPD each support a 14-day account-deletion grace period: logging in during that window redirects to a dedicated reactivate-account page instead of the normal app (enforced at the middleware level); GoX does not yet have this feature. |
