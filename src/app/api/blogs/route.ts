import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import {
  createBlog,
  deleteBlog,
  getBlogs,
  slugify,
  updateBlogPublished,
} from '@/lib/store';
import { saveUploadedFile } from '@/lib/upload';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeDrafts = searchParams.get('all') === '1';
  if (includeDrafts && (await isAdminAuthenticated())) {
    const blogs = await getBlogs(false);
    return NextResponse.json({ blogs });
  }
  const blogs = await getBlogs(true);
  return NextResponse.json({ blogs });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const formData = await req.formData();
    const title = String(formData.get('title') || '').trim();
    const excerpt = String(formData.get('excerpt') || '').trim();
    const content = String(formData.get('content') || '').trim();
    const author = String(formData.get('author') || 'Sky Renewable Editorial').trim();
    const category = String(formData.get('category') || 'Solar Guide').trim();
    const metaTitle = String(formData.get('metaTitle') || title).trim();
    const metaDescription = String(formData.get('metaDescription') || excerpt).trim();
    const published = String(formData.get('published') || 'true') === 'true';
    const coverFile = formData.get('coverImage');
    const coverInput = String(formData.get('coverImageUrl') || '').trim();

    if (!title || !excerpt) {
      return NextResponse.json(
        { error: 'Title and excerpt are required' },
        { status: 400 }
      );
    }

    const coverImage =
      coverFile instanceof File && coverFile.size > 0
        ? await saveUploadedFile(coverFile, 'blogs')
        : coverInput || '/ab/1.jpg';

    const existingBlogs = await getBlogs(false);
    let baseSlug = slugify(String(formData.get('slug') || title));
    if (!baseSlug) baseSlug = `post-${Date.now()}`;
    const exists = existingBlogs.some((b) => b.slug === baseSlug);
    const slug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const blog = {
      id: `blog-${Date.now()}`,
      title,
      slug,
      excerpt,
      content: content || excerpt,
      coverImage,
      author,
      category,
      metaTitle,
      metaDescription,
      published,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
      createdAt: new Date().toISOString(),
    };

    await createBlog(blog);
    return NextResponse.json({ ok: true, blog }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to create blog post' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id, published } = await req.json();
  if (typeof published !== 'boolean') {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
  const blog = await updateBlogPublished(id, published);
  if (!blog) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, blog });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (id) await deleteBlog(id);
  return NextResponse.json({ ok: true });
}
