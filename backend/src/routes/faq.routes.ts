import { Router } from 'express';
import { getFAQs, createFAQ, updateFAQ, deleteFAQ } from '../controllers/faq.controller';
import { requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getFAQs);
router.post('/', requireAdmin, createFAQ);
router.put('/:id', requireAdmin, updateFAQ);
router.delete('/:id', requireAdmin, deleteFAQ);

export default router;
