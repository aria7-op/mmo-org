/**
 * Programs Service
 * Handles programs API operations
 */

import { get, post, put, patch, del, uploadFile } from "./apiClient";
import { API_ENDPOINTS } from "../config/api.config";
import { createFormData } from "../utils/apiUtils";

/**
 * ========================================
 * PROGRAMS FUNCTIONS
 * ========================================
 */

/**
 * Get all programs with optional filters
 * @param {object} params - Query parameters
 * @returns {Promise<object>} - Response with programs array
 */
export const getAllPrograms = async (params = {}) => {
  try {
    const queryParams = {
      ...params,
    };

    const response = await get(API_ENDPOINTS.PROGRAMS, queryParams);

    if (response.success) {
      return {
        data: response.data || [],
        pagination: response.pagination || {},
      };
    }

    throw new Error(response.message || "Failed to fetch programs");
  } catch (error) {
    throw error;
  }
};

/**
 * Get single program by ID or slug
 * @param {string} idOrSlug - Program ID or slug
 * @returns {Promise<object>} - Program data
 */
export const getProgramById = async (idOrSlug) => {
  try {
    const val = String(idOrSlug || "").trim();
    const isLikelyObjectId = /^[a-fA-F0-9]{24}$/.test(val);

    // If not an ObjectId, try slug endpoint first
    if (!isLikelyObjectId && val) {
      try {
        const slugResp = await get(API_ENDPOINTS.PROGRAMS_BY_SLUG(val));
        if (slugResp && slugResp.success && slugResp.data) {
          return slugResp.data;
        }
      } catch (e) {
        // ignore and fallback
      }
    }

    // Extract ID from slug format (name-id) for our custom slug format
    let programId = val;
    if (!isLikelyObjectId && val.includes("-")) {
      const parts = val.split("-");
      const potentialId = parts[parts.length - 1];
      if (/^[a-fA-F0-9]{24}$/.test(potentialId)) {
        programId = potentialId;
      }
    }

    // Fallback: try default by-id (may also accept slug on some backends)
    try {
      const response = await get(API_ENDPOINTS.PROGRAMS_BY_ID(programId));
      if (response.success && response.data) {
        return response.data;
      }
      // If unsuccessful, proceed to final fallback
    } catch (e) {
      // continue to final fallback
    }

    // Final fallback: list and match client-side
    try {
      const listResp = await getAllPrograms({ limit: 100 });
      const list = listResp?.data || [];

      const slugify = (text) => {
        if (!text) return "";
        let s = String(text).toLowerCase();
        s = s
          .replace(/[^\w\s-]/g, "")
          .trim()
          .replace(/[\s_-]+/g, "-");
        if (s.length > 80) s = s.substring(0, 80).replace(/-+$/, "");
        return s;
      };

      const match = list.find((p) => {
        const enName = p?.name?.en || p?.name || "";
        const derived = slugify(enName);
        return (
          p.slug === val || p._id === val || p.id === val || derived === val
        );
      });
      if (match) return match;
    } catch (e) {
      // ignore
    }

    throw new Error("Program not found");
  } catch (error) {
    throw error;
  }
};

/**
 * Create new program (Admin only)
 * @param {object} programData - Program data
 * @param {File} heroImageFile - Hero image file
 * @param {string} token - Auth token
 * @returns {Promise<object>} - Created program data
 */
export const createProgram = async (
  programData,
  heroImageFile = null,
  token = null
) => {
  try {
    if (import.meta.env.DEV && typeof console !== "undefined") {
      console.debug(
        "[programs.service] createProgram - programData before FormData:",
        programData
      );
    }
    const formData = createFormData(programData, heroImageFile, "heroImage");

    const response = await uploadFile(API_ENDPOINTS.PROGRAMS, formData, {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    });

    if (response.success) {
      return response.data || response;
    }

    throw new Error(response.message || "Failed to create program");
  } catch (error) {
    throw error;
  }
};

/**
 * Update program (Admin only)
 * @param {string} id - Program ID
 * @param {object} programData - Updated program data
 * @param {File} heroImageFile - New hero image file (optional)
 * @param {string} token - Auth token
 * @returns {Promise<object>} - Updated program data
 */
export const updateProgram = async (
  id,
  programData,
  heroImageFile = null,
  token = null
) => {
  try {
    if (import.meta.env.DEV && typeof console !== "undefined") {
      console.debug(
        "[programs.service] updateProgram - programData before FormData:",
        id,
        programData
      );
    }
    const formData = createFormData(programData, heroImageFile, "heroImage");

    const response = await uploadFile(
      API_ENDPOINTS.PROGRAMS_BY_ID(id),
      formData,
      {
        method: "PUT",
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      }
    );

    if (response.success) {
      return response.data || response;
    }

    throw new Error(response.message || "Failed to update program");
  } catch (error) {
    throw error;
  }
};

/**
 * Update program status (Admin only)
 * @param {string} id - Program ID
 * @param {string} status - New status (active, inactive, completed, suspended)
 * @param {string} token - Auth token
 * @returns {Promise<object>} - Updated program data
 */
