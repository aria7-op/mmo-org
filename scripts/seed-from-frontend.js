import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcrypt';

// Get directory paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../..');
const frontendDataPath = path.join(projectRoot, 'src', 'jsonData');

// Import models
import usersModel from '../models/usersModel.js';
import newsModel from '../models/newsModel.js';
import eventModel from '../models/eventModel.js';
import articlesModel from '../models/articlesModel.js';
import Program from '../models/programModel.js';
import FocusArea from '../models/focusAreaModel.js';
import Province from '../models/provinceModel.js';
import SuccessStory from '../models/successStoryModel.js';
import CaseStudy from '../models/caseStudyModel.js';
import AnnualReport from '../models/annualReportModel.js';
import Policy from '../models/policyModel.js';
import RFQ from '../models/rfqModel.js';
import Volunteer from '../models/volunteerModel.js';
import Complaint from '../models/complaintModel.js';
import FAQ from '../models/faqsModel.js';
import Gallery from '../models/galleryModel.js';

dotenv.config();

// Helper function to read JSON file
const readJSONFile = (filePath) => {
  try {
    const fullPath = path.join(frontendDataPath, filePath);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      return JSON.parse(content);
    }
    return null;
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return null;
  }
};

// Helper function to parse date
const parseDate = (dateString) => {
  if (!dateString) return new Date();
  // Try to parse various date formats
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? new Date() : date;
};

// Seed Admin User
const seedAdminUser = async () => {
  try {
    const existingAdmin = await usersModel.findOne({
      $or: [
        { username: 'admin' },
        { email: 'admin@mmo.org.af' }
      ]
    });

    if (existingAdmin) {
      console.log('ℹ️  Admin user already exists');
      return;
    }

    const saltRounds = 15;
    const hashedPassword = await bcrypt.hash('admin123', saltRounds);

    const adminUser = new usersModel({
      firstName: {
        en: 'Admin',
        per: 'مدیر',
        ps: 'اداره کوونکی'
      },
      lastName: {
        en: 'User',
        per: 'کاربر',
        ps: 'کارن'
      },
      username: 'admin',
      email: 'admin@mmo.org.af',
      password: hashedPassword,
      role: 'admin',
      gender: 'Male'
    });

    await adminUser.save();
    console.log('✅ Admin user created');
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
  }
};

// Seed News (from BlogV1Data.json)
const seedNews = async () => {
  try {
    const data = readJSONFile('BlogV1Data.json');
    if (!data || !Array.isArray(data)) return;

    let count = 0;
    for (const item of data) {
      const existing = await newsModel.findOne({ 'title.en': item.title });
      if (existing) {
        console.log(`  ⏭️  News already exists: ${item.title}`);
        continue;
      }

      const titleEn = item.title || 'Untitled';
      const contentEn = item.text || '';
      const summaryEn = contentEn.substring(0, 200) || '';
      const authorEn = item.author || 'MMO Team';

      const news = new newsModel({
        title: {
          en: titleEn,
          per: titleEn, // TODO: Add Persian translation
          ps: titleEn   // TODO: Add Pashto translation
        },
        content: {
          en: contentEn,
          per: contentEn, // TODO: Add Persian translation
          ps: contentEn   // TODO: Add Pashto translation
        },
        summary: {
          en: summaryEn,
          per: summaryEn, // TODO: Add Persian translation
          ps: summaryEn   // TODO: Add Pashto translation
        },
        category: {
          en: 'General',
          per: 'عمومی',
          ps: 'عمومي'
        },
        author: {
          en: authorEn,
          per: authorEn,
          ps: authorEn
        },
        image: item.thumb ? {
          url: `/includes/images/news/${item.thumb}`
        } : undefined,
        status: 'Published',
        publishedDate: parseDate(item.date),
        views: 0,
        likes: 0,
        shares: 0
      });

      await news.save();
      count++;
    }
    console.log(`✅ Seeded ${count} news items`);
  } catch (error) {
    console.error('❌ Error seeding news:', error.message);
  }
};

