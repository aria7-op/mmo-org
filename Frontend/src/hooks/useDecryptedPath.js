import { useParams, useLocation } from 'react-router-dom';
import { getOriginalPath } from '../utils/urlEncryption';

/**
 * Custom hook to get the current decrypted path
 * This allows components to know their actual path even when accessed via encrypted URLs
 */
export const useDecryptedPath = () => {
  const location = useLocation();
  const params = useParams();
  
  // If the current path is encrypted, decrypt it
  if (location.pathname.startsWith('/e/')) {
    const decryptedPath = getOriginalPath(location.pathname);
    
    // Extract parameters from the decrypted path
    const pathParts = decryptedPath.split('/');
    const decryptedParams = {};
    
    // Map parameters based on path structure
    if (pathParts.includes('projects') && pathParts.length > 2) {
      decryptedParams.slugOrId = pathParts[pathParts.length - 1];
    } else if (pathParts.includes('programs') && pathParts.length > 2) {
      decryptedParams.slug = pathParts[pathParts.length - 1];
    } else if (pathParts.includes('what-we-do') && pathParts.includes('focus-areas') && pathParts.length > 3) {
      decryptedParams.slug = pathParts[pathParts.length - 1];
    } else if (pathParts.includes('resources') && pathParts.length > 2) {
      const lastPart = pathParts[pathParts.length - 1];
      const secondLast = pathParts[pathParts.length - 2];
      
      if (secondLast === 'news-events') {
        decryptedParams.slug = lastPart;
      } else if (secondLast === 'success-stories') {
        decryptedParams.slugOrId = lastPart;
      } else if (secondLast === 'case-studies') {
        decryptedParams.id = lastPart;
      } else if (secondLast === 'certificates') {
        decryptedParams.slugOrId = lastPart;
      }
    } else if (pathParts.includes('about') && pathParts.length > 2) {
      const lastPart = pathParts[pathParts.length - 1];
      const secondLast = pathParts[pathParts.length - 2];
      
      if (secondLast === 'team') {
        decryptedParams.slugOrId = lastPart;
      } else if (secondLast === 'volunteers') {
        decryptedParams.slugOrId = lastPart;
      }
    } else if (pathParts.includes('competencies') && pathParts.length > 2) {
      decryptedParams.slugOrId = pathParts[pathParts.length - 1];
    } else if (pathParts.includes('gallery') && pathParts.length > 2) {
      decryptedParams.slug = pathParts[pathParts.length - 1];
    } else if (pathParts.includes('news') && pathParts.length > 2) {
      decryptedParams.slug = pathParts[pathParts.length - 1];
    } else if (pathParts.includes('events') && pathParts.length > 2) {
      decryptedParams.slug = pathParts[pathParts.length - 1];
    }
    
    return {
      path: decryptedPath,
      params: decryptedParams,
      isEncrypted: true
    };
  }
  
  // If not encrypted, return as-is
  return {
    path: location.pathname,
    params: params,
    isEncrypted: false
  };
};
