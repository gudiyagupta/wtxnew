// Help API utilities
import axios from 'axios';
import { HelpContentResponse, AppType, Platform } from '../types/help';
import Cookies from 'js-cookie';

const HELP_API_BASE_URL = `${process.env.NEXT_PUBLIC_HELP_ROUTE_URL}/api/help`;

/**
 * Fetches help content for a specific route
 * @param route - The current route (e.g., 'order', 'dashboard')
 * @param appType - The application type (BUYER, SELLER, PPD)
 * @param platform - The platform (WEB_APP, MOBILE_APP)
 * @returns Promise with help content data
 */
export const fetchHelpContent = async (
  route: string,
  appType: AppType = 'SELLER',
  platform: Platform = 'WEB_APP'
): Promise<HelpContentResponse> => {
  try {
    const response = await axios.get<HelpContentResponse>(
      `${HELP_API_BASE_URL}/help-content`,
      {
        params: {
          appType,
          route,
          platform,
          userId: Cookies.get('userId'),
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching help content:', error);
    throw new Error(
      error.response?.data?.message || 'Failed to fetch help content'
    );
  }
};

/**
 * Sets user preference for help popup
 * @param userId - The user ID
 * @param route - The current route
 * @param appType - The application type (BUYER, SELLER, PPD)
 * @param action - User action ('later' | 'dont_show')
 * @param platform - The platform (WEB_APP, MOBILE_APP)
 */
export const setHelpPreference = async (
  userId: string,
  route: string,
  appType: AppType,
  action: 'later' | 'dont_show',
  platform: Platform = 'WEB_APP'
): Promise<void> => {
  try {
    await axios.post(
      `${HELP_API_BASE_URL}/help-preference`,
      {
        userId,
        route,
        appType,
        action,
        platform,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error: any) {
    console.error('Error setting help preference:', error);
    throw new Error(
      error.response?.data?.message || 'Failed to set help preference'
    );
  }
};

