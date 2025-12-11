/**
 * Backend slug utilities for matching slugs with content titles
 */

/**
 * Converts a string to a URL-friendly slug
 * @param {string} text - The text to convert to slug
 * @returns {string} - URL-friendly slug
 */
export const createSlug = (text) => {
  if (!text) return '';
  
  return text
    .toString()
    .trim()
    // Replace spaces with hyphens
    .replace(/\s+/g, '-')
    // Replace only specific special characters, keep Arabic/Persian characters
    .replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u0590-\u05FF\u200C\u200D\w\-]+/g, '')
    // Replace multiple hyphens with single hyphen
    .replace(/\-\-+/g, '-')
    // Remove leading and trailing hyphens
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

/**
 * Helper function to get localized text from multilingual objects
 * @param {Object|string} textObj - Text object or string
 * @returns {string} - Localized text
 */
export const getLocalizedText = (textObj) => {
  if (!textObj) return '';
  if (typeof textObj === 'string') return textObj;
  return textObj.en || textObj.per || textObj.ps || '';
};

/**
 * Find content by slug in database query
 * @param {Object} model - Mongoose model
 * @param {string} slug - Slug to search for
 * @param {string} titleField - Field name for title (e.g., 'title')
 * @returns {Object} - Mongoose query
 */
export const findContentBySlug = async (model, slug, titleField = 'title') => {
  // Decode the slug in case it's URL encoded
  const decodedSlug = decodeURIComponent(slug);
  // Normalizers to handle Persian ZWNJ and spacing variants
  const normalizeText = (str) => {
    if (!str) return '';
    return str
      .toString()
      // Remove zero-width non-joiners and joiners
      .replace(/[\u200C\u200D]/g, '')
      // Trim spaces
      .trim();
  };
  const slugVariants = [
    decodedSlug,
    // Hyphens to spaces
    decodedSlug.replace(/[-_]+/g, ' '),
    // Remove zero-widths if any slipped in
    normalizeText(decodedSlug),
  ];
  
  // Get all documents from the model
  const allDocs = await model.find({});
  
  // Find the document where any of the title fields match the slug
  for (const doc of allDocs) {
    const titleObj = doc[titleField];
    
    // Check if titleObj exists and is an object (multilingual)
    if (titleObj && typeof titleObj === 'object') {
      // Check each language version
      const languages = ['en', 'per', 'ps'];
      for (const lang of languages) {
        if (titleObj[lang]) {
          const titleSlug = createSlug(titleObj[lang]);
          const titleSlugVariants = [
            titleSlug,
            // Also compare a normalized title (remove ZWNJ) -> slug
            createSlug(normalizeText(titleObj[lang])),
          ];
          if (titleSlugVariants.some(v => slugVariants.includes(v))) {
            return doc;
          }
          // Also allow direct string match against non-slug title with hyphens->spaces
          const directTitleVariants = [
            normalizeText(titleObj[lang]),
            normalizeText(titleObj[lang]).replace(/\s+/g, '-'),
          ];
          if (slugVariants.includes(normalizeText(decodedSlug)) && directTitleVariants.includes(normalizeText(titleObj[lang]))) {
            return doc;
          }
        }
      }
    } else if (titleObj && typeof titleObj === 'string') {
      // Check direct string title
      const titleSlug = createSlug(titleObj);
      const titleSlugVariants = [titleSlug, createSlug(normalizeText(titleObj))];
      if (titleSlugVariants.some(v => slugVariants.includes(v))) {
        return doc;
      }
      const directTitleVariants = [normalizeText(titleObj), normalizeText(titleObj).replace(/\s+/g, '-')];
      if (slugVariants.includes(normalizeText(decodedSlug)) && directTitleVariants.includes(normalizeText(titleObj))) {
        return doc;
      }
    }
  }
  
  return null;
};

/**
 * Find content by slug with custom field mapping
 * @param {Object} model - Mongoose model
 * @param {string} slug - Slug to search for
 * @param {Array} fields - Array of field names to search in
 * @returns {Object} - Mongoose query
 */
export const findContentBySlugInFields = (model, slug, fields) => {
  // Decode the slug in case it's URL encoded
  const decodedSlug = decodeURIComponent(slug);
  
  // Create regex pattern for slug matching
  const slugPattern = new RegExp(`^${decodedSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  
  const orConditions = [];
  
  fields.forEach(field => {
    // Add conditions for multilingual fields
    orConditions.push(
      { [`${field}.en`]: { $regex: slugPattern } },
      { [`${field}.per`]: { $regex: slugPattern } },
      { [`${field}.ps`]: { $regex: slugPattern } },
      { [field]: { $regex: slugPattern } }
    );
  });
  
  return model.findOne({ $or: orConditions });
};