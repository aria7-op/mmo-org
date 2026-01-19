# Success Stories Page - Translation Keys

This document outlines all the translation keys added for the Success Stories page in English, Dari, and Pashto.

## Translation Keys Structure

All translations for the Success Stories page are organized under the `successStories` namespace in the i18n locale files.

### Keys Added

1. **pageTitle** - Page title
   - English: "Success Stories"
   - Dari: "داستان‌های موفقیت"
   - Pashto: "د بریالیو کیسې"

2. **breadcrumb** - Breadcrumb navigation key
   - English: "success-stories"
   - Dari: "داستان‌های-موفقیت"
   - Pashto: "د-بریالیو-کیسې"

3. **title** - Page title (same as pageTitle)
   - English: "Success Stories"
   - Dari: "داستان‌های موفقیت"
   - Pashto: "د بریالیو کیسې"

4. **metaTitle** - Meta title for SEO
   - English: "Success Stories - Mission Mind Organization"
   - Dari: "داستان‌های موفقیت - سازمان ماموریت ذهن"
   - Pashto: "د بریالیو کیسې - د ذهني ماموریت سازمان"

5. **metaDescription** - Meta description for SEO
   - English: "Read inspiring success stories from Mission Mind Organization beneficiaries. MMO success stories from education, WASH, and other programs."
   - Dari: "داستان‌های الهام‌بخش از ذینفعان سازمان ماموریت ذهن را بخوانید. داستان‌های موفقیت MMO از برنامه‌های تعلیم، واش و سایر برنامه‌ها."
   - Pashto: "د ذهني ماموریت سازمان مستفیدینو لخوا د الهام بخش کیسې ولولئ. د تعلیم، واش او نورو پروګرامونو له مخې MMO د بریالیو کیسې."

6. **intro** - Page introduction text
   - English: "Discover inspiring success stories from Mission Mind Organization's beneficiaries and programs."
   - Dari: "داستان‌های الهام‌بخش از ذینفعان و برنامه‌های سازمان ماموریت ذهن را کشف کنید."
   - Pashto: "د ذهني ماموریت سازمان د مستفیدینو او پروګرامونو لخوا د الهام بخش کیسې کشف کړئ."

7. **noStories** - Message when no stories are found
   - English: "No success stories found."
   - Dari: "داستان موفقیتی یافت نشد."
   - Pashto: "کوم بریالی کیسه ونه موندل شوه."

8. **searchPlaceholder** - Search input placeholder
   - English: "Search success stories"
   - Dari: "جستجوی داستان‌های موفقیت"
   - Pashto: "د بریالیو کیسو لټون"

9. **filterRecent** - Recent filter label
   - English: "Recent"
   - Dari: "تازه‌ها"
   - Pashto: "تازه"

10. **readMoreButton** - Read More button text
    - English: "Read More"
    - Dari: "بیشتر بخوانید"
    - Pashto: "نور ولولئ"

## File Locations

The translation keys are stored in:

- **English**: `/src/i18n/locales/en.json`
- **Dari**: `/src/i18n/locales/dr.json`
- **Pashto**: `/src/i18n/locales/ps.json`

## Component Integration

The Success Stories component (`SuccessStories.jsx`) uses these keys via the `useTranslation` hook:

```javascript
const { t, i18n } = useTranslation();
t("successStories.pageTitle")        // Page title
t("successStories.breadcrumb")       // Breadcrumb
t("successStories.noStories")        // No stories message
t("successStories.searchPlaceholder") // Search placeholder
t("successStories.filterRecent")     // Recent filter label
t("common.readMore")                 // Read More button (from common namespace)
t("common.search")                   // Search label (from common namespace)
t("common.filters")                  // Filters label (from common namespace)
```

## RTL Support

The component automatically detects RTL languages (Dari and Pashto) and applies the appropriate CSS direction styling:

```javascript
const isRTL = ["dr", "ps"].includes(i18n.language);
```

## Notes

- All translations are fully multilingual and support all three languages: English, Dari, and Pashto
- The component includes proper RTL (Right-to-Left) support for Dari and Pashto languages
- Translation keys follow the project's naming convention: `namespace.keyName`
- Success Stories content (title and story text) are pulled from the API and translated using `formatMultilingualContent` utility function
