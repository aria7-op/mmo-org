/**
 * Programs Service
 * Handles programs, focus areas, and provinces API operations
 */

import { get, post, put, del, uploadFile } from './apiClient';
import { API_ENDPOINTS } from '../config/api.config';
import { createFormData } from '../utils/apiUtils';

/**
 * Get all programs
 * @returns {Promise<Array>} - Programs array
 */
export const getAllPrograms = async () => {
  try {
    const response = await get(API_ENDPOINTS.PROGRAMS);
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to fetch programs');
  } catch (error) {
    throw error;
  }
};

/**
 * Get single program by ID
 * @param {string} id - Program ID
 * @returns {Promise<object>} - Program data
 */
export const getProgramById = async (id) => {
  try {
    const response = await get(API_ENDPOINTS.PROGRAMS_BY_ID(id));
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Program not found');
  } catch (error) {
    throw error;
  }
};

/**
 * Get all focus areas
 * @returns {Promise<Array>} - Focus areas array
 */
export const getFocusAreas = async () => {
  try {
    const response = await get(API_ENDPOINTS.FOCUS_AREAS);
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to fetch focus areas');
  } catch (error) {
    throw error;
  }
};

/**
 * Get single focus area by ID
 * @param {string} id - Focus area ID
 * @returns {Promise<object>} - Focus area data
 */
export const getFocusAreaById = async (id) => {
  try {
    const response = await get(API_ENDPOINTS.FOCUS_AREAS_BY_ID(id));
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Focus area not found');
  } catch (error) {
    throw error;
  }
};

/**
 * Get all provinces
 * @returns {Promise<Array>} - Provinces array
 */
export const getProvinces = async () => {
  try {
    const response = await get(API_ENDPOINTS.PROVINCES);
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Failed to fetch provinces');
  } catch (error) {
    throw error;
  }
};

/**
 * Get single province by ID
 * @param {string} id - Province ID
 * @returns {Promise<object>} - Province data
 */
export const getProvinceById = async (id) => {
  try {
    const response = await get(API_ENDPOINTS.PROVINCES_BY_ID(id));
    
    if (response.success && response.data) {
      return response.data;
    }

    throw new Error(response.message || 'Province not found');
  } catch (error) {
    throw error;
  }
};

/**
 * Create focus area (Admin only)
 * @param {object} focusAreaData - Focus area data
 * @param {File} imageFile - Focus area image file
 * @param {string} token - Auth token
 * @returns {Promise<object>} - Created focus area data
 */
export const createFocusArea = async (focusAreaData, imageFile = null, token = null) => {
  try {
    const validFile = imageFile instanceof File ? imageFile : null;
    const formData = createFormData(focusAreaData, validFile, 'image');
    
    const response = await uploadFile(API_ENDPOINTS.FOCUS_AREAS, formData, {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    });

    if (response.success) {
      return response.data || response;
    }

    throw new Error(response.message || 'Failed to create focus area');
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
export const updateFocusArea = async (id, focusAreaData, imageFile = null, token = null) => {
  try {
    const validFile = imageFile instanceof File ? imageFile : null;
    const formData = createFormData(focusAreaData, validFile, 'image');
    
    const response = await uploadFile(API_ENDPOINTS.FOCUS_AREAS_BY_ID(id), formData, {
      method: 'PUT',
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    });

    if (response.success) {
      return response.data || response;
    }

    throw new Error(response.message || 'Failed to update focus area');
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

    throw new Error(response.message || 'Failed to delete focus area');
  } catch (error) {
    throw error;
  }
};

/**
 * Create program (Admin only)
 * @param {object} programData - Program data
 * @param {File} imageFile - Program hero image file
 * @param {string} token - Auth token
 * @returns {Promise<object>} - Created program data
 */
export const createProgram = async (programData, imageFile = null, token = null) => {
  try {
    // Only pass file if it's a valid File instance
    const validFile = imageFile instanceof File ? imageFile : null;
    const formData = createFormData(programData, validFile, 'image');
    
    const response = await uploadFile(API_ENDPOINTS.PROGRAMS, formData, {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    });

    if (response.success) {
      return response.data || response;
    }

    throw new Error(response.message || 'Failed to create program');
  } catch (error) {
    throw error;
  }
};

/**
 * Update program (Admin only)
 * @param {string} id - Program ID
 * @param {object} programData - Updated program data
 * @param {File} imageFile - New hero image file (optional)
 * @param {string} token - Auth token
 * @returns {Promise<object>} - Updated program data
 */
export const updateProgram = async (id, programData, imageFile = null, token = null) => {
  try {
    // Only pass file if it's a valid File instance
    const validFile = imageFile instanceof File ? imageFile : null;
    const formData = createFormData(programData, validFile, 'image');
    
    const response = await uploadFile(API_ENDPOINTS.PROGRAMS_BY_ID(id), formData, {
      method: 'PUT',
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    });

    if (response.success) {
      return response.data || response;
    }

    throw new Error(response.message || 'Failed to update program');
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

    throw new Error(response.message || 'Failed to delete program');
  } catch (error) {
    throw error;
  }
};


