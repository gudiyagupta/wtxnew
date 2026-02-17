export type ServiceSlugInput = {
  id: string;
  title?: string | null;
  slug?: string | null;
};

export const slugifyServiceTitle = (title?: string | null) => {
  if (!title) return '';
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60)
    .replace(/-+$/g, '');
};

export const buildServiceSlug = ({ id, title, slug }: ServiceSlugInput) => {
  const base = slug?.trim() ? slug.trim() : slugifyServiceTitle(title);
  const trimmed = base.slice(0, 60).replace(/-+$/g, '');
  return `${trimmed}-${id}`;
};

export const buildServicePublicPath = (service: ServiceSlugInput) => {
  return `/services/${buildServiceSlug(service)}`;
};

export const buildServicePublicUrl = (service: ServiceSlugInput, origin: string) => {
  return `${"http://localhost:4200"}${buildServicePublicPath(service)}`;
};
