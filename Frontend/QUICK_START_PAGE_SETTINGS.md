# Page Settings - Quick Start Guide

## What's New?

A complete Page Settings management system has been added to the admin panel, allowing you to manage page titles, descriptions, and images for up to 8 different pages in multiple languages (English, Persian/Dari, Pashto).

## How to Access

### Method 1: Direct URL
```
http://your-site/admin/page-settings
```

### Method 2: Admin Sidebar
1. Log in to admin panel
2. Look for "Page Settings" in the left sidebar (sliders icon)
3. Click to open

## What You Can Do

### ✅ Manage 8 Pages
- Home
- About
- Contact
- Gallery
- Donate
- Blog
- Events
- Team

### ✅ Edit in 3 Languages
- English (required)
- Persian/Dari (optional)
- Pashto (optional)

### ✅ Upload Images
- Hero Image (top banner)
- Body Image (content area)
- Preview before saving
- Automatic image optimization

### ✅ CRUD Operations
- **Create** new page settings
- **Read** existing settings
- **Update** any page
- **Delete** when needed

## Quick Steps

### Step 1: Select a Page
Use the dropdown at the top to choose which page to edit

### Step 2: Enter Title
- **English**: Required - enter page title
- **Persian**: Optional - enter عنوان صفحه
- **Pashto**: Optional - enter د پاڼې سرلیک

### Step 3: Enter Description
- Add detailed description for each language in the text area
- These help with SEO and user understanding

### Step 4: Upload Images
- Click "Choose File" for Hero Image
- Click "Choose File" for Body Image
- Preview will appear after selection

### Step 5: Save
Click the green **"Save Settings"** button

### Result
✅ "Page settings saved successfully!" message will appear

## Common Tasks

### Update Page Title
1. Select page from dropdown
2. Edit English, Persian, or Pashto title
3. Click Save

### Add Hero Image
1. Select page
2. Click "Choose File" under Hero Image
3. Select image file
4. Click Save

### Delete Page Settings
1. Select page
2. Click red "Delete" button
3. Confirm in dialog
4. Settings removed

## Tips & Tricks

💡 **Always fill English title** - It's required for the form to save

💡 **Use consistent image sizes** - Better for UI appearance

💡 **Compress images first** - Speeds up uploads (max 10MB)

💡 **Save frequently** - Don't lose your work!

💡 **Check preview** - See images before confirming save

## Error Messages & Solutions

| Error | Solution |
|-------|----------|
| "Title (English) is required" | Add English title in Title field |
| "Failed to save" | Check internet connection, try again |
| "File too large" | Compress image to under 10MB |
| "Invalid file format" | Use JPG, PNG, GIF, or WebP |

## Using on Frontend

Once you've saved page settings, display them on your frontend:

```javascript
import { getPageSettingsByName } from './services/pageSettings.service';

// In your page component
const [pageData, setPageData] = useState(null);

useEffect(() => {
    const load = async () => {
        const response = await getPageSettingsByName('home');
        if (response.success) {
            setPageData(response.data);
        }
    };
    load();
}, []);

// Use pageData.title.en, pageData.heroImage.url, etc.
```

## Complete API Reference

See `PAGE_SETTINGS_GUIDE.md` for:
- Detailed API documentation
- Service function reference
- Advanced usage examples
- Best practices
- Troubleshooting guide

## Support

For issues or questions:
1. Check `PAGE_SETTINGS_GUIDE.md` troubleshooting section
2. Review browser console for errors
3. Check admin error messages on form
4. Contact development team

## File Locations

- **Service**: `src/services/pageSettings.service.js`
- **Component**: `src/admin/pages/PageSettingsForm.jsx`
- **Route**: `src/admin/routes/AdminRoutes.jsx`
- **Guide**: `PAGE_SETTINGS_GUIDE.md`
- **Implementation**: `PAGE_SETTINGS_IMPLEMENTATION.md`

---

**Ready to manage your pages?** Click on "Page Settings" in the admin sidebar to get started! 🚀

