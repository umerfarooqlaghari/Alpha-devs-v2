'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    Plus, Pencil, Trash2, Star, StarOff, Loader2, X, Upload,
    ExternalLink, GripVertical, ImageIcon, Quote, TrendingUp, Link2
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

interface ProjectImage { id?: string; url: string; publicId?: string | null; caption?: string | null; order: number; }
interface ProjectMetric { id?: string; value: string; label: string; order: number; }
interface ProjectTestimonial {
    quote: string; author: string; role: string; company: string; avatar: string;
}

interface Project {
    id: string;
    title: string;
    slug: string;
    clientName: string;
    category: string;
    industry: string | null;
    summary: string;
    description: string;
    challenge: string | null;
    solution: string | null;
    outcome: string | null;
    heroImage: string | null;
    thumbnail: string | null;
    videoUrl: string | null;
    clientLogo: string | null;
    brandColor: string;
    liveUrl: string | null;
    caseStudyUrl: string | null;
    repoUrl: string | null;
    year: string | null;
    duration: string | null;
    teamSize: string | null;
    techStack: string[];
    services: string[];
    status: 'DRAFT' | 'PUBLISHED';
    featured: boolean;
    order: number;
    images: ProjectImage[];
    metrics: ProjectMetric[];
    testimonial: ProjectTestimonial | null;
}

const CATEGORIES = [
    'Web Development', 'Mobile App', 'AI & Automation', 'SaaS Platform',
    'E-Commerce', 'Data & Analytics', 'Branding & Design', 'Consultancy',
];

const emptyForm = {
    title: '', slug: '', clientName: '', category: 'Web Development', industry: '',
    summary: '', description: '', challenge: '', solution: '', outcome: '',
    heroImage: '', thumbnail: '', videoUrl: '',
    clientLogo: '', brandColor: '#AED6F1',
    liveUrl: '', caseStudyUrl: '', repoUrl: '',
    year: String(new Date().getFullYear()), duration: '', teamSize: '',
    techStack: [] as string[], services: [] as string[],
    status: 'PUBLISHED' as 'DRAFT' | 'PUBLISHED',
    featured: false, order: 0,
    images: [] as ProjectImage[],
    metrics: [] as ProjectMetric[],
    testimonial: { quote: '', author: '', role: '', company: '', avatar: '' } as ProjectTestimonial,
};

type FormState = typeof emptyForm;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const slugify = (v: string) =>
    v.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');

/* ------------------------------------------------------------------ */
/* Small shared inputs                                                */
/* ------------------------------------------------------------------ */

const labelCls = 'block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5';
const inputCls =
    'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 ' +
    'placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition';

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
    return (
        <div>
            <label className={labelCls}>{label}</label>
            {children}
            {hint && <p className="mt-1 text-[11px] text-gray-400">{hint}</p>}
        </div>
    );
}

function SectionCard({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
    return (
        <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
                <Icon className="h-4 w-4 text-indigo-600" />
                <h4 className="text-sm font-bold uppercase tracking-wide text-gray-800">{title}</h4>
            </div>
            {children}
        </section>
    );
}

/** Comma / Enter driven tag input. */
function TagInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder: string }) {
    const [draft, setDraft] = useState('');

    const commit = () => {
        const next = draft.split(',').map((t) => t.trim()).filter(Boolean);
        if (next.length) onChange(Array.from(new Set([...value, ...next])));
        setDraft('');
    };

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-2">
            {value.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-1.5">
                    {value.map((tag) => (
                        <span key={tag} className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700">
                            {tag}
                            <button type="button" onClick={() => onChange(value.filter((t) => t !== tag))} className="text-indigo-400 hover:text-indigo-700">
                                <X className="h-3 w-3" />
                            </button>
                        </span>
                    ))}
                </div>
            )}
            <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit(); }
                    if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1));
                }}
                onBlur={commit}
                placeholder={placeholder}
                className="w-full bg-transparent px-1 py-1 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
            />
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Manager                                                            */
/* ------------------------------------------------------------------ */

