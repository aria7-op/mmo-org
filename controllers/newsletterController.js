import Newsletter from '../models/newsletterModel.js';
import { validationResult } from 'express-validator';

// Subscribe to newsletter
const subscribe = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, preferences = {} } = req.body;

    // Check if email already exists
    const existingSubscriber = await Newsletter.findByEmail(email);
    
    if (existingSubscriber) {
      if (existingSubscriber.status === 'active') {
        return res.status(409).json({
          success: false,
          message: 'Email is already subscribed to our newsletter'
        });
      } else if (existingSubscriber.status === 'unsubscribed') {
        // Reactivate subscription
        existingSubscriber.status = 'active';
        existingSubscriber.subscribedAt = new Date();
        existingSubscriber.unsubscribedAt = undefined;
        existingSubscriber.preferences = { ...existingSubscriber.preferences, ...preferences };
        await existingSubscriber.save();

        return res.status(200).json({
          success: true,
          message: 'Welcome back! Your subscription has been reactivated.',
          data: {
            email: existingSubscriber.email,
            status: existingSubscriber.status,
            subscribedAt: existingSubscriber.subscribedAt
          }
        });
      }
    }

    // Create new subscription
    const newSubscriber = new Newsletter({
      email,
      preferences: {
        events: preferences.events !== undefined ? preferences.events : true,
        exhibitions: preferences.exhibitions !== undefined ? preferences.exhibitions : true,
        news: preferences.news !== undefined ? preferences.news : true,
        research: preferences.research !== undefined ? preferences.research : false
      }
    });

    await newSubscriber.save();

    res.status(201).json({
      success: true,
      message: 'Successfully subscribed to newsletter!',
      data: {
        email: newSubscriber.email,
        status: newSubscriber.status,
        subscribedAt: newSubscriber.subscribedAt
      }
    });

  } catch (error) {
    console.error('Newsletter subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
};

// Unsubscribe from newsletter
const unsubscribe = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const subscriber = await Newsletter.findByEmail(email);
    
    if (!subscriber) {
      return res.status(404).json({
        success: false,
        message: 'Email not found in our newsletter database'
      });
    }

    if (subscriber.status === 'unsubscribed') {
      return res.status(200).json({
        success: true,
        message: 'Email is already unsubscribed'
      });
    }

    await subscriber.unsubscribe();

    res.status(200).json({
      success: true,
      message: 'Successfully unsubscribed from newsletter'
    });

  } catch (error) {
    console.error('Newsletter unsubscribe error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
};

// Get all subscribers (admin only)
const getAllSubscribers = async (req, res) => {
  try {
    const { page = 1, limit = 10, status = 'active' } = req.query;
    const skip = (page - 1) * limit;

    const filter = status === 'all' ? {} : { status };

    const subscribers = await Newsletter.find(filter)
      .sort({ subscribedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Newsletter.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: subscribers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalSubscribers: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get subscribers error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
};

// Get subscriber by email
const getSubscriber = async (req, res) => {
  try {
    const { email } = req.params;

    const subscriber = await Newsletter.findByEmail(email);
    
    if (!subscriber) {
      return res.status(404).json({
        success: false,
        message: 'Subscriber not found'
      });
    }

    res.status(200).json({
      success: true,
      data: subscriber
    });

  } catch (error) {
    console.error('Get subscriber error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
};

// Update subscriber preferences
const updatePreferences = async (req, res) => {
  try {
    const { email } = req.params;
    const { preferences } = req.body;

    const subscriber = await Newsletter.findByEmail(email);
    
    if (!subscriber) {
      return res.status(404).json({
        success: false,
        message: 'Subscriber not found'
      });
    }

    if (subscriber.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update preferences for inactive subscriber'
      });
    }

    subscriber.preferences = { ...subscriber.preferences, ...preferences };
    await subscriber.save();

    res.status(200).json({
      success: true,
      message: 'Preferences updated successfully',
      data: subscriber
    });

  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
};

// Get newsletter statistics
const getStats = async (req, res) => {
  try {
    const totalSubscribers = await Newsletter.countDocuments();
    const activeSubscribers = await Newsletter.countDocuments({ status: 'active' });
    const unsubscribedCount = await Newsletter.countDocuments({ status: 'unsubscribed' });
    
    // Get recent subscriptions (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentSubscriptions = await Newsletter.countDocuments({
      subscribedAt: { $gte: thirtyDaysAgo }
    });

    res.status(200).json({
      success: true,
      data: {
        totalSubscribers,
        activeSubscribers,
        unsubscribedCount,
        recentSubscriptions,
        subscriptionRate: totalSubscribers > 0 ? (recentSubscriptions / totalSubscribers * 100).toFixed(2) : 0
      }
    });

  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
};

export {
  subscribe,
  unsubscribe,
  getAllSubscribers,
  getSubscriber,
  updatePreferences,
  getStats
};