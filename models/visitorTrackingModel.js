import mongoose from 'mongoose';

const visitorTrackingSchema = new mongoose.Schema({
  viewerId: {
    type: String,
    required: false,
    unique: true
  },
  visitCount: {
    type: Number,
    default: 1,
    min: 1
  },
  firstVisit: {
    type: Date,
    default: Date.now
  },
  lastVisit: {
    type: Date,
    default: Date.now
  },
  userAgent: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  heroImage: {
    type: String,
    required: false
  }
}, {
  timestamps: true
});

// Update lastVisit timestamp on each visit
visitorTrackingSchema.pre('save', function(next) {
  if (this.isModified('visitCount')) {
    this.lastVisit = new Date();
  }
  next();
});

// Static method to track a visit
visitorTrackingSchema.statics.trackVisit = async function(userAgent = '', viewerId = '') {
  try {
    if (!viewerId) {
      throw new Error('Viewer ID is required');
    }
    
    console.log('=== VISITOR TRACKING MODEL ===');
    console.log('ViewerId:', viewerId);
    console.log('UserAgent:', userAgent);
    
    // Find visitor by viewerId
    let existingVisitor = await this.findOne({ viewerId });
    console.log('Existing visitor found:', !!existingVisitor);
    
    if (existingVisitor) {
      // Update existing visitor - increment visit count and update last visit
      existingVisitor.visitCount += 1;
      existingVisitor.lastVisit = new Date();
      existingVisitor.userAgent = userAgent;
      existingVisitor.isActive = true; // Ensure it's active
      await existingVisitor.save();
      console.log('Updated visitor:', existingVisitor._id, 'visitCount:', existingVisitor.visitCount);
      return existingVisitor;
    } else {
      // Create new visitor - this is a unique visitor
      const newVisitor = new this({
        viewerId,
        userAgent,
        visitCount: 1,
        firstVisit: new Date(),
        lastVisit: new Date(),
        isActive: true
      });
      await newVisitor.save();
      console.log('Created new visitor:', newVisitor._id, 'viewerId:', newVisitor.viewerId);
      return newVisitor;
    }
  } catch (error) {
    console.error('Error tracking visitor:', error);
    throw error;
  }
};

// Static method to get visitor statistics
visitorTrackingSchema.statics.getVisitorStats = async function() {
  try {
    console.log('=== GETTING VISITOR STATS ===');
    
    // Get all visitors first to debug
    const allVisitors = await this.find({});
    console.log('All visitors in database:', allVisitors.length);
    allVisitors.forEach(v => {
      console.log(`- ${v.viewerId}: visits=${v.visitCount}, active=${v.isActive}`);
    });
    
    const totalVisitors = await this.countDocuments({ isActive: true });
    console.log('Active visitors count:', totalVisitors);
    
    const totalVisits = await this.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, totalVisits: { $sum: '$visitCount' } } }
    ]);
    console.log('Total visits aggregate result:', totalVisits);
    
    const recentVisitors = await this.find({ isActive: true })
      .sort({ lastVisit: -1 })
      .limit(10)
      .select('viewerId visitCount lastVisit userAgent');
    
    const topVisitors = await this.find({ isActive: true })
      .sort({ visitCount: -1 })
      .limit(10)
      .select('viewerId visitCount firstVisit lastVisit userAgent');
    
    const result = {
      totalVisitors,
      totalVisits: totalVisits[0]?.totalVisits || 0,
      recentVisitors,
      topVisitors
    };
    
    console.log('Final stats result:', result);
    return result;
  } catch (error) {
    console.error('Error getting visitor stats:', error);
    throw error;
  }
};

const VisitorTracking = mongoose.model('VisitorTracking', visitorTrackingSchema);

export default VisitorTracking;