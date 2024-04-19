'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PRODUCTS_BY_SELLER_ID } from 'apps/buyer/graphql/queries';
import { useQuery } from '@apollo/client';
import { convertSmartDefaultsIntoNamedParams } from 'nx/src/utils/params';
import SwiperCarousel from 'libs/shared/ui/src/lib/swiperCarousel/swiperCarousel';
interface ProductCategory {
  sellerId: string;
  tab: string;
}

interface Product {
  id: string;
  code: string | null;
  name: string;
  description: string;
  image: string;
  images: string;
  documents: string;
  listPrice: number;
  unitPrice: number;
  tierPrice: number | null;
  unitType: string;
  taxCategoryId: string | null;
  attributes: string;
  weight: number;
  active: boolean;
  verified: boolean;
  taxExempt: boolean;
  keywords: string[];
  leadTime: string;
  rating: number | null;
  stock: number;
  sellerId: string;
  productCategoryId: string;
  productSubCategoryId: string;
  createdAt: string;
  updatedAt: string;
  __typename: string;
}

const MoreProducts = (props: ProductCategory) => {
  const [products, setProducts] = useState<Product[]>([]);

  const { data } = useQuery(PRODUCTS_BY_SELLER_ID, {
    variables: {
      input: {
        sellerId: `${
          props.sellerId == undefined
            ? '0e9414e3-c459-4f0d-b2c7-cc3abebb57f0'
            : props.sellerId
        }`,
        limit: 0,
      },
    },
  });

  useEffect(() => {
    if (props?.sellerId) {
      fetchProductsWithSellerId();
    }
  }, []);

  const fetchProductsWithSellerId = async () => {
    try {
      setProducts(data?.productsBySellerId?.items);
    } catch (error) {
      console.log(error);
    }
  };

  const productData = [
    {
      id: 'db42d252-f5dd-413e-bb69-b29902e2119a',
      name: 'Corn',
      description:
        'Maize, also known as corn in North American and Australian English, is a tall stout grass that produces cereal grain...',
      image:
        'https://media.istockphoto.com/id/157579652/photo/an-isolated-ear-of-corn-on-a-white-background.jpg?s=612x612&w=0&k=20&c=DNBpvekCTzyrGEw_9ItkHZZ7ty9dkcwSfFHU4VO4z08=',
      images: [
        {
          name: 'image_picker_279359DF-5B19-481D-8013-62DEBFB41206-86164-00001A7A9B8FAF21.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_279359DF-5B19-481D-8013-62DEBFB41206-86164-00001A7A9B8FAF21.jpg',
        },
        {
          name: 'image_picker_AB8A21F9-F5F3-47DE-87D0-6017BBA10D88-86164-00001A7A9B95E5B8.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_AB8A21F9-F5F3-47DE-87D0-6017BBA10D88-86164-00001A7A9B95E5B8.jpg',
        },
        {
          name: 'image_picker_7714A740-EAE3-41C2-AF5A-72F6BB085281-86164-00001A7A9B8752E6.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_7714A740-EAE3-41C2-AF5A-72F6BB085281-86164-00001A7A9B8752E6.jpg',
        },
        {
          name: 'image_picker_258031AB-A561-4FE1-A4A7-C7DEEDF46ACD-86164-00001A7A9B7D36CC.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_258031AB-A561-4FE1-A4A7-C7DEEDF46ACD-86164-00001A7A9B7D36CC.jpg',
        },
      ],
      documents: [
        {
          name: 'image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
          id: 'image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
          type: 'image',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
        },
        {
          name: 'image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
          id: 'image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
          type: 'image',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
        },
      ],
      listPrice: 39.5,
      unitPrice: 41.3,
      unitType: 'KG',
      attributes: [
        {
          name: 'Storage Type',
          value: 'Dry place',
        },
        {
          name: 'Specification',
          value: '100% Arabica and Robusta coffee',
        },
        {
          name: 'Contents',
          value: 'Arabica and Robusta coffee',
        },
        {
          name: 'Shelf Life',
          value: '24 Months',
        },
        {
          name: 'Type',
          value: 'Coffee Bean',
        },
        {
          name: 'Variety',
          value: 'Arabica',
        },
        {
          name: 'Packaging',
          value: 'Bag',
        },
        {
          name: 'Weight',
          value: '1 Kilogram',
        },
        {
          name: 'Processing',
          value: 'Full-Washed',
        },
        {
          name: 'MOQ',
          value: '1 Kg',
        },
        {
          name: 'Manufactured Date',
          value: '2023-10-03',
        },
        {
          name: 'Expiry Date',
          value: '2027-10-05',
        },
      ],
      weight: 1,
      active: true,
      verified: true,
      taxExempt: true,
      keywords: ['beans', 'coffee', 'greenbean', 'vietnamese', 'coffeebean'],
      leadTime: 6,
      rating: null,
      stock: 1000,
      sellerId: '0e9414e3-c459-4f0d-b2c7-cc3abebb57f0',
      productCategoryId: 'plant-seeds',
      productSubCategoryId: 'others',
      createdAt: '2023-10-25T06:53:55.788Z',
      updatedAt: '2023-11-24T19:28:59.393Z',
      __typename: 'ProductDataCommon',
    },
    {
      id: 'db42d252-f5dd-413e-bb69-b29902e2119b',
      name: 'BHUTTA',
      description:
        'Bhutte ke maze lo, also known as corn in North American and Australian English, is a tall stout grass that produces cereal grain...',
      image:
        'https://media.istockphoto.com/id/157579652/photo/an-isolated-ear-of-corn-on-a-white-background.jpg?s=612x612&w=0&k=20&c=DNBpvekCTzyrGEw_9ItkHZZ7ty9dkcwSfFHU4VO4z08=',
      images: [
        {
          name: 'image_picker_279359DF-5B19-481D-8013-62DEBFB41206-86164-00001A7A9B8FAF21.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_279359DF-5B19-481D-8013-62DEBFB41206-86164-00001A7A9B8FAF21.jpg',
        },
        {
          name: 'image_picker_AB8A21F9-F5F3-47DE-87D0-6017BBA10D88-86164-00001A7A9B95E5B8.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_AB8A21F9-F5F3-47DE-87D0-6017BBA10D88-86164-00001A7A9B95E5B8.jpg',
        },
        {
          name: 'image_picker_7714A740-EAE3-41C2-AF5A-72F6BB085281-86164-00001A7A9B8752E6.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_7714A740-EAE3-41C2-AF5A-72F6BB085281-86164-00001A7A9B8752E6.jpg',
        },
        {
          name: 'image_picker_258031AB-A561-4FE1-A4A7-C7DEEDF46ACD-86164-00001A7A9B7D36CC.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_258031AB-A561-4FE1-A4A7-C7DEEDF46ACD-86164-00001A7A9B7D36CC.jpg',
        },
      ],
      documents: [
        {
          name: 'image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
          id: 'image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
          type: 'image',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
        },
        {
          name: 'image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
          id: 'image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
          type: 'image',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
        },
      ],
      listPrice: 88.5,
      unitPrice: 48.3,
      unitType: 'KG',
      attributes: [
        {
          name: 'Storage Type',
          value: 'Dry place',
        },
        {
          name: 'Specification',
          value: '100% Arabica and Robusta coffee',
        },
        {
          name: 'Contents',
          value: 'Arabica and Robusta coffee',
        },
        {
          name: 'Shelf Life',
          value: '24 Months',
        },
        {
          name: 'Type',
          value: 'Coffee Bean',
        },
        {
          name: 'Variety',
          value: 'Arabica',
        },
        {
          name: 'Packaging',
          value: 'Bag',
        },
        {
          name: 'Weight',
          value: '1 Kilogram',
        },
        {
          name: 'Processing',
          value: 'Full-Washed',
        },
        {
          name: 'MOQ',
          value: '1 Kg',
        },
        {
          name: 'Manufactured Date',
          value: '2023-10-03',
        },
        {
          name: 'Expiry Date',
          value: '2027-10-05',
        },
      ],
      weight: 1,
      active: true,
      verified: true,
      taxExempt: true,
      keywords: ['beans', 'coffee', 'greenbean', 'vietnamese', 'coffeebean'],
      leadTime: 6,
      rating: null,
      stock: 430,
      sellerId: '0e9414e3-c459-4f0d-b2c7-cc3abebb57f0',
      productCategoryId: 'plant-seeds',
      productSubCategoryId: 'others',
      createdAt: '2023-10-25T06:53:55.788Z',
      updatedAt: '2023-11-24T19:28:59.393Z',
      __typename: 'ProductDataCommon',
    },

    {
      id: 'db42d252-f5dd-413e-bb69-b29902e2119c',
      name: 'BHUTTA1',
      description:
        'Bhutte ke maze lo, also known as corn in North American and Australian English, is a tall stout grass that produces cereal grain...',
      image:
        'https://media.istockphoto.com/id/157579652/photo/an-isolated-ear-of-corn-on-a-white-background.jpg?s=612x612&w=0&k=20&c=DNBpvekCTzyrGEw_9ItkHZZ7ty9dkcwSfFHU4VO4z08=',
      images: [
        {
          name: 'image_picker_279359DF-5B19-481D-8013-62DEBFB41206-86164-00001A7A9B8FAF21.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_279359DF-5B19-481D-8013-62DEBFB41206-86164-00001A7A9B8FAF21.jpg',
        },
        {
          name: 'image_picker_AB8A21F9-F5F3-47DE-87D0-6017BBA10D88-86164-00001A7A9B95E5B8.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_AB8A21F9-F5F3-47DE-87D0-6017BBA10D88-86164-00001A7A9B95E5B8.jpg',
        },
        {
          name: 'image_picker_7714A740-EAE3-41C2-AF5A-72F6BB085281-86164-00001A7A9B8752E6.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_7714A740-EAE3-41C2-AF5A-72F6BB085281-86164-00001A7A9B8752E6.jpg',
        },
        {
          name: 'image_picker_258031AB-A561-4FE1-A4A7-C7DEEDF46ACD-86164-00001A7A9B7D36CC.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_258031AB-A561-4FE1-A4A7-C7DEEDF46ACD-86164-00001A7A9B7D36CC.jpg',
        },
      ],
      documents: [
        {
          name: 'image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
          id: 'image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
          type: 'image',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
        },
        {
          name: 'image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
          id: 'image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
          type: 'image',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
        },
      ],
      listPrice: 28.5,
      unitPrice: 48.3,
      unitType: 'KG',
      attributes: [
        {
          name: 'Storage Type',
          value: 'Dry place',
        },
        {
          name: 'Specification',
          value: '100% Arabica and Robusta coffee',
        },
        {
          name: 'Contents',
          value: 'Arabica and Robusta coffee',
        },
        {
          name: 'Shelf Life',
          value: '24 Months',
        },
        {
          name: 'Type',
          value: 'Coffee Bean',
        },
        {
          name: 'Variety',
          value: 'Arabica',
        },
        {
          name: 'Packaging',
          value: 'Bag',
        },
        {
          name: 'Weight',
          value: '1 Kilogram',
        },
        {
          name: 'Processing',
          value: 'Full-Washed',
        },
        {
          name: 'MOQ',
          value: '1 Kg',
        },
        {
          name: 'Manufactured Date',
          value: '2023-10-03',
        },
        {
          name: 'Expiry Date',
          value: '2027-10-05',
        },
      ],
      weight: 1,
      active: true,
      verified: true,
      taxExempt: true,
      keywords: ['beans', 'coffee', 'greenbean', 'vietnamese', 'coffeebean'],
      leadTime: 6,
      rating: null,
      stock: 430,
      sellerId: '0e9414e3-c459-4f0d-b2c7-cc3abebb57f0',
      productCategoryId: 'plant-seeds',
      productSubCategoryId: 'others',
      createdAt: '2023-10-25T06:53:55.788Z',
      updatedAt: '2023-11-24T19:28:59.393Z',
      __typename: 'ProductDataCommon',
    },

    {
      id: 'db42d252-f5dd-413e-bb69-b29902e2119b',
      name: 'BHUTTA',
      description:
        'Bhutte ke maze lo, also known as corn in North American and Australian English, is a tall stout grass that produces cereal grain...',
      image:
        'https://media.istockphoto.com/id/157579652/photo/an-isolated-ear-of-corn-on-a-white-background.jpg?s=612x612&w=0&k=20&c=DNBpvekCTzyrGEw_9ItkHZZ7ty9dkcwSfFHU4VO4z08=',
      images: [
        {
          name: 'image_picker_279359DF-5B19-481D-8013-62DEBFB41206-86164-00001A7A9B8FAF21.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_279359DF-5B19-481D-8013-62DEBFB41206-86164-00001A7A9B8FAF21.jpg',
        },
        {
          name: 'image_picker_AB8A21F9-F5F3-47DE-87D0-6017BBA10D88-86164-00001A7A9B95E5B8.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_AB8A21F9-F5F3-47DE-87D0-6017BBA10D88-86164-00001A7A9B95E5B8.jpg',
        },
        {
          name: 'image_picker_7714A740-EAE3-41C2-AF5A-72F6BB085281-86164-00001A7A9B8752E6.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_7714A740-EAE3-41C2-AF5A-72F6BB085281-86164-00001A7A9B8752E6.jpg',
        },
        {
          name: 'image_picker_258031AB-A561-4FE1-A4A7-C7DEEDF46ACD-86164-00001A7A9B7D36CC.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_258031AB-A561-4FE1-A4A7-C7DEEDF46ACD-86164-00001A7A9B7D36CC.jpg',
        },
      ],
      documents: [
        {
          name: 'image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
          id: 'image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
          type: 'image',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
        },
        {
          name: 'image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
          id: 'image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
          type: 'image',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
        },
      ],
      listPrice: 88.5,
      unitPrice: 48.3,
      unitType: 'KG',
      attributes: [
        {
          name: 'Storage Type',
          value: 'Dry place',
        },
        {
          name: 'Specification',
          value: '100% Arabica and Robusta coffee',
        },
        {
          name: 'Contents',
          value: 'Arabica and Robusta coffee',
        },
        {
          name: 'Shelf Life',
          value: '24 Months',
        },
        {
          name: 'Type',
          value: 'Coffee Bean',
        },
        {
          name: 'Variety',
          value: 'Arabica',
        },
        {
          name: 'Packaging',
          value: 'Bag',
        },
        {
          name: 'Weight',
          value: '1 Kilogram',
        },
        {
          name: 'Processing',
          value: 'Full-Washed',
        },
        {
          name: 'MOQ',
          value: '1 Kg',
        },
        {
          name: 'Manufactured Date',
          value: '2023-10-03',
        },
        {
          name: 'Expiry Date',
          value: '2027-10-05',
        },
      ],
      weight: 1,
      active: true,
      verified: true,
      taxExempt: true,
      keywords: ['beans', 'coffee', 'greenbean', 'vietnamese', 'coffeebean'],
      leadTime: 6,
      rating: null,
      stock: 430,
      sellerId: '0e9414e3-c459-4f0d-b2c7-cc3abebb57f0',
      productCategoryId: 'plant-seeds',
      productSubCategoryId: 'others',
      createdAt: '2023-10-25T06:53:55.788Z',
      updatedAt: '2023-11-24T19:28:59.393Z',
      __typename: 'ProductDataCommon',
    },

    {
      id: 'db42d252-f5dd-413e-bb69-b29902e2119b',
      name: 'BHUTTA',
      description:
        'Bhutte ke maze lo, also known as corn in North American and Australian English, is a tall stout grass that produces cereal grain...',
      image:
        'https://media.istockphoto.com/id/157579652/photo/an-isolated-ear-of-corn-on-a-white-background.jpg?s=612x612&w=0&k=20&c=DNBpvekCTzyrGEw_9ItkHZZ7ty9dkcwSfFHU4VO4z08=',
      images: [
        {
          name: 'image_picker_279359DF-5B19-481D-8013-62DEBFB41206-86164-00001A7A9B8FAF21.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_279359DF-5B19-481D-8013-62DEBFB41206-86164-00001A7A9B8FAF21.jpg',
        },
        {
          name: 'image_picker_AB8A21F9-F5F3-47DE-87D0-6017BBA10D88-86164-00001A7A9B95E5B8.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_AB8A21F9-F5F3-47DE-87D0-6017BBA10D88-86164-00001A7A9B95E5B8.jpg',
        },
        {
          name: 'image_picker_7714A740-EAE3-41C2-AF5A-72F6BB085281-86164-00001A7A9B8752E6.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_7714A740-EAE3-41C2-AF5A-72F6BB085281-86164-00001A7A9B8752E6.jpg',
        },
        {
          name: 'image_picker_258031AB-A561-4FE1-A4A7-C7DEEDF46ACD-86164-00001A7A9B7D36CC.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_258031AB-A561-4FE1-A4A7-C7DEEDF46ACD-86164-00001A7A9B7D36CC.jpg',
        },
      ],
      documents: [
        {
          name: 'image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
          id: 'image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
          type: 'image',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
        },
        {
          name: 'image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
          id: 'image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
          type: 'image',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
        },
      ],
      listPrice: 88.5,
      unitPrice: 48.3,
      unitType: 'KG',
      attributes: [
        {
          name: 'Storage Type',
          value: 'Dry place',
        },
        {
          name: 'Specification',
          value: '100% Arabica and Robusta coffee',
        },
        {
          name: 'Contents',
          value: 'Arabica and Robusta coffee',
        },
        {
          name: 'Shelf Life',
          value: '24 Months',
        },
        {
          name: 'Type',
          value: 'Coffee Bean',
        },
        {
          name: 'Variety',
          value: 'Arabica',
        },
        {
          name: 'Packaging',
          value: 'Bag',
        },
        {
          name: 'Weight',
          value: '1 Kilogram',
        },
        {
          name: 'Processing',
          value: 'Full-Washed',
        },
        {
          name: 'MOQ',
          value: '1 Kg',
        },
        {
          name: 'Manufactured Date',
          value: '2023-10-03',
        },
        {
          name: 'Expiry Date',
          value: '2027-10-05',
        },
      ],
      weight: 1,
      active: true,
      verified: true,
      taxExempt: true,
      keywords: ['beans', 'coffee', 'greenbean', 'vietnamese', 'coffeebean'],
      leadTime: 6,
      rating: null,
      stock: 430,
      sellerId: '0e9414e3-c459-4f0d-b2c7-cc3abebb57f0',
      productCategoryId: 'plant-seeds',
      productSubCategoryId: 'others',
      createdAt: '2023-10-25T06:53:55.788Z',
      updatedAt: '2023-11-24T19:28:59.393Z',
      __typename: 'ProductDataCommon',
    },

    {
      id: 'db42d252-f5dd-413e-bb69-b29902e2119b',
      name: 'BHUTTA',
      description:
        'Bhutte ke maze lo, also known as corn in North American and Australian English, is a tall stout grass that produces cereal grain...',
      image:
        'https://media.istockphoto.com/id/157579652/photo/an-isolated-ear-of-corn-on-a-white-background.jpg?s=612x612&w=0&k=20&c=DNBpvekCTzyrGEw_9ItkHZZ7ty9dkcwSfFHU4VO4z08=',
      images: [
        {
          name: 'image_picker_279359DF-5B19-481D-8013-62DEBFB41206-86164-00001A7A9B8FAF21.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_279359DF-5B19-481D-8013-62DEBFB41206-86164-00001A7A9B8FAF21.jpg',
        },
        {
          name: 'image_picker_AB8A21F9-F5F3-47DE-87D0-6017BBA10D88-86164-00001A7A9B95E5B8.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_AB8A21F9-F5F3-47DE-87D0-6017BBA10D88-86164-00001A7A9B95E5B8.jpg',
        },
        {
          name: 'image_picker_7714A740-EAE3-41C2-AF5A-72F6BB085281-86164-00001A7A9B8752E6.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_7714A740-EAE3-41C2-AF5A-72F6BB085281-86164-00001A7A9B8752E6.jpg',
        },
        {
          name: 'image_picker_258031AB-A561-4FE1-A4A7-C7DEEDF46ACD-86164-00001A7A9B7D36CC.jpg',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_258031AB-A561-4FE1-A4A7-C7DEEDF46ACD-86164-00001A7A9B7D36CC.jpg',
        },
      ],
      documents: [
        {
          name: 'image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
          id: 'image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
          type: 'image',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_03212C81-9E61-4805-8F6E-8FB165EFF68D-86164-00001A4629796BC5.jpg',
        },
        {
          name: 'image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
          id: 'image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
          type: 'image',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/image_picker_DAA9695B-BAE9-4546-911D-49A517DA1DA4-86164-00001A46297F0D49.jpg',
        },
      ],
      listPrice: 88.5,
      unitPrice: 48.3,
      unitType: 'KG',
      attributes: [
        {
          name: 'Storage Type',
          value: 'Dry place',
        },
        {
          name: 'Specification',
          value: '100% Arabica and Robusta coffee',
        },
        {
          name: 'Contents',
          value: 'Arabica and Robusta coffee',
        },
        {
          name: 'Shelf Life',
          value: '24 Months',
        },
        {
          name: 'Type',
          value: 'Coffee Bean',
        },
        {
          name: 'Variety',
          value: 'Arabica',
        },
        {
          name: 'Packaging',
          value: 'Bag',
        },
        {
          name: 'Weight',
          value: '1 Kilogram',
        },
        {
          name: 'Processing',
          value: 'Full-Washed',
        },
        {
          name: 'MOQ',
          value: '1 Kg',
        },
        {
          name: 'Manufactured Date',
          value: '2023-10-03',
        },
        {
          name: 'Expiry Date',
          value: '2027-10-05',
        },
      ],
      weight: 1,
      active: true,
      verified: true,
      taxExempt: true,
      keywords: ['beans', 'coffee', 'greenbean', 'vietnamese', 'coffeebean'],
      leadTime: 6,
      rating: null,
      stock: 430,
      sellerId: '0e9414e3-c459-4f0d-b2c7-cc3abebb57f0',
      productCategoryId: 'plant-seeds',
      productSubCategoryId: 'others',
      createdAt: '2023-10-25T06:53:55.788Z',
      updatedAt: '2023-11-24T19:28:59.393Z',
      __typename: 'ProductDataCommon',
    },
  ];

  return (
    <>
      <div className="container my-5">
        <div className="row">
          {/* <h2>More Products From the Seller</h2> */}
          <h4 className="ps-0">
            {props.tab == 'seller-tab'
              ? 'More from seller'
              : 'Other recommendations for your business'}
          </h4>
          {/* {products?.slice(0, 12).map((item: any) => { */}
          {/* return ( */}
          {/* <div
                className="col-12 col-sm-6 col-md-4 col-lg-3 col-xl-2 mb-3 ps-0"
                // key={item?.id}
              > */}
          <div
            className="item"
            tabIndex={0}
            // style={{ width: 202 }}
            data-slick-index={5}
            aria-hidden="false"
          >
            {/* <Link
                    href={`/product/${item?.id}`}
                    className="text-decoration-none text-inherit"
                    tabIndex={0}
                  >
                    <div className="card card-product mb-lg-4">
                      <div className="card-body text-center py-8">
                        <img
                          style={{ height: '150px' }}
                          src={item?.image}
                          alt={item?.name}
                          className="mb-3 img-fluid"
                        />
                        <div className="text-truncate">{item?.name}</div>
                        <div className="text-truncate">
                          USD {item?.listPrice}
                        </div>
                      </div>
                    </div>
                  </Link> */}
            {products?.length > 0 ? (
              <SwiperCarousel images={productData} data={products} />
            ) : (
              ''
            )}
          </div>
          {/* </div> */}
          {/* );
          })} */}
        </div>
      </div>
    </>
  );
};

export default MoreProducts;
