import { Router } from 'express';
import {
    getAgents,
    getAgent,
    createAgent,
    updateAgent,
    deleteAgent,
} from '../controllers/ai-agent.controller';
import { requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getAgents);
router.get('/:idOrSlug', getAgent);
router.post('/', requireAdmin, createAgent);
router.put('/:id', requireAdmin, updateAgent);
router.delete('/:id', requireAdmin, deleteAgent);

export default router;