export default function PortfolioManager() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState<Project | null>(null);
    const [saving, setSaving] = useState(false);
    const [uploadingKey, setUploadingKey] = useState<string | null>(null);
    const [form, setForm] = useState<FormState>(emptyForm);
    const [slugTouched, setSlugTouched] = useState(false);

    const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
        setForm((prev) => ({ ...prev, [key]: value }));

    const fetchProjects = useCallback(async () => {
        try {
            const res = await fetch(`${API_URL}/api/portfolio?includeDrafts=true`);
            if (res.ok) setProjects(await res.json());
        } catch (error) {
            console.error('Failed to fetch projects:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => { fetchProjects(); }, [fetchProjects]);

    /* ---------------- Cloudinary upload (same flow as other managers) ------------- */

    const uploadFile = async (file: File, key: string): Promise<string | null> => {
        setUploadingKey(key);
        try {
            const sigRes = await fetch(`${API_URL}/api/gallery/signature?folder=alpha-devs-portfolio`);
            const { signature, timestamp, cloudName, apiKey } = await sigRes.json();

            const fd = new FormData();
            fd.append('file', file);
            fd.append('api_key', apiKey);
            fd.append('timestamp', timestamp.toString());
            fd.append('signature', signature);
            fd.append('folder', 'alpha-devs-portfolio');

            const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: fd });
            const data = await uploadRes.json();
            if (data.error) throw new Error(data.error.message);
            return data.secure_url as string;
        } catch (error) {
            console.error('Upload failed:', error);
            alert('Upload failed. Please try again.');
            return null;
        } finally {
            setUploadingKey(null);
        }
    };

    const handleSingleUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: 'heroImage' | 'thumbnail' | 'clientLogo') => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = await uploadFile(file, key);
        if (url) set(key, url);
        e.target.value = '';
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = await uploadFile(file, 'avatar');
        if (url) set('testimonial', { ...form.testimonial, avatar: url });
        e.target.value = '';
    };

    const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;

        const uploaded: ProjectImage[] = [];
        for (const file of files) {
            const url = await uploadFile(file, 'gallery');
            if (url) uploaded.push({ url, caption: '', order: form.images.length + uploaded.length });
        }
        if (uploaded.length) set('images', [...form.images, ...uploaded]);
        e.target.value = '';
    };

    /* ---------------- Modal ------------- */

    const openModal = (project?: Project) => {
        if (project) {
            setEditing(project);
            setSlugTouched(true);
            setForm({
                title: project.title,
                slug: project.slug,
                clientName: project.clientName,
                category: project.category,
                industry: project.industry || '',
                summary: project.summary,
                description: project.description,
                challenge: project.challenge || '',
                solution: project.solution || '',
                outcome: project.outcome || '',
                heroImage: project.heroImage || '',
                thumbnail: project.thumbnail || '',
                videoUrl: project.videoUrl || '',
                clientLogo: project.clientLogo || '',
                brandColor: project.brandColor || '#AED6F1',
                liveUrl: project.liveUrl || '',
                caseStudyUrl: project.caseStudyUrl || '',
                repoUrl: project.repoUrl || '',
                year: project.year || '',
                duration: project.duration || '',
                teamSize: project.teamSize || '',
                techStack: project.techStack || [],
                services: project.services || [],
                status: project.status,
                featured: project.featured,
                order: project.order,
                images: (project.images || []).map((img, i) => ({ ...img, order: i })),
                metrics: (project.metrics || []).map((m, i) => ({ ...m, order: i })),
                testimonial: project.testimonial
                    ? {
                        quote: project.testimonial.quote || '',
                        author: project.testimonial.author || '',
                        role: project.testimonial.role || '',
                        company: project.testimonial.company || '',
                        avatar: project.testimonial.avatar || '',
                    }
                    : { quote: '', author: '', role: '', company: '', avatar: '' },
            });
        } else {
            setEditing(null);
            setSlugTouched(false);
            setForm({ ...emptyForm, order: projects.length, images: [], metrics: [], techStack: [], services: [] });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => { setIsModalOpen(false); setEditing(null); };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.title.trim() || !form.clientName.trim()) {
            alert('Title and client name are required.');
            return;
        }

        setSaving(true);
        const payload = {
            ...form,
            slug: form.slug || slugify(form.title),
            images: form.images.map((img, i) => ({ ...img, order: i })),
            metrics: form.metrics.map((m, i) => ({ ...m, order: i })),
            testimonial: form.testimonial.quote.trim() && form.testimonial.author.trim() ? form.testimonial : null,
        };

        try {
            const res = await fetch(
                editing ? `${API_URL}/api/portfolio/${editing.id}` : `${API_URL}/api/portfolio`,
                {
                    method: editing ? 'PUT' : 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                }
            );
            if (!res.ok) throw new Error((await res.json())?.error || 'Save failed');
            await fetchProjects();
            closeModal();
        } catch (error) {
            console.error('Failed to save project:', error);
            alert(error instanceof Error ? error.message : 'Failed to save project');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (project: Project) => {
        if (!confirm(`Delete "${project.title}"? This also removes its gallery, metrics and testimonial.`)) return;
        try {
            await fetch(`${API_URL}/api/portfolio/${project.id}`, { method: 'DELETE' });
            fetchProjects();
        } catch (error) {
            console.error('Failed to delete project:', error);
        }
    };

    const toggleFeatured = async (project: Project) => {
        try {
            await fetch(`${API_URL}/api/portfolio/${project.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...project, featured: !project.featured }),
            });
            fetchProjects();
        } catch (error) {
            console.error('Failed to toggle featured:', error);
        }
    };

    const move = async (index: number, direction: -1 | 1) => {
        const next = [...projects];
        const target = index + direction;
        if (target < 0 || target >= next.length) return;
        [next[index], next[target]] = [next[target], next[index]];
        setProjects(next);
        try {
            await fetch(`${API_URL}/api/portfolio/reorder`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: next.map((p, i) => ({ id: p.id, order: i })) }),
            });
        } catch (error) {
            console.error('Failed to reorder:', error);
        }
    };

    /* ---------------- Render ------------- */

    const published = projects.filter((p) => p.status === 'PUBLISHED').length;
    const featured = projects.filter((p) => p.featured).length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Portfolio Projects</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        {projects.length} total · {published} published · {featured} featured
                    </p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
                >
                    <Plus className="h-4 w-4" /> Add Project
                </button>
            </div>

            {/* List */}
            {isLoading ? (
                <div className="flex justify-center py-24">
                    <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
                </div>
            ) : projects.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-gray-200 py-24 text-center">
                    <ImageIcon className="h-10 w-10 text-gray-300" />
                    <div>
                        <p className="font-bold text-gray-700">No projects yet</p>
                        <p className="text-sm text-gray-500">Add your first client project to populate the portfolio site.</p>
                    </div>
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                    {projects.map((project, index) => (
                        <div
                            key={project.id}
                            className="flex items-center gap-4 border-b border-gray-100 p-4 last:border-b-0 hover:bg-gray-50"
                        >
                            {/* Reorder */}
                            <div className="flex flex-col text-gray-300">
                                <button onClick={() => move(index, -1)} disabled={index === 0} className="hover:text-indigo-600 disabled:opacity-30" aria-label="Move up">▲</button>
                                <button onClick={() => move(index, 1)} disabled={index === projects.length - 1} className="hover:text-indigo-600 disabled:opacity-30" aria-label="Move down">▼</button>
                            </div>

                            <GripVertical className="hidden h-4 w-4 text-gray-200 sm:block" />

                            {/* Thumb */}
                            <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                {(project.thumbnail || project.heroImage) ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={project.thumbnail || project.heroImage || ''} alt={project.title} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center text-gray-300"><ImageIcon className="h-5 w-5" /></div>
                                )}
                            </div>

                            {/* Info */}
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <p className="truncate font-bold text-gray-900">{project.title}</p>
                                    {project.status === 'DRAFT' && (
                                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-700">Draft</span>
                                    )}
                                </div>
                                <p className="truncate text-sm text-gray-500">
                                    {project.clientName} · {project.category}{project.year ? ` · ${project.year}` : ''}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-1">
                                    {project.metrics?.length > 0 && (
                                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">{project.metrics.length} metrics</span>
                                    )}
                                    {project.images?.length > 0 && (
                                        <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">{project.images.length} images</span>
                                    )}
                                    {project.testimonial && (
                                        <span className="rounded bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700">testimonial</span>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex shrink-0 items-center gap-1">
                                <button onClick={() => toggleFeatured(project)} title={project.featured ? 'Unfeature' : 'Feature'}
                                    className={`rounded-lg p-2 transition-colors ${project.featured ? 'text-amber-500 hover:bg-amber-50' : 'text-gray-300 hover:bg-gray-100 hover:text-gray-500'}`}>
                                    {project.featured ? <Star className="h-4 w-4 fill-current" /> : <StarOff className="h-4 w-4" />}
                                </button>
                                {project.liveUrl && (
                                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" title="Open live site"
                                        className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700">
                                        <ExternalLink className="h-4 w-4" />
                                    </a>
                                )}
                                <button onClick={() => openModal(project)} className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600">
                                    <Pencil className="h-4 w-4" />
                                </button>
                                <button onClick={() => handleDelete(project)} className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm sm:p-8">
                    <form onSubmit={handleSubmit} className="my-4 w-full max-w-4xl rounded-3xl bg-gray-50 shadow-2xl">
                        {/* Modal header */}
                        <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-3xl border-b border-gray-200 bg-white px-6 py-4">
                            <h3 className="text-lg font-bold text-gray-900">{editing ? 'Edit Project' : 'New Project'}</h3>
                            <button type="button" onClick={closeModal} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-5 p-6">
                            {/* Basics */}
                            <SectionCard title="Basics" icon={Pencil}>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Project title *">
                                        <input required value={form.title} className={inputCls} placeholder="Visa Agency Platform"
                                            onChange={(e) => {
                                                set('title', e.target.value);
                                                if (!slugTouched) set('slug', slugify(e.target.value));
                                            }} />
                                    </Field>
                                    <Field label="Client name *">
                                        <input required value={form.clientName} onChange={(e) => set('clientName', e.target.value)} className={inputCls} placeholder="Propellus" />
                                    </Field>
                                    <Field label="URL slug" hint="Used at /work/your-slug">
                                        <input value={form.slug} className={inputCls} placeholder="visa-agency-platform"
                                            onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)); }} />
                                    </Field>
                                    <Field label="Category">
                                        <select value={form.category} onChange={(e) => set('category', e.target.value)} className={inputCls}>
                                            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </Field>
                                    <Field label="Industry">
                                        <input value={form.industry} onChange={(e) => set('industry', e.target.value)} className={inputCls} placeholder="Travel & Immigration" />
                                    </Field>
                                    <Field label="Year">
                                        <input value={form.year} onChange={(e) => set('year', e.target.value)} className={inputCls} placeholder="2026" />
                                    </Field>
                                    <Field label="Duration">
                                        <input value={form.duration} onChange={(e) => set('duration', e.target.value)} className={inputCls} placeholder="4 months" />
                                    </Field>
                                    <Field label="Team size">
                                        <input value={form.teamSize} onChange={(e) => set('teamSize', e.target.value)} className={inputCls} placeholder="6 engineers" />
                                    </Field>
                                </div>
                            </SectionCard>

                            {/* Copy */}
                            <SectionCard title="Story" icon={Quote}>
                                <div className="space-y-4">
                                    <Field label="Card summary *" hint="One or two lines — shown on project cards.">
                                        <textarea required rows={2} value={form.summary} onChange={(e) => set('summary', e.target.value)} className={inputCls}
                                            placeholder="A white-label visa platform that cut agency processing time by half." />
                                    </Field>
                                    <Field label="Overview *" hint="The opening paragraphs of the case study.">
                                        <textarea required rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} className={inputCls} />
                                    </Field>
                                    <div className="grid gap-4 sm:grid-cols-3">
                                        <Field label="Challenge">
                                            <textarea rows={4} value={form.challenge} onChange={(e) => set('challenge', e.target.value)} className={inputCls} />
                                        </Field>
                                        <Field label="Solution">
                                            <textarea rows={4} value={form.solution} onChange={(e) => set('solution', e.target.value)} className={inputCls} />
                                        </Field>
                                        <Field label="Outcome">
                                            <textarea rows={4} value={form.outcome} onChange={(e) => set('outcome', e.target.value)} className={inputCls} />
                                        </Field>
                                    </div>
                                </div>
                            </SectionCard>

                            {/* Media + brand */}
                            <SectionCard title="Media & client brand" icon={ImageIcon}>
                                <div className="grid gap-4 sm:grid-cols-3">
                                    {([
                                        ['heroImage', 'Hero image', '16:9 — case study header'],
                                        ['thumbnail', 'Card thumbnail', '4:3 — grid card'],
                                        ['clientLogo', 'Client logo', 'PNG/SVG on transparent'],
                                    ] as const).map(([key, label, hint]) => (
                                        <Field key={key} label={label} hint={hint}>
                                            <div className="space-y-2">
                                                <div className={`relative flex h-28 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-gray-200 ${key === 'clientLogo' ? 'bg-gray-900' : 'bg-gray-50'}`}>
                                                    {form[key] ? (
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img src={form[key]} alt={label} className={key === 'clientLogo' ? 'max-h-20 max-w-[80%] object-contain' : 'h-full w-full object-cover'} />
                                                    ) : uploadingKey === key ? (
                                                        <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
                                                    ) : (
                                                        <Upload className="h-5 w-5 text-gray-300" />
                                                    )}
                                                </div>
                                                <div className="flex gap-2">
                                                    <label className="flex-1 cursor-pointer rounded-lg bg-gray-100 px-3 py-1.5 text-center text-xs font-semibold text-gray-700 hover:bg-gray-200">
                                                        Upload
                                                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSingleUpload(e, key)} />
                                                    </label>
                                                    {form[key] && (
                                                        <button type="button" onClick={() => set(key, '')} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100">
                                                            Clear
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </Field>
                                    ))}
                                </div>

                                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                    <Field label="Brand accent colour" hint="Tints the project card glow on the portfolio site.">
                                        <div className="flex items-center gap-2">
                                            <input type="color" value={form.brandColor} onChange={(e) => set('brandColor', e.target.value)}
                                                className="h-10 w-14 cursor-pointer rounded-lg border border-gray-200 bg-white p-1" />
                                            <input value={form.brandColor} onChange={(e) => set('brandColor', e.target.value)} className={inputCls} />
                                        </div>
                                    </Field>
                                    <Field label="Video URL" hint="Optional MP4 / Cloudinary video for the hero.">
                                        <input value={form.videoUrl} onChange={(e) => set('videoUrl', e.target.value)} className={inputCls} placeholder="https://…" />
                                    </Field>
                                </div>
                            </SectionCard>

                            {/* Gallery */}
                            <SectionCard title="Gallery" icon={ImageIcon}>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    {form.images.map((img, i) => (
                                        <div key={`${img.url}-${i}`} className="group relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={img.url} alt={img.caption || `Image ${i + 1}`} className="h-24 w-full object-cover" />
                                            <input
                                                value={img.caption || ''}
                                                onChange={(e) => {
                                                    const next = [...form.images];
                                                    next[i] = { ...next[i], caption: e.target.value };
                                                    set('images', next);
                                                }}
                                                placeholder="Caption"
                                                className="w-full border-t border-gray-200 px-2 py-1 text-[11px] text-gray-700 focus:outline-none"
                                            />
                                            <button type="button" onClick={() => set('images', form.images.filter((_, idx) => idx !== i))}
                                                className="absolute right-1 top-1 rounded-md bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100">
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    ))}
                                    <label className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-200 text-gray-400 hover:border-indigo-300 hover:text-indigo-500">
                                        {uploadingKey === 'gallery' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                                        <span className="text-[11px] font-semibold">Add images</span>
                                        <input type="file" accept="image/*" multiple className="hidden" onChange={handleGalleryUpload} />
                                    </label>
                                </div>
                            </SectionCard>

                            {/* Metrics */}
                            <SectionCard title="Results" icon={TrendingUp}>
                                <div className="space-y-2">
                                    {form.metrics.map((metric, i) => (
                                        <div key={i} className="flex gap-2">
                                            <input value={metric.value} placeholder="+240%" className={`${inputCls} w-32`}
                                                onChange={(e) => {
                                                    const next = [...form.metrics];
                                                    next[i] = { ...next[i], value: e.target.value };
                                                    set('metrics', next);
                                                }} />
                                            <input value={metric.label} placeholder="Increase in qualified leads" className={inputCls}
                                                onChange={(e) => {
                                                    const next = [...form.metrics];
                                                    next[i] = { ...next[i], label: e.target.value };
                                                    set('metrics', next);
                                                }} />
                                            <button type="button" onClick={() => set('metrics', form.metrics.filter((_, idx) => idx !== i))}
                                                className="rounded-lg px-3 text-gray-400 hover:bg-red-50 hover:text-red-600">
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ))}
                                    <button type="button" onClick={() => set('metrics', [...form.metrics, { value: '', label: '', order: form.metrics.length }])}
                                        className="flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-xs font-semibold text-gray-500 hover:border-indigo-300 hover:text-indigo-600">
                                        <Plus className="h-3.5 w-3.5" /> Add metric
                                    </button>
                                </div>
                            </SectionCard>

                            {/* Stack + services */}
                            <SectionCard title="Stack & services" icon={GripVertical}>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Tech stack" hint="Type and press Enter or comma.">
                                        <TagInput value={form.techStack} onChange={(v) => set('techStack', v)} placeholder="Next.js, Postgres, AWS…" />
                                    </Field>
                                    <Field label="Services delivered" hint="Type and press Enter or comma.">
                                        <TagInput value={form.services} onChange={(v) => set('services', v)} placeholder="UI/UX, Backend, DevOps…" />
                                    </Field>
                                </div>
                            </SectionCard>

                            {/* Links */}
                            <SectionCard title="Links" icon={Link2}>
                                <div className="grid gap-4 sm:grid-cols-3">
                                    <Field label="Live site"><input value={form.liveUrl} onChange={(e) => set('liveUrl', e.target.value)} className={inputCls} placeholder="https://client.com" /></Field>
                                    <Field label="External case study"><input value={form.caseStudyUrl} onChange={(e) => set('caseStudyUrl', e.target.value)} className={inputCls} placeholder="https://…" /></Field>
                                    <Field label="Repository"><input value={form.repoUrl} onChange={(e) => set('repoUrl', e.target.value)} className={inputCls} placeholder="https://github.com/…" /></Field>
                                </div>
                            </SectionCard>

                            {/* Testimonial */}
                            <SectionCard title="Client testimonial" icon={Quote}>
                                <div className="space-y-4">
                                    <Field label="Quote" hint="Leave blank to skip the testimonial for this project.">
                                        <textarea rows={3} value={form.testimonial.quote} className={inputCls}
                                            onChange={(e) => set('testimonial', { ...form.testimonial, quote: e.target.value })}
                                            placeholder="Alpha Devs shipped in half the time we budgeted." />
                                    </Field>
                                    <div className="grid gap-4 sm:grid-cols-4">
                                        <Field label="Author">
                                            <input value={form.testimonial.author} className={inputCls} placeholder="Jane Cooper"
                                                onChange={(e) => set('testimonial', { ...form.testimonial, author: e.target.value })} />
                                        </Field>
                                        <Field label="Role">
                                            <input value={form.testimonial.role} className={inputCls} placeholder="Head of Product"
                                                onChange={(e) => set('testimonial', { ...form.testimonial, role: e.target.value })} />
                                        </Field>
                                        <Field label="Company">
                                            <input value={form.testimonial.company} className={inputCls} placeholder="Propellus"
                                                onChange={(e) => set('testimonial', { ...form.testimonial, company: e.target.value })} />
                                        </Field>
                                        <Field label="Avatar">
                                            <div className="flex items-center gap-2">
                                                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gray-100">
                                                    {form.testimonial.avatar ? (
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img src={form.testimonial.avatar} alt="" className="h-full w-full object-cover" />
                                                    ) : uploadingKey === 'avatar' ? (
                                                        <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-3 w-3 animate-spin text-indigo-500" /></div>
                                                    ) : null}
                                                </div>
                                                <label className="cursor-pointer rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-200">
                                                    Upload
                                                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                                                </label>
                                            </div>
                                        </Field>
                                    </div>
                                </div>
                            </SectionCard>

                            {/* Publishing */}
                            <SectionCard title="Publishing" icon={Star}>
                                <div className="flex flex-wrap items-end gap-6">
                                    <Field label="Status">
                                        <select value={form.status} onChange={(e) => set('status', e.target.value as 'DRAFT' | 'PUBLISHED')} className={inputCls}>
                                            <option value="PUBLISHED">Published</option>
                                            <option value="DRAFT">Draft (hidden)</option>
                                        </select>
                                    </Field>
                                    <Field label="Sort order">
                                        <input type="number" value={form.order} onChange={(e) => set('order', Number(e.target.value))} className={`${inputCls} w-28`} />
                                    </Field>
                                    <label className="flex cursor-pointer items-center gap-2 pb-2">
                                        <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)}
                                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                                        <span className="text-sm font-semibold text-gray-700">Feature on homepage</span>
                                    </label>
                                </div>
                            </SectionCard>
                        </div>

                        {/* Modal footer */}
                        <div className="sticky bottom-0 flex justify-end gap-3 rounded-b-3xl border-t border-gray-200 bg-white px-6 py-4">
                            <button type="button" onClick={closeModal} className="rounded-lg px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100">
                                Cancel
                            </button>
                            <button type="submit" disabled={saving || !!uploadingKey}
                                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
                                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                                {editing ? 'Save changes' : 'Create project'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
