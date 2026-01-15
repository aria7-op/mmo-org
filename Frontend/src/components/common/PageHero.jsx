import React, { useEffect, useState } from 'react';
import { usePageSettings } from '../../context/PageSettingsContext';
import { getImageUrlFromObject, formatMultilingualContent } from '../../utils/apiUtils';
import { useTranslation } from 'react-i18next';

const PageHero = ({ pageName, fallbackDescription = null }) => {
    const { i18n } = useTranslation();
    const { pageSettings, ensurePageSetting } = usePageSettings();
    const [settings, setSettings] = useState(null);

    useEffect(() => {
        let cancelled = false;
        const resolveSettings = async () => {
            console.log('[PageHero] Resolving settings for pageName:', pageName);
            console.log('[PageHero] Available pageSettings:', Object.keys(pageSettings || {}));
            
            const mapLegacyToRoute = {
                home: '/',
                about: '/about',
                contact: '/contact',
                donate: '/donation',
                donation: '/donation',
                blog: '/blog-classic',
                events: '/event-full',
                team: '/about/team',
                gallery: '/gallery-full',
            };
            const mapRouteToLegacy = Object.fromEntries(Object.entries(mapLegacyToRoute).map(([k, v]) => [v, k]));

            // 1) Try exact key
            if (pageSettings?.[pageName]) {
                console.log('[PageHero] Found exact match for:', pageName);
                if (!cancelled) setSettings(pageSettings[pageName]);
                return;
            }
            
            // 2) Try mapped key (legacy <-> route)
            const alt = pageName.startsWith('/') ? mapRouteToLegacy[pageName] : mapLegacyToRoute[pageName];
            if (alt && pageSettings?.[alt]) {
                console.log('[PageHero] Found mapped match:', alt, 'for pageName:', pageName);
                if (!cancelled) setSettings(pageSettings[alt]);
                return;
            }
            
            // 3) Try additional aliases
            const aliasesMap = {
                gallery: ['gallery-full', 'galleryFull', 'gallery_page'],
                events: ['event', 'event-full', 'eventPage'],
                donate: ['donation', 'donations'],
                contact: ['contacts'],
                blog: ['news', 'news-events'],
            };
            const aliases = aliasesMap[pageName] || [];
            for (const key of aliases) {
                if (pageSettings && pageSettings[key]) {
                    console.log('[PageHero] Found alias match:', key, 'for pageName:', pageName);
                    if (!cancelled) setSettings(pageSettings[key]);
                    return;
                }
            }

            // 4) Lazy-load from API if not present in context
            const candidates = [
                pageName,
                alt,
                pageName?.startsWith('/') ? pageName?.slice(1) : `/${pageName}`
            ].filter(Boolean);

            console.log('[PageHero] Trying to lazy-load from API for candidates:', candidates);

            for (const key of candidates) {
                try {
                    const data = await ensurePageSetting?.(key);
                    if (data) {
                        console.log('[PageHero] Successfully loaded from API:', key, data);
                        if (!cancelled) setSettings(data);
                        return;
                    }
                } catch (e) {
                    console.log('[PageHero] Failed to load from API for key:', key, e);
                }
            }

            // 5) Give up - use fallback UI
            console.log('[PageHero] No settings found, using fallback for:', pageName);
            if (!cancelled) setSettings(null);
        };

        resolveSettings();
        return () => { cancelled = true; };
    }, [pageName, pageSettings, ensurePageSetting]);

    // Get title in current language
    const getTitle = () => {
        if (settings?.title) {
            return formatMultilingualContent(settings.title, i18n.language);
        }
        return null;
    };

    // Get hero image (supports relative API paths)
    const getHeroImage = () => {
        console.log('[PageHero] Getting hero image from settings:', settings);
        
        if (!settings) {
            console.log('[PageHero] No settings available');
            return null;
        }
        
        console.log('[PageHero] Settings.heroImage:', settings.heroImage);
        console.log('[PageHero] Settings.heroImages:', settings.heroImages);
        
        // Support multiple shapes: string, object with url, or nested
        if (typeof settings.heroImage === 'string') {
            const url = getImageUrlFromObject(settings.heroImage);
            console.log('[PageHero] Hero image from string:', settings.heroImage, '->', url);
            return url;
        }
        if (settings.heroImage?.url) {
            const url = getImageUrlFromObject(settings.heroImage.url);
            console.log('[PageHero] Hero image from object.url:', settings.heroImage.url, '->', url);
            return url;
        }
        if (settings.heroImage) {
            const url = getImageUrlFromObject(settings.heroImage);
            console.log('[PageHero] Hero image from object:', settings.heroImage, '->', url);
            return url;
        }
        // Some APIs use bodyImage as hero
        if (settings.bodyImage) {
            const url = getImageUrlFromObject(settings.bodyImage);
            console.log('[PageHero] Hero image from bodyImage:', settings.bodyImage, '->', url);
            return url;
        }
        
        // Check if heroImages array exists and use the first one
        if (settings.heroImages && Array.isArray(settings.heroImages) && settings.heroImages.length > 0) {
            const firstHeroImage = settings.heroImages[0];
            console.log('[PageHero] Using first heroImage from array:', firstHeroImage);
            
            if (firstHeroImage.url) {
                const url = getImageUrlFromObject(firstHeroImage.url);
                console.log('[PageHero] Hero image from array[0].url:', firstHeroImage.url, '->', url);
                return url;
            }
        }
        
        console.log('[PageHero] No hero image found');
        return null;
    };

    const heroImage = getHeroImage();
    const title = getTitle();

    // If no settings found, render a default/dummy hero using pageName
    const humanize = (name) => {
        if (!name) return '';
        return name.replace(/[-_]/g, ' ').replace(/(^|\s)\S/g, (t) => t.toUpperCase());
    };

    const fallbackTitle = humanize(pageName) || null;

    const shouldRenderDefault = !settings || !settings.title;

    return (
        <div 
            className={`page-hero-section`}
            style={{
                backgroundImage: heroImage ? `url(${heroImage})` : 'none',
                backgroundColor: heroImage ? 'transparent' : '#f8fafc',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'fixed',
                minHeight: '300px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                color: heroImage ? '#fff' : '#213547',
                textAlign: 'center',
                padding: '60px 20px',
                border: !heroImage ? '2px dashed #ddd' : 'none'
            }}
        >
            {/* Overlay - only show when there's an image */}
            {heroImage && (
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        zIndex: 1
                    }}
                />
            )}

            {/* Content */}
            <div style={{ position: 'relative', zIndex: 2, maxWidth: '800px' }}>
                {(title || shouldRenderDefault) && (
                    <h1 style={{
                        fontSize: '48px',
                        fontWeight: 'bold',
                        marginBottom: '20px',
                        textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
                        animation: 'fadeInDown 0.6s ease-out'
                    }}>
                        {title || fallbackTitle}
                    </h1>
                )}

                {(settings?.description || fallbackDescription) && (
                    <p style={{
                        fontSize: '18px',
                        marginTop: '15px',
                        textShadow: '0 1px 3px rgba(0, 0, 0, 0.3)',
                        maxWidth: '600px',
                        margin: '15px auto 0',
                        animation: 'fadeInUp 0.6s ease-out 0.2s both'
                    }}>
                        {settings?.description ? formatMultilingualContent(settings.description, i18n.language) : fallbackDescription}
                    </p>
                )}
            </div>

            <style>{`
                @keyframes fadeInDown {
                    from {
                        opacity: 0;
                        transform: translateY(-30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>
        </div>
    );
};

export default PageHero;

