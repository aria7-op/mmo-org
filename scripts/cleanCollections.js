import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

// Database configuration
const DB_NAME = process.env.DB_NAME || 'musemdb';
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.DB_PORT || '27017';
const DB_USER = process.env.DB_USER || process.env.MONGO_ROOT_USERNAME;
const DB_PASSWORD = process.env.DB_PASSWORD || process.env.MONGO_ROOT_PASSWORD;

// MongoDB connection URL
// Use MONGODB_URI or MONGO_URL if provided, otherwise construct from components
let MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URL;

// Extract database name from connection string if provided
let actualDBName = DB_NAME;
if (MONGODB_URI) {
    // Try to extract database name from connection string
    const dbMatch = MONGODB_URI.match(/\/([^/?]+)(\?|$)/);
    if (dbMatch && dbMatch[1] && !dbMatch[1].includes('@')) {
        actualDBName = dbMatch[1];
        console.log(`ℹ️  Database name extracted from connection string: ${actualDBName}`);
    }
}

if (!MONGODB_URI) {
    if (DB_USER && DB_PASSWORD) {
        // With authentication
        MONGODB_URI = `mongodb://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${actualDBName}?authSource=admin`;
    } else {
        // Without authentication
        MONGODB_URI = `mongodb://${DB_HOST}:${DB_PORT}/${actualDBName}`;
    }
}

// Collections to skip (system/admin/config data - keep all documents)
const SKIP_COLLECTIONS = [
    'users',
    'visitors',
    'auditlogs',
    'searchanalytics',
    'visitortrackings',
    'opportunity_applications',
    'newsletters',
    'tickets',
    'visitfeesadmins',
    'pagesettings',
    'pagesetting',
    'librariesconfigs',
    'librariesconfig',
    'config',
    'configs',
    'settings',
    'setting'
];

const cleanCollections = async () => {
    let client;
    
    try {
        console.log('🔌 Connecting to MongoDB...');
        console.log(`📊 Database: ${actualDBName}`);
        console.log(`🌐 Host: ${DB_HOST}:${DB_PORT}`);
        
        // Show connection string (hide password if present)
        const displayURI = MONGODB_URI.includes('@') 
            ? MONGODB_URI.replace(/:\/\/[^:]+:[^@]+@/, '://***:***@')
            : MONGODB_URI;
        console.log(`🔗 Connection URI: ${displayURI}`);
        
        client = new MongoClient(MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
        });
        
        await client.connect();
        console.log('✅ Connected to MongoDB successfully!\n');
        
        // List all databases to help debug
        const adminDb = client.db().admin();
        const databases = await adminDb.listDatabases();
        console.log('📚 Available databases:');
        databases.databases.forEach(db => {
            const marker = db.name === actualDBName ? ' ← USING' : '';
            console.log(`   - ${db.name} (${(db.sizeOnDisk / 1024 / 1024).toFixed(2)} MB)${marker}`);
        });
        console.log('');
        
        const db = client.db(actualDBName);
        console.log(`🎯 Using database: "${actualDBName}"`);
        
        // Get all collections in the database
        const collections = await db.listCollections().toArray();
        const collectionNames = collections.map(col => col.name);
        
        console.log(`📋 Found ${collectionNames.length} collections in database "${actualDBName}"`);
        
        if (collectionNames.length > 0) {
            console.log('📝 Collections found:');
            collectionNames.forEach(name => console.log(`   - ${name}`));
        }
        console.log('');
        
        let totalDeleted = 0;
        let totalKept = 0;
        let processedCollections = 0;
        
        // Process each collection (keep 1, delete rest)
        for (const collectionName of collectionNames) {
            const normalizedName = collectionName.toLowerCase();
            
            // Skip system/admin/config collections
            if (SKIP_COLLECTIONS.some(skip => normalizedName.includes(skip.toLowerCase()))) {
                console.log(`⏭️  Skipping system/config collection: ${collectionName}`);
                continue;
            }
            
            const collection = db.collection(collectionName);
            const count = await collection.countDocuments();
            
            if (count === 0) {
                console.log(`📭 Collection "${collectionName}" is empty, skipping...`);
                continue;
            }
            
            if (count === 1) {
                console.log(`✅ Collection "${collectionName}" has only 1 document, keeping it...`);
                totalKept += 1;
                continue;
            }
            
            // Get the first document to keep
            const firstDoc = await collection.findOne({}, { sort: { _id: 1 } });
            
            if (!firstDoc) {
                console.log(`⚠️  Collection "${collectionName}" has no documents, skipping...`);
                continue;
            }
            
            // Delete all documents except the first one
            const deleteResult = await collection.deleteMany({ 
                _id: { $ne: firstDoc._id } 
            });
            
            const deletedCount = deleteResult.deletedCount;
            totalDeleted += deletedCount;
            totalKept += 1;
            processedCollections += 1;
            
            console.log(`✅ Collection "${collectionName}":`);
            console.log(`   📊 Total documents: ${count}`);
            console.log(`   🗑️  Deleted: ${deletedCount}`);
            console.log(`   💾 Kept: 1`);
            console.log('');
        }
        
        console.log('\n' + '='.repeat(50));
        console.log('📊 SUMMARY');
        console.log('='.repeat(50));
        console.log(`✅ Processed collections: ${processedCollections}`);
        console.log(`💾 Documents kept: ${totalKept}`);
        console.log(`🗑️  Documents deleted: ${totalDeleted}`);
        console.log('='.repeat(50));
        console.log('\n✨ Cleanup completed successfully!');
        
    } catch (error) {
        console.error('❌ Error cleaning collections:', error);
        process.exit(1);
    } finally {
        if (client) {
            await client.close();
            console.log('\n🔌 MongoDB connection closed');
        }
    }
};

// Run the script
cleanCollections();

