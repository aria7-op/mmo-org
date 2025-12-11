import express from "express";
import {getAllArticle, getPublishedArticles, postArticle, findArticleOrSearch, updateArticle, updateArticleStatus, deletearticles, uploadArticleImage, handleArticleUploadError, incrementArticleView, incrementArticleLike, incrementArticleShare} from '../controllers/articlesController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireAdminForWrite, validateContentCreation } from '../middleware/attackProtection.js';

const router = express.Router();

router.get('/', getAllArticle);
router.get('/published', getPublishedArticles);
// SECURITY: Require admin role AND validate content for write operations
// validateContentCreation is commented out in development
router.post('/', requireAuth, requireAdminForWrite, uploadArticleImage, handleArticleUploadError, postArticle);
router.get('/:param', findArticleOrSearch);
router.put('/:id', requireAuth, requireAdminForWrite, uploadArticleImage, handleArticleUploadError, updateArticle);
router.patch('/:id/status', requireAuth, requireAdminForWrite, updateArticleStatus);
router.delete('/:id', requireAuth, requireAdminForWrite, deletearticles);
router.post('/:id/view', incrementArticleView);
router.post('/:id/like', incrementArticleLike);
router.post('/:id/share', incrementArticleShare);

export default router;