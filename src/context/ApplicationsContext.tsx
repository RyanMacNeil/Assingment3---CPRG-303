import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApplicationFormValues } from '../schemas/schema';

const STORAGE_KEY = 'job_applications_v1';

export interface JobApplication extends ApplicationFormValues {
  id: string;
}

interface ApplicationsContextType {
  applications: JobApplication[];
  isLoading: boolean;
  addApplication: (data: ApplicationFormValues) => Promise<void>;
  updateApplication: (id: string, data: ApplicationFormValues) => Promise<void>;
  deleteApplication: (id: string) => Promise<void>;
}

const ApplicationsContext = createContext<ApplicationsContextType | undefined>(undefined);

export function ApplicationsProvider({ children }: { children: React.ReactNode }) {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load saved applications when the app opens
  useEffect(() => {
    const loadApplications = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored !== null) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setApplications(parsed);
          }
        }
      } catch (error) {
        console.error('Failed to load applications from AsyncStorage:', error);
        setApplications([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadApplications();
  }, []);

  // Helper to update both React state and AsyncStorage together
  const saveToStorage = async (updatedList: JobApplication[]) => {
    setApplications(updatedList);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
    } catch (error) {
      console.error('Failed to save applications to AsyncStorage:', error);
    }
  };

  const addApplication = async (data: ApplicationFormValues) => {
    const newApp: JobApplication = {
      ...data,
      id: Date.now().toString(),
    };
    await saveToStorage([newApp, ...applications]);
  };

  const updateApplication = async (id: string, data: ApplicationFormValues) => {
    const updatedList = applications.map((app) =>
      app.id === id ? { ...data, id } : app
    );
    await saveToStorage(updatedList);
  };

  const deleteApplication = async (id: string) => {
    const updatedList = applications.filter((app) => app.id !== id);
    await saveToStorage(updatedList);
  };

  return (
    <ApplicationsContext.Provider
      value={{
        applications,
        isLoading,
        addApplication,
        updateApplication,
        deleteApplication,
      }}
    >
      {children}
    </ApplicationsContext.Provider>
  );
}

export function useApplications() {
  const context = useContext(ApplicationsContext);
  if (!context) {
    throw new Error('useApplications must be used inside an ApplicationsProvider');
  }
  return context;
}