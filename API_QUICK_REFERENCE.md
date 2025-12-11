# API Quick Reference Guide

## Base URL
- **Production:** `https://backend.mmo.org.af/bck`
- **Development:** `http://localhost:5000/bck`

## Authentication
```http
Authorization: Bearer <token>
```

---

## Public Endpoints (No Auth Required)

### Content Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/bck/news` | Get all news |
| GET | `/bck/news/:id` | Get single news |
| GET | `/bck/events` | Get all events |
| GET | `/bck/events/:id` | Get single event |
| GET | `/bck/articles` | Get all articles |
| GET | `/bck/articles/:id` | Get single article |
| GET | `/bck/programs` | Get all programs |
| GET | `/bck/programs/:id` | Get single program |
| GET | `/bck/focus-areas` | Get all focus areas |
| GET | `/bck/focus-areas/:id` | Get single focus area |
| GET | `/bck/provinces` | Get all provinces |
| GET | `/bck/provinces/:id` | Get single province |
| GET | `/bck/success-stories` | Get all success stories |
| GET | `/bck/success-stories/:id` | Get single success story |
| GET | `/bck/case-studies` | Get all case studies |
| GET | `/bck/case-studies/:id` | Get single case study |
| GET | `/bck/annual-reports` | Get all annual reports |
| GET | `/bck/annual-reports/:id` | Get single annual report |
| GET | `/bck/policies` | Get all policies |
| GET | `/bck/policies/:id` | Get single policy |
| GET | `/bck/rfqs` | Get all RFQs |
| GET | `/bck/rfqs/:id` | Get single RFQ |
| GET | `/bck/team-members` | Get all team members |
| GET | `/bck/team-members/:id` | Get single team member |
| GET | `/bck/gallery` | Get all gallery items |
| GET | `/bck/gallery/:id` | Get single gallery item |
| GET | `/bck/faqs` | Get all FAQs |
| GET | `/bck/faqs/:id` | Get single FAQ |
| GET | `/bck/opportunities` | Get all opportunities |
| GET | `/bck/opportunities/:id` | Get single opportunity |
| GET | `/bck/organization-profile` | Get organization profile |
| GET | `/bck/about` | Get about page content |
| GET | `/bck/statistics` | Get public statistics |

### Interaction Endpoints (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/bck/news/:id/view` | Increment news view |
| POST | `/bck/news/:id/like` | Increment news like |
| POST | `/bck/news/:id/share` | Increment news share |
| POST | `/bck/events/:id/view` | Increment event view |
| POST | `/bck/events/:id/like` | Increment event like |
| POST | `/bck/events/:id/share` | Increment event share |

### Form Submission Endpoints (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/bck/contact` | Submit contact form |
| POST | `/bck/complaints` | Submit complaint/feedback |
| POST | `/bck/volunteers` | Submit volunteer application |
| POST | `/bck/jobs/apply` | Submit job application |
| POST | `/bck/opportunity/:id/apply` | Apply to specific opportunity |
| POST | `/bck/donate` | Submit donation |
| POST | `/bck/newsletter/subscribe` | Subscribe to newsletter |
| POST | `/bck/newsletter/unsubscribe` | Unsubscribe from newsletter |

---

## Admin Endpoints (Auth Required)

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/bck/admin/auth/login` | Admin login |
| GET | `/bck/admin/auth/me` | Get current user |
| POST | `/bck/admin/auth/logout` | Admin logout |

### Content Management (CRUD)
All content endpoints support:
- `POST /bck/{resource}` - Create
- `GET /bck/{resource}` - List (public)
- `GET /bck/{resource}/:id` - Get single (public)
- `PUT /bck/{resource}/:id` - Update
- `DELETE /bck/{resource}/:id` - Delete

**Resources:** `news`, `events`, `articles`, `programs`, `focus-areas`, `provinces`, `success-stories`, `case-studies`, `annual-reports`, `policies`, `rfqs`, `team-members`, `gallery`, `faqs`, `opportunities`

### Admin Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/bck/dashboard/stats` | Dashboard statistics |
| GET | `/bck/dashboard/charts` | Dashboard charts |
| GET | `/bck/contact` | Get all contact messages |
| GET | `/bck/contact/:id` | Get single contact |
| PUT | `/bck/contact/:id/status` | Update contact status |
| PUT | `/bck/contact/:id/response` | Add contact response |
| DELETE | `/bck/contact/:id` | Delete contact |
| GET | `/bck/volunteers` | Get all volunteers |
| GET | `/bck/complaints` | Get all complaints |
| GET | `/bck/opportunity-applications` | Get all applications |
| GET | `/bck/newsletter` | Get all subscribers |
| GET | `/bck/donate` | Get all donations |

