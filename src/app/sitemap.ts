import { MetadataRoute } from 'next';
import { getBlogs } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://skyrenewable.in';

  const pages = [
    '',
    '/about-us',
    '/services',
    '/services/residential-solar',
    '/services/commercial-solar',
    '/services/industrial-solar',
    '/services/rooftop-installation',
    '/services/battery-storage',
    '/services/solar-maintenance',
    '/complete-electrical-solutions',
    '/net-metering-assistance',
    '/solar-panel-cleaning-solutions',
    '/projects',
    '/government-solar-subsidy',
    '/apply-now',
    '/solar-calculator',
    '/blog',
    '/contact-us',
    '/connect',
    '/qr',
    '/privacy-policy',
    '/terms-and-conditions',
    '/solar-company-in-balod',
    '/solar-company-in-durg',
    '/solar-company-in-rajnandgaon',
    '/solar-company-in-raipur',
    '/solar-company-in-dhamtari',
    '/solar-company-in-kanker',
    '/solar-company-in-bemetara',
    '/solar-company-in-korba',
  ];

  const staticEntries: MetadataRoute.Sitemap = pages.map((page) => ({
    url: `${baseUrl}${page}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: page === '' ? 1 : 0.8,
  }));

  try {
    const publishedBlogs = await getBlogs(true);
    const blogEntries: MetadataRoute.Sitemap = publishedBlogs.map((blog) => ({
      url: `${baseUrl}/blog/${blog.slug}`,
      lastModified: new Date(blog.createdAt),
      changeFrequency: 'monthly',
      priority: 0.7,
    }));
    return [...staticEntries, ...blogEntries];
  } catch {
    return staticEntries;
  }
}
