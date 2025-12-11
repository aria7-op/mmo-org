const express = require('express');
const app = express();

// Test each route file individually
console.log('Testing routes...');

try {
  // Test basic routes first
  const aboutRoute = require('./routes/aboutUs.js');
  console.log('✓ aboutUs route loaded');
  
  const opportunities = require('./routes/opportunity.js');
  console.log('✓ opportunity route loaded');
  
  const articles = require('./routes/articles.js');
  console.log('✓ articles route loaded');
  
  const events = require('./routes/event.js');
  console.log('✓ events route loaded');
  
  const donate = require('./routes/donate.js');
  console.log('✓ donate route loaded');
  
  const faqs = require('./routes/faqs.js');
  console.log('✓ faqs route loaded');
  
  const exhibitions = require('./routes/exhibitions.js');
  console.log('✓ exhibitions route loaded');
  
  const fees = require('./routes/fees.js');
  console.log('✓ fees route loaded');
  
  const gallery = require('./routes/gallery.js');
  console.log('✓ gallery route loaded');
  
  const users = require('./routes/user.js');
  console.log('✓ users route loaded');
  
  const research = require('./routes/research.js');
  console.log('✓ research route loaded');
  
  const news = require('./routes/news.js');
  console.log('✓ news route loaded');
  
  const magazine = require('./routes/magazine.js');
  console.log('✓ magazine route loaded');
  
  const library = require('./routes/library.js');
  console.log('✓ library route loaded');
  
  const visitors = require('./routes/visitor.js');
  console.log('✓ visitors route loaded');
  
  const visitorTracking = require('./routes/visitorTracking.js');
  console.log('✓ visitorTracking route loaded');
  
  const admin = require('./routes/admin.js');
  console.log('✓ admin route loaded');
  
  const visitFees = require('./routes/visitFees.js');
  console.log('✓ visitFees route loaded');
  
  const directions = require('./routes/directions.js');
  console.log('✓ directions route loaded');
  
  const audioTours = require('./routes/audioTours.js');
  console.log('✓ audioTours route loaded');
  
  const libraries = require('./routes/libraries.js');
  console.log('✓ libraries route loaded');
  
  const teamMembers = require('./routes/teamMembers.js');
  console.log('✓ teamMembers route loaded');
  
  const auditLogs = require('./routes/auditLogs.js');
  console.log('✓ auditLogs route loaded');
  
  const dashboard = require('./routes/dashboard.js');
  console.log('✓ dashboard route loaded');
  
  const museumHours = require('./routes/museumHours.js');
  console.log('✓ museumHours route loaded');
  
  const tickets = require('./routes/tickets.js');
  console.log('✓ tickets route loaded');
  
  // Test problematic routes
  console.log('Testing potentially problematic routes...');
  
  try {
    const vision = require('./routes/vision.js');
    console.log('✓ vision route loaded');
  } catch (error) {
    console.log('✗ vision route failed:', error.message);
  }
  
  try {
    const highlights = require('./routes/highlights.js');
    console.log('✓ highlights route loaded');
  } catch (error) {
    console.log('✗ highlights route failed:', error.message);
  }
  
  try {
    const newsletter = require('./routes/newsletter.js');
    console.log('✓ newsletter route loaded');
  } catch (error) {
    console.log('✗ newsletter route failed:', error.message);
  }
  
  try {
    const donationConfig = require('./routes/donationConfig.js');
    console.log('✓ donationConfig route loaded');
  } catch (error) {
    console.log('✗ donationConfig route failed:', error.message);
  }
  
  console.log('All routes tested successfully!');
  
} catch (error) {
  console.error('Error testing routes:', error.message);
  console.error(error.stack);
}