// utils/axiosClient.ts
import axios from 'axios';
import { PUBLIC_INVESTOR_CMS_URL, SELLER_AI_QUOTE_RECOMMENDATION } from '../constants/env';
import toast from 'react-hot-toast';
const CMS_BASE_URL = PUBLIC_INVESTOR_CMS_URL;

const axiosClient = axios.create({
  baseURL: CMS_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fetchCMSData = async <T>(endpoint: string, params?: Record<string, any>): Promise<T> => {
  try {
    const response = await axiosClient.get<T>(endpoint, { params });
    return response.data;
  } catch (error: any) {
    console.error('Axios Fetch Error:', error);
    throw new Error(
      error.response?.data?.message || 'Something went wrong fetching CMS data.'
    );
  }
};

const API_URL =
  `${SELLER_AI_QUOTE_RECOMMENDATION}seller/quoteRecommendation`;

interface QuoteRecommendationPayload {
  rfqId: string;
  quoteId: string;
  rfqType: string;
}

export async function AddSellerQuoteRecommendation(
  payload: QuoteRecommendationPayload
) {
  try {
    const response = await axios.post(API_URL, payload, {
      headers: {
        "Content-Type": "application/json",
      },
    });
      setTimeout(() => {
          window.location.href = '/app/ongoing-rfq';
        }, 1000);
  } catch (error: any) {
    toast.error(error.response?.data || error.message);
    throw error;
  }
}