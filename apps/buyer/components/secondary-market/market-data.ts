import { ANIMALS, FARMERS, NO_PROFILE_IMAGE } from '../../assets';
import { SecondaryMarketItem } from './types';

export type SecondaryMarketMode = 'all' | 'resale' | 'livestock';

export interface SecondaryMarketFilterCategory {
  id: string;
  name: string;
  subcategories: Array<{
    id: string;
    name: string;
  }>;
}

export const LIVESTOCK_KEYWORDS = [
  'livestock',
  'cattle',
  'sheep',
  'goat',
  'goats',
  'pig',
  'pigs',
  'swine',
  'cow',
  'cows',
  'calf',
  'calves',
  'bull',
  'buffalo',
  'horse',
  'horses',
  'lamb',
  'ram',
  'ewe',
  'poultry',
  'chicken',
  'broiler',
  'hen',
  'duck',
  'turkey',
];

export const DUMMY_LIVESTOCK_CATEGORIES: SecondaryMarketFilterCategory[] = [
  {
    id: 'livestock',
    name: 'Livestock',
    subcategories: [
      { id: 'livestock-cattle', name: 'Cattle' },
      { id: 'livestock-sheep', name: 'Sheep' },
      { id: 'livestock-pigs', name: 'Pigs' },
    ],
  },
];

export const DUMMY_LIVESTOCK_ITEMS: SecondaryMarketItem[] = [
  {
    id: 'dummy-livestock-1',
    isDummy: true,
    createdAt: '2026-04-05T10:00:00.000Z',
    productName: 'Angus Cattle',
    description: 'Premium Angus cattle listed while livestock marketplace APIs are being integrated.',
    orderType: 'FIXED_PRICE',
    estimatedPreparationTime: 2,
    fixedPriceDetails: {
      price: 2800,
      availableUntil: '2026-04-18T10:00:00.000Z',
    },
    locationLabel: 'Kansas, USA',
    etaLabel: '2 Days',
    statusLabel: 'IN TRANSIT',
    image: NO_PROFILE_IMAGE.src,
    poDetails: {
      categoryName: 'Livestock',
      subcategoryName: 'Cattle',
      item: {
        categoryName: 'Livestock',
        subCategoryName: 'Cattle',
        quantity: 80,
        unit: 'Head',
        image: NO_PROFILE_IMAGE.src,
      },
    },
  },
  {
    id: 'dummy-livestock-2',
    isDummy: true,
    createdAt: '2026-04-06T11:00:00.000Z',
    productName: 'Merino Sheep',
    description: 'Healthy Merino sheep available for livestock in-transit showcase data.',
    orderType: 'FIXED_PRICE',
    estimatedPreparationTime: 3,
    fixedPriceDetails: {
      price: 3200,
      availableUntil: '2026-04-19T11:00:00.000Z',
    },
    locationLabel: 'Oklahoma, USA',
    etaLabel: '3 Days',
    statusLabel: 'IN TRANSIT',
    image: NO_PROFILE_IMAGE.src,
    poDetails: {
      categoryName: 'Livestock',
      subcategoryName: 'Sheep',
      item: {
        categoryName: 'Livestock',
        subCategoryName: 'Sheep',
        quantity: 150,
        unit: 'Head',
        image: NO_PROFILE_IMAGE.src,
      },
    },
  },
  {
    id: 'dummy-livestock-3',
    isDummy: true,
    createdAt: '2026-04-07T12:00:00.000Z',
    productName: 'Dorper Pigs',
    description: 'Sample Dorper pigs listing for the livestock in-transit filtered marketplace page.',
    orderType: 'FIXED_PRICE',
    estimatedPreparationTime: 1,
    fixedPriceDetails: {
      price: 4100,
      availableUntil: '2026-04-17T12:00:00.000Z',
    },
    locationLabel: 'Nebraska, USA',
    etaLabel: '1 Day',
    statusLabel: 'IN TRANSIT',
    image: NO_PROFILE_IMAGE.src,
    poDetails: {
      categoryName: 'Livestock',
      subcategoryName: 'Pigs',
      item: {
        categoryName: 'Livestock',
        subCategoryName: 'Pigs',
        quantity: 200,
        unit: 'Head',
        image: NO_PROFILE_IMAGE.src,
      },
    },
  },
  {
    id: 'dummy-livestock-4',
    isDummy: true,
    createdAt: '2026-04-08T13:00:00.000Z',
    productName: 'Angus Cattle',
    description: 'Placeholder Angus cattle listing shown until livestock API integration is ready.',
    orderType: 'FIXED_PRICE',
    estimatedPreparationTime: 4,
    fixedPriceDetails: {
      price: 3600,
      availableUntil: '2026-04-20T13:00:00.000Z',
    },
    locationLabel: 'Texas, USA',
    etaLabel: '4 Days',
    statusLabel: 'IN TRANSIT',
    image: NO_PROFILE_IMAGE.src,
    poDetails: {
      categoryName: 'Livestock',
      subcategoryName: 'Cattle',
      item: {
        categoryName: 'Livestock',
        subCategoryName: 'Cattle',
        quantity: 100,
        unit: 'Head',
        image: NO_PROFILE_IMAGE.src,
      },
    },
  },
];

