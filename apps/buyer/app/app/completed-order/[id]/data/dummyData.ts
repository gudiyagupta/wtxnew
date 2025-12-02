export const dummyOrderData = {
  rfqId: 'RFQ3839293',
  poId: 'PO33333322',
  quoteId: 'QT33333322',
  sellerPartner: 'Basmati Rice Cake',
  startedDate: '29 Jan 2025',
  deliveryAt: '22-Aug-25, 10:26',
  transportPartner: 'GoX',
  
  productDetails: {
    name: 'Basmati Rice Cake',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=80&h=80&fit=crop',
    rating: 4.7,
    isVerified: true,
    sellerName: 'Packers Processors Distrib...',
    sellerAddress: '456 Market Street, Apartment 12B,',
    hsCode: 'N/A',
    category: 'Baked Goods',
    subCategory: 'Wheat-Based Snacks',
    productName: 'Basmati Rice',
    qtyForQuote: '150 TON',
    integrityTrackerRequired: 'NO',
    sellerContact: {
      name: 'Michael Jordan',
      phone: '+011 38393 36293',
      email: 'michael4783@hotmail.com',
    },
  },

  paymentSummary: {
    status: 'Full payment (USD 136.37)',
    paidOn: '2025-05-20 04:55:41',
    itemSubtotal: 900.00,
    platformFee: 10.00,
    tracker: null,
    subtotal: 136.37,
    total: 910.00,
    currency: 'USD',
    paymentMethod: 'Credit/debit card',
  },

  transportDetails: {
    pickupDate: '04 Feb 2025',
    deliveryDate: '06 Feb 2025',
    productQuality: '10 Ton',
    noOfItems: 323,
    status: '---',
    carrier: {
      name: 'GoX',
      company: 'TransRoute Logistics Inc.',
      contact: 'Jenna Rowland',
      phone: '+1(305) 672-0943',
      containerLorry: 'Container Lorry ABC 4721',
    },
    pickup: {
      address: '258 Eastport Manor Road Juarez',
      city: 'United States Brookhaven New York 11949',
      contact: 'David Miller',
      phone: '+001 49082 74592',
    },
    delivery: {
      address: '412 Maple Ridge Avenue Brookhaven Juarez',
      city: 'New York T1950 United Stat',
      contact: 'David Miller',
      phone: '+001 49082 74592',
    },
  },

  transportItems: Array.from({ length: 20 }, (_, i) => ({
    sku: `CMRO000000-${String(i + 1).padStart(2, '0')}`,
    trackerInfo: 'TM000000000000',
    temperature: 33,
    humidity: 89.03,
    lastUpdate: '9:30:02 PM 20 Jan 2020',
    status: 'In Transit',
  })),
};

