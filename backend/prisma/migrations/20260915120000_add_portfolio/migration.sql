-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateTable
CREATE TABLE "portfolio_projects" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'Web Development',
    "industry" TEXT,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "challenge" TEXT,
    "solution" TEXT,
    "outcome" TEXT,
    "heroImage" TEXT,
    "heroImageId" TEXT,
    "thumbnail" TEXT,
    "thumbnailId" TEXT,
    "videoUrl" TEXT,
    "clientLogo" TEXT,
    "clientLogoId" TEXT,
    "brandColor" TEXT NOT NULL DEFAULT '#AED6F1',
    "liveUrl" TEXT,
    "caseStudyUrl" TEXT,
    "repoUrl" TEXT,
    "year" TEXT,
    "duration" TEXT,
    "teamSize" TEXT,
    "techStack" TEXT[],
    "services" TEXT[],
    "status" "ProjectStatus" NOT NULL DEFAULT 'PUBLISHED',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "portfolio_projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_images" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "publicId" TEXT,
    "caption" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "project_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_metrics" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "project_metrics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_testimonials" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "role" TEXT,
    "company" TEXT,
    "avatar" TEXT,
    "avatarId" TEXT,

    CONSTRAINT "project_testimonials_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_projects_slug_key" ON "portfolio_projects"("slug");
CREATE INDEX "portfolio_projects_status_idx" ON "portfolio_projects"("status");
CREATE INDEX "portfolio_projects_featured_idx" ON "portfolio_projects"("featured");
CREATE INDEX "project_images_projectId_idx" ON "project_images"("projectId");
CREATE INDEX "project_metrics_projectId_idx" ON "project_metrics"("projectId");
CREATE UNIQUE INDEX "project_testimonials_projectId_key" ON "project_testimonials"("projectId");

-- AddForeignKey
ALTER TABLE "project_images" ADD CONSTRAINT "project_images_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "portfolio_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "project_metrics" ADD CONSTRAINT "project_metrics_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "portfolio_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "project_testimonials" ADD CONSTRAINT "project_testimonials_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "portfolio_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
