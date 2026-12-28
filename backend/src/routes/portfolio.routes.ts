import { Router } from 'express';
import {
    getProjects,
    getCategories,
    getProjectBySlug,
    createProject,
    updateProject,
    reorderProjects,
    deleteProject
} from '../controllers/portfolio.controller';
import { requireAdmin } from '../middleware/auth.middleware';

const router = Router();

// Static segments must be declared before the :slug catch-all.
router.get('/', getProjects);
router.get('/categories', getCategories);
router.get('/:slug', getProjectBySlug);

router.post('/', requireAdmin, createProject);
router.patch('/reorder', requireAdmin, reorderProjects);
router.put('/:id', requireAdmin, updateProject);
router.delete('/:id', requireAdmin, deleteProject);

export default router;
