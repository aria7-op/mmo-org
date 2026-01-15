# Page Settings Integration Guide

## Overview

The Page Settings feature allows administrators to manage page-specific content and metadata through the admin panel. This includes page titles, descriptions, hero images, and body images in multiple languages (English, Persian/Dari, and Pashto).

## Features

- **Multi-language support**: Edit page titles and descriptions in English, Persian/Dari, and Pashto
- **Image management**: Upload hero and body images for each page
- **Multiple pages**: Configure settings for home, about, contact, gallery, donate, blog, events, and team pages
- **Image preview**: View uploaded images before saving
- **Easy navigation**: Dropdown selector to switch between pages
- **CRUD operations**: Create, read, update, and delete page settings

## API Integration

The feature uses the following API endpoints from the backend:

### Get All Page Settings
```http
GET /bck/page-settings
```

### Get Page Settings by Name
```http
GET /bck/page-settings/:pageName
```

**Examples:**
```http
GET /bck/page-settings/home
GET /bck/page-settings/about
GET /bck/page-settings/contact
```

### Create or Update Page Settings
```http
POST /bck/page-settings
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body:**
```
data: {
  "pageName": "home",
  "title": { "en": "...", "per": "...", "ps": "..." },
  "description": { "en": "...", "per": "...", "ps": "..." },
  "metadata": { ... }
}
images: <files> (multiple images, max 10)
```

### Update Hero Image
```http
PUT /bck/page-settings/:pageName/hero-image
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

### Update Body Image
```http
PUT /bck/page-settings/:pageName/body-image
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

### Delete Page Settings
```http
DELETE /bck/page-settings/:pageName
Authorization: Bearer <token>
```

## File Structure

```
src/
├── admin/
│   ├── pages/
│   │   └── PageSettingsForm.jsx          # Main page settings form
│   ├── routes/
│   │   └── AdminRoutes.jsx               # Updated with page settings route
│   └── components/
│       └── AdminSidebar.jsx              # Updated with page settings menu
├── services/
│   └── pageSettings.service.js           # API service for page settings
```

## Admin Panel Access

### URL
```
/admin/page-settings
```

### Menu Location
In the admin sidebar, look for "Page Settings" with the sliders icon (fa-sliders-h)

## How to Use

### 1. Access Page Settings
- Navigate to `/admin/page-settings` or click on "Page Settings" in the admin sidebar

### 2. Select a Page
- Use the dropdown at the top to select which page you want to edit:
  - Home
  - About
  - Contact
  - Gallery
  - Donate
  - Blog
  - Events
  - Team

### 3. Edit Page Details

#### Title (Multi-language)
- **English** (Required): Enter the page title in English
- **Persian/Dari**: Enter the page title in Persian/Dari
- **Pashto**: Enter the page title in Pashto

#### Description (Multi-language)
- Enter detailed descriptions for each language
- These are optional but recommended

#### Hero Image
- Click "Choose File" to upload the hero image
- Supports: JPG, JPEG, PNG, GIF, WebP
- Max size: 10MB
- Preview will display after upload

#### Body Image
- Click "Choose File" to upload the body image
- Same format requirements as hero image
- Preview will display after upload

### 4. Save Changes
- Click the "Save Settings" button
- A success message will appear if the save was successful
- Errors will be displayed with details about what went wrong

### 5. Delete Settings
- Click the "Delete" button to remove all settings for this page
- A confirmation dialog will appear
- This action cannot be undone

## Service Functions

### `getAllPageSettings()`
Fetches all page settings from the backend.

```javascript
const response = await getAllPageSettings();
if (response.success) {
    console.log(response.data); // Array of page settings
}
```

### `getPageSettingsByName(pageName)`
Fetches settings for a specific page.

```javascript
const response = await getPageSettingsByName('home');
if (response.success) {
    console.log(response.data); // Single page settings
}
```

### `createPageSettings(formData)`
Creates or updates page settings with images.

```javascript
const formData = new FormData();
formData.append('data', JSON.stringify({
    pageName: 'home',
    title: { en: 'Home', per: 'صفحه اصلی', ps: 'د کور پاڼه' },
    description: { en: 'Welcome...', per: 'خوش آمدید...', ps: 'ښه راغلاست...' }
}));
formData.append('image', heroImageFile);
formData.append('image', bodyImageFile);

const response = await createPageSettings(formData);
```

### `updateHeroImage(pageName, imageFile)`
Updates only the hero image for a page.

```javascript
const response = await updateHeroImage('home', imageFile);
```

### `updateBodyImage(pageName, imageFile)`
Updates only the body image for a page.

```javascript
const response = await updateBodyImage('home', imageFile);
```

### `deletePageSettings(pageName)`
Deletes page settings.

```javascript
const response = await deletePageSettings('home');
```

## Frontend Usage Example

### Display Page Settings on Frontend

```javascript
import { getPageSettingsByName } from '../../services/pageSettings.service';

function HomePage() {
    const [pageSettings, setPageSettings] = useState(null);

    useEffect(() => {
        const loadSettings = async () => {
            try {
                const response = await getPageSettingsByName('home');
                if (response.success) {
                    setPageSettings(response.data);
                }
            } catch (error) {
                console.error('Error loading page settings:', error);
            }
        };

        loadSettings();
    }, []);

    if (!pageSettings) return <div>Loading...</div>;

    return (
        <div>
            {/* Hero Image */}
            {pageSettings.heroImage && (
                <img 
                    src={pageSettings.heroImage.url} 
                    alt={pageSettings.title.en}
                    style={{ width: '100%' }}
                />
            )}

            {/* Title */}
            <h1>{pageSettings.title.en}</h1>

            {/* Description */}
            <p>{pageSettings.description.en}</p>

            {/* Body Image */}
            {pageSettings.bodyImage && (
                <img 
                    src={pageSettings.bodyImage.url} 
                    alt="Body"
                    style={{ width: '100%', marginTop: '20px' }}
                />
            )}
        </div>
    );
}
```

## Supported Pages

The following pages can be configured:

| Page Name | Use Case |
|-----------|----------|
| home | Homepage hero and intro |
| about | About page content |
| contact | Contact page settings |
| gallery | Gallery page header |
| donate | Donation page hero |
| blog | Blog listing page |
| events | Events page header |
| team | Team page header |

## Error Handling

The component includes comprehensive error handling:

- **Validation errors**: Displayed when required fields are missing
- **API errors**: Displayed with backend error messages
- **File upload errors**: Validated before upload
- **Network errors**: Displayed with retry options

## Metadata Field

The `metadata` field is a flexible JSON object for additional page-specific data:

```json
{
    "seoKeywords": "home, charity, mmo",
    "featuredContent": "top-story",
    "displayMode": "grid",
    "customCSS": "..."
}
```

## Best Practices

1. **Always provide English title**: This is required
2. **Use consistent image dimensions**: For better UI appearance
3. **Optimize images**: Compress before upload to improve performance
4. **Add descriptions**: Help with SEO and user experience
5. **Test changes**: Preview on frontend before finalizing

## Troubleshooting

### Images not uploading
- Check file size (max 10MB)
- Ensure file format is supported
- Check browser console for errors

### Settings not saving
- Verify English title is filled in
- Check network connection
- Look for error messages in the form

### Page not appearing in list
- Clear browser cache
- Refresh the admin page
- Check backend logs

## Future Enhancements

- Bulk editing for multiple pages
- Page preview feature
- SEO optimization suggestions
- Advanced metadata editor
- Page version history
- Media library integration

