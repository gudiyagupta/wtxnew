'use client';

import { Card, Button, Table } from 'react-bootstrap';
import Image from 'next/image';
import wtxMaskLogo from '../../../assets/rfq/wtx-mask-logo.png';
import styles from './page.module.css';

// Dummy data based on the image
const dummyData = {
  shippingLabel: {
    boxId: 'CARDG0748-8349',
    orderDetails: {
      poId: 'FD2843',
      trackerId: '654128945120',
      shippingDate: '15/11/2025',
    },
    transport: {
      qxName: 'Delhivery Logisistics',
      driverName: 'Bikram Driver',
      contactNumber: '+01 93939 33923',
      vehicleNumber: 'MH25HD2368',
    },
    shipTo: {
      address: '6A Fraser Street, PECK SLP New York, 10038 US',
      contactPersonName: 'Jordan Smith',
      phoneNumber: '+17898073373',
      emailAddress: 'Jordansmith@worldtrade.com',
    },
    shipFrom: {
      address: '03 Victor Street, PECK SLP New York, 10038 US',
      contactPersonName: 'Mihail Rogers',
      phoneNumber: '+17898073373',
      emailAddress: 'mihailrogers@worldtrade.com',
    },
    package: {
      length: '40 IN',
      width: '40 IN',
      height: '40 IN',
      weight: '40 KG',
    },
    product: {
      productName: 'Apples',
      integrityTrackerAttached: 'Yes',
      notes: 'Fragile items, handle with care',
    },
  },
  invoice: {
    transactionId: '#2597950425',
    date: '5:44 am, May 20th, 2025 (PDT)',
    soldBy: {
      seller: 'Bikram Farmers Ltd.',
      address: 'Ahmedabad, Gujarat',
    },
    shipTo: {
      buyer: 'Sparsh Dubey',
      address:
        'Rajat lala, 1105, Addore Aspire, University Road Addore Aspire, University Area AHMEDABAD, GUJARAT 380015,1105,',
    },
    purchaseOrder: {
      poNumber: '#2597950425',
      orderDate: '4:55 am, May 20th, 2025 (PDT)',
    },
    orderItems: [
      {
        name: 'Apples',
        qty: 10,
        unitPrice: 9.0,
        amount: 90.0,
      },
    ],
    summary: {
      itemTotal: 90.0,
      platformFee: 46.37,
      subtotalExclTax: 136.37,
    },
    payment: {
      amountPaid: 140.45,
      orderAmount: 136.37,
      paymentProcessingFee: 4.08,
      amountOutstanding: 0.0,
    },
  },
};

