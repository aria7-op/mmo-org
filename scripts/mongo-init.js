// MongoDB initialization script for NGO
db = db.getSiblingDB('mmodb');

// Create collections for NGO
db.createCollection('ngo_news');
db.createCollection('ngo_events');
db.createCollection('ngo_reports');
db.createCollection('ngo_gallery');
db.createCollection('ngo_faqs');
db.createCollection('ngo_contacts');
db.createCollection('ngo_team_members');
db.createCollection('ngo_opportunities');
db.createCollection('ngo_opportunity_applications');
db.createCollection('ngo_about');
db.createCollection('Program');
db.createCollection('FocusArea');
db.createCollection('Province');
db.createCollection('SuccessStory');
db.createCollection('CaseStudy');
db.createCollection('AnnualReport');
db.createCollection('Policy');
db.createCollection('RFQ');
db.createCollection('Volunteer');
db.createCollection('Complaint');
db.createCollection('OrganizationProfile');
db.createCollection('users');
db.createCollection('newsletters');
db.createCollection('pagesettings');
db.createCollection('auditlogs');
db.createCollection('visitortrackings');

print('NGO MongoDB initialization completed successfully!');