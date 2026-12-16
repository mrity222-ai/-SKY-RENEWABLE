import type { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getBlogs } from '@/lib/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Solar Energy Blog & Subsidy Guides',
  description:
    'Read the latest articles on PM Surya Ghar solar subsidy, rooftop solar installation, panel maintenance, and clean energy savings in Chhattisgarh.',
  alternates: {
    canonical: '/blog',
  },
};

export default async function BlogPage() {
  const posts = await getBlogs(true);

  return (
    <div className="bg-white">
      <section className="pt-36 pb-20 md:pt-44 md:pb-28 bg-[#14213D] text-white text-center">
        <div className="container mx-auto px-4 space-y-5">
          <span className="inline-block bg-[#048037] text-white px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.22em]">
            Solar Knowledge Hub
          </span>
          <h1 className="text-[30px] md:text-[44px] lg:text-[52px] font-bold font-headline text-white">
            Solar <span className="text-[#60A5FA]">Guides &amp; Updates</span>
          </h1>
          <p className="text-[15px] md:text-[17px] text-white/80 max-w-2xl mx-auto">
            Stay updated with PM Surya Ghar subsidy news, solar panel technology comparisons, and maintenance tips.
          </p>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10 md:gap-12">
            {posts.map((post) => (
              <article key={post.id} className="group flex flex-col space-y-5">
                <Link
                  href={`/blog/${post.slug}`}
                  className="relative aspect-video rounded-[28px] overflow-hidden shadow-lg bg-[#F8FAFC] block"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500"
                  />
                </Link>
                <div className="flex flex-wrap gap-4 text-[11px] text-muted-foreground uppercase font-bold tracking-widest">
                  <span className="text-[#2563EB]">{post.category}</span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="size-3" /> {post.date}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <User className="size-3" /> {post.author}
                  </span>
                </div>
                <Link href={`/blog/${post.slug}`}>
                  <h2 className="text-[20px] md:text-[24px] font-bold font-headline text-[#14213D] group-hover:text-[#2563EB] transition-colors leading-tight">
                    {post.title}
                  </h2>
                </Link>
                <p className="text-[14px] md:text-[15px] text-[#475569] leading-relaxed flex-grow">
                  {post.excerpt}
                </p>
                <Button
                  asChild
                  variant="link"
                  className="p-0 text-[#2563EB] font-bold justify-start group-hover:gap-2 transition-all h-auto text-[14px]"
                >
                  <Link href={`/blog/${post.slug}`}>
                    Read Article <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