---

## Request Format Examples

### JSON Request (Simple Data)
```javascript
fetch('/bck/contact', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    message: 'Message text'
  })
});
```

### Multipart/Form-Data (With File)
```javascript
const formData = new FormData();
formData.append('data', JSON.stringify({
  title: { en: 'Title' },
  content: { en: 'Content' }
}));
formData.append('image', fileInput.files[0]);

fetch('/bck/news', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token
    // Don't set Content-Type - browser sets it automatically
  },
  body: formData
});
```

### With Query Parameters
```javascript
fetch('/bck/news?status=Published&page=1&limit=10&search=education');
```

### With Authentication
```javascript
fetch('/bck/news', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ ... })
});
```

---

## Common Query Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `page` | number | Page number | `?page=1` |
| `limit` | number | Items per page | `?limit=10` |
| `status` | string | Filter by status | `?status=Published` |
| `search` | string | Search term | `?search=education` |
| `role` | string | Filter by role | `?role=Board` |
| `active` | boolean | Filter active items | `?active=true` |
| `featured` | boolean | Filter featured items | `?featured=true` |

---

## Field Mapping Reference

### Volunteer Form
| Frontend Field | Backend Field | Notes |
|----------------|---------------|-------|
| `firstName` | `name` | Combined with lastName |
| `lastName` | `name` | Combined with firstName |
| `city` | `address` | Mapped directly |

### Job Application Form
| Frontend Field | Backend Field | Notes |
|----------------|---------------|-------|
| `firstName` | `name` | Combined with lastName |
| `lastName` | `name` | Combined with firstName |
| `position` | `metadata.position` | Stored in metadata |
| `resume` | `resumeUrl` | File upload |

### Donation Form
| Frontend Field | Backend Field | Notes |
|----------------|---------------|-------|
| `firstName` | `donorName` | Combined with lastName |
| `lastName` | `donorName` | Combined with firstName |
| `payment-method` | `paymentMethod` | Values mapped: dbt→bank-transfer, cp→bank-transfer, pp→paypal |
| `period` | `period` | one_time, two_time, three_time |

### Complaints Form
| Frontend Field | Backend Field | Notes |
|----------------|---------------|-------|
| `name` | `complainantName` | Mapped directly |
| `message` | `description` | Mapped directly |
| `type` | `type` | feedback, complaint (suggestion/other → feedback) |

---

## Status Values Reference

### News/Articles/Events/Team Members
- `Published` - Published and visible
- `Draft` - Draft, not visible
- `Archived` - Archived

### Opportunities
- `Active` - Currently accepting applications
- `Closed` - No longer accepting
- `Draft` - Not published

### Applications (Jobs/Volunteers)
- `pending` - Awaiting review
- `reviewed` - Under review
- `shortlisted` - Shortlisted
- `accepted` - Accepted
- `rejected` - Rejected

### Complaints
- `new` - New complaint
- `in-progress` - Being handled
- `resolved` - Resolved
- `closed` - Closed

---

## File Upload Guidelines

### Supported Formats
- **Images:** JPG, JPEG, PNG, GIF, WebP
- **Documents:** PDF, DOC, DOCX
- **Max Size:** 10MB

### Field Names
- `image` - For news, articles, gallery, etc.
- `file` - For annual reports, policies, RFQs
- `resume` - For job applications
- `coverImage` - For annual reports cover
- `imageFile` - For events

### Example Upload
```javascript
const formData = new FormData();
formData.append('data', JSON.stringify({
  title: { en: 'Title' }
}));
formData.append('image', file); // Use correct field name
```

---

## Error Response Format

```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error (development only)"
}
```

### Common Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (login required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Static Files

Images are accessible at:
```
https://backend.mmo.org.af/includes/images/{collection}/{year}/{month}/{filename}
```

Example:
```
https://backend.mmo.org.af/includes/images/news/2024/12/image.jpg
```

---

## Rate Limits

- **Contact Form:** 5 requests per 15 minutes per IP
- **General API:** 100 requests per 15 minutes per IP
- **Authentication:** 5 login attempts per 15 minutes per IP

---

For detailed documentation, see `API_DOCUMENTATION.md`