export const updateProgramStatus = async (id, status, token = null) => {
  try {
    const response = await patch(
      API_ENDPOINTS.PROGRAMS_STATUS(id),
      { status },
      {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      }
    );

    if (response.success) {
      return response.data || response;
    }

    throw new Error(response.message || "Failed to update program status");
  } catch (error) {
    throw error;
  }
};

/**
 * Delete program (Admin only)
 * @param {string} id - Program ID
 * @param {string} token - Auth token
 * @returns {Promise<object>} - Delete response
 */
export const deleteProgram = async (id, token = null) => {
  try {
    const response = await del(API_ENDPOINTS.PROGRAMS_BY_ID(id), {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    });

    if (response.success) {
      return response;
    }

    throw new Error(response.message || "Failed to delete program");
  } catch (error) {
    throw error;
  }
};

/**
 * ========================================
 * FOCUS AREAS FUNCTIONS
 * ========================================
 */

/**
 * Get all focus areas
 * @returns {Promise<array>} - Focus areas array
 */
export const getFocusAreas = async () => {
  try {
    const response = await get(API_ENDPOINTS.FOCUS_AREAS);

    if (response.success) {
      return response.data || [];
    }

    throw new Error(response.message || "Failed to fetch focus areas");
  } catch (error) {
    throw error;
  }
};

/**
 * Get single focus area by ID or slug (if backend supports it)
 * @param {string} idOrSlug - Focus area ID or slug
 * @returns {Promise<object>} - Focus area data
 */
export const getFocusAreaById = async (idOrSlug) => {
  try {
    const val = String(idOrSlug || "").trim();
    const isLikelyObjectId = /^[a-fA-F0-9]{24}$/.test(val);

    // Only try slug endpoint if value doesn't look like an ObjectId
    if (!isLikelyObjectId && val) {
      try {
        const slugResp = await get(API_ENDPOINTS.FOCUS_AREAS_BY_SLUG(val));
        if (slugResp && slugResp.success && slugResp.data) {
          return slugResp.data;
        }
      } catch (e) {
        // Ignore and fallback to ID endpoint
      }
    }

    // Fallback to ID/slug param on default endpoint
    const response = await get(API_ENDPOINTS.FOCUS_AREAS_BY_ID(val));
    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || "Focus area not found");
  } catch (error) {
    throw error;
  }
};

/**
 * Create new focus area (Admin only)
 * @param {object} focusAreaData - Focus area data
 * @param {File} imageFile - Image file
 * @param {string} token - Auth token
 * @returns {Promise<object>} - Created focus area data
 */
export const createFocusArea = async (
  focusAreaData,
  imageFile = null,
  token = null
) => {
  try {
    const formData = createFormData(focusAreaData, imageFile, "image");

    const response = await uploadFile(API_ENDPOINTS.FOCUS_AREAS, formData, {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    });

    if (response.success) {
      return response.data || response;
    }

    throw new Error(response.message || "Failed to create focus area");
  } catch (error) {
    throw error;
  }
};

/**
 * Update focus area (Admin only)
 * @param {string} id - Focus area ID
 * @param {object} focusAreaData - Updated focus area data
 * @param {File} imageFile - New image file (optional)
 * @param {string} token - Auth token
 * @returns {Promise<object>} - Updated focus area data
 */
export const updateFocusArea = async (
  id,
  focusAreaData,
  imageFile = null,
  token = null
) => {
  try {
    const formData = createFormData(focusAreaData, imageFile, "image");

    const response = await uploadFile(
      API_ENDPOINTS.FOCUS_AREAS_BY_ID(id),
      formData,
      {
        method: "PUT",
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      }
    );

    if (response.success) {
      return response.data || response;
    }

    throw new Error(response.message || "Failed to update focus area");
  } catch (error) {
    throw error;
  }
};

/**
 * Update focus area status (Admin only)
 * @param {string} id - Focus area ID
 * @param {string} status - New status (active, inactive, published, draft, archived)
 * @param {string} token - Auth token
 * @returns {Promise<object>} - Updated focus area data
 */
export const updateFocusAreaStatus = async (id, status, token = null) => {
  try {
    const response = await patch(
      API_ENDPOINTS.FOCUS_AREAS_STATUS(id),
      { status },
      {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      }
    );

    if (response.success) {
      return response.data || response;
    }

    throw new Error(response.message || "Failed to update focus area status");
  } catch (error) {
    throw error;
  }
};

/**
 * Delete focus area (Admin only)
 * @param {string} id - Focus area ID
 * @param {string} token - Auth token
 * @returns {Promise<object>} - Delete response
 */
export const deleteFocusArea = async (id, token = null) => {
  try {
    const response = await del(API_ENDPOINTS.FOCUS_AREAS_BY_ID(id), {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    });

    if (response.success) {
      return response;
    }

    throw new Error(response.message || "Failed to delete focus area");
  } catch (error) {
    throw error;
  }
};

/**
 * ========================================
 * PROVINCES FUNCTIONS
 * ========================================
 */

/**
 * Get all provinces
 * @returns {Promise<array>} - Provinces array
 */
export const getProvinces = async () => {
  try {
    const response = await get(API_ENDPOINTS.PROVINCES);

    if (response.success) {
      return response.data || [];
    }

    throw new Error(response.message || "Failed to fetch provinces");
  } catch (error) {
    throw error;
  }
};
