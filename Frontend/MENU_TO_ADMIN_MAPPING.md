# Website Header Menu to Admin Panel Management Mapping

## Current Status Analysis

### ✅ **Already Implemented in Admin Panel:**

1. **Resources → News & Events**
   - ✅ News Management (`/admin/news`) - CRUD with modal
   - ✅ Events Management (`/admin/events`) - CRUD with modal

2. **Resources → Success Stories**
   - ✅ Success Stories Management (`/admin/success-stories`) - CRUD with modal

3. **Resources → Case Studies**
   - ✅ Case Studies Management (`/admin/case-studies`) - CRUD with modal

4. **Resources → Annual Reports**
   - ✅ Annual Reports Management (`/admin/annual-reports`) - CRUD functions ready, needs form/list pages

5. **Resources → Policies**
   - ✅ Policies Management (`/admin/policies`) - CRUD functions ready, needs form/list pages

6. **Resources → RFQs / RFPs**
   - ✅ RFQs Management (`/admin/rfqs`) - CRUD functions ready, needs form/list pages

7. **Resources → Gallery**
   - ✅ Gallery Management (`/admin/gallery`) - CRUD functions ready, needs form/list pages

8. **Resources → Jobs Form**
   - ✅ Job Applications List (`/admin/job-applications`) - View applications

9. **Resources → Volunteer Section**
   - ✅ Volunteers List (`/admin/volunteers`) - View volunteers

10. **Programs Menu**
    - ✅ Programs Management (`/admin/programs`) - CRUD with modal
    - ✅ Focus Areas Management (`/admin/focus-areas`) - CRUD with modal

11. **About → Board of Directors & Executive Team**
    - ✅ Team Members Management (`/admin/team`) - List exists, needs modal CRUD

12. **Contact**
    - ✅ Contacts List (`/admin/contacts`) - View contact submissions

13. **Complaints & Feedback**
    - ✅ Complaints List (`/admin/complaints`) - View complaints

14. **Additional Sections**
    - ✅ Donations List (`/admin/donations`)
    - ✅ Newsletter List (`/admin/newsletter`)
    - ✅ Organization Settings (`/admin/organization`)
    - ✅ FAQs Management (`/admin/faqs`) - CRUD functions ready, needs form/list pages

---

### 🔨 **Needs Implementation:**

1. **About Menu Content Management**
   - ❌ About MMO Page Content (API: `/bck/about`) - Update only
   - ❌ Mission, Vision, Story Section
   - ❌ Organization Profile (API: `/bck/organization-profile`) - Exists but needs admin UI
   - ❌ Strategic Units Content
   - ❌ Organizational Structure Content

2. **What We Do Menu Content Management**
   - ✅ Focus Areas (`/admin/focus-areas`) - Already implemented
   - ❌ Geographic Coverage (15 Provinces) - Provinces can be managed via API
   - ❌ "What We Do" Page Content

3. **Resources → Reports & Publications**
   - ❌ Reports Management - May be part of Annual Reports or separate entity

4. **Additional Sections → Content Pages**
   - ❌ Ethics & Compliance Page Content
   - ❌ Terms of Use Page Content
   - ❌ Privacy Policy Page Content
   - ❌ Cookies Settings Page Content

---

## Recommended Admin Panel Structure

### **Content Management Section** (New)
Should be added to admin sidebar:

1. **About Content Management**
   - `/admin/content/about` - Edit About page content, mission, vision, story
   - `/admin/content/organization-profile` - Edit organization profile
   - `/admin/content/strategic-units` - Manage strategic units
   - `/admin/content/organizational-structure` - Manage org structure content

2. **What We Do Content Management**
   - `/admin/content/what-we-do` - Edit "What We Do" page content
   - `/admin/provinces` - Manage provinces (CRUD for provinces)

3. **Additional Pages Content Management**
   - `/admin/content/ethics-compliance` - Edit Ethics & Compliance page
   - `/admin/content/terms-of-use` - Edit Terms of Use
   - `/admin/content/privacy-policy` - Edit Privacy Policy
   - `/admin/content/cookies-settings` - Edit Cookies Settings

4. **Reports & Publications** (if separate from Annual Reports)
   - `/admin/reports` - Manage reports/publications

---

## Priority Implementation Order

### **High Priority** (Complete existing CRUD):
1. ✅ Complete Annual Reports form/list page
2. ✅ Complete Policies form/list page
3. ✅ Complete RFQs form/list page
4. ✅ Complete Gallery form/list page
5. ✅ Complete FAQs form/list page
6. ✅ Update Team Members to use reusable modal pattern

### **Medium Priority** (Content Management Pages):
7. About Page Content Management
8. Organization Profile Management (enhance existing)
9. What We Do Page Content Management
10. Provinces Management (if needed)

### **Low Priority** (Static Content Pages):
11. Ethics & Compliance Content
12. Terms of Use Content
13. Privacy Policy Content
14. Cookies Settings Content

---

## Notes

- Most of the main menu items have corresponding admin management
- Content pages (About, What We Do sections, etc.) need content management interfaces
- The "Resources" menu items are mostly covered except "Reports & Publications" which may need clarification
- All CRUD operations should use the reusable modal pattern already established



