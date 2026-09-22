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

const router = Router();

// Static segments must be declared before the :slug catch-all.
router.get('/', getProjects);
router.get('/categories', getCategories);
router.get('/:slug', getProjectBySlug);

router.post('/', createProject);
router.patch('/reorder', reorderProjects);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);

export default router;
