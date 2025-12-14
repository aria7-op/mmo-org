import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const CookieSettings = () => {
    const [cookies, setCookies] = useState({
        necessary: true, // Always enabled
        analytics: false,
        marketing: false,
        functional: false
    });

    useEffect(() => {
        // Load saved preferences
        const saved = localStorage.getItem('cookiePreferences');
        if (saved) {
            const parsed = JSON.parse(saved);
            setCookies({ ...cookies, ...parsed });
        }
    }, []);

    const handleChange = (type) => {
        if (type === 'necessary') return; // Cannot disable necessary cookies
        
        const newCookies = { ...cookies, [type]: !cookies[type] };
        setCookies(newCookies);
        localStorage.setItem('cookiePreferences', JSON.stringify(newCookies));
        toast.success('Cookie preferences saved');
    };

    const saveAll = () => {
        localStorage.setItem('cookiePreferences', JSON.stringify(cookies));
        toast.success('All cookie preferences saved successfully!');
    };

    return (
        <div className="cookie-settings-page-sec pt-120 pb-100">
            <div className="container">
                <div className="row">
                    <div className="col-lg-10 mx-auto">
                        <div className="cookie-settings-content">
                            <h1>Cookie Settings</h1>
                            <p className="lead">
                                Manage your cookie preferences. You can enable or disable different types 
                                of cookies below.
                            </p>

                            <div className="cookie-categories mt-5">
                                <div className="cookie-category mb-4">
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <div>
                                            <h3>Necessary Cookies</h3>
                                            <p className="mb-0">
                                                These cookies are essential for the website to function properly. 
                                                They cannot be disabled.
                                            </p>
                                        </div>
                                        <div className="form-check form-switch">
                                            <input 
                                                className="form-check-input" 
                                                type="checkbox" 
                                                checked={cookies.necessary}
                                                disabled
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="cookie-category mb-4">
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <div>
                                            <h3>Analytics Cookies</h3>
                                            <p className="mb-0">
                                                These cookies help us understand how visitors interact with our 
                                                website by collecting and reporting information anonymously.
                                            </p>
                                        </div>
                                        <div className="form-check form-switch">
                                            <input 
                                                className="form-check-input" 
                                                type="checkbox" 
                                                checked={cookies.analytics}
                                                onChange={() => handleChange('analytics')}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="cookie-category mb-4">
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <div>
                                            <h3>Marketing Cookies</h3>
                                            <p className="mb-0">
                                                These cookies are used to deliver advertisements and track 
                                                campaign performance.
                                            </p>
                                        </div>
                                        <div className="form-check form-switch">
                                            <input 
                                                className="form-check-input" 
                                                type="checkbox" 
                                                checked={cookies.marketing}
                                                onChange={() => handleChange('marketing')}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="cookie-category mb-4">
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <div>
                                            <h3>Functional Cookies</h3>
                                            <p className="mb-0">
                                                These cookies enable enhanced functionality and personalization, 
                                                such as remembering your language preference.
                                            </p>
                                        </div>
                                        <div className="form-check form-switch">
                                            <input 
                                                className="form-check-input" 
                                                type="checkbox" 
                                                checked={cookies.functional}
                                                onChange={() => handleChange('functional')}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4">
                                <button onClick={saveAll} className="btn btn-primary">
                                    Save Preferences
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CookieSettings;