// Seed Events (from EventV1Data.json)
const seedEvents = async () => {
  try {
    const data = readJSONFile('EventV1Data.json');
    if (!data || !Array.isArray(data)) return;

    let count = 0;
    for (const item of data) {
      const existing = await eventModel.findOne({ 'title.en': item.title });
      if (existing) {
        console.log(`  ⏭️  Event already exists: ${item.title}`);
        continue;
      }

      const titleEn = item.title || 'Untitled Event';
      const locationEn = item.location || 'Afghanistan';
      const descriptionEn = titleEn; // Use title as description for now

      const event = new eventModel({
        title: {
          en: titleEn,
          per: titleEn, // TODO: Add Persian translation
          ps: titleEn   // TODO: Add Pashto translation
        },
        description: {
          en: descriptionEn,
          per: descriptionEn, // TODO: Add Persian translation
          ps: descriptionEn   // TODO: Add Pashto translation
        },
        eventDate: parseDate(item.date),
        location: {
          en: locationEn,
          per: locationEn, // TODO: Add Persian translation
          ps: locationEn   // TODO: Add Pashto translation
        },
        startTime: item.time || '09:00 AM',
        status: 'upcoming',
        // Don't set image if file doesn't exist (seeded data may reference non-existent files)
        // Images should be uploaded via admin panel
        image: undefined, // Leave empty - images will be uploaded via admin panel
        views: 0,
        likes: 0,
        shares: 0
      });

      await event.save();
      count++;
    }
    console.log(`✅ Seeded ${count} events`);
  } catch (error) {
    console.error('❌ Error seeding events:', error.message);
  }
};

// Seed Programs (from CausesV1Data.json - these are programs/causes)
const seedPrograms = async () => {
  try {
    const data = readJSONFile('CausesV1Data.json');
    if (!data || !Array.isArray(data)) return;

    let count = 0;
    for (const item of data) {
      const existing = await Program.findOne({ 'name.en': item.title });
      if (existing) {
        console.log(`  ⏭️  Program already exists: ${item.title}`);
        continue;
      }

      const nameEn = item.title || 'Untitled Program';
      const descEn = item.text || '';

      const program = new Program({
        name: {
          en: nameEn,
          per: nameEn, // TODO: Add Persian translation
          ps: nameEn   // TODO: Add Pashto translation
        },
        description: {
          en: descEn,
          per: descEn, // TODO: Add Persian translation
          ps: descEn   // TODO: Add Pashto translation
        },
        startDate: new Date(),
        status: 'active',
        heroImage: item.thumb ? {
          url: `/includes/images/programs/${item.thumb}`
        } : undefined
      });

      await program.save();
      count++;
    }
    console.log(`✅ Seeded ${count} programs`);
  } catch (error) {
    console.error('❌ Error seeding programs:', error.message);
  }
};

// Seed Focus Areas (from CausesV2Data.json or ActivitiesV1Data.json)
const seedFocusAreas = async () => {
  try {
    const data = readJSONFile('CausesV2Data.json') || readJSONFile('ActivitiesV1Data.json');
    if (!data || !Array.isArray(data)) return;

    let count = 0;
    for (const item of data) {
      const nameEn = item.title || item.text || 'Untitled Focus Area';
      const descEn = item.text || item.description || '';
      
      const existing = await FocusArea.findOne({ 'name.en': nameEn });
      if (existing) {
        console.log(`  ⏭️  Focus area already exists: ${nameEn}`);
        continue;
      }

      const focusArea = new FocusArea({
        name: {
          en: nameEn,
          per: nameEn, // TODO: Add Persian translation
          ps: nameEn   // TODO: Add Pashto translation
        },
        description: {
          en: descEn,
          per: descEn, // TODO: Add Persian translation
          ps: descEn   // TODO: Add Pashto translation
        },
        status: 'active',
        image: item.thumb ? {
          url: `/includes/images/focus_areas/${item.thumb}`
        } : undefined
      });

      await focusArea.save();
      count++;
    }
    console.log(`✅ Seeded ${count} focus areas`);
  } catch (error) {
    console.error('❌ Error seeding focus areas:', error.message);
  }
};

// Seed FAQs (from HelpV1Data.json or HelpV2Data.json)
const seedFAQs = async () => {
  try {
    const data = readJSONFile('HelpV1Data.json') || readJSONFile('HelpV2Data.json');
    if (!data || !Array.isArray(data)) return;

    let count = 0;
    for (const item of data) {
      const questionEn = item.title || item.text || item.question || 'Question?';
      const answerEn = item.answer || item.text || 'Answer';
      
      const existing = await FAQ.findOne({ 'question.en': questionEn });
      if (existing) {
        console.log(`  ⏭️  FAQ already exists: ${questionEn}`);
        continue;
      }

      const faq = new FAQ({
        question: {
          en: questionEn,
          per: questionEn, // TODO: Add Persian translation
          ps: questionEn   // TODO: Add Pashto translation
        },
        answer: {
          en: answerEn,
          per: answerEn, // TODO: Add Persian translation
          ps: answerEn   // TODO: Add Pashto translation
        },
        category: 'general',
        status: 'Published'
      });

      await faq.save();
      count++;
    }
    console.log(`✅ Seeded ${count} FAQs`);
  } catch (error) {
    console.error('❌ Error seeding FAQs:', error.message);
  }
};

