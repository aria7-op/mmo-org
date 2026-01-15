# Admin Panel Guide

## Overview

A complete admin panel has been created for managing all content types in the MMO website. The admin panel is located in `src/admin/` and includes all necessary components, pages, layouts, and routes.

## Admin Panel Structure

```
src/admin/
├── components/
│   ├── AdminSidebar.jsx       # Sidebar navigation
│   ├── AdminHeader.jsx        # Top header with user info
│   └── ProtectedRoute.jsx     # Route protection component
├── layouts/
│   └── AdminLayout.jsx        # Main admin layout wrapper
├── pages/
│   ├── AdminLogin.jsx         # Login page
│   ├── AdminDashboard.jsx     # Dashboard with statistics
│   ├── NewsList.jsx           # News management list
│   ├── NewsForm.jsx           # Create/Edit news form
│   ├── EventsList.jsx         # Events management list
│   ├── EventsForm.jsx         # Create/Edit events form
│   ├── ProgramsList.jsx       # Programs management list
│   ├── ProgramsForm.jsx       # Create/Edit programs form
│   ├── TeamList.jsx           # Team members list
│   ├── TeamForm.jsx           # Create/Edit team member form
│   ├── ResourcesList.jsx      # Generic resources list (Success Stories, Case Studies, etc.)
│   ├── ResourcesForm.jsx      # Generic resources form
│   ├── ContactsList.jsx       # Contact messages list
│   ├── DonationsList.jsx      # Donations list
│   ├── VolunteersList.jsx     # Volunteer applications list
│   ├── JobApplicationsList.jsx # Job applications list
│   ├── ComplaintsList.jsx     # Complaints & feedback list
│   ├── NewsletterList.jsx     # Newsletter subscribers list
│   └── OrganizationSettings.jsx # Organization profile settings
└── routes/
    └── AdminRoutes.jsx        # All admin routes configuration
```

## Features

### 1. Authentication
- Login page at `/admin/login`
- Protected routes requiring authentication
- JWT token-based authentication
- Automatic token refresh handling
- Logout functionality

### 2. Dashboard
- Statistics cards showing:
  - Total News
  - Total Events
  - Total Programs
  - Total Beneficiaries
  - Total Volunteers
  - Total Donations
  - Pending Contacts
  - Pending Applications
- Quick action buttons for creating content

### 3. Content Management

#### News Management
- List all news items with pagination
- Filter by status (Published, Draft, Archived)
- Create new news items
- Edit existing news items
- Delete news items
- Multilingual support (English, Dari, Pashto)
- Image upload support

#### Events Management
- List all events
- Create/Edit events
- Event date and location management
- Image upload support
- Status management

#### Programs Management
- List all programs
- Create/Edit programs
- Multilingual name and description
- Focus area assignment
- Province assignment

#### Team Members Management
- List all team members
- Filter by role (Board, Executive, Volunteer)
- Create/Edit team members
- Photo upload
- Multilingual name, position, and bio

#### Resources Management
The following resource types can be managed (currently placeholder implementations):
- Success Stories
- Case Studies
- Annual Reports
- Policies
- RFQs/RFPs
- Gallery
- FAQs

#### Other Management Pages
- **Contacts**: View contact form submissions
- **Donations**: View donation records
- **Volunteers**: View volunteer applications
- **Job Applications**: View job application submissions
- **Complaints & Feedback**: View complaints and feedback
- **Newsletter**: Manage newsletter subscribers
- **Organization Settings**: Manage organization profile and settings

## Routes

All admin routes are prefixed with `/admin`:

- `/admin/login` - Login page (public)
- `/admin` - Dashboard (protected)
- `/admin/news` - News list
- `/admin/news/create` - Create news
- `/admin/news/edit/:id` - Edit news
- `/admin/events` - Events list
- `/admin/events/create` - Create event
- `/admin/events/edit/:id` - Edit event
- `/admin/programs` - Programs list
- `/admin/programs/create` - Create program
- `/admin/programs/edit/:id` - Edit program
- `/admin/team` - Team members list
- `/admin/team/create` - Add team member
- `/admin/team/edit/:id` - Edit team member
- `/admin/success-stories` - Success stories list
- `/admin/case-studies` - Case studies list
- `/admin/annual-reports` - Annual reports list
- `/admin/policies` - Policies list
- `/admin/rfqs` - RFQs/RFPs list
- `/admin/gallery` - Gallery items list
- `/admin/faqs` - FAQs list
- `/admin/contacts` - Contact messages
- `/admin/donations` - Donations
- `/admin/volunteers` - Volunteer applications
- `/admin/job-applications` - Job applications
- `/admin/complaints` - Complaints & feedback
- `/admin/newsletter` - Newsletter subscribers
- `/admin/organization` - Organization settings

## Usage

### Accessing the Admin Panel

1. Navigate to `/admin/login`
2. Enter admin credentials
3. Upon successful login, you'll be redirected to the dashboard

### Creating Content

1. Navigate to the desired content type from the sidebar
2. Click the "Create" button
3. Fill in the form (supporting multilingual content)
4. Upload images if required
5. Click "Create" or "Update" to save

### Editing Content

1. Navigate to the content list
2. Click the "Edit" button (pencil icon) on the desired item
3. Make changes to the form
4. Click "Update" to save changes

### Deleting Content

1. Navigate to the content list
2. Click the "Delete" button (trash icon) on the desired item
3. Confirm deletion in the popup

## Service Methods Added

The following service methods have been added to support admin operations:

### Contact Service
- `getAllContacts()` - Get all contact messages

### Programs Service
- `createProgram()` - Create a new program
- `updateProgram()` - Update an existing program

### Team Service
- `createTeamMember()` - Create a new team member
- `updateTeamMember()` - Update an existing team member

### Events Service
- Already had `createEvent()`, `updateEvent()`, `deleteEvent()`

### News Service
- Already had `createNews()`, `updateNews()`, `deleteNews()`

## Styling

The admin panel uses inline styles for quick implementation. You can:
1. Move styles to CSS files if preferred
2. Use a UI library like Material-UI or Ant Design
3. Create custom CSS classes for consistent styling

## Security

- All admin routes (except login) are protected by `ProtectedRoute` component
- Authentication tokens are stored in localStorage
- Tokens are automatically included in API requests via axios interceptors
- Invalid tokens redirect to login page

## Next Steps

1. **Implement remaining resource management pages**: Success Stories, Case Studies, etc. can be fully implemented following the News/Events pattern
2. **Add more CRUD operations**: Some list pages are placeholders - implement full functionality
3. **Enhance dashboard**: Add charts, graphs, and more detailed statistics
4. **Add bulk operations**: Bulk delete, bulk status update, etc.
5. **Add search and filters**: Advanced filtering for all list pages
6. **Add export functionality**: Export data to CSV/Excel
7. **Add user management**: If multiple admins are needed
8. **Add activity logs**: Track admin actions

## Notes

- The admin panel is fully functional for News, Events, Programs, and Team Members
- Other pages are placeholders and need full implementation
- All forms support multilingual content (English, Dari, Pashto)
- Image uploads are handled via FormData
- All API calls use the centralized API client with authentication



