import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getBlogBySlug } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);

  if (!post) {
    return { title: 'Article Not Found' };
  }

  return {
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt,
      type: 'article',
      publishedTime: post.createdAt,
      authors: [post.author],
      images: [{ url: post.coverImage }],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);

  if (!post) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage,
    datePublished: post.createdAt,
    author: {
      '@type': 'Person',
      name: post.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Sky Renewable',
    },
  };

  return (
    <main className="min-h-screen bg-white pt-32 pb-24 px-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="max-w-3xl mx-auto space-y-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB] hover:underline"
        >
          <ArrowLeft className="size-4" /> Back to All Blogs
        </Link>

        <div className="space-y-4">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-[#2563EB] bg-[#EEF7FF] px-3 py-1 rounded-full">
            {post.category}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-[#14213D] leading-tight">
            {post.title}
          </h1>
          <div className="flex flex-wrap gap-6 text-xs text-[#64748B] font-semibold">
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3.5" /> {post.date}
            </span>
            <span className="flex items-center gap-1.5">
              <User className="size-3.5" /> {post.author}
            </span>
          </div>
        </div>

        <div className="relative aspect-video rounded-3xl overflow-hidden shadow-lg bg-[#F8FAFC]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-5 text-[#334155] text-base md:text-lg leading-relaxed whitespace-pre-line">
          {post.content}
        </div>

        <div className="bg-[#F0F7FF] border border-[#DCE7F5] rounded-3xl p-6 md:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#14213D]">
              Ready to Apply for Solar Subsidy?
            </h3>
            <p className="text-sm text-[#475569]">
              Submit your 2-step application online and get expert guidance.
            </p>
          </div>
          <Button asChild className="rounded-full px-8">
            <Link href="/apply-now">Apply Now</Link>
          </Button>
        </div>
      </article>
    </main>
  );
}