// Seed Gallery (from GalleryV1Data.jsx - need to check if it's JSON)
const seedGallery = async () => {
  try {
    // Try to read as JSON first
    let data = readJSONFile('GalleryV1Data.json');
    
    // If not found, try to read the .jsx file and extract JSON
    if (!data) {
      const jsxPath = path.join(frontendDataPath, 'GalleryV1Data.jsx');
      if (fs.existsSync(jsxPath)) {
        const content = fs.readFileSync(jsxPath, 'utf8');
        // Try to extract array from JSX file
        const match = content.match(/\[[\s\S]*\]/);
        if (match) {
          data = JSON.parse(match[0]);
        }
      }
    }

    if (!data || !Array.isArray(data)) return;

    let count = 0;
    for (const item of data) {
      const title = item.title || item.name || 'Gallery Item';
      const existing = await Gallery.findOne({ 'title.en': title });
      if (existing) {
        console.log(`  ⏭️  Gallery item already exists: ${title}`);
        continue;
      }

      const titleEn = title;
      const descEn = item.description || item.text || '';
      const categoryEn = item.category || 'General';

      const gallery = new Gallery({
        title: {
          en: titleEn,
          per: titleEn, // TODO: Add Persian translation
          ps: titleEn   // TODO: Add Pashto translation
        },
        description: {
          en: descEn,
          per: descEn, // TODO: Add Persian translation
          ps: descEn   // TODO: Add Pashto translation
        },
        image: item.thumb || item.image ? {
          url: `/includes/images/gallery/${item.thumb || item.image}`
        } : undefined,
        category: {
          en: categoryEn,
          per: categoryEn, // TODO: Add Persian translation
          ps: categoryEn   // TODO: Add Pashto translation
        }
      });

      await gallery.save();
      count++;
    }
    console.log(`✅ Seeded ${count} gallery items`);
  } catch (error) {
    console.error('❌ Error seeding gallery:', error.message);
  }
};

// Seed Provinces (default provinces of Afghanistan)
const seedProvinces = async () => {
  try {
    const provinces = [
      { name: { en: 'Kabul', per: 'کابل', ps: 'کابل' }, code: 'KBL' },
      { name: { en: 'Herat', per: 'هرات', ps: 'هرات' }, code: 'HRT' },
      { name: { en: 'Nangarhar', per: 'ننگرهار', ps: 'ننگرهار' }, code: 'NGR' },
      { name: { en: 'Balkh', per: 'بلخ', ps: 'بلخ' }, code: 'BLK' },
      { name: { en: 'Kandahar', per: 'قندهار', ps: 'قندهار' }, code: 'KDR' },
      { name: { en: 'Baghlan', per: 'بغلان', ps: 'بغلان' }, code: 'BGL' },
      { name: { en: 'Paktia', per: 'پکتیا', ps: 'پکتیا' }, code: 'PKT' }
    ];

    let count = 0;
    for (const prov of provinces) {
      const existing = await Province.findOne({ code: prov.code });
      if (existing) {
        console.log(`  ⏭️  Province already exists: ${prov.name.en}`);
        continue;
      }

      const province = new Province(prov);
      await province.save();
      count++;
    }
    console.log(`✅ Seeded ${count} provinces`);
  } catch (error) {
    console.error('❌ Error seeding provinces:', error.message);
  }
};

// Main seeder function
const seedDatabase = async () => {
  try {
    const mongoUrl = process.env.MONGODB_URI || process.env.MONGO_URL || 'mongodb://localhost:27017/mmodb';
    console.log('🔌 Connecting to MongoDB...');
    console.log('   URL:', mongoUrl.replace(/\/\/.*@/, '//***:***@'));
    
    await mongoose.connect(mongoUrl);
    console.log('✅ Connected to MongoDB\n');

    console.log('🌱 Starting database seeding...\n');

    // Seed in order
    await seedAdminUser();
    await seedProvinces();
    await seedFocusAreas();
    await seedPrograms();
    await seedNews();
    await seedEvents();
    await seedFAQs();
    await seedGallery();

    console.log('\n✅ Database seeding completed successfully!');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
};

// Run seeder
seedDatabase();

