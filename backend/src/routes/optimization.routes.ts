import { Router } from 'express';
import {
    getOptimizations,
    getOptimizationByPath,
    upsertOptimization,
    deleteOptimization
} from '../controllers/optimization.controller';
import { requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getOptimizations);
router.get('/path', getOptimizationByPath);
router.post('/', requireAdmin, upsertOptimization);
router.delete('/:id', requireAdmin, deleteOptimization);

export default router;
