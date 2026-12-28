import { Router } from 'express';
import { getServices, getService, createService, updateService, deleteService } from '../controllers/service.controller';
import { requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getServices);
router.get('/:idOrSlug', getService);
router.post('/', requireAdmin, createService);
router.put('/:id', requireAdmin, updateService);
router.delete('/:id', requireAdmin, deleteService);

export default router;
