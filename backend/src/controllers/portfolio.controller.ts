import { Request, Response } from 'express';
import prisma from '../lib/prisma';

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const includeAll = {
    images: { orderBy: { order: 'asc' as const } },
    metrics: { orderBy: { order: 'asc' as const } },
    testimonial: true,
};

const slugify = (value: string) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');

/** Ensure the slug is unique, appending -2, -3 ... when needed. */
const uniqueSlug = async (desired: string, ignoreId?: string) => {
    const base = slugify(desired) || 'project';
    let candidate = base;
    let suffix = 1;

    // eslint-disable-next-line no-constant-condition
    while (true) {
        const existing = await prisma.portfolioProject.findUnique({
            where: { slug: candidate },
            select: { id: true },
        });
        if (!existing || existing.id === ignoreId) return candidate;
        suffix += 1;
        candidate = `${base}-${suffix}`;
    }
};

const toStringArray = (value: unknown): string[] => {
    if (Array.isArray(value)) {
        return value.map((v) => String(v).trim()).filter(Boolean);
    }
    if (typeof value === 'string') {
        return value.split(',').map((v) => v.trim()).filter(Boolean);
    }
    return [];
};

type NestedRow = Record<string, unknown>;

/** Build the scalar payload shared by create and update. */
const buildScalarData = (body: NestedRow) => ({
    title: String(body.title ?? '').trim(),
    clientName: String(body.clientName ?? '').trim(),
    category: String(body.category ?? 'Web Development').trim(),
    industry: (body.industry as string) || null,
    summary: String(body.summary ?? '').trim(),
    description: String(body.description ?? '').trim(),
    challenge: (body.challenge as string) || null,
    solution: (body.solution as string) || null,
    outcome: (body.outcome as string) || null,
    heroImage: (body.heroImage as string) || null,
    heroImageId: (body.heroImageId as string) || null,
    thumbnail: (body.thumbnail as string) || null,
    thumbnailId: (body.thumbnailId as string) || null,
    videoUrl: (body.videoUrl as string) || null,
    clientLogo: (body.clientLogo as string) || null,
    clientLogoId: (body.clientLogoId as string) || null,
    brandColor: String(body.brandColor || '#AED6F1'),
    liveUrl: (body.liveUrl as string) || null,
    caseStudyUrl: (body.caseStudyUrl as string) || null,
    repoUrl: (body.repoUrl as string) || null,
    year: (body.year as string) || null,
    duration: (body.duration as string) || null,
    teamSize: (body.teamSize as string) || null,
    techStack: toStringArray(body.techStack),
    services: toStringArray(body.services),
    status: body.status === 'DRAFT' ? ('DRAFT' as const) : ('PUBLISHED' as const),
    featured: Boolean(body.featured),
    order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
});

const buildImages = (body: NestedRow) =>
    (Array.isArray(body.images) ? body.images : [])
        .map((img: NestedRow, index: number) => ({
            url: String(img?.url ?? '').trim(),
            publicId: (img?.publicId as string) || null,
            caption: (img?.caption as string) || null,
            order: Number.isFinite(Number(img?.order)) ? Number(img.order) : index,
        }))
        .filter((img) => img.url);

const buildMetrics = (body: NestedRow) =>
    (Array.isArray(body.metrics) ? body.metrics : [])
        .map((metric: NestedRow, index: number) => ({
            value: String(metric?.value ?? '').trim(),
            label: String(metric?.label ?? '').trim(),
            order: Number.isFinite(Number(metric?.order)) ? Number(metric.order) : index,
        }))
        .filter((metric) => metric.value && metric.label);

const buildTestimonial = (body: NestedRow) => {
    const t = body.testimonial as NestedRow | null | undefined;
    if (!t || !String(t.quote ?? '').trim() || !String(t.author ?? '').trim()) return null;
    return {
        quote: String(t.quote).trim(),
        author: String(t.author).trim(),
        role: (t.role as string) || null,
        company: (t.company as string) || null,
        avatar: (t.avatar as string) || null,
        avatarId: (t.avatarId as string) || null,
    };
};

/* ------------------------------------------------------------------ */
/* Read                                                               */
/* ------------------------------------------------------------------ */

/**
 * GET /api/portfolio
 * Query: ?featured=true  ?category=AI  ?status=DRAFT  ?limit=6  ?includeDrafts=true
 */
export const getProjects = async (req: Request, res: Response) => {
    try {
        const { featured, category, status, limit, includeDrafts } = req.query;

        const where: Record<string, unknown> = {};

        // Public consumers only ever see PUBLISHED unless explicitly asked.
        if (status === 'DRAFT' || status === 'PUBLISHED') {
            where.status = status;
        } else if (includeDrafts !== 'true') {
            where.status = 'PUBLISHED';
        }

        if (featured === 'true') where.featured = true;
        if (category && category !== 'All') where.category = category;

        const take = Number(limit);

        const projects = await prisma.portfolioProject.findMany({
            where,
            include: includeAll,
            orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
            ...(Number.isFinite(take) && take > 0 ? { take } : {}),
        });

        res.json(projects);
    } catch (error) {
        console.error('Error fetching portfolio projects:', error);
        res.status(500).json({ error: 'Failed to fetch portfolio projects' });
    }
};

