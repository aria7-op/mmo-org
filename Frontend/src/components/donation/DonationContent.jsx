import React, { useState } from 'react';
import { useDonationConfig } from '../../hooks/useDonations';
import { submitDonation } from '../../services/donations.service';
import { useTranslation } from 'react-i18next';
import LoadingSpinner from '../common/LoadingSpinner';
import { toast } from 'react-toastify';
import { sanitizeByType } from '../../utils/inputSanitizer';
import { IMAGE_BASE_URL } from '../../config/api.config';

const DonationContent = () => {
    const { t } = useTranslation();
    const { config, loading: configLoading } = useDonationConfig();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        amount: '',
        city: '',
        zipCode: '',
        paymentMethod: '',
        period: 'one_time'
    });
    const [selectedAmount, setSelectedAmount] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // Default preset amounts if config doesn't provide them
    const presetAmounts = config?.presetAmounts || [20, 30, 60, 80];
    const paymentMethods = config?.paymentMethods || [
        { id: 'dbt', label: 'Direct Bank Transfer' },
        { id: 'cp', label: 'Cheque Payment' },
        { id: 'stripe', label: 'Stripe Payment' },
        { id: 'paypal', label: 'PayPal Payment' }
    ];
    const donationPeriods = config?.donationPeriods || [
        { id: 'one_time', label: 'One Time' },
        { id: 'monthly', label: 'Monthly' },
        { id: 'yearly', label: 'Yearly' }
    ];
    const cities = config?.cities || [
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
    ];

    const handleAmountClick = (amount) => {
        setSelectedAmount(amount);
        setFormData({ ...formData, amount: amount });
    };

    const handleInputChange = (e) => {
        const { name, value, type } = e.target;
        let inputType = 'text';
        if (type === 'email') {
            inputType = 'email';
        } else if (type === 'number') {
            inputType = 'number';
        }

        const sanitizedValue = sanitizeByType(value, inputType);

        setFormData({ ...formData, [name]: sanitizedValue });
        if (name === 'amount') {
            setSelectedAmount(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.amount || formData.amount <= 0) {
            toast.error(t('donation.errorAmountRequired', 'Please enter a valid amount'));
            return;
        }

        if (!formData.paymentMethod) {
            toast.error(t('donation.errorPaymentMethod', 'Please select a payment method'));
            return;
        }

        setSubmitting(true);
        try {
            // Data is already sanitized from state
            const response = await submitDonation({
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                email: formData.email.trim(),
                amount: parseFloat(formData.amount) || 0,
                city: formData.city,
                zipCode: formData.zipCode.trim(),
                paymentMethod: formData.paymentMethod,
                period: formData.period
            });

            toast.success(t('donation.successSubmitted', 'Donation submitted successfully!'));

            // Update donation stats in localStorage
            const currentStats = localStorage.getItem('donationStats');
            const stats = currentStats ? JSON.parse(currentStats) : { totalAmount: 0, donationCount: 0 };
            stats.totalAmount = (stats.totalAmount || 0) + parseFloat(formData.amount);
            stats.donationCount = (stats.donationCount || 0) + 1;
            stats.lastDonation = new Date().toISOString();
            localStorage.setItem('donationStats', JSON.stringify(stats));

            // Trigger update in header
            window.dispatchEvent(new Event('donationUpdated'));

            // Reset form
            setFormData({
                firstName: '',
                lastName: '',
                email: '',
                amount: '',
                city: '',
                zipCode: '',
                paymentMethod: '',
                period: 'one_time'
            });
            setSelectedAmount(null);
        } catch (error) {
            toast.error(error.message || t('donation.errorSubmit', 'Failed to submit donation'));
        } finally {
            setSubmitting(false);
        }
    };

    if (configLoading) {
        return (
            <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 60, paddingBottom: 60 }}>
                <LoadingSpinner />
            </div>
        );
    }

    return (
        <>
            <div className="donation-sec pt-120 pb-90">
                <div className="container">
                    <div className="row">
                        {/* Amount Selection */}
                        <div className="col-lg-7">
                            <div className="donate-amount">
                                <h2>{config?.amountQuestion || 'How much would you like to donate?'}</h2>
                                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
                                    {presetAmounts.map((amount) => (
                                        <button
                                            key={amount}
                                            type="button"
                                            onClick={() => handleAmountClick(amount)}
                                            style={{
                                                background: selectedAmount === amount ? '#0f68bb' : '#f0f0f0',
                                                color: selectedAmount === amount ? '#fff' : '#333',
                                                border: `2px solid ${selectedAmount === amount ? '#0f68bb' : '#ddd'}`,
                                                padding: '10px 20px',
                                                borderRadius: 8,
                                                cursor: 'pointer',
                                                fontWeight: 600,
                                                transition: 'all 0.3s',
                                                fontSize: 16
                                            }}
                                        >
                                            ${amount}
                                        </button>
                                    ))}
                                </div>
                                <input
                                    className='no-arrows'
                                    type="number"
                                    placeholder={t('donation.customAmount', 'Enter custom amount')}
                                    name='amount'
                                    value={formData.amount}
                                    onChange={handleInputChange}
                                    autoComplete='off'
                                    min="1"
                                    step="0.01"
                                    style={{
                                        width: '100%',
                                        padding: '10px 15px',
                                        borderRadius: 8,
                                        border: '1px solid #ddd',
                                        fontSize: 16
                                    }}
                                />
                            </div>
                        </div>

                        {/* Regular Donation Option */}
                        <div className="col-lg-5">
                            <div className="donate-subscribe-time">
                                <h2>{config?.recurringQuestion || 'Would you like to make a regular donation?'}</h2>
                                <p>{config?.recurringDescription || 'Set up recurring donations to support our mission continuously.'}</p>
                                <div className="donate-time">
                                    <span className="donate-time">I want to make</span>
                                    <span className="donate-time-select me-2 ms-2">
                                        <select
                                            name='period'
                                            value={formData.period}
                                            onChange={handleInputChange}
                                            style={{
                                                padding: '8px 12px',
                                                borderRadius: 6,
                                                border: '1px solid #ddd',
                                                fontSize: 14,
                                                color: '#333',
                                                backgroundColor: '#fff',
                                                cursor: 'pointer',
                                                appearance: 'auto',
                                                WebkitAppearance: 'auto'
                                            }}
                                        >
                                            {donationPeriods.map((period) => (
                                                <option key={period.id} value={period.id} style={{ color: '#333', backgroundColor: '#fff' }}>
                                                    {period.label}
                                                </option>
                                            ))}
                                        </select>
                                    </span>
                                    <span>Donation</span>
                                </div>
                            </div>
                        </div>

                        {/* Donation Form */}
                        <div className="col-md-12">
                            <div className="row">
                                <div className="donation-form">
                                    <div className="billing-form">
                                        <form onSubmit={handleSubmit}>
                                            {/* Personal Information */}
                                            <div className="one-column-single">
                                                <div className="row">
                                                    <div className="col-md-4">
                                                        <input
                                                            type="text"
                                                            placeholder={t('donation.firstName', 'First Name')}
                                                            name='firstName'
                                                            value={formData.firstName}
                                                            onChange={handleInputChange}
                                                            autoComplete='off'
                                                            required
                                                        />
                                                    </div>
                                                    <div className="col-md-4">
                                                        <input
                                                            type="text"
                                                            placeholder={t('donation.lastName', 'Last Name')}
                                                            name='lastName'
                                                            value={formData.lastName}
                                                            onChange={handleInputChange}
                                                            autoComplete='off'
                                                            required
                                                        />
                                                    </div>
                                                    <div className="col-md-4">
                                                        <input
                                                            type="email"
                                                            placeholder={t('donation.email', 'E-mail')}
                                                            name='email'
                                                            value={formData.email}
                                                            onChange={handleInputChange}
                                                            autoComplete='off'
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Address & Payment Information */}
                                            <div className="one-column-single">
                                                <div className="row">
                                                    <div className="col-md-4">
                                                        <select
                                                            name='city'
                                                            value={formData.city}
                                                            onChange={handleInputChange}
                                                            style={{
                                                                color: '#333',
                                                                backgroundColor: '#fff',
                                                                padding: '10px 12px',
                                                                borderRadius: 6,
                                                                border: '1px solid #ddd',
                                                                fontSize: 14,
                                                                cursor: 'pointer',
                                                                width: '100%',
                                                                appearance: 'auto',
                                                                WebkitAppearance: 'auto'
                                                            }}
                                                        >
                                                            <option value="" style={{ color: '#999' }}>{t('donation.selectCity', 'Select City')}</option>
                                                            {cities.map((city) => (
                                                                <option key={city} value={city} style={{ color: '#333', backgroundColor: '#fff' }}>
                                                                    {city}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="col-md-4">
                                                        <input
                                                            type="text"
                                                            placeholder={t('donation.zipCode', 'Zip Code')}
                                                            name='zipCode'
                                                            value={formData.zipCode}
                                                            onChange={handleInputChange}
                                                            autoComplete='off'
                                                            required
                                                        />
                                                    </div>
                                                    <div className="col-md-4">
                                                        <select
                                                            name='paymentMethod'
                                                            value={formData.paymentMethod}
                                                            onChange={handleInputChange}
                                                            required
                                                            style={{
                                                                color: '#333',
                                                                backgroundColor: '#fff',
                                                                padding: '10px 12px',
                                                                borderRadius: 6,
                                                                border: '1px solid #ddd',
                                                                fontSize: 14,
                                                                cursor: 'pointer',
                                                                width: '100%',
                                                                appearance: 'auto',
                                                                WebkitAppearance: 'auto'
                                                            }}
                                                        >
                                                            <option value="" style={{ color: '#999' }}>{t('donation.selectPaymentMethod', 'Payment Method')}</option>
                                                            {paymentMethods.map((method) => (
                                                                <option key={method.id} value={method.id} style={{ color: '#333', backgroundColor: '#fff' }}>
                                                                    {method.label}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>
                                                <div className="col-md-12">
                                                    <input
                                                        type="submit"
                                                        value={submitting ? t('donation.submitting', 'Submitting...') : t('donation.submitNow', 'Submit Now')}
                                                        disabled={submitting}
                                                        style={{
                                                            opacity: submitting ? 0.6 : 1,
                                                            cursor: submitting ? 'not-allowed' : 'pointer'
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                    <div className="payment-gateway">
                                        <img src={`${IMAGE_BASE_URL}/payment/payment-gateway.png`} alt="payment" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default DonationContent;