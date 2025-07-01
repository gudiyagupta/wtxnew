# WorldTradeX (WTX) – Monorepo

**WorldTradeX** (WTX) is a unified B2B trade platform streamlining global commerce between buyers, sellers, payment processors (PPD), and logistics providers (GoX). This monorepo houses all frontend applications (panels) and shared utilities using a scalable modular architecture.

---

## Panels Included

| Panel     | Description                                                                 
|-----------|-------------------------------------------------------------------------------
| **Buyer** | Platform for buyers to explore products, create RFQs, manage orders & payments 
| **Seller**| Portal for suppliers to manage inventory, respond to RFQs, and track sales     
| **PPD**   | Payment Processor Dashboard for compliance, settlements, and disbursements     


---

## Key Features by Panel

### Buyer Panel
- **Product Discovery**: Browse and filter products by category, specs, or seller.
- **RFQ Creation**: Generate requests for quotations for bulk or custom orders.
- **Order Management**: Track placed orders, delivery timelines, and status.
- **Payment Handling**: Seamlessly pay via integrated PPD system.
- **Document Upload**: Upload trade documents (invoices, contracts).
- **AI Assistant**: Get real-time help on product selection or trade processes.
- **Notifications**: Get updates for quotes, order progress, and disputes.

### Seller Panel
- **Product Catalog**: Create and manage product listings with pricing and inventory.
- **RFQ Response**: View and respond to buyer RFQs with quotes and lead time.
- **Order Fulfillment**: Accept orders, prepare shipping, update status.
- **Compliance Support**: Upload certificates and validate business info.
- **Analytics Dashboard**: Track sales, RFQ win-rate, and revenue.
- **Chat & Support**: Communicate with buyers or escalate to admin.

### PPD Panel
- **Compliance Review**: Verify KYB/KYC documents from buyers and sellers.
- **Transaction History**: Track and audit payments and settlements.
- **Settlement Management**: Handle fund disbursement to sellers.
- **Dispute Resolution**: Intervene in payment-related disputes.
- **Document Verification**: Accept/reject certificates and IDs.
- **Role Management**: Admin panel for managing PPD team and roles.
- **Audit Logs**: Keep a secure record of sensitive actions.

## Tech Stack
- **Framework:** Next.js (React)
- **Language:** TypeScript, JavaScript
- **Styling:** Bootstrap CSS, CSS Modules
- **State Management:** Redux
- **API:** GraphQL, REST
- **Other Tools:** Docker, Firebase, ESLint, Prettier

## Getting Started

### Prerequisites

- Node.js ≥ 16.x
- pnpm / yarn / npm (preferably **pnpm**)
- Nx CLI (optional but recommended)

# Install Nx globally:
```bash
- npm install -g nx

```
# From the root:

- pnpm install
# or
- npm install
# or
- yarn install

# To start a panel using Nx:

- nx serve buyer      # http://localhost:4200
- nx serve seller     # http://localhost:4201
- nx serve ppd        # http://localhost:4202

# Deployment
- Each app can be deployed independently to platforms like:

- Vercel (Next.js native)
- nx build gox

## Project Structure 
wtx/
├── apps/
│ ├── buyer/ # Buyer panel
│ ├── seller/ # Seller panel
│ ├── ppd/ # PPD (Payment Processor) panel
│ ├── gox/ # Logistics module (GoX)
│
├── packages/
│ ├── shared/ # Shared UI components, constants, utils
│ ├── graphql/ # Central GraphQL operations
│ ├── hooks/ # Shared custom React hooks
│
├── .env.local # Root-level env (if applicable)
├── docker-compose.yml # Compose for running multiple panels (optional)
├── package.json # Root scripts and dependencies
├── turbo.json / nx.json # Turborepo / Nx workspace config (if used)
└── ...

## Environment Variables 

# Base URLs

- NEXT_PUBLIC_BASE_URL_SELLER=
- NEXT_PUBLIC_BASE_URL_BUYER=
- NEXT_PUBLIC_BASE_URL_PPD=
- NEXT_PUBLIC_BASE_URL_TRANSX=
- NEXT_PUBLIC_BASE_URL_ADMIN=
- NEXT_PUBLIC_BASE_URL_LOGISTICS=
- NEXT_PUBLIC_SHIP_ENGINE_BASE_URL=

## Core Configuration
- NODE_ENV=
- AUTH_SUBDOMIN=
## Algolia Search
- NX_ALGOLIA_API_ID=
- NX_ALGOLIA_API_KEY= 

## Elastic Search
- NEXT_PUBLIC_ELASTIC_SEARCH_BASE_URL=
- NEXT_PUBLIC_PRODUCT_ELASTIC_SEARCH_BASE_URL=
- NEXT_PUBLIC_USER_NAME=
- NEXT_PUBLIC_USER_PASSWORD=

## Real-Time & Sockets
- NEXT_PUBLIC_SOCKET_URL=
## Plaid Integration
- NEXT_PUBLIC_PLAID_URL=

## Countries/States API
- NEXT_PUBLIC_COUNTRIES_STATES_API=
## PayX Integration
- NEXT_PUBLIC_PAYX_URL=
- NEXT_PUBLIC_PAYX_SOCKET_URL=
## Firebase
- NEXT_PUBLIC_FIREBASE_API_KEY=
- NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
- NEXT_PUBLIC_FIREBASE_PROJECT_ID=
- NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
- NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
- NEXT_PUBLIC_FIREBASE_APP_ID=
- NEXT_PUBLIC_FIREBASE_MEASURMENTID=
- NEXT_PUBLIC_FIREBASR_VAPID_KEY=
## Tracking
- NEXT_PUBLIC_FEDEX_TRACKING_URL=
## Zendesk Support
- NEXT_PUBLIC_ZENDESK_EMAIL=
- NEXT_PUBLIC_REACT_APP_ZENDESK=
- NEXT_PUBLIC_SELLER_ZENDESK_TOKEN=
- NEXT_PUBLIC_BUYER_ZENDESK_TOKEN=
- NEXT_PUBLIC_PPD_ZENDESK_TOKEN=
## Encryption
- NEXT_PUBLIC_CRYPTO_SECRET_KEY=
## CSV Templates
- NEXT_PUBLIC_CSV_TEMPLATE=
## App Store Links
- NEXT_PUBLIC_BUYER_APP_STORE_URL=
- NEXT_PUBLIC_BUYER_PLAY_STORE_URL=
## AI Assistant
- NEXT_PUBLIC_AI_ASSISTANCE_QUERY=
## GraphQL APIs per Panel
 # Buyer Panel
   - NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV=
 # Seller Panel
   - NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV=
 # PPD Panel
   - NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV=

## Linting & Formatting

- **Linting:** ESLint (`npm run lint`)
- **Formatting:** Prettier (auto-formatted on commit via lint-staged)

