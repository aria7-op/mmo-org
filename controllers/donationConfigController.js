import donateModel from "../models/donateModel.js";

// Get donation configuration
export const getDonationConfig = async (req, res) => {
  try {
    // Get configuration data from donations collection
    const configData = await donateModel.find({ type: 'config' });
    
    // Get donation amounts
    const amounts = await donateModel.find({ type: 'amount' });
    
    // Get payment methods
    const paymentMethods = await donateModel.find({ type: 'paymentMethod' });
    
    // Get recent donations for progress calculation
    const recentDonations = await donateModel.find({ 
      type: 'donation',
      paymentStatus: { $in: ['completed', 'pending'] }, // Include both completed and pending donations
      donationDate: { 
        $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
      }
    });

    // Calculate progress
    const totalRaised = recentDonations.reduce((sum, donation) => sum + (donation.amount || 0), 0);
    const monthlyGoal = configData.find(item => item.monthlyGoal)?.monthlyGoal || 10000;
    const progress = Math.min((totalRaised / monthlyGoal) * 100, 100);
    
    // Debug logging
    console.log('Donation Config Debug:');
    console.log('- Recent donations found:', recentDonations.length);
    console.log('- Total raised:', totalRaised);
    console.log('- Monthly goal:', monthlyGoal);
    console.log('- Progress:', progress + '%');

    const response = {
      config: configData[0] || {
        enabled: true,
        buttonText: 'Donate',
        buttonStyle: 'primary',
        showProgress: true,
        monthlyGoal: 10000,
        modalTitle: 'Support Our Mission',
        modalSubtitle: 'Help preserve Afghanistan\'s cultural heritage'
      },
      amounts: amounts.length > 0 ? amounts : [
        { amount: 25, description: 'Help preserve one artifact', featured: false },
        { amount: 50, description: 'Support educational programs', featured: true },
        { amount: 100, description: 'Fund research projects', featured: true },
        { amount: 250, description: 'Maintain exhibition spaces', featured: false },
        { amount: 500, description: 'Major restoration project', featured: true },
        { amount: 1000, description: 'Endowment contribution', featured: false }
      ],
      paymentMethods: paymentMethods.length > 0 ? paymentMethods : [
        { id: 'credit-card', name: 'Credit Card', icon: 'FaCreditCard', description: 'Secure payment via Stripe', enabled: true },
        { id: 'paypal', name: 'PayPal', icon: 'FaPaypal', description: 'Fast and secure', enabled: true },
        { id: 'bank-transfer', name: 'Bank Transfer', icon: 'FaUniversity', description: 'Direct bank transfer', enabled: true }
      ],
      progress: {
        raised: totalRaised,
        goal: monthlyGoal,
        progress: progress,
        count: recentDonations.length
      }
    };

    res.status(200).json({
      success: true,
      data: response,
      message: 'Donation configuration fetched successfully'
    });
  } catch (error) {
    console.error('Error fetching donation config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch donation configuration',
      error: error.message
    });
  }
};

// Create or update donation configuration
export const updateDonationConfig = async (req, res) => {
  try {
    const { config, amounts, paymentMethods } = req.body;

    // Update configuration
    if (config) {
      await donateModel.findOneAndUpdate(
        { type: 'config' },
        { ...config, type: 'config' },
        { upsert: true, new: true }
      );
    }

    // Update amounts
    if (amounts && Array.isArray(amounts)) {
      // Remove existing amounts
      await donateModel.deleteMany({ type: 'amount' });
      // Insert new amounts
      const amountDocs = amounts.map(amount => ({
        ...amount,
        type: 'amount'
      }));
      await donateModel.insertMany(amountDocs);
    }

    // Update payment methods
    if (paymentMethods && Array.isArray(paymentMethods)) {
      // Remove existing payment methods
      await donateModel.deleteMany({ type: 'paymentMethod' });
      // Insert new payment methods
      const methodDocs = paymentMethods.map(method => ({
        ...method,
        type: 'paymentMethod'
      }));
      await donateModel.insertMany(methodDocs);
    }

    res.status(200).json({
      success: true,
      message: 'Donation configuration updated successfully'
    });
  } catch (error) {
    console.error('Error updating donation config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update donation configuration',
      error: error.message
    });
  }
};