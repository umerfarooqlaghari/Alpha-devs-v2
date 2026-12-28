import { Router } from 'express';
import { getBlogPosts, getBlogPostBySlug, createBlogPost, updateBlogPost, deleteBlogPost } from '../controllers/blog.controller';
import { requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getBlogPosts);
router.get('/:slug', getBlogPostBySlug);
router.post('/', requireAdmin, createBlogPost);
router.put('/:id', requireAdmin, updateBlogPost);
router.delete('/:id', requireAdmin, deleteBlogPost);

export default router;
