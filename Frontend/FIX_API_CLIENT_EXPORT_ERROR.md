# ✅ Fix Applied - apiClient Export Error

## Problem
```
Uncaught SyntaxError: The requested module 'http://192.168.88.248:5173/src/services/apiClient.js' 
doesn't provide an export named: 'apiClient'
```

## Root Cause
The `pageSettings.service.js` was importing `apiClient` as a named export:
```javascript
import { apiClient } from './apiClient';  // ❌ Wrong
```

But `apiClient.js` exports it as a default export:
```javascript
export default apiClient;  // ✅ Correct
```

## Solution Applied
Updated `src/services/pageSettings.service.js` to use the helper functions exported from apiClient:

### Before (❌ Incorrect)
```javascript
import { apiClient } from './apiClient';

const response = await apiClient.get(API_BASE);
const response = await apiClient.post(API_BASE, formData);
const response = await apiClient.put(`${API_BASE}/${pageName}`, formData);
const response = await apiClient.delete(`${API_BASE}/${pageName}`);
```

### After (✅ Correct)
```javascript
import { get, post, put, del, uploadFile } from './apiClient';

const response = await get(API_BASE);
const response = await uploadFile(API_BASE, formData, { method: 'POST' });
const response = await uploadFile(`${API_BASE}/${pageName}`, formData, { method: 'PUT' });
const response = await del(`${API_BASE}/${pageName}`);
```

## Changes Made

| Function | Before | After |
|----------|--------|-------|
| getAllPageSettings | `apiClient.get()` | `get()` |
| getPageSettingsByName | `apiClient.get()` | `get()` |
| createPageSettings | `apiClient.post()` | `uploadFile()` |
| updatePageSettings | `apiClient.post()` | `uploadFile()` |
| updateHeroImage | `apiClient.put()` | `uploadFile()` |
| updateBodyImage | `apiClient.put()` | `uploadFile()` |
| deletePageSettings | `apiClient.delete()` | `del()` |

## Files Modified
- ✅ `src/services/pageSettings.service.js`

## Status
✅ **FIXED** - No linting errors
✅ All exports now properly imported
✅ Ready to use

## Testing
Try accessing `/admin/page-settings` or `/gallery-full` - should now work without errors!

---

**The fix is complete! Gallery hero integration with Page Settings should now work properly.** 🎉