export default function ShippingLabelPage() {
  const { shippingLabel, invoice } = dummyData;

  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Shipping Label & Invoice</h1>
        <Button className={styles.downloadButton}>Download</Button>
      </div>

      {/* Shipping Label Per Box Section */}
      <Card className={`mb-4 ${styles.shippingCard}`}>
        <Card.Body className="p-0">
          <div className={styles.shippingLabelHeader}>
            <div className={styles.boxId}>{shippingLabel.boxId}</div>
            <div className={styles.logoContainer}>
              <Image
                src={wtxMaskLogo}
                alt="WORLD TRADE Logo"
                width={150}
                height={40}
                className={styles.logoImage}
              />
            </div>
          </div>
          <div className={styles.shippingLabelContent}>
           
           

            {/* Order Details and Transport Details Side by Side */}
            <div className={`${styles.orderTransportWrapper} mt-3`}>
              {/* Order Details Column */}
              <div className={styles.orderTransportColumn}>
                <h6 className={`mb-3 fw-bold ${styles.sectionSubTitle}`}>
                  Order Details
                </h6>
                <div className={styles.sectionDivider}></div>
                <div className={`${styles.infoSection} mt-3`}>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>PO ID:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.orderDetails.poId}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Tracker ID:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.orderDetails.trackerId}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Shipping date:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.orderDetails.shippingDate}
                    </span>
                  </div>
                </div>
              </div>

              {/* Transport Details Column */}
              <div className={styles.orderTransportColumn}>
                <h6 className={`mb-3 fw-bold ${styles.sectionSubTitle}`}>
                  Transport Details
                </h6>
                <div className={styles.sectionDivider}></div>
                <div className={`${styles.infoSection} mt-3`}>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>GoX Name:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.transport.qxName}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Drive Name:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.transport.driverName}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Contact Number:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.transport.contactNumber}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Vehicle Number:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.transport.vehicleNumber}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Ship To and Ship From Side by Side */}
            <div className={`${styles.addressWrapper} mt-4`}>
              <div className={styles.addressColumn}>
                <h6 className={`mb-3 fw-bold ${styles.sectionSubTitle}`}>
                  Ship To:
                </h6>
                <div className={styles.addressContent}>
                  <div className={styles.addressRow}>
                    <span className={styles.addressLabel}>Address:</span>
                    <span className={styles.addressValue}>
                      {shippingLabel.shipTo.address}
                    </span>
                  </div>
                  <div className={styles.addressRow}>
                    <span className={styles.addressLabel}>
                      Contact Person Name:
                    </span>
                    <span className={styles.addressValue}>
                      {shippingLabel.shipTo.contactPersonName}
                    </span>
                  </div>
                  <div className={styles.addressRow}>
                    <span className={styles.addressLabel}>Phone Number:</span>
                    <span className={styles.addressValue}>
                      {shippingLabel.shipTo.phoneNumber}
                    </span>
                  </div>
                  <div className={styles.addressRow}>
                    <span className={styles.addressLabel}>Email Address:</span>
                    <span className={styles.addressValue}>
                      {shippingLabel.shipTo.emailAddress}
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.addressColumn}>
                <h6 className={`mb-3 fw-bold ${styles.sectionSubTitle}`}>
                  Ship From:
                </h6>
                <div className={styles.addressContent}>
                  <div className={styles.addressRow}>
                    <span className={styles.addressLabel}>Address:</span>
                    <span className={styles.addressValue}>
                      {shippingLabel.shipFrom.address}
                    </span>
                  </div>
                  <div className={styles.addressRow}>
                    <span className={styles.addressLabel}>
                      Contact Person Name:
                    </span>
                    <span className={styles.addressValue}>
                      {shippingLabel.shipFrom.contactPersonName}
                    </span>
                  </div>
                  <div className={styles.addressRow}>
                    <span className={styles.addressLabel}>Phone Number:</span>
                    <span className={styles.addressValue}>
                      {shippingLabel.shipFrom.phoneNumber}
                    </span>
                  </div>
                  <div className={styles.addressRow}>
                    <span className={styles.addressLabel}>Email Address:</span>
                    <span className={styles.addressValue}>
                      {shippingLabel.shipFrom.emailAddress}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Package Dimension/Weight and Product Details Side by Side */}
            <div className={`${styles.orderTransportWrapper} mt-4`}>
              {/* Package Dimension/Weight Column */}
              <div className={styles.orderTransportColumn}>
                <h6 className={`mb-3 fw-bold ${styles.sectionSubTitle}`}>
                  Package Dimension/Weight
                </h6>
                <div className={styles.sectionDivider}></div>
                <div className={`${styles.infoSection} mt-3`}>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Length:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.package.length}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Width:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.package.width}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Height:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.package.height}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Weight:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.package.weight}
                    </span>
                  </div>
                </div>
              </div>

              {/* Product Details Column */}
              <div className={styles.orderTransportColumn}>
                <h6 className={`mb-3 fw-bold ${styles.sectionSubTitle}`}>
                  Product Details
                </h6>
                <div className={styles.sectionDivider}></div>
                <div className={`${styles.infoSection} mt-3`}>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Product Name:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.product.productName}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>
                      Integrity Tracker Attached:
                    </span>
                    <span className={styles.infoValue}>
                      {shippingLabel.product.integrityTrackerAttached}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Notes:</span>
                    <span className={styles.infoValue}>
                      {shippingLabel.product.notes}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Invoice Receipt Section */}
      <Card className={`mb-4 ${styles.invoiceCard}`}>
        <Card.Body className="p-0">
          <div className={styles.invoiceHeader}>
            <div className={styles.invoiceHeaderLeft}>
              <div className={styles.transactionInfo}>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Transaction ID:</span>
                  <span className={`${styles.infoValue} fw-bold`}>
                    {invoice.transactionId}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Date:</span>
                  <span className={`${styles.infoValue} fw-bold`}>
                    {invoice.date}
                  </span>
                </div>
              </div>
            </div>
            <div className={styles.invoiceLogoContainer}>
              <Image
                src={wtxMaskLogo}
                alt="WORLD TRADE Logo"
                width={150}
                height={40}
                className={styles.logoImage}
              />
            </div>
          </div>
          <div className={styles.invoiceContent}>
            {/* Sold by and Ship to Side by Side */}
            <div className={`${styles.orderTransportWrapper} mt-3`}>
              <div className={styles.orderTransportColumn}>
                <h6 className={`mb-3 fw-bold ${styles.sectionSubTitle}`}>
                  Sold by
                </h6>
                <div className={styles.sectionDivider}></div>
                <div className={`${styles.infoSection} mt-3`}>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Seller</span>
                    <span className={`${styles.infoValue} fw-bold`}>
                      {invoice.soldBy.seller}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Address</span>
                    <span className={styles.infoValue}>
                      {invoice.soldBy.address}
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.orderTransportColumn}>
                <h6 className={`mb-3 fw-bold ${styles.sectionSubTitle}`}>
                  Ship to
                </h6>
                <div className={styles.sectionDivider}></div>
                <div className={`${styles.infoSection} mt-3`}>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Buyer</span>
                    <span className={`${styles.infoValue} fw-bold`}>
                      {invoice.shipTo.buyer}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Address</span>
                    <span className={styles.infoValue}>
                      {invoice.shipTo.address}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Purchase Order Details - Horizontal Layout */}
            <div className={`${styles.purchaseOrderDetails} mt-4`}>
              <div className={styles.purchaseOrderRow}>
                <div className={styles.purchaseOrderLeft}>
                  <span className={styles.infoLabel}>
                    Purchase Order Number
                  </span>
                  <span className={`${styles.infoValue} fw-bold`}>
                    {invoice.purchaseOrder.poNumber}
                  </span>
                </div>
                <div className={styles.purchaseOrderRight}>
                  <span className={styles.infoLabel}>Order Date:</span>
                  <span className={styles.infoValue}>
                    {invoice.purchaseOrder.orderDate}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Details Section - Full Width */}
            <div className={`${styles.orderDetailsCard} mt-4`}>
              <div className={styles.orderDetailsHeader}>
                <h6 className={`fw-bold ${styles.sectionSubTitle}`}>
                  Order details
                </h6>
              </div>
              <div className={styles.orderDetailsContent}>
                <Table className={styles.orderTable}>
                  <thead>
                    <tr>
                      <th className={styles.itemColumn}>Order details</th>
                      <th>Qty</th>
                      <th>Unit Price</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.orderItems.map((item, index) => (
                      <tr key={index}>
                        <td className={styles.itemColumn}>{item.name}</td>
                        <td className={styles.qtyColumn}>{item.qty}</td>
                        <td className={styles.priceColumn}>
                          USD {item.unitPrice.toFixed(2)}
                        </td>
                        <td className={styles.amountColumn}>
                          USD {item.amount.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>

                {/* Summary of Charges - Below the table */}
                <div className={styles.summarySection}>
                  <div className={styles.summaryRow}>
                    <span className={styles.summaryLabel}>Item Total</span>
                    <span className={styles.summaryValue}>
                      USD {invoice.summary.itemTotal.toFixed(2)}
                    </span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span className={styles.summaryLabel}>Platform Fee</span>
                    <span className={styles.summaryValue}>
                      USD {invoice.summary.platformFee.toFixed(2)}
                    </span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span className={`${styles.summaryLabel} fw-bold`}>
                      Subtotal (excl. Tax):
                    </span>
                    <span
                      className={`${styles.summaryValue} ${styles.summaryBold}`}
                    >
                      USD {invoice.summary.subtotalExclTax.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className={styles.summarySection}>
                  <div className={styles.summaryRow}>
                    <span className={`${styles.summaryLabel} fw-bold`}>
                      amount paid (excl. Tax):
                    </span>
                    <span
                      className={`${styles.summaryValue} ${styles.summaryBold}`}
                    >
                      USD {invoice.payment.amountPaid.toFixed(2)}
                    </span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span className={`${styles.summaryLabel} fw-bold`}>
                      order amount (excl. Tax):
                    </span>
                    <span
                      className={`${styles.summaryValue} ${styles.summaryBold}`}
                    >
                      USD {invoice.payment.orderAmount.toFixed(2)}
                    </span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span className={`${styles.summaryLabel} fw-bold`}>
                      payment processing fee (excl. Tax):
                    </span>
                    <span
                      className={`${styles.summaryValue} ${styles.summaryBold}`}
                    >
                      USD {invoice.payment.paymentProcessingFee.toFixed(2)}
                    </span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span className={`${styles.summaryLabel} fw-bold`}>
                      amount outstanding (excl. Tax):
                    </span>
                    <span
                      className={`${styles.summaryValue} ${styles.summaryBold}`}
                    >
                      USD {invoice.payment.amountOutstanding.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className={`${styles.summarySection}} mt-4`}></div>
              </div>
            </div>

            {/* Payment Details Section - Full Width Below */}
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}
