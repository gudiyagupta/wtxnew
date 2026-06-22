// utils/axiosClient.ts
import axios from 'axios';
import { PPD_AI_QUOTE_RECOMMENDATION, PUBLIC_INVESTOR_CMS_URL } from '../constants/env';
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
  `${PPD_AI_QUOTE_RECOMMENDATION}ppd/quoteRecommendation`;

interface QuoteRecommendationPayload {
  rfqId: string;
  quoteId: string;
  rfqType: string;
}

export async function AddPpdQuoteRecommendation(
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
    const errorMessage = typeof error?.message === 'string'
            ? error.message
            : error?.networkError?.message
              || error?.graphQLErrors?.[0]?.message
              || 'Failed to submit quote. Please try again.';
    toast.error(errorMessage);
    throw error;
  }
}