'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { HelpContentData, LearnItem, AppType, Platform } from '../types/help';
import { fetchHelpContent, setHelpPreference } from '../utils/helpApi';
import Cookies from 'js-cookie';

interface HelpContextType {
  helpData: HelpContentData | null;
  loading: boolean;
  error: string | null;
  showAutoPopup: boolean;
  selectedLearnItem: LearnItem | null;
  isModalOpen: boolean;
  openHelpModal: (item?: LearnItem) => void;
  closeHelpModal: () => void;
  dismissAutoPopup: () => void;
  refetchHelpContent: () => void;
  handlePreference: (action: 'later' | 'dont_show') => Promise<void>;
}

const HelpContext = createContext<HelpContextType | undefined>(undefined);

interface HelpProviderProps {
  children: ReactNode;
  appType?: AppType;
  platform?: Platform;
}

export const HelpProvider: React.FC<HelpProviderProps> = ({
  children,
  appType = 'PPD',
  platform = 'WEB_APP',
}) => {
  const pathname = usePathname();
  const [helpData, setHelpData] = useState<HelpContentData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showAutoPopup, setShowAutoPopup] = useState<boolean>(false);
  const [selectedLearnItem, setSelectedLearnItem] = useState<LearnItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [dismissedRoutes, setDismissedRoutes] = useState<Set<string>>(new Set());

  // Extract route from pathname
  const getRouteFromPathname = (path: string): string => {
    // Remove leading slash and get first segment
    const segments = path.split('/').filter(Boolean);

    // For /app/orders, /app/dashboard, etc., use "app/<second>"
    if (segments[0] === 'app' && segments[1]) {
      return `${segments[0]}/${segments[1]}`;
    }

    // For other routes, use the first segment
    return segments[0] || 'home';
  };

  // Fetch help content when route changes
  useEffect(() => {
    const fetchData = async () => {
      const route = getRouteFromPathname(pathname);
      
      // Skip if already dismissed for this route in this session
      if (dismissedRoutes.has(route)) {
        return;
      }

      setLoading(true);
      setError(null);
      
      try {
        console.log('Fetching help content for route:', route, 'appType:', appType);
        const response = await fetchHelpContent(route, appType, platform);
        
        if (response.success && response.data) {
          setHelpData(response.data);
          
          // Show auto popup if popup data exists and not dismissed
          if (response.data.popup && !dismissedRoutes.has(route)) {
            setShowAutoPopup(true);
            setIsModalOpen(true);
          }
        }
      } catch (err: any) {
        setError(err.message);
        console.error('Failed to fetch help content:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, appType, platform]);

  const openHelpModal = (item?: LearnItem) => {
    if (item) {
      setSelectedLearnItem(item);
    } else if (helpData?.popup) {
      // If no item specified, show the popup if available
      setSelectedLearnItem(null);
    }
    setIsModalOpen(true);
  };

  const closeHelpModal = () => {
    setIsModalOpen(false);
    setShowAutoPopup(false);
    setSelectedLearnItem(null);
  };

  const dismissAutoPopup = () => {
    const route = getRouteFromPathname(pathname);
    setDismissedRoutes(prev => new Set(prev).add(route));
    setShowAutoPopup(false);
    setIsModalOpen(false);
  };

  const refetchHelpContent = () => {
    const route = getRouteFromPathname(pathname);
    setDismissedRoutes(prev => {
      const newSet = new Set(prev);
      newSet.delete(route);
      return newSet;
    });
    // Trigger refetch by updating a dependency
    setLoading(true);
  };

  const handlePreference = async (action: 'later' | 'dont_show') => {
    try {
      // Get userId from localStorage or cookies
      const userDataString = localStorage.getItem('userData');
      const userId = userDataString ? JSON.parse(userDataString)?.id : Cookies.get('userId') || 'guest';
      
      const route = getRouteFromPathname(pathname);
      
      await setHelpPreference(userId, route, appType, action, platform);
      
      // Close the modal and dismiss for this session
      setShowAutoPopup(false);
      setIsModalOpen(false);
      setDismissedRoutes(prev => new Set(prev).add(route));
      
      console.log(`Help preference set: ${action} for route ${route}`);
    } catch (error) {
      console.error('Failed to set help preference:', error);
      // Still close the modal even if API fails
      setShowAutoPopup(false);
      setIsModalOpen(false);
    }
  };

  const value: HelpContextType = {
    helpData,
    loading,
    error,
    showAutoPopup,
    selectedLearnItem,
    isModalOpen,
    openHelpModal,
    closeHelpModal,
    dismissAutoPopup,
    refetchHelpContent,
    handlePreference,
  };

  return <HelpContext.Provider value={value}>{children}</HelpContext.Provider>;
};

export const useHelp = (): HelpContextType => {
  const context = useContext(HelpContext);
  if (context === undefined) {
    throw new Error('useHelp must be used within a HelpProvider');
  }
  return context;
};

