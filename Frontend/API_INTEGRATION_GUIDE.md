# API Integration Guide

This guide explains how to use the backend API services in the React frontend application.

## Table of Contents

1. [Quick Start](#quick-start)
2. [API Configuration](#api-configuration)
3. [Using Services](#using-services)
4. [Using Hooks](#using-hooks)
5. [Example Integrations](#example-integrations)
6. [Best Practices](#best-practices)

## Quick Start

### Import a Service

```javascript
import { getStatistics } from '../services/statistics.service';
```

### Use a Hook

```javascript
import { useStatistics } from '../hooks/useStatistics';

const MyComponent = () => {
  const { statistics, loading, error, refetch } = useStatistics();
  
  if (loading) return <LoadingSpinner />;
  if (error) return <div>Error: {error.message}</div>;
  
  return <div>{statistics.totalBeneficiaries}</div>;
};
```

## API Configuration

### Base URLs

The API base URL is configured in `src/config/api.config.js`:

- **Development**: `http://localhost:5000/bck`
- **Production**: `https://backend.mmo.org.af/bck`

You can override this using environment variables:

```env
VITE_API_BASE_URL=http://localhost:5000/bck
VITE_IMAGE_BASE_URL=http://localhost:5000/includes/images
```

### Using Endpoints

```javascript
import { API_ENDPOINTS } from '../config/api.config';

// Simple endpoint
const newsEndpoint = API_ENDPOINTS.NEWS; // '/news'

// Dynamic endpoint with ID
const newsById = API_ENDPOINTS.NEWS_BY_ID('123'); // '/news/123'
```

## Using Services

### Statistics Service

```javascript
import { getStatistics } from '../services/statistics.service';

const fetchStats = async () => {
  try {
    const stats = await getStatistics();
    console.log(stats.totalBeneficiaries);
  } catch (error) {
    console.error('Error:', error.message);
  }
};
```

### News Service

```javascript
import { getAllNews, getNewsById, incrementViews } from '../services/news.service';

// Get all news with filters
const news = await getAllNews({
  page: 1,
  limit: 10,
  status: 'Published',
  featured: true,
});

// Get single news
const singleNews = await getNewsById('news-id');

// Track views
await incrementViews('news-id');
```

### Contact Service

```javascript
import { submitContactForm } from '../services/contact.service';

const handleSubmit = async (formData) => {
  try {
    await submitContactForm({
      name: formData.name,
      email: formData.email,
      subject: formData.subject || 'General Inquiry',
      message: formData.message,
      phone: formData.phone || '',
    });
    // Success toast is shown automatically
  } catch (error) {
    // Error toast is shown automatically
  }
};
```

### Donation Service

```javascript
import { submitDonation, createPaymentIntent } from '../services/donation.service';

// Submit donation
const donation = await submitDonation({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  city: 'Kabul',
  zipCode: '1001',
  amount: 100,
  currency: 'USD',
  paymentMethod: 'pp', // 'dbt', 'cp', or 'pp'
  period: 'one_time', // 'one_time', 'two_time', 'three_time'
});

// Create Stripe payment intent
const paymentIntent = await createPaymentIntent({
  amount: 10000, // Amount in cents
  currency: 'usd',
  donorName: 'John Doe',
  donorEmail: 'john@example.com',
});
```

### Team Service

```javascript
import { getBoardMembers, getExecutiveTeam, getVolunteers } from '../services/team.service';

// Get board members
const boardMembers = await getBoardMembers();

// Get executive team
const executiveTeam = await getExecutiveTeam();

// Get volunteers
const volunteers = await getVolunteers();
```

### Programs Service

```javascript
import { getAllPrograms, getFocusAreas, getProvinces } from '../services/programs.service';

// Get all programs
const programs = await getAllPrograms();

// Get focus areas
const focusAreas = await getFocusAreas();

// Get provinces
const provinces = await getProvinces();
```

### Volunteer Service

```javascript
import { submitVolunteerApplication } from '../services/volunteer.service';

await submitVolunteerApplication({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  city: 'Kabul',
  phone: '+93779752121',
  skills: ['Teaching', 'Translation'],
  availability: 'Part-time',
  interests: ['Education', 'Community Development'],
});
```

### Jobs Service

```javascript
import { submitJobApplication, getAllOpportunities } from '../services/jobs.service';

// Get all job opportunities
const opportunities = await getAllOpportunities({
  type: 'job',
  status: 'Active',
});

// Submit job application with resume file
const fileInput = document.querySelector('input[type="file"]');
await submitJobApplication(
  'opportunity-id', // or null for general application
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '+93779752121',
    coverLetter: 'Cover letter text...',
    position: 'Program Manager',
  },
  fileInput.files[0] // Resume file
);
```

### Newsletter Service

```javascript
import { subscribeNewsletter, unsubscribeNewsletter } from '../services/newsletter.service';

// Subscribe
await subscribeNewsletter({
  email: 'user@example.com',
  preferences: {
    events: true,
    news: true,
    programs: true,
  },
});

// Unsubscribe
await unsubscribeNewsletter('user@example.com');
```

## Using Hooks

### useStatistics Hook

```javascript
import { useStatistics } from '../hooks/useStatistics';

const MyComponent = () => {
  const { statistics, loading, error, refetch } = useStatistics();

  if (loading) return <LoadingSpinner />;
  if (error) return <div>Error loading statistics</div>;

  return (
    <div>
      <p>Total Beneficiaries: {statistics.totalBeneficiaries}</p>
      <p>Total Programs: {statistics.totalPrograms}</p>
      <button onClick={refetch}>Refresh</button>
    </div>
  );
};
```

### useNews Hook

```javascript
import { useNews, useSingleNews } from '../hooks/useNews';

// Get all news
const NewsList = () => {
  const { news, pagination, loading, error, refetch } = useNews({
    page: 1,
    limit: 10,
    status: 'Published',
    featured: true,
  });

  // ... render news list
};

// Get single news
const NewsDetails = ({ newsId }) => {
  const { news, loading, error } = useSingleNews(newsId);

  // ... render news details
};
```

### useEvents Hook

```javascript
import { useEvents } from '../hooks/useEvents';

const EventsList = () => {
  const { events, pagination, loading, error } = useEvents({
    upcoming: true,
    limit: 6,
  });

  // ... render events
};
```

### usePrograms Hook

```javascript
import { usePrograms, useFocusAreas, useProvinces } from '../hooks/usePrograms';

const ProgramsPage = () => {
  const { programs, loading } = usePrograms();
  const { focusAreas } = useFocusAreas();
  const { provinces } = useProvinces();

  // ... render programs, focus areas, and provinces
};
```

### useTeam Hook

```javascript
import { useBoardMembers, useExecutiveTeam, useVolunteers } from '../hooks/useTeam';

const AboutPage = () => {
  const { boardMembers, loading: boardLoading } = useBoardMembers();
  const { executiveTeam, loading: execLoading } = useExecutiveTeam();
  const { volunteers, loading: volunteerLoading } = useVolunteers();

  // ... render team members
};
```

## Example Integrations

### Example 1: Homepage Counter Component

```javascript
import { useStatistics } from '../hooks/useStatistics';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Counter = () => {
  const { statistics, loading } = useStatistics();

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h2>{statistics?.totalBeneficiaries || 0}</h2>
      <p>Total Beneficiaries</p>
    </div>
  );
};
```

### Example 2: Contact Form

```javascript
import { useState } from 'react';
import { submitContactForm } from '../services/contact.service';

const ContactForm = () => {
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData(e.target);
    try {
      await submitContactForm({
        name: formData.get('name'),
        email: formData.get('email'),
        message: formData.get('message'),
      });
      e.target.reset();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" required />
      <input name="email" type="email" required />
      <textarea name="message" required />
      <button disabled={submitting}>
        {submitting ? 'Sending...' : 'Send'}
      </button>
    </form>
  );
};
```

### Example 3: News List with Multilingual Content

```javascript
import { useNews } from '../hooks/useNews';
import { formatMultilingualContent, getImageUrlFromObject } from '../utils/apiUtils';
import { useTranslation } from 'react-i18next';

const NewsList = () => {
  const { news, loading } = useNews({ status: 'Published', limit: 6 });
  const { i18n } = useTranslation();

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      {news.map((item) => (
        <div key={item._id}>
          <img 
            src={getImageUrlFromObject(item.image)} 
            alt={formatMultilingualContent(item.title, i18n.language)} 
          />
          <h3>{formatMultilingualContent(item.title, i18n.language)}</h3>
          <p>{formatMultilingualContent(item.content, i18n.language)}</p>
        </div>
      ))}
    </div>
  );
};
```

## Best Practices

### 1. Always Handle Loading and Error States

```javascript
const { data, loading, error } = useApi(apiFunction);

if (loading) return <LoadingSpinner />;
if (error) return <ErrorMessage error={error} />;
return <DataComponent data={data} />;
```

### 2. Use Multilingual Content Utility

```javascript
import { formatMultilingualContent } from '../utils/apiUtils';
import { useTranslation } from 'react-i18next';

const MyComponent = () => {
  const { i18n } = useTranslation();
  
  // Extract content in current language
  const title = formatMultilingualContent(apiData.title, i18n.language);
};
```

### 3. Use Image URL Utility

```javascript
import { getImageUrl, getImageUrlFromObject } from '../utils/apiUtils';

// From relative path
const imageUrl = getImageUrl('/includes/images/news/image.jpg');

// From API response object
const imageUrl = getImageUrlFromObject(apiData.image);
```

### 4. Handle Form Submissions

```javascript
const [submitting, setSubmitting] = useState(false);

const handleSubmit = async (e) => {
  e.preventDefault();
  setSubmitting(true);
  
  try {
    await serviceFunction(formData);
    // Success toast shown automatically in service
  } catch (error) {
    // Error toast shown automatically in service
  } finally {
    setSubmitting(false);
  }
};
```

### 5. Use Hooks for Data Fetching

Prefer hooks over direct service calls in components:

```javascript
// ✅ Good - Use hook
const { news, loading } = useNews();

// ❌ Avoid - Direct service call in component
useEffect(() => {
  getAllNews().then(setNews);
}, []);
```

### 6. Cache Data When Appropriate

Hooks automatically re-fetch when dependencies change. For static data that doesn't change often, consider caching at the service level.

## File Upload Example

```javascript
import { createFormData } from '../utils/apiUtils';
import { uploadFile } from '../services/apiClient';

const handleFileUpload = async (file, data) => {
  const formData = createFormData(data, file, 'image');
  
  const response = await uploadFile('/endpoint', formData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
```

## Error Handling

All services automatically show toast notifications for errors. You can also handle errors manually:

```javascript
try {
  await submitContactForm(data);
} catch (error) {
  // Error already displayed via toast
  // You can also access error.message, error.status, etc.
  console.error('Contact form error:', error);
}
```

## Authentication

For admin operations, use the auth service:

```javascript
import { login, logout, isAuthenticated, getAuthToken } from '../services/auth.service';

// Login
await login('username', 'password');

// Check auth
if (isAuthenticated()) {
  const token = getAuthToken();
  // Use token for protected API calls
}

// Logout
await logout();
```

## Available Services

- `auth.service.js` - Authentication
- `statistics.service.js` - Statistics
- `news.service.js` - News/Articles
- `events.service.js` - Events
- `programs.service.js` - Programs, Focus Areas, Provinces
- `team.service.js` - Team Members
- `contact.service.js` - Contact Form
- `donation.service.js` - Donations & Stripe
- `volunteer.service.js` - Volunteer Applications
- `jobs.service.js` - Job Applications
- `resources.service.js` - Success Stories, Case Studies, Reports, Policies, RFQs, Gallery, FAQs
- `newsletter.service.js` - Newsletter Subscription
- `complaints.service.js` - Complaints & Feedback

## Available Hooks

- `useApi.js` - Generic API hook
- `useStatistics.js` - Statistics data
- `useNews.js` - News data
- `useEvents.js` - Events data
- `usePrograms.js` - Programs data
- `useTeam.js` - Team members data
- `useAuth.js` - Authentication state

## Utilities

- `apiUtils.js` - Image URLs, multilingual content, date formatting, FormData creation
- `errorHandler.js` - Error handling, toast notifications

For more details, see the source files in `src/services/`, `src/hooks/`, and `src/utils/`.




