import { Router } from 'express';
import { getGallery, saveMedia, deleteMedia, getUploadSignature } from '../controllers/gallery.controller';
import { requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getGallery);
router.post('/', requireAdmin, saveMedia);
router.delete('/:id', requireAdmin, deleteMedia);
router.get('/signature', requireAdmin, getUploadSignature);

export default router;
