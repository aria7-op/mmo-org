/**
 * Newsletter Service
 * Handles newsletter subscription and unsubscription
 */

import { post, get } from './apiClient';
import { API_ENDPOINTS } from '../config/api.config';
import { showSuccessToast, showErrorToast } from '../utils/errorHandler';

/**
 * Subscribe to newsletter
 * @param {object} subscriptionData - Subscription data
 * @param {string} subscriptionData.email - Subscriber email
 * @param {object} subscriptionData.preferences - Subscription preferences
 * @param {boolean} subscriptionData.preferences.events - Subscribe to events
 * @param {boolean} subscriptionData.preferences.news - Subscribe to news
 * @param {boolean} subscriptionData.preferences.programs - Subscribe to programs
 * @returns {Promise<object>} - Response data
 */
export const subscribeNewsletter = async (subscriptionData) => {
  try {
    const payload = {
      email: subscriptionData.email,
      preferences: subscriptionData.preferences || {
        events: true,
        news: true,
        programs: true,
      },
    };

    const response = await post(API_ENDPOINTS.NEWSLETTER_SUBSCRIBE, payload);

    if (response.success) {
      showSuccessToast(response.message || 'Successfully subscribed to newsletter');
      return response.data || response;
    }

    throw new Error(response.message || 'Failed to subscribe to newsletter');
  } catch (error) {
    showErrorToast(error.message || 'Error subscribing to newsletter. Please try again.');
    throw error;
  }
};

/**
 * Unsubscribe from newsletter
 * @param {string} email - Subscriber email
 * @returns {Promise<object>} - Response data
 */
export const unsubscribeNewsletter = async (email) => {
  try {
    const payload = { email };

    const response = await post(API_ENDPOINTS.NEWSLETTER_UNSUBSCRIBE, payload);

    if (response.success) {
      showSuccessToast(response.message || 'Successfully unsubscribed from newsletter');
      return response.data || response;
    }

    throw new Error(response.message || 'Failed to unsubscribe from newsletter');
  } catch (error) {
    showErrorToast(error.message || 'Error unsubscribing from newsletter. Please try again.');
    throw error;
  }
};



