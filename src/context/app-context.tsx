
'use client';

import { useToast } from '@/hooks/use-toast';
import { Toast, ToastProps } from '@/components/ui/toast';
import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import type { SoilConditionOutput } from '@/ai/flows/soil-condition-flow';
import type { GetNewsForCropAndRegionOutput } from '@/ai/flows/crop-news-flow';
import type { CropRecommendationOutput } from '@/ai/flows/crop-recommendation-flow';
import en from '@/locales/en.json';
import ta from '@/locales/ta.json';

type Alert = {
  id: string;
  title: string;
  description: string;
  type?: ToastProps['variant'];
};

type ReportData = {
  soilCondition?: SoilConditionOutput;
  cropRecommendations?: CropRecommendationOutput;
  pestAndDiseaseNews?: GetNewsForCropAndRegionOutput;
};

type Language = 'en' | 'ta';

const translations = { en, ta };

type AppContextType = {
  region: string;
  setRegion: (region: string) => void;
  alerts: Alert[];
  addAlert: (alert: Alert) => void;
  removeAlert: (id: string) => void;
  reportData: ReportData;
  updateReportData: (data: Partial<ReportData>) => void;
  cache: Map<string, any>;
  setCache: React.Dispatch<React.SetStateAction<Map<string, any>>>;
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: keyof typeof en) => string;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [region, setRegion] = useState<string>('Coimbatore');
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [reportData, setReportData] = useState<ReportData>({});
  const [cache, setCache] = useState(new Map<string, any>());
  const { toast } = useToast();
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const storedLang = localStorage.getItem('language') as Language | null;
    if (storedLang && ['en', 'ta'].includes(storedLang)) {
      setLanguage(storedLang);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };
  
  const t = (key: keyof typeof en): string => {
    return translations[language][key] || translations['en'][key];
  };

  const addAlert = useCallback((alert: Alert) => {
    setAlerts((prevAlerts) => [...prevAlerts, alert]);
    toast({
      title: alert.title,
      description: alert.description,
      variant: alert.type,
      duration: 5000,
    });
  }, [toast]);

  const removeAlert = (id: string) => {
    setAlerts((prevAlerts) => prevAlerts.filter((alert) => alert.id !== id));
  };
  
  const updateReportData = useCallback((data: Partial<ReportData>) => {
    setReportData(prevData => ({ ...prevData, ...data }));
  }, []);

  return (
    <AppContext.Provider value={{ region, setRegion, alerts, addAlert, removeAlert, reportData, updateReportData, cache, setCache, language, setLanguage: handleSetLanguage, t }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
