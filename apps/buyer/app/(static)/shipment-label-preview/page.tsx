'use client';

const ShipmentLabelPreview = () => {
  const data = {
    transx: { businessName: 'Transx Logistics' },
    buyer: {
      fullName: 'Buyer User',
      address: {
        addressLine1: '123 Market St',
        addressLine2: 'Suite 10',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
      },
    },
    integrityTracker: true,
    transxPo: { transXOrderId: 'TX-123456' },
    id: 'PO-56d1f5',
    createdAt: '2026-02-23',
    totalUnits: 24,
    weight: 120,
    unit: 'kg',
    trackingNumber: 'TRK-987654',
  };

  const pickUpData = {
    businessName: 'Seller Warehouse',
    address: {
      addressLine1: '456 Industrial Rd',
      addressLine2: '',
      city: 'Hartford',
      state: 'CT',
      zipCode: '06103',
    },
  };

  const transxAddress = '77 Logistics Park, Boston, MA 02110';
  const transxEmail = 'support@transx.com';
  const transxPhone = '+1 (555) 123-4567';
  const pickupAddress = 'PU-ADDR-001';
  const deliveryAddress = 'DL-ADDR-002';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Shipment Label</title>
    <style>
        body {
            font-family: Arial, sans-serif;
        }
        .container {
            width: 600px;
            margin: 0 auto;
            padding: 20px;
            border: 1px solid #000;
            position: relative;
        }
        .header, .footer {
            margin-bottom: 10px;
        }
        .header img {
            max-width: 150px;
        }
        .contact-info {
            text-align: right;
            font-size: 0.9em;
            margin-bottom: 20px;
        }
        .section-title {
            font-weight: bold;
        }
        .info-section {
            margin: 10px 0;
        }
        .info-section div {
            margin-bottom: 5px;
        }
        .yellow-box {
            background-color: yellow;
            font-weight: bold;
            padding: 5px;
            display: inline-block;
        }
        .watermark {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            color: lightgray;
            font-size: 48px;
            opacity: 0.5;
            z-index: -1;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <img src="https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png" alt="World TradeX Logo">
        </div>
        <div class="contact-info">
            <strong>${data?.transx?.businessName || 'N/A'}</strong><br>
            Business Address<br>
            ${transxAddress}<br>
            Email: ${transxEmail}<br>
            Contact at: ${transxPhone}
        </div>
        <center><b><p style="font-size:x-large">WORLD TRADE X</p></b></center>
        <div class="info-section">
            <div><span class="section-title">Pick Up From:</span></div>
            <div>${pickUpData?.businessName || 'N/A'}</div>
            <div>${pickUpData?.address?.addressLine1 || 'N/A'}, ${pickUpData?.address?.addressLine2 || ''}, ${pickUpData?.address?.city || 'N/A'}</div>
            <div>${pickUpData?.address?.state || 'N/A'} CT ${pickUpData?.address?.zipCode || 'N/A'}</div>
            <div class="yellow-box">${pickupAddress}</div>
        </div>
        <div class="info-section">
            <div><span class="section-title">SHIP TO:</span></div>
            <div>${data?.buyer?.fullName || 'N/A'}</div>
            <div>${data?.buyer?.address?.addressLine1 || 'N/A'}, ${data?.buyer?.address?.addressLine2 || ''}, ${data?.buyer?.address?.city || 'N/A'}</div>
            <div>${data?.buyer?.address?.state || 'N/A'} CT ${data?.buyer?.address?.zipCode || 'N/A'}</div>
            <div class="yellow-box">${deliveryAddress}</div>
        </div>
        <div class="info-section">
            <div>Is Tracker Assigned: ${data?.integrityTracker !== undefined ? data.integrityTracker : 'N/A'}</div>
            <div>PO ID: ${data?.transxPo?.transXOrderId || 'N/A'}</div>
            <div>Sub PO ID: ${data?.id || 'N/A'}</div>
            <div>Created On: ${data?.createdAt || 'N/A'}</div>
            <div>Total Units: ${data?.totalUnits || 'N/A'}</div>
            <div>Weight: ${data?.weight || 'N/A'} ${data?.unit || 'N/A'}</div>
            <div>Tracking Number: ${data?.trackingNumber || 'N/A'}</div>
        </div>
    </div>
</body>
</html>`;

  return (
    <div
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default ShipmentLabelPreview;
