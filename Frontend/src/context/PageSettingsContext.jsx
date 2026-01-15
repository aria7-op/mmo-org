/**
 * Page Settings Context
 * Provides page settings data globally to all components
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { getAllPageSettings, getPageSettingsByName } from '../services/pageSettings.service';

const PageSettingsContext = createContext();

export const PageSettingsProvider = ({ children }) => {
    const [pageSettings, setPageSettings] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Load all page settings on mount
    useEffect(() => {
        const loadSettings = async () => {
            try {
                setLoading(true);
                setError(null);
                console.log('[PageSettingsContext] Loading all page settings...');
                const response = await getAllPageSettings();
                
                console.log('[PageSettingsContext] API response:', response);
                
                if (response.success && response.data) {
                    // Convert array to object with pageName as key
                    const settingsMap = {};
                    
                    // Handle both array and single object responses
                    const dataArray = Array.isArray(response.data) ? response.data : [response.data];
                    
                    console.log('[PageSettingsContext] Processing data array:', dataArray);
                    
                    dataArray.forEach(setting => {
                        if (setting && setting.pageName) {
                            settingsMap[setting.pageName] = setting;
                            console.log('[PageSettingsContext] Added setting for page:', setting.pageName);
                        }
                    });
                    setPageSettings(settingsMap);
                    
                    // Debug log
                    if (import.meta.env.DEV) {
                        console.log('[PageSettings] Loaded:', settingsMap);
                    }
                } else {
                    console.log('[PageSettingsContext] No success or data in response');
                    setPageSettings({});
                }
            } catch (err) {
                console.error('[PageSettingsContext] Error loading page settings:', err);
                setError(err.message || 'Failed to load page settings');
                setPageSettings({});
            } finally {
                setLoading(false);
            }
        };

        loadSettings();
    }, []);

    const value = {
        pageSettings,
        loading,
        error,
        // Refresh function for manual updates
        refreshSettings: async () => {
            try {
                setLoading(true);
                const response = await getAllPageSettings();
                if (response.success && response.data) {
                    const settingsMap = {};
                    
                    // Handle both array and single object responses
                    const dataArray = Array.isArray(response.data) ? response.data : [response.data];
                    
                    dataArray.forEach(setting => {
                        if (setting && setting.pageName) {
                            settingsMap[setting.pageName] = setting;
                        }
                    });
                    setPageSettings(settingsMap);
                }
            } catch (err) {
                console.error('Error refreshing page settings:', err);
                setError(err.message || 'Failed to refresh page settings');
            } finally {
                setLoading(false);
            }
        },
        // Ensure a single page setting is available; fetch lazily if missing
        ensurePageSetting: async (name) => {
            if (!name) return null;
            const key = name === '/' ? 'home' : name;
            console.log('[PageSettingsContext] ensurePageSetting called for:', key);
            console.log('[PageSettingsContext] Current pageSettings keys:', Object.keys(pageSettings));
            
            if (pageSettings[key]) {
                console.log('[PageSettingsContext] Found existing setting for:', key);
                return pageSettings[key];
            }
            
            try {
                console.log('[PageSettingsContext] Fetching from API for:', key);
                const res = await getPageSettingsByName(key);
                console.log('[PageSettingsContext] API response for', key, ':', res);
                
                if (res && res.success && res.data) {
                    // Store under both the requested key and the API-returned pageName when they differ
                    const apiKey = res.data.pageName || key;
                    setPageSettings(prev => ({
                        ...prev,
                        [apiKey]: res.data,
                        [key]: res.data,
                    }));
                    console.log('[PageSettingsContext] Added new setting for:', apiKey, 'and alias:', key);
                    return res.data;
                }
                return null;
            } catch (e) {
                if (import.meta.env.DEV) {
                    console.warn('[PageSettings] Failed to lazy-load setting for', key, e);
                }
                return null;
            }
        }
    };

    return (
        <PageSettingsContext.Provider value={value}>
            {children}
        </PageSettingsContext.Provider>
    );
};

export const usePageSettings = () => {
    const context = useContext(PageSettingsContext);
    if (!context) {
        if (import.meta.env?.DEV) {
            console.warn('usePageSettings called outside PageSettingsProvider. Returning safe defaults.');
        }
        return {
            pageSettings: {},
            loading: false,
            error: null,
            refreshSettings: async () => {}
        };
    }
    return context;
};

export default PageSettingsContext;
