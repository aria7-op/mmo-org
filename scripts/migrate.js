import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGO_URL || process.env.MONGODB_URI || 'mongodb://localhost:27017/mmodb';

const migrate = async () => {
  try {
    console.log('🔄 Starting database migration...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    
    // Create collections for all NGO models
    const collections = [
      'ngo_news',
      'ngo_events',
      'ngo_reports',
      'ngo_gallery',
      'ngo_faqs',
      'ngo_contacts',
      'ngo_team_members',
      'ngo_opportunities',
      'ngo_opportunity_applications',
      'ngo_about',
      'Program',
      'FocusArea',
      'Province',
      'SuccessStory',
      'CaseStudy',
      'AnnualReport',
      'Policy',
      'RFQ',
      'Volunteer',
      'Complaint',
      'OrganizationProfile',
      'users',
      'newsletters',
      'pagesettings',
      'auditlogs',
      'visitortrackings'
    ];

    console.log('📦 Creating collections...');
    for (const collectionName of collections) {
      try {
        const exists = await db.listCollections({ name: collectionName }).hasNext();
        if (!exists) {
          await db.createCollection(collectionName);
          console.log(`  ✅ Created collection: ${collectionName}`);
        } else {
          console.log(`  ℹ️  Collection already exists: ${collectionName}`);
        }
      } catch (error) {
        console.log(`  ⚠️  Error with collection ${collectionName}:`, error.message);
      }
    }

    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
};

migrate();


