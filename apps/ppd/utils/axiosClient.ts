// utils/axiosClient.ts
import axios from 'axios';
import { PUBLIC_INVESTOR_CMS_URL } from '../constants/env';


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
