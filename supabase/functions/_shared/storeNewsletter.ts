export function newsletterInput(value: any) {
  const name = typeof value?.name === 'string' ? value.name.trim() : '';
  const email = typeof value?.email === 'string' ? value.email.trim().toLowerCase() : '';
  const slug = typeof value?.slug === 'string' ? value.slug.trim() : '';
  if (value?.consent !== true || name.length < 2 || name.length > 100 || email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  return { name, email, slug, honeypot: !!value?.website };
}
export const NEWSLETTER_HOURLY_LIMIT = 5;