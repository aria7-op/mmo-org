import Stripe from 'stripe';
import donateModel from '../models/donateModel.js';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Stripe with secret key from environment variables (only if key is provided)
let stripe = null;
if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== 'sk_test_your_stripe_secret_key_here') {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
}

/**
 * Create a payment intent for a donation
 */
export const createPaymentIntent = async (req, res) => {
  try {
    if (!stripe) {
      return res.status(503).json({
        success: false,
        message: 'Payment service is not configured. Please contact administrator.'
      });
    }

    const { amount, currency = 'usd', donorName, donorEmail, metadata = {} } = req.body;

    // Validate required fields
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount is required and must be greater than 0'
      });
    }

    // Convert amount to cents (Stripe uses smallest currency unit)
    const amountInCents = Math.round(parseFloat(amount) * 100);

    // Create payment intent with automatic payment methods enabled
    // This will automatically include all payment methods enabled in your Stripe account,
    // including crypto (USDC) if it's enabled in your Stripe dashboard
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: currency.toLowerCase(),
      metadata: {
        donorName: donorName || 'Anonymous',
        donorEmail: donorEmail || '',
        ...metadata
      },
      // Use automatic_payment_methods to include all enabled methods (cards, crypto, etc.)
      // Crypto payments will appear automatically if enabled in Stripe dashboard
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: 'always', // Allow redirect-based payment methods
      },
    });

    res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment intent',
      error: error.message
    });
  }
};

/**
 * Handle Stripe webhook events
 */
export const handleStripeWebhook = async (req, res) => {
  if (!stripe) {
    return res.status(503).json({
      success: false,
      message: 'Payment service is not configured'
    });
  }

  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('Stripe webhook secret is not configured');
    return res.status(500).json({
      success: false,
      message: 'Webhook secret not configured'
    });
  }

  let event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).json({
      success: false,
      message: `Webhook Error: ${err.message}`
    });
  }

  // Handle the event
  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSuccess(event.data.object);
        break;
      
      case 'payment_intent.payment_failed':
        await handlePaymentFailure(event.data.object);
        break;
      
      case 'payment_intent.canceled':
        await handlePaymentCanceled(event.data.object);
        break;
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    // Return a response to acknowledge receipt of the event
    res.json({ received: true });
  } catch (error) {
    console.error('Error handling webhook event:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing webhook',
      error: error.message
    });
  }
};

/**
 * Handle successful payment
 */
const handlePaymentSuccess = async (paymentIntent) => {
  try {
    const { id, amount, currency, metadata, customer } = paymentIntent;
    
    // Find or create donation record
    const donationData = {
      type: 'donation',
      donorName: metadata?.donorName || 'Anonymous',
      donorEmail: metadata?.donorEmail || customer || '',
      amount: amount / 100, // Convert from cents
      currency: currency.toUpperCase(),
      paymentMethod: 'stripe',
      paymentStatus: 'completed',
      donationDate: new Date(),
      stripePaymentIntentId: id,
      stripeCustomerId: customer || null
    };

    // Check if donation already exists (to avoid duplicates)
    const existingDonation = await donateModel.findOne({ 
      stripePaymentIntentId: id 
    });

    if (existingDonation) {
      console.log(`Donation already exists for payment intent: ${id}`);
      return;
    }

    // Create new donation record
    const donation = new donateModel(donationData);
    await donation.save();

    console.log(`✅ Payment succeeded: ${id}, Amount: ${amount / 100} ${currency}`);
  } catch (error) {
    console.error('Error handling payment success:', error);
    throw error;
  }
};

/**
 * Handle failed payment
 */
const handlePaymentFailure = async (paymentIntent) => {
  try {
    const { id, amount, currency, metadata } = paymentIntent;
    
    // Create donation record with failed status
    const donationData = {
      type: 'donation',
      donorName: metadata?.donorName || 'Anonymous',
      donorEmail: metadata?.donorEmail || '',
      amount: amount / 100,
      currency: currency.toUpperCase(),
      paymentMethod: 'stripe',
      paymentStatus: 'failed',
      donationDate: new Date(),
      stripePaymentIntentId: id
    };

    const donation = new donateModel(donationData);
    await donation.save();

    console.log(`❌ Payment failed: ${id}`);
  } catch (error) {
    console.error('Error handling payment failure:', error);
    throw error;
  }
};

/**
 * Handle canceled payment
 */
const handlePaymentCanceled = async (paymentIntent) => {
  try {
    const { id } = paymentIntent;
    console.log(`⚠️ Payment canceled: ${id}`);
    
    // Optionally create a record or update existing one
    // For now, we'll just log it
  } catch (error) {
    console.error('Error handling payment cancellation:', error);
    throw error;
  }
};

/**
 * Get payment intent status
 */
export const getPaymentStatus = async (req, res) => {
  try {
    if (!stripe) {
      return res.status(503).json({
        success: false,
        message: 'Payment service is not configured'
      });
    }

    const { paymentIntentId } = req.params;

    if (!paymentIntentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment intent ID is required'
      });
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    res.status(200).json({
      success: true,
      status: paymentIntent.status,
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency,
      metadata: paymentIntent.metadata
    });
  } catch (error) {
    console.error('Error retrieving payment status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve payment status',
      error: error.message
    });
  }
};

/**
 * Get all Stripe payment events (from database donations)
 */
