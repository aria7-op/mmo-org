import express from "express";
import {
  createPaymentIntent,
  handleStripeWebhook,
  getPaymentStatus,
  getStripeEvents,
  syncStripeEvents
} from '../controllers/stripeController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Create payment intent (public endpoint)
router.post('/create-payment-intent', createPaymentIntent);

// Webhook endpoint is handled directly in app.js before JSON parsing
// This route is kept for reference but webhook is handled at app level

// Get payment status (public endpoint)
router.get('/payment-status/:paymentIntentId', getPaymentStatus);

// Get Stripe events (admin only)
router.get('/events', requireAuth, getStripeEvents);

// Sync Stripe events from Stripe API (admin only)
router.post('/events/sync', requireAuth, syncStripeEvents);

export default router;

