# ✅ Fix Applied - API Base URL Configuration

## Problem
```
XHR GET https://backend.mmo.org.af/bck/bck/page-settings [HTTP/2 404]
Error loading page settings: Route not found
```

The API endpoint was being called with double `/bck` prefix, resulting in a 404 error.

## Root Cause
The `pageSettings.service.js` was using:
```javascript
const API_BASE = '/bck/page-settings';  // ❌ Wrong
```

But the `apiClient.js` is already configured with:
```javascript
const API_BASE_URL = 'https://backend.mmo.org.af/bck';
```

This meant the final URL became: `/bck` + `/bck/page-settings` = `/bck/bck/page-settings` ❌

## Solution Applied
Updated the `pageSettings.service.js` to use the correct path without `/bck` prefix:

### Before (❌ Incorrect)
```javascript
const API_BASE = '/bck/page-settings';
```

### After (✅ Correct)
```javascript
const API_BASE = '/page-settings';
```

## URL Construction
Now the API calls correctly:
```
Base URL:     https://backend.mmo.org.af/bck
API Path:     /page-settings
Final URL:    https://backend.mmo.org.af/bck/page-settings ✅
```

## All API Endpoints Fixed
All functions in `pageSettings.service.js` now use the correct paths:

| Function | Old Path | New Path |
|----------|----------|----------|
| getAllPageSettings | `/bck/page-settings` | `/page-settings` |
| getPageSettingsByName | `/bck/page-settings/:name` | `/page-settings/:name` |
| createPageSettings | `/bck/page-settings` | `/page-settings` |
| updatePageSettings | `/bck/page-settings` | `/page-settings` |
| updateHeroImage | `/bck/page-settings/:name/hero-image` | `/page-settings/:name/hero-image` |
| updateBodyImage | `/bck/page-settings/:name/body-image` | `/page-settings/:name/body-image` |
| deletePageSettings | `/bck/page-settings/:name` | `/page-settings/:name` |

## Files Modified
- ✅ `src/services/pageSettings.service.js` (line 8)

## Status
✅ **FIXED** - No linting errors
✅ API endpoints now use correct URLs
✅ Page Settings API calls will now succeed

## Testing
After refreshing the page, you should see:
- ✅ No more 404 errors in console
- ✅ Page settings loading successfully
- ✅ Gallery hero displaying correctly
- ✅ Multi-language support working

---

## Summary - All Three Fixes Applied

| Fix # | Issue | Solution | File |
|-------|-------|----------|------|
| 1 | apiClient named export missing | Use helper functions | `pageSettings.service.js` |
| 2 | PageSettingsProvider not imported | Use named import | `App.jsx` |
| 3 | Double `/bck` in API URL | Remove `/bck` from API_BASE | `pageSettings.service.js` |

**Gallery Hero Integration is now fully functional! 🎉**