export const getStripeEvents = async (req, res) => {
  try {
    const { page = 1, limit = 50, status, startDate, endDate } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build query filter - find all donations with Stripe payment intent ID
    // Simplified: just find any donation that has stripePaymentIntentId
    const filter = {
      type: 'donation',
      stripePaymentIntentId: { $exists: true, $ne: null, $ne: '' }
    };
    
    // Debug: Check total donations and donations with stripePaymentIntentId
    const totalDonations = await donateModel.countDocuments({ type: 'donation' });
    const donationsWithStripeId = await donateModel.countDocuments(filter);
    console.log(`📊 Debug: Total donations: ${totalDonations}, With Stripe ID: ${donationsWithStripeId}`);
    
    // Also check recent donations to see what paymentMethod values exist
    const recentDonations = await donateModel.find({ type: 'donation' }).limit(5).select('paymentMethod stripePaymentIntentId').lean();
    console.log('📊 Sample donations:', recentDonations.map(d => ({ 
      paymentMethod: d.paymentMethod, 
      hasStripeId: !!d.stripePaymentIntentId 
    })));

    if (status) {
      filter.paymentStatus = status;
    }

    // Handle date filtering - check both donationDate and createdAt
    if (startDate || endDate) {
      const dateConditions = [];
      
      if (startDate && endDate) {
        // Both dates provided - range filter
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        
        dateConditions.push({
          $or: [
            { donationDate: { $gte: start, $lte: end } },
            { createdAt: { $gte: start, $lte: end } }
          ]
        });
      } else if (startDate) {
        // Only start date
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        dateConditions.push({
          $or: [
            { donationDate: { $gte: start } },
            { createdAt: { $gte: start } }
          ]
        });
      } else if (endDate) {
        // Only end date
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        dateConditions.push({
          $or: [
            { donationDate: { $lte: end } },
            { createdAt: { $lte: end } }
          ]
        });
      }
      
      if (dateConditions.length > 0) {
        filter.$and = (filter.$and || []).concat(dateConditions);
      }
    }

    console.log('🔍 Stripe events query filter:', JSON.stringify(filter, null, 2));

    // Get donations with Stripe payment intents
    const donations = await donateModel
      .find(filter)
      .sort({ donationDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();
    
    console.log(`📦 Found ${donations.length} Stripe events`);

    // Get total count for pagination
    const total = await donateModel.countDocuments(filter);

    // Calculate statistics
    const totalAmount = donations.reduce((sum, d) => sum + (d.amount || 0), 0);
    const successfulPayments = donations.filter(d => 
      d.paymentStatus === 'completed' || d.paymentStatus === 'Completed'
    ).length;
    const failedPayments = donations.filter(d => 
      d.paymentStatus === 'failed' || d.paymentStatus === 'Failed'
    ).length;

    res.status(200).json({
      success: true,
      data: {
        events: donations,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        },
        statistics: {
          totalAmount,
          totalCount: donations.length,
          successfulPayments,
          failedPayments,
          successRate: donations.length > 0 
            ? ((successfulPayments / donations.length) * 100).toFixed(2) 
            : 0
        }
      }
    });
  } catch (error) {
    console.error('Error fetching Stripe events:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch Stripe events',
      error: error.message
    });
  }
};

/**
 * Sync Stripe payment intents from Stripe API to database
 * This fetches payment intents directly from Stripe and saves them to the database
 */
export const syncStripeEvents = async (req, res) => {
  try {
    const { limit = 100 } = req.query;
    
    console.log('🔄 Syncing Stripe events from Stripe API...');
    
    // Fetch payment intents from Stripe
    const paymentIntents = await stripe.paymentIntents.list({
      limit: parseInt(limit),
    });
    
    console.log(`📦 Found ${paymentIntents.data.length} payment intents in Stripe`);
    
    let synced = 0;
    let skipped = 0;
    let errors = 0;
    
    // Process each payment intent
    for (const paymentIntent of paymentIntents.data) {
      try {
        // Check if donation already exists
        const existingDonation = await donateModel.findOne({
          stripePaymentIntentId: paymentIntent.id
        });
        
        if (existingDonation) {
          skipped++;
          continue;
        }
        
        // Create donation record from Stripe payment intent
        const donationData = {
          type: 'donation',
          donorName: paymentIntent.metadata?.donorName || 'Anonymous',
          donorEmail: paymentIntent.metadata?.donorEmail || paymentIntent.receipt_email || '',
          amount: paymentIntent.amount / 100, // Convert from cents
          currency: paymentIntent.currency.toUpperCase(),
          paymentMethod: 'stripe',
          paymentStatus: paymentIntent.status === 'succeeded' ? 'completed' : 
                        paymentIntent.status === 'requires_payment_method' ? 'failed' : 
                        paymentIntent.status,
          donationDate: new Date(paymentIntent.created * 1000), // Convert Unix timestamp
          stripePaymentIntentId: paymentIntent.id,
          stripeCustomerId: paymentIntent.customer || null
        };
        
        const donation = new donateModel(donationData);
        await donation.save();
        synced++;
        
        console.log(`✅ Synced payment intent: ${paymentIntent.id}, Amount: ${donationData.amount} ${donationData.currency}`);
      } catch (error) {
        console.error(`❌ Error syncing payment intent ${paymentIntent.id}:`, error.message);
        errors++;
      }
    }
    
    res.status(200).json({
      success: true,
      message: 'Stripe events synced successfully',
      data: {
        total: paymentIntents.data.length,
        synced,
        skipped,
        errors
      }
    });
  } catch (error) {
    console.error('Error syncing Stripe events:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync Stripe events',
      error: error.message
    });
  }
};