const calculateDaysUntilDate = (dateValue?: string | null) => {
  if (!dateValue) return 0;

  const expiryTime = new Date(dateValue).getTime();
  if (Number.isNaN(expiryTime)) {
    return 0;
  }

  const remainingTime = expiryTime - Date.now();
  if (remainingTime <= 0) {
    return 0;
  }

  return Math.ceil(remainingTime / (1000 * 60 * 60 * 24));
};

const DUMMY_LIVESTOCK_DETAIL_OVERRIDES: Record<
  string,
  {
    buyerName: string;
    buyerBusinessName: string;
    buyerAddress: {
      addressLine1: string;
      city: string;
      state: string;
      country: string;
      postalCode: string;
    };
    sellerBusinessName: string;
    sellerContactName: string;
    sellerEmail: string;
    sellerPhone: string;
    sellerAddress: {
      addressLine1: string;
      city: string;
      state: string;
      country: string;
      zipCode: string;
    };
    farmName: string;
    notes: string;
    galleryImages: string[];
  }
> = {
  'dummy-livestock-1': {
    buyerName: 'Ethan Walker',
    buyerBusinessName: 'Prairie Livestock Buyers',
    buyerAddress: {
      addressLine1: '825 Market Yard Road',
      city: 'Kansas City',
      state: 'Kansas',
      country: 'USA',
      postalCode: '66101',
    },
    sellerBusinessName: 'Heartland Angus Ranch',
    sellerContactName: 'Mason Reed',
    sellerEmail: 'sales@heartlandangus.example',
    sellerPhone: '+1 913 555 0144',
    sellerAddress: {
      addressLine1: '1420 Ranch Creek Lane',
      city: 'Topeka',
      state: 'Kansas',
      country: 'USA',
      zipCode: '66603',
    },
    farmName: 'Heartland Angus Ranch',
    notes:
      'This is dummy livestock in-transit data for the marketplace detail page until the livestock API is integrated.',
    galleryImages: [ANIMALS.src, FARMERS.src, NO_PROFILE_IMAGE.src],
  },
  'dummy-livestock-2': {
    buyerName: 'Noah Peterson',
    buyerBusinessName: 'Meridian Wool Traders',
    buyerAddress: {
      addressLine1: '114 Commerce Square',
      city: 'Tulsa',
      state: 'Oklahoma',
      country: 'USA',
      postalCode: '74103',
    },
    sellerBusinessName: 'Rolling Meadows Sheep Farm',
    sellerContactName: 'Ava Bennett',
    sellerEmail: 'hello@rollingmeadows.example',
    sellerPhone: '+1 918 555 0121',
    sellerAddress: {
      addressLine1: '98 Meadow View Road',
      city: 'Stillwater',
      state: 'Oklahoma',
      country: 'USA',
      zipCode: '74074',
    },
    farmName: 'Rolling Meadows Sheep Farm',
    notes:
      'Merino sheep dummy listing used to keep the livestock detail experience aligned with the order resale page design.',
    galleryImages: [FARMERS.src, ANIMALS.src, NO_PROFILE_IMAGE.src],
  },
  'dummy-livestock-3': {
    buyerName: 'Liam Foster',
    buyerBusinessName: 'Nebraska Protein Supply',
    buyerAddress: {
      addressLine1: '77 Trade Avenue',
      city: 'Omaha',
      state: 'Nebraska',
      country: 'USA',
      postalCode: '68102',
    },
    sellerBusinessName: 'Dorper Valley Farms',
    sellerContactName: 'Sophia Turner',
    sellerEmail: 'contact@dorpervalley.example',
    sellerPhone: '+1 402 555 0195',
    sellerAddress: {
      addressLine1: '506 Prairie Run',
      city: 'Lincoln',
      state: 'Nebraska',
      country: 'USA',
      zipCode: '68508',
    },
    farmName: 'Dorper Valley Farms',
    notes:
      'Dummy transit order for livestock detail page parity. Quantity, transport, and seller details are sample values only.',
    galleryImages: [ANIMALS.src, NO_PROFILE_IMAGE.src, FARMERS.src],
  },
  'dummy-livestock-4': {
    buyerName: 'Oliver Hayes',
    buyerBusinessName: 'Texas Range Partners',
    buyerAddress: {
      addressLine1: '640 Stockyard Street',
      city: 'Fort Worth',
      state: 'Texas',
      country: 'USA',
      postalCode: '76102',
    },
    sellerBusinessName: 'Lone Star Angus Farm',
    sellerContactName: 'Charlotte Brooks',
    sellerEmail: 'trade@lonestarangus.example',
    sellerPhone: '+1 817 555 0108',
    sellerAddress: {
      addressLine1: '220 Ranch Gate Road',
      city: 'Amarillo',
      state: 'Texas',
      country: 'USA',
      zipCode: '79101',
    },
    farmName: 'Lone Star Angus Farm',
    notes:
      'Placeholder Angus cattle transit detail. This keeps the livestock page design consistent with the current resale order detail screen.',
    galleryImages: [FARMERS.src, NO_PROFILE_IMAGE.src, ANIMALS.src],
  },
};

