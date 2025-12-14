import { useState, useEffect } from 'react';

export const useDonationConfig = () => {
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDonationConfig = async () => {
            try {
                setLoading(true);
                // Default configuration for donations
                const defaultConfig = {
                    amountQuestion: 'How much would you like to donate?',
                    recurringQuestion: 'Would you like to make a regular donation?',
                    recurringDescription: 'Set up recurring donations to support our mission continuously.',
                    presetAmounts: [20, 30, 60, 80],
                    paymentMethods: [
                        { id: 'dbt', label: 'Direct Bank Transfer' },
                        { id: 'cp', label: 'Cheque Payment' },
                        { id: 'stripe', label: 'Stripe Payment' },
                        { id: 'paypal', label: 'PayPal Payment' }
                    ],
                    donationPeriods: [
                        { id: 'one_time', label: 'One Time' },
                        { id: 'monthly', label: 'Monthly' },
                        { id: 'yearly', label: 'Yearly' }
                    ],
                    cities: [
                        'Kabul',
                        'Herat',
                        'Nangarhar',
                        'Balkh',
                        'Kandahar',
                        'Kunduz',
                        'Jalalabad',
                        'Mazar-i-Sharif',
                        'Baghlan',
                        'Badakhshan',
                        'Khost',
                        'Parwan',
                        'Kapisa',
                        'Logar',
                        'Wardak',
                        'Takhar',
                        'Paktia',
                        'Paktika',
                        'Ghor',
                        'Farah'
                    ]
                };

                // Simulate async fetch - in production, this would call your API
                setTimeout(() => {
                    setConfig(defaultConfig);
                    setLoading(false);
                }, 500);
            } catch (err) {
                setError(err.message);
                setLoading(false);
            }
        };

        fetchDonationConfig();
    }, []);

    return { config, loading, error };
};

export default useDonationConfig;

