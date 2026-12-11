// src/components/institutions/InstitutionArticle.tsx
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import DOMPurify from "dompurify";
import { ArrowLeft, ArrowRight, FileText, Newspaper } from "lucide-react";
import PageHeader from "../ui/PageHeader";

type PostType = "Online analysis" | "Research paper" | "Briefing" | "Report";

type Post = {
  _id: string;
  slug?: string;
  page: string;
  type: PostType;
  section: string;
  title: string;
  subtitle?: string;
  author: string;
  date: string;
  imageUrl: string;
  excerpt: string;
  body: string;
};

type Props = {
  page: string; // backend page key, e.g. "geopoliticalrisk"
  basePath: string; // public list page url, e.g. "/investment/geopolitical-risk"
  backLabel: string; // e.g. "Geopolitical-Risk"
};

function TypePill({ type }: { type: PostType }) {
  const icon =
    type === "Online analysis" ? <Newspaper className="h-4 w-4" /> : <FileText className="h-4 w-4" />;

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-brand-line bg-white px-3 py-1 text-xs font-semibold text-slate-700">
      {icon}
      <span className="uppercase tracking-widest">{type}</span>
    </div>
  );
}

// Old posts are plain text. New posts are HTML from the rich editor.
function ArticleBody({ body }: { body: string }) {
  if (!body.trim().startsWith("<")) {
    return <p className="whitespace-pre-line text-base leading-8 text-slate-700">{body}</p>;
  }

  const clean = DOMPurify.sanitize(body, { ADD_ATTR: ["target"] });

  return (
    <div
className="prose prose-slate max-w-none prose-img:rounded-xl [&_a]:font-medium [&_a]:text-blue-700 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-blue-900"      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}

export default function InstitutionArticle({ page, basePath, backLabel }: Props) {
  const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
  const { slug } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // load the one article
  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        setLoading(true);
        setError(null);
        setNotFound(false);
        setPost(null);

        const res = await fetch(`${API_BASE}/api/institutions/${page}/public/${slug}`);
        if (res.status === 404) {
          if (!cancelled) setNotFound(true);
          return;
        }
        if (!res.ok) throw new Error(`Failed to load (${res.status})`);

        const data: Post = await res.json();
        if (!cancelled) setPost(data);
      } catch (e: any) {
        if (!cancelled) setError(e?.message || "Failed to load");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [API_BASE, page, slug]);

  // always open at the top
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  // browser tab title + if someone opened an old id link, switch to the slug link
  useEffect(() => {
    if (!post) return;

    const prevTitle = document.title;
    document.title = post.title;

    if (post.slug && slug !== post.slug) {
      navigate(`${basePath}/${post.slug}`, { replace: true });
    }

    return () => {
      document.title = prevTitle;
    };
  }, [post, slug, basePath, navigate]);

  return (
    <div>
      <PageHeader
        variant="gradient"
        eyebrow={backLabel}
        title={post?.title || backLabel}
        description={post?.subtitle || ""}
        crumbs={[
          { label: "Home", href: "/" },
          { label: backLabel, href: basePath },
          { label: post?.title || "Article" },
        ]}
      />

      <section className="bg-white">
        <div className="mx-auto max-w-4xl px-4 py-12">
          <Link
            to={basePath}
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to {backLabel}
          </Link>

          {loading && <div className="mt-8 text-sm text-slate-600">Loading…</div>}

          {error && (
            <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}

          {notFound && (
            <div className="mt-8 rounded-2xl border border-brand-line p-6">
              <div className="font-heading text-xl font-semibold text-slate-900">Article not found</div>
              <p className="mt-2 text-sm text-slate-600">
                This article may have been removed or is not published.
              </p>
            </div>
          )}

          {post && (
            <article className="mt-8">
              <TypePill type={post.type} />

              <p className="mt-4 text-sm text-slate-500">
                By <span className="font-semibold text-slate-700">{post.author}</span> • {post.date}
              </p>

              {post.imageUrl && (
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  className="mt-6 w-full rounded-2xl border border-brand-line object-cover"
                />
              )}

              <div className="mt-8">
                <ArticleBody body={post.body} />
              </div>

              <div className="mt-10 flex flex-wrap gap-3 border-t border-brand-line pt-8">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-navy px-5 py-3 text-sm font-semibold text-white hover:bg-brand-navy2"
                >
                  Request institutional access <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to={basePath}
                  className="inline-flex items-center gap-2 rounded-xl border border-brand-line bg-white px-5 py-3 text-sm font-semibold text-brand-navy hover:bg-brand-mist"
                >
                  More from {backLabel}
                </Link>
              </div>
            </article>
          )}
        </div>
      </section>
    </div>
  );
}
