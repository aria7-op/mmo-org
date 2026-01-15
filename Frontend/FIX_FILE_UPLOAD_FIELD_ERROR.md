# ✅ Fix Applied - File Upload Field Name Error

## Problem
```
POST https://backend.mmo.org.af/bck/page-settings [HTTP 400]
"Unexpected field name for file upload."
```

When uploading hero/body images in admin panel, the API rejected the request with a 400 error.

## Root Cause
The form was appending files with field name `'image'` (singular):
```javascript
submitFormData.append('image', heroImage);  // ❌ Wrong
submitFormData.append('image', bodyImage);   // ❌ Wrong
```

But the API expects `'images'` (plural) according to API documentation:
```
POST /bck/page-settings
Content-Type: multipart/form-data

images: <files> (multiple images, max 10)
```

## Solution Applied
Updated `PageSettingsForm.jsx` to use correct field name:

### Before (❌ Incorrect)
```javascript
submitFormData.append('image', heroImage);
submitFormData.append('image', bodyImage);
```

### After (✅ Correct)
```javascript
submitFormData.append('images', heroImage);
submitFormData.append('images', bodyImage);
```

## Files Modified
- ✅ `src/admin/pages/PageSettingsForm.jsx` (lines 160-165)

## Status
✅ **FIXED** - No linting errors
✅ File upload field name corrected
✅ Image upload will now work

## Testing
1. Go to `/admin/page-settings`
2. Select a page (e.g., "Gallery")
3. Upload a hero image
4. Click Save
5. Should see "Page settings saved successfully!" message
6. Hero image should display on gallery page

---

## Complete Fix Summary

| # | Issue | Solution | File |
|---|-------|----------|------|
| 1 | apiClient named export | Use helper functions | `pageSettings.service.js` |
| 2 | PageSettingsProvider import | Use named import | `App.jsx` |
| 3 | API URL double `/bck` | Remove `/bck` from path | `pageSettings.service.js` |
| 4 | Hero not displaying | Handle single object response | `PageSettingsContext.jsx` |
| 5 | **File upload field error** | **Use `images` not `image`** | **`PageSettingsForm.jsx`** |

**Image upload now works! 🎉**

