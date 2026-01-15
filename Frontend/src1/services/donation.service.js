/**
 * Donation Service
 * Handles donation submissions and Stripe payment integration
 */

import { post, get } from './apiClient';
import { API_ENDPOINTS } from '../config/api.config';
import { showSuccessToast, showErrorToast } from '../utils/errorHandler';

/**
 * Submit donation
 * @param {object} donationData - Donation data
 * @param {string} donationData.firstName - Donor first name
 * @param {string} donationData.lastName - Donor last name
 * @param {string} donationData.email - Donor email
 * @param {string} donationData.city - City
 * @param {string} donationData.zipCode - ZIP code
 * @param {number} donationData.amount - Donation amount
 * @param {string} donationData.currency - Currency (default: USD)
 * @param {string} donationData.paymentMethod - Payment method ('dbt', 'cp', 'pp')
 * @param {string} donationData.period - Period ('one_time', 'two_time', 'three_time')
 * @returns {Promise<object>} - Response data
 */
export const submitDonation = async (donationData) => {
  try {
    const payload = {
      firstName: donationData.firstName,
      lastName: donationData.lastName,
      email: donationData.email,
      city: donationData.city || '',
      zipCode: donationData.zipCode || '',
      amount: donationData.amount,
      currency: donationData.currency || 'USD',
      'payment-method': donationData.paymentMethod || 'pp', // dbt, cp, or pp
      period: donationData.period || 'one_time', // one_time, two_time, three_time
    };

    const response = await post(API_ENDPOINTS.DONATE, payload);

    if (response.success) {
      showSuccessToast(response.message || 'Donation submitted successfully! Thank you for your support!');
      return response.data || response;
    }

    throw new Error(response.message || 'Failed to submit donation');
  } catch (error) {
    showErrorToast(error.message || 'Error submitting donation. Please try again.');
    throw error;
  }
};

/**
 * Create Stripe payment intent
 * @param {object} paymentData - Payment data
 * @param {number} paymentData.amount - Amount in cents (e.g., 10000 = $100.00)
 * @param {string} paymentData.currency - Currency (default: 'usd')
 * @param {string} paymentData.donorName - Donor name
 * @param {string} paymentData.donorEmail - Donor email
 * @returns {Promise<object>} - Response with clientSecret
 */
export const createPaymentIntent = async (paymentData) => {
  try {
    const payload = {
      amount: paymentData.amount, // Amount in cents
      currency: paymentData.currency || 'usd',
      donorName: paymentData.donorName,
      donorEmail: paymentData.donorEmail,
    };

    const response = await post(API_ENDPOINTS.STRIPE_PAYMENT_INTENT, payload);

    if (response.success && response.clientSecret) {
      return {
        clientSecret: response.clientSecret,
        ...response,
      };
    }

    throw new Error(response.message || 'Failed to create payment intent');
  } catch (error) {
    showErrorToast(error.message || 'Error creating payment. Please try again.');
    throw error;
  }
};

/**
 * Get payment status
 * @param {string} paymentIntentId - Stripe payment intent ID
 * @returns {Promise<object>} - Payment status data
 */
export const getPaymentStatus = async (paymentIntentId) => {
  try {
    const response = await get(API_ENDPOINTS.STRIPE_PAYMENT_STATUS(paymentIntentId));
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to get payment status');
  } catch (error) {
    throw error;
  }
};

/**
 * Get donation configuration
 * @returns {Promise<object>} - Donation config (minAmount, maxAmount, defaultAmounts, etc.)
 */
export const getDonationConfig = async () => {
  try {
    const response = await get(API_ENDPOINTS.DONATION_CONFIG);
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to get donation configuration');
  } catch (error) {
    throw error;
  }
};