/** GET /api/portfolio/categories — distinct categories with counts (published only). */
export const getCategories = async (_req: Request, res: Response) => {
    try {
        const grouped = await prisma.portfolioProject.groupBy({
            by: ['category'],
            where: { status: 'PUBLISHED' },
            _count: { category: true },
        });

        res.json(
            (grouped as Array<{ category: string; _count: { category: number } }>)
                .map((row) => ({ category: row.category, count: row._count.category }))
                .sort((a, b) => b.count - a.count)
        );
    } catch (error) {
        console.error('Error fetching portfolio categories:', error);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
};

/** GET /api/portfolio/:slug — single project by slug (falls back to id). */
export const getProjectBySlug = async (req: Request, res: Response) => {
    try {
        const slug = req.params.slug as string;

        const project = await prisma.portfolioProject.findFirst({
            where: { OR: [{ slug }, { id: slug }] },
            include: includeAll,
        });

        if (!project) {
            res.status(404).json({ error: 'Project not found' });
            return;
        }

        res.json(project);
    } catch (error) {
        console.error('Error fetching portfolio project:', error);
        res.status(500).json({ error: 'Failed to fetch project' });
    }
};

/* ------------------------------------------------------------------ */
/* Write                                                              */
/* ------------------------------------------------------------------ */

/** POST /api/portfolio */
export const createProject = async (req: Request, res: Response) => {
    try {
        const body = req.body as NestedRow;
        const scalars = buildScalarData(body);

        if (!scalars.title || !scalars.clientName) {
            res.status(400).json({ error: 'title and clientName are required' });
            return;
        }

        const slug = await uniqueSlug(String(body.slug || scalars.title));
        const testimonial = buildTestimonial(body);

        const project = await prisma.portfolioProject.create({
            data: {
                ...scalars,
                slug,
                images: { create: buildImages(body) },
                metrics: { create: buildMetrics(body) },
                ...(testimonial ? { testimonial: { create: testimonial } } : {}),
            },
            include: includeAll,
        });

        res.status(201).json(project);
    } catch (error) {
        console.error('Error creating portfolio project:', error);
        res.status(500).json({ error: 'Failed to create project' });
    }
};

/** PUT /api/portfolio/:id — full replace, including nested rows. */
export const updateProject = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const body = req.body as NestedRow;

        const existing = await prisma.portfolioProject.findUnique({ where: { id } });
        if (!existing) {
            res.status(404).json({ error: 'Project not found' });
            return;
        }

        const scalars = buildScalarData(body);
        const slug = await uniqueSlug(String(body.slug || scalars.title), id);
        const testimonial = buildTestimonial(body);

        // Nested rows are replaced wholesale so the admin form is the source of truth.
        const project = await prisma.$transaction(async (tx) => {
            await tx.projectImage.deleteMany({ where: { projectId: id } });
            await tx.projectMetric.deleteMany({ where: { projectId: id } });
            await tx.projectTestimonial.deleteMany({ where: { projectId: id } });

            return tx.portfolioProject.update({
                where: { id },
                data: {
                    ...scalars,
                    slug,
                    images: { create: buildImages(body) },
                    metrics: { create: buildMetrics(body) },
                    ...(testimonial ? { testimonial: { create: testimonial } } : {}),
                },
                include: includeAll,
            });
        });

        res.json(project);
    } catch (error) {
        console.error('Error updating portfolio project:', error);
        res.status(500).json({ error: 'Failed to update project' });
    }
};

/** PATCH /api/portfolio/reorder — body: { items: [{ id, order }] } */
export const reorderProjects = async (req: Request, res: Response) => {
    try {
        const items = Array.isArray(req.body?.items) ? req.body.items : [];

        await prisma.$transaction(
            items
                .filter((item: NestedRow) => item?.id)
                .map((item: NestedRow) =>
                    prisma.portfolioProject.update({
                        where: { id: String(item.id) },
                        data: { order: Number(item.order) || 0 },
                    })
                )
        );

        res.json({ message: 'Order updated' });
    } catch (error) {
        console.error('Error reordering portfolio projects:', error);
        res.status(500).json({ error: 'Failed to reorder projects' });
    }
};

/** DELETE /api/portfolio/:id */
export const deleteProject = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        await prisma.portfolioProject.delete({ where: { id } });
        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        console.error('Error deleting portfolio project:', error);
        res.status(500).json({ error: 'Failed to delete project' });
    }
};
