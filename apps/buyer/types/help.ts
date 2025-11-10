// Types for Help/Tutorial System

export interface HelpPopup {
  _id: string;
  source: string;
  externalId: string;
  title: string;
  description: string;
  url: string;
  createdAt: string;
  updatedAt: string;
}

export interface LearnItem {
  _id: string;
  source: string;
  externalId: string;
  title: string;
  description: string;
  url: string;
  createdAt: string;
  updatedAt: string;
}

export interface HelpContentData {
  route: string;
  appType: string;
  popup: HelpPopup | null;
  learnList: LearnItem[];
}

export interface HelpContentResponse {
  success: boolean;
  data: HelpContentData;
}

export type AppType = 'BUYER' | 'SELLER' | 'PPD';
export type Platform = 'WEB_APP' | 'MOBILE_APP';


