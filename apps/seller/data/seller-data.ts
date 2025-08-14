// import { Seller, Product, Certificate } from '@shared/schema';

import { Certificate, Product, Seller } from "../utils/schema";

export const sellerData: Seller = {
  id: '1',
  businessName: "Sarah's Premium Store",
  category: 'Premium Home & Lifestyle Products',
  rating: 4.9,
  reviewCount: 2847,
  memberSince: 'Member since 2019',
  stats: {
    products: 247,
    orders: '15.2K',
    responseTime: '2h',
  },
  address: '1234 Business Ave, Suite 500\nNew York, NY 10001',
  email: 'support@sarahsstore.com',
  phone: '+1 (555) 123-4567',
  businessHours: 'Mon-Fri: 9:00 AM - 6:00 PM EST\nSat: 10:00 AM - 4:00 PM EST\nSun: Closed',
  description: "Welcome to Sarah's Premium Store, where luxury meets lifestyle. For over 5 years, we've been curating the finest collection of home décor, accessories, and lifestyle products that transform houses into homes and elevate everyday living.",
  avatar: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=200&h=200',
  profileImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=200&h=200',
  totalProducts: 247,
  totalOrders: '15.2K',
  responseTime: '2h',
  isTrustedSeller: true,
  website: 'https://sarahsstore.com',
  verificationStatus: {
    identity: true,
    businessLicense: true,
    taxInfo: true,
    trustedSeller: true,
  },
  storefrontSettings: {
    isEnabled: true,
    theme: 'classic' as const,
    layout: 'header-about-products-certs-contact' as const,
    selectedProducts: ['1', '2', '3'],
  },
};

export const productsData: Product[] = [
  {
    id: '1',
    name: 'Premium Ceramic Vase',
    description: 'Handcrafted minimalist design',
    price: 89.99,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300',
  },
  {
    id: '2',
    name: 'Luxury Leather Handbag',
    description: 'Premium Italian leather',
    price: 249.99,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300',
  },
  {
    id: '3',
    name: 'Designer Pendant Light',
    description: 'Modern geometric design',
    price: 189.99,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300',
  },
  {
    id: '4',
    name: 'Artisanal Coffee Table',
    description: 'Solid oak construction',
    price: 599.99,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300',
  },
  {
    id: '5',
    name: 'Premium Silk Pillows',
    description: 'Luxury home textiles',
    price: 129.99,
    rating: 4.8,
    image: 'https://pixabay.com/get/g1a0d8297afda27971b5be2b3172307e227abeb95f9c640f5641a1931257bc356e1bbe0dad96c07daa124f5c773a2d7e1f9111de2a69e700a7d34db766ff3b03a_1280.jpg',
  },
  {
    id: '6',
    name: 'Crystal Wine Glass Set',
    description: 'Hand-blown crystal',
    price: 159.99,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300',
  },
];

export const certificatesData: Certificate[] = [
  {
    id: '1',
    name: 'Business Excellence Certificate',
    image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=200',
  },
  {
    id: '2',
    name: 'Quality Assurance Award',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=200',
  },
  {
    id: '3',
    name: 'Trade Association Certificate',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=200',
  },
  {
    id: '4',
    name: 'Customer Service Excellence',
    image: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=200',
  },
];
