# Frontend-Backend Alignment Summary

## Overview
This document summarizes the alignment between the NGO frontend and backend, including all API endpoints, form field mappings, and integration points.

## API Endpoints

### Public GET Endpoints (No Authentication Required)

All endpoints are prefixed with `/bck` when accessed through the API router.

#### Content Endpoints
- `GET /bck/news` - Get all news articles
- `GET /bck/news/:id` - Get single news article
- `GET /bck/events` - Get all events
- `GET /bck/events/:id` - Get single event
- `GET /bck/articles` - Get all articles
- `GET /bck/articles/:id` - Get single article
- `GET /bck/programs` - Get all programs
- `GET /bck/programs/:id` - Get single program
- `GET /bck/focus-areas` - Get all focus areas
- `GET /bck/focus-areas/:id` - Get single focus area
- `GET /bck/provinces` - Get all provinces
- `GET /bck/provinces/:id` - Get single province
- `GET /bck/success-stories` - Get all success stories
- `GET /bck/success-stories/:id` - Get single success story
- `GET /bck/case-studies` - Get all case studies
- `GET /bck/case-studies/:id` - Get single case study
- `GET /bck/annual-reports` - Get all annual reports
- `GET /bck/annual-reports/:id` - Get single annual report
- `GET /bck/policies` - Get all policies
- `GET /bck/policies/:id` - Get single policy
- `GET /bck/rfqs` - Get all RFQs/RFPs
- `GET /bck/rfqs/:id` - Get single RFQ/RFP
- `GET /bck/gallery` - Get all gallery items
- `GET /bck/gallery/:id` - Get single gallery item
- `GET /bck/faqs` - Get all FAQs
- `GET /bck/faqs/:id` - Get single FAQ
- `GET /bck/team-members` - Get all team members
- `GET /bck/team-members/:id` - Get single team member
- `GET /bck/organization-profile` - Get organization profile
- `GET /bck/about` - Get about page content

#### Interaction Endpoints
- `POST /bck/news/:id/view` - Increment news view count
- `POST /bck/news/:id/like` - Increment news like count
- `POST /bck/news/:id/share` - Increment news share count
- `POST /bck/events/:id/view` - Increment event view count
- `POST /bck/events/:id/like` - Increment event like count
- `POST /bck/events/:id/share` - Increment event share count

### Public POST Endpoints (Form Submissions)

#### Contact Form
- `POST /bck/contact` - Submit contact form
  - **Frontend Fields**: `name`, `email`, `message`, `subject` (optional), `phone` (optional)
  - **Backend Fields**: `name`, `email`, `message`, `subject` (defaults to 'General Inquiry'), `phone` (optional)
  - **Status**: ✅ Aligned

#### Complaints/Feedback Form
- `POST /bck/complaints` - Submit complaint or feedback
  - **Frontend Fields**: `name`, `email`, `type` ('feedback', 'complaint', 'suggestion', 'other'), `subject`, `message`
  - **Backend Fields**: `complainantName`, `email`, `type` ('complaint', 'feedback'), `subject`, `description`
  - **Mapping**: 
    - `name` → `complainantName`
    - `message` → `description`
    - `type` values mapped: 'suggestion'/'other' → 'feedback'
  - **Status**: ✅ Aligned

#### Volunteer Application Form
- `POST /bck/volunteers` - Submit volunteer application
  - **Frontend Fields**: `firstName`, `lastName`, `email`, `city`
  - **Backend Fields**: `name`, `email`, `address`, `phone` (optional)
  - **Mapping**:
    - `firstName` + `lastName` → `name`
    - `city` → `address`
  - **Status**: ✅ Aligned

#### Job Application Form
- `POST /bck/jobs/apply` - Submit general job application (no specific opportunity)
- `POST /bck/opportunity/:id/apply` - Apply to specific opportunity
  - **Frontend Fields**: `position`, `firstName`, `lastName`, `email`, `phone`, `coverLetter`, `resume` (file)
  - **Backend Fields**: `name`, `email`, `phone`, `coverLetter`, `resumeUrl`, `metadata.position`
  - **Mapping**:
    - `firstName` + `lastName` → `name`
    - `position` → stored in `metadata.position`
    - `resume` file → `resumeUrl` (via file upload)
  - **Status**: ✅ Aligned

#### Newsletter Subscription
- `POST /bck/newsletter/subscribe` - Subscribe to newsletter
- `POST /bck/newsletter/unsubscribe` - Unsubscribe from newsletter

#### Donation
- `POST /bck/donate` - Submit donation
- `POST /bck/stripe/create-payment-intent` - Create Stripe payment intent

### Admin Endpoints (Require Authentication)

All admin endpoints require JWT authentication token in `Authorization: Bearer <token>` header.

- `POST /bck/admin/auth/login` - Admin login
- `GET /bck/admin/auth/me` - Get current admin user
- `POST /bck/admin/auth/logout` - Admin logout

All CRUD operations for content management require admin authentication.

## Form Field Mappings

### Complaints Form
```javascript
// Frontend sends:
{
  name: "John Doe",
  email: "john@example.com",
  type: "feedback", // or "complaint", "suggestion", "other"
  subject: "Subject line",
  message: "Message content"
}

// Backend receives:
{
  complainantName: "John Doe",
  email: "john@example.com",
  type: "feedback", // mapped from frontend type
  subject: "Subject line",
  description: "Message content", // mapped from message
  status: "new",
  priority: "medium"
}
```

### Volunteer Form
```javascript
// Frontend sends:
{
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  city: "Kabul"
}

// Backend receives:
{
  name: "John Doe", // combined firstName + lastName
  email: "john@example.com",
  address: "Kabul", // mapped from city
  status: "pending"
}
```

### Job Application Form
```javascript
// Frontend sends:
{
  position: "Program Manager",
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  phone: "+93779752121",
  coverLetter: "Cover letter text...",
  resume: File // file upload
}

// Backend receives:
{
  name: "John Doe", // combined firstName + lastName
  email: "john@example.com",
  phone: "+93779752121",
  coverLetter: "Cover letter text...",
  resumeUrl: "/includes/images/applications/...", // from file upload
  metadata: {
    position: "Program Manager",
    applicationType: "general" // or "opportunity" if opportunityId provided
  },
  status: "pending"
}
```

## CORS Configuration

The backend allows requests from:
- `https://mmo.org.af`
- `http://mmo.org.af`
- `https://mmo.arg.af`
- `http://mmo.arg.af`
- `https://admin.mmo.org.af`
- `http://admin.mmo.org.af`
- `http://localhost:3000` (development)
- `http://localhost:3001` (development)

Public GET endpoints are accessible without origin header for direct access, RSS feeds, etc.

## Static Files

Static files are served from:
- `/includes/images/*` - Images
- `/includes/audios/*` - Audio files

All static files have CORS headers set to allow cross-origin access.

## Response Format

All API responses follow this format:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error (development only)"
}
```

## Status Codes

- `200` - Success (GET, PUT, PATCH)
- `201` - Created (POST)
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Notes

1. All form submissions support both `application/json` and `multipart/form-data` content types
2. File uploads use `multipart/form-data` with the file field name matching the route configuration
3. For multipart/form-data, JSON data is sent in a `data` field as a JSON string
4. All timestamps are in ISO 8601 format
5. All IDs are MongoDB ObjectIds (24 character hex strings)


