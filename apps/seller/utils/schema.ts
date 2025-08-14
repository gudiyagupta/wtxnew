import * as Yup from "yup";

export const sellerSchema = Yup.object().shape({
  id: Yup.string().required(),
  businessName: Yup.string().required(),
  category: Yup.string().required(),
  rating: Yup.number().required(),
  reviewCount: Yup.number().required(),
  memberSince: Yup.string().required(),
  stats: Yup.object().shape({
    products: Yup.number().required(),
    orders: Yup.string().required(),
    responseTime: Yup.string().required(),
  }).required(),
  address: Yup.string().required(),
  email: Yup.string().email().required(),
  phone: Yup.string().required(),
  businessHours: Yup.string().required(),
  description: Yup.string().required(),
  avatar: Yup.string().required(),
  profileImage: Yup.string().required(),
  totalProducts: Yup.number().required(),
  totalOrders: Yup.string().required(),
  responseTime: Yup.string().required(),
  isTrustedSeller: Yup.boolean().required(),
  website: Yup.string().url().nullable(), // optional in Zod, nullable in Yup
  verificationStatus: Yup.object().shape({
    identity: Yup.boolean().required(),
    businessLicense: Yup.boolean().required(),
    taxInfo: Yup.boolean().required(),
    trustedSeller: Yup.boolean().required(),
  }).required(),
  storefrontSettings: Yup.object().shape({
    isEnabled: Yup.boolean().required(),
    theme: Yup.mixed<"classic" | "modern" | "minimal" | "bold">()
      .oneOf(["classic", "modern", "minimal", "bold"])
      .required(),
    layout: Yup.mixed<
      | "header-about-products-certs-contact"
      | "header-certs-about-products-contact"
      | "hero-products-contact"
      | "products-about-certs-contact"
    >()
      .oneOf([
        "header-about-products-certs-contact",
        "header-certs-about-products-contact",
        "hero-products-contact",
        "products-about-certs-contact",
      ])
      .required(),
    selectedProducts: Yup.array().of(Yup.string().required()).required(),
  }).required(),
});

export const productSchema = Yup.object().shape({
  id: Yup.string().required(),
  name: Yup.string().required(),
  description: Yup.string().required(),
  price: Yup.number().required(),
  rating: Yup.number().required(),
  image: Yup.string().required(),
});

export const certificateSchema = Yup.object().shape({
  id: Yup.string().required(),
  name: Yup.string().required(),
  image: Yup.string().required(),
});

// You can get TypeScript types from Yup using `InferType`
export type Seller = Yup.InferType<typeof sellerSchema>;
export type Product = Yup.InferType<typeof productSchema>;
export type Certificate = Yup.InferType<typeof certificateSchema>;


import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}