export const isDummyLivestockProductId = (value?: string | null) =>
  typeof value === 'string' && value.startsWith('dummy-livestock-');

export const getDummyLivestockProductDetail = (id?: string | null) => {
  if (!id) {
    return null;
  }

  const item = DUMMY_LIVESTOCK_ITEMS.find((livestockItem) => livestockItem.id === id);
  if (!item) {
    return null;
  }

  const overrides = DUMMY_LIVESTOCK_DETAIL_OVERRIDES[id];
  const quantity = item?.quantity || item?.poDetails?.item?.quantity || 0;
  const unit = item?.unit || item?.poDetails?.item?.unit || 'Head';
  const price = item?.listedPrice || item?.fixedPriceDetails?.price || item?.price || 0;
  const availableUntil = item?.expiryDate || item?.fixedPriceDetails?.availableUntil || null;
  const productImages = overrides?.galleryImages || [NO_PROFILE_IMAGE.src];
  const buyerAddress = overrides?.buyerAddress;
  const sellerAddress = overrides?.sellerAddress;

  return {
    ...item,
    id,
    isDummy: true,
    createdBy: `dummy-buyer-${id.replace('dummy-livestock-', '')}`,
    country: sellerAddress?.country || 'USA',
    quantity,
    unit,
    listedPrice: price,
    price,
    expiresIn: calculateDaysUntilDate(availableUntil),
    expiryDate: availableUntil,
    preferredVendorLocations: [sellerAddress?.state, buyerAddress?.state].filter(Boolean),
    productImages,
    buyerDetails: {
      id: `buyer-${id}`,
      fullName: overrides?.buyerName,
      businessName: overrides?.buyerBusinessName,
      logo: NO_PROFILE_IMAGE.src,
      rating: 4.6,
      address: buyerAddress,
    },
    sellerDetails: {
      id: `seller-${id}`,
      businessName: overrides?.sellerBusinessName,
      email: overrides?.sellerEmail,
      phone: overrides?.sellerPhone,
      rating: 4.8,
      verified: true,
      address: sellerAddress,
      logo: NO_PROFILE_IMAGE.src,
    },
    poDetails: {
      ...item?.poDetails,
      createdAt: item?.createdAt,
      buyerId: `buyer-${id}`,
      sellerId: `seller-${id}`,
      integrityTracker: true,
      trackerFee: 25,
      notes: overrides?.notes,
      sellerPo: {
        rfqId: `RFQ-LIVE-${id.split('-').pop()}`,
      },
      buyer: {
        image: NO_PROFILE_IMAGE.src,
        fullName: overrides?.buyerName,
        email: `${id}@buyer.example`,
        rating: 4.6,
        address: buyerAddress,
      },
      seller: {
        logo: NO_PROFILE_IMAGE.src,
        fullName: overrides?.sellerContactName,
        businessName: overrides?.sellerBusinessName,
        email: overrides?.sellerEmail,
        phone: overrides?.sellerPhone,
        address: sellerAddress,
      },
      farmData: {
        farmName: overrides?.farmName,
        location: {
          city: sellerAddress?.city,
          state: sellerAddress?.state,
          country: sellerAddress?.country,
        },
      },
      pickupAddress: {
        addressLine1: sellerAddress?.addressLine1,
        city: sellerAddress?.city,
        state: sellerAddress?.state,
        country: sellerAddress?.country,
        postalCode: sellerAddress?.zipCode,
        zipCode: sellerAddress?.zipCode,
        phone: overrides?.sellerPhone,
      },
      packageDimensions: [
        {
          length: 220,
          width: 140,
          height: 165,
          measurementUnit: 'cm',
          weight: quantity,
          unit,
          boxCount: 1,
        },
      ],
      item: {
        ...item?.poDetails?.item,
        quantity,
        unit,
        image: item?.poDetails?.item?.image || item?.image || NO_PROFILE_IMAGE.src,
        extraImage: productImages.slice(1).map((imageUrl) => ({
          url: imageUrl,
        })),
      },
    },
  };
};

export const isLivestockTerm = (value?: string | number | null) => {
  if (value === undefined || value === null) return false;
  const normalizedValue = String(value).toLowerCase();
  return LIVESTOCK_KEYWORDS.some((keyword) => normalizedValue.includes(keyword));
};

export const isLivestockListing = (item: SecondaryMarketItem) => {
  const searchableFields = [
    item?.productName,
    item?.productType,
    item?.poDetails?.categoryName,
    item?.poDetails?.subcategoryName,
    item?.poDetails?.item?.categoryName,
    item?.poDetails?.item?.subCategoryName,
    item?.poDetails?.productData?.productName,
    item?.poDetails?.productData?.attributes?.productType,
    item?.poDetails?.productData?.attributes?.value,
  ];

  const unit = `${item?.unit || item?.poDetails?.item?.unit || ''}`.toLowerCase();

  return (
    /(^|\s)heads?($|\s)/.test(unit) ||
    searchableFields.some((field) => isLivestockTerm(field))
  );
};

export const getModeFromSearchParam = (value?: string | null): SecondaryMarketMode => {
  if (value === 'livestock') return 'livestock';
  if (value === 'resale') return 'resale';
  return 'all';
};
