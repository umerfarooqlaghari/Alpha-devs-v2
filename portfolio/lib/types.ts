export interface ProjectImage {
    id: string;
    url: string;
    publicId: string | null;
    caption: string | null;
    order: number;
}

export interface ProjectMetric {
    id: string;
    value: string;
    label: string;
    order: number;
}

export interface ProjectTestimonial {
    id: string;
    quote: string;
    author: string;
    role: string | null;
    company: string | null;
    avatar: string | null;
}

export interface Project {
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

export interface CategoryCount {
    category: string;
    count: number;
}
