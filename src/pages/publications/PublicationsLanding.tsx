// src/pages/publications/PublicationsLanding.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import clsx from "clsx";
import { ArrowRight, BookOpen, FileText, Layers, Newspaper, Search, X } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { ALL_PAGE_KEYS, PAGE_INDEX, topics } from "../../content/publicationTopics";
import type { SubTopic, Topic } from "../../content/publicationTopics";  

type PostType = "Online analysis" | "Research paper" | "Briefing" | "Report";

type LatestPost = {
  _id: string;
  slug?: string;
  page: string;
  type: PostType;
  title: string;
  excerpt: string;
  imageUrl: string;
  date: string;
  author: string;
};

type Summary = {
  counts: Record<string, number>;
  latest: LatestPost[];
};

/* ---------- small building blocks ---------- */

function TypePill({ type }: { type: PostType }) {
  const icon =
    type === "Online analysis" ? <Newspaper className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />;

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-line bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700">
      {icon}
      <span className="uppercase tracking-widest">{type}</span>
    </div>
  );
}

// Fades and slides content in when it scrolls into view (off for people who prefer less motion)
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={clsx(
        "transition-all duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
        shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
        className
      )}
    >
      {children}
    </div>
  );
}

function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setN(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 900;

    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);

  return <>{n}</>;
}

function SubCard({
  topic,
  sub,
  badge,
  badgeLoading,
  wide,
}: {
  topic: Topic;
  sub: SubTopic;
  badge: string | null;
  badgeLoading: boolean;
  wide: boolean;
}) {
  const Icon = sub.icon;

  return (
    <Link
      to={sub.path}
      className={clsx(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-brand-line bg-white p-6 shadow-sm",
        "transition-all duration-300 hover:-translate-y-1 hover:shadow-card",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        topic.accent.hoverBorder,
        wide && "md:flex-row md:items-center md:gap-8"
      )}
    >
      <span
        className={clsx(
          "pointer-events-none absolute inset-x-0 top-0 h-1 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100",
          topic.accent.bar
        )}
      />

      <div
        className={clsx(
          "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110",
          topic.accent.soft,
          topic.accent.text
        )}
      >
        <Icon className="h-6 w-6" />
      </div>

      <div className={clsx("mt-5", wide && "md:mt-0 md:flex-1")}>
        <h3 className="font-heading text-lg font-semibold text-slate-900">{sub.name}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">{sub.description}</p>
      </div>

      <div className={clsx("mt-6 flex items-center justify-between gap-3", wide && "md:mt-0 md:w-64 md:shrink-0 md:flex-col md:items-end md:gap-3")}>
        {badgeLoading ? (
          <span className="h-6 w-28 animate-pulse rounded-full bg-slate-100" />
        ) : badge ? (
          <span className={clsx("rounded-full px-3 py-1 text-xs font-semibold", topic.accent.soft, topic.accent.text)}>
            {badge}
          </span>
        ) : (
          <span />
        )}

        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue">
          Explore
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

function LatestCard({ post }: { post: LatestPost }) {
  const meta = PAGE_INDEX[post.page];
  const href = `${meta.sub.path}/${post.slug || post._id}`;

  return (
    <Link
      to={href}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-line bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="h-44 overflow-hidden bg-slate-100">
        <img
          src={post.imageUrl}
          alt={post.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <TypePill type={post.type} />
          <span className={clsx("text-xs font-semibold", meta.topic.accent.text)}>
            {meta.topic.name} · {meta.sub.name}
          </span>
        </div>

        <h3 className="mt-3 line-clamp-2 font-heading text-lg font-semibold text-slate-900">{post.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{post.excerpt}</p>

        <div className="mt-auto flex items-center justify-between pt-5 text-xs text-slate-500">
          <span>
            {post.date} · <span className="font-semibold text-slate-700">{post.author}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue">
            Read <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function LatestSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-brand-line bg-white">
      <div className="h-44 animate-pulse bg-slate-100" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-32 animate-pulse rounded-full bg-slate-100" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-slate-100" />
        <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function PublicationsLanding() {
  const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
  const { hash } = useLocation();

  const [q, setQ] = useState("");
  const [active, setActive] = useState<string>("all");

  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  // live numbers + newest articles (page still works if this fails)
  useEffect(() => {
    const ctrl = new AbortController();

    async function run() {
      try {
        const res = await fetch(`${API_BASE}/api/institutions/summary?pages=${ALL_PAGE_KEYS.join(",")}`, {
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(`Failed (${res.status})`);
        const data: Summary = await res.json();
        setSummary({
          counts: data?.counts || {},
          latest: Array.isArray(data?.latest) ? data.latest : [],
        });
      } catch (e: any) {
        if (e?.name !== "AbortError") setSummary(null);
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }

    run();
    return () => ctrl.abort();
  }, [API_BASE]);

  // /publications#investment scrolls straight to that topic
  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    if (!topics.some((t) => t.id === id)) return;
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [hash]);

  const query = q.trim().toLowerCase();

  const visible = useMemo(() => {
    return topics
      .filter((t) => active === "all" || t.id === active)
      .map((topic) => {
        const topicMatches =
          !query || `${topic.name} ${topic.tagline} ${topic.description}`.toLowerCase().includes(query);
        const subs = topic.subtopics.filter(
          (s) => topicMatches || `${s.name} ${s.description}`.toLowerCase().includes(query)
        );
        return { topic, subs };
      })
      .filter((x) => x.subs.length > 0);
  }, [active, query]);

  const visibleFocusCount = visible.reduce((n, x) => n + x.subs.length, 0);

  const totalPublications = ALL_PAGE_KEYS.reduce((n, k) => n + (summary?.counts[k] ?? 0), 0);

  const topicTotal = (t: Topic) => t.subtopics.reduce((n, s) => n + (summary?.counts[s.key] ?? 0), 0);

  const badgeFor = (key: string): string | null => {
    if (!summary) return null;
    const c = summary.counts[key] ?? 0;
    if (c === 0) return "Coming soon";
    return `${c} ${c === 1 ? "publication" : "publications"}`;
  };

  const latestPosts = useMemo(() => {
    return (summary?.latest ?? [])
      .filter((p) => PAGE_INDEX[p.page] !== undefined)
      .filter((p) => active === "all" || PAGE_INDEX[p.page].topic.id === active)
      .slice(0, 6);
  }, [summary, active]);

  const stats = [
    {
      label: "Publications",
      icon: BookOpen,
      value: summary ? totalPublications : null,
    },
    { label: "Research topics", icon: Layers, value: topics.length },
    { label: "Focus areas", icon: FileText, value: ALL_PAGE_KEYS.length },
  ];

  return (
    <main className="bg-white">
      <PageHeader
        variant="gradient"
        eyebrow="Publications"
        title="Research, analysis and policy insight"
        description="Every topic we cover, in one place. Choose a focus area to go straight to its latest reports, research papers and briefings."
        crumbs={[{ label: "Home", href: "/" }, { label: "Publications" }]}
        actions={
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-white hover:bg-brand-navy2"
          >
            Partner with us <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-12">
        {/* stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <Reveal key={s.label} delay={i * 80}>
                <div className="flex items-center gap-4 rounded-2xl border border-brand-line bg-slate-50 p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-brand-navy shadow-sm ring-1 ring-brand-line">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-heading text-3xl font-semibold text-slate-900">
                      {s.value === null ? (loading ? "…" : "—") : <CountUp to={s.value} />}
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">{s.label}</div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* search + topic chips */}
        <div className="mt-10 rounded-2xl border border-brand-line bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search topics"
                placeholder="Search topics, e.g. energy or risk"
                className="w-full rounded-xl border border-brand-line py-2.5 pl-10 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-brand-mist"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {[{ id: "all", name: "All topics", total: null as number | null }, ...topics.map((t) => ({ id: t.id, name: t.name, total: summary ? topicTotal(t) : null }))].map(
                (c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active === c.id}
                    onClick={() => setActive(c.id)}
                    className={clsx(
                      "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                      active === c.id
                        ? "border-brand-navy bg-brand-navy text-white"
                        : "border-brand-line bg-white text-slate-700 hover:bg-brand-mist"
                    )}
                  >
                    {c.name}
                    {c.total !== null && c.total > 0 && (
                      <span
                        className={clsx(
                          "rounded-full px-2 py-0.5 text-[11px]",
                          active === c.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                        )}
                      >
                        {c.total}
                      </span>
                    )}
                  </button>
                )
              )}
            </div>
          </div>

          <p role="status" className="mt-4 text-xs text-slate-500">
            Showing {visibleFocusCount} focus {visibleFocusCount === 1 ? "area" : "areas"}
            {query ? ` for “${q.trim()}”` : ""}.
          </p>
        </div>

        {/* topics */}
        <div className="mt-4 divide-y divide-brand-line">
          {visible.map(({ topic, subs }) => {
            const Icon = topic.icon;
            const wide = topic.subtopics.length === 1;

            return (
              <section key={topic.id} id={topic.id} className="scroll-mt-28 py-14">
                <Reveal>
                  <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                    <div className="flex items-start gap-4">
                      <div
                        className={clsx(
                          "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl",
                          topic.accent.soft,
                          topic.accent.text
                        )}
                      >
                        <Icon className="h-7 w-7" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                          {topic.tagline}
                        </p>
                        <h2 className="mt-1 font-heading text-3xl font-semibold text-slate-900">{topic.name}</h2>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{topic.description}</p>
                      </div>
                    </div>

                    {!wide && (
                      <Link
                        to={topic.path}
                        className="group inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:underline"
                      >
                        View all {topic.name}
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </Link>
                    )}
                  </div>
                </Reveal>

                <div className={clsx("mt-8 grid gap-6", wide ? "grid-cols-1" : "sm:grid-cols-2 xl:grid-cols-4")}>
                  {subs.map((sub, j) => (
                    <Reveal key={sub.key} delay={j * 80} className="h-full">
                      <SubCard
                        topic={topic}
                        sub={sub}
                        wide={wide}
                        badge={badgeFor(sub.key)}
                        badgeLoading={loading}
                      />
                    </Reveal>
                  ))}
                </div>
              </section>
            );
          })}

          {visible.length === 0 && (
            <div className="py-16 text-center">
              <div className="font-heading text-xl font-semibold text-slate-900">No topics match your search</div>
              <p className="mt-2 text-sm text-slate-600">Try a shorter word, or show all topics.</p>
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setActive("all");
                }}
                className="mt-5 rounded-xl border border-brand-line px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-brand-mist"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>

        {/* latest across all topics */}
        {(loading || latestPosts.length > 0) && (
          <div className="border-t border-brand-line pt-14">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Just published</p>
              <h2 className="mt-1 font-heading text-3xl font-semibold text-slate-900">Latest publications</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                The newest articles across {active === "all" ? "all topics" : "this topic"}.
              </p>
            </Reveal>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {loading
                ? [0, 1, 2].map((i) => <LatestSkeleton key={i} />)
                : latestPosts.map((p, i) => (
                    <Reveal key={p._id} delay={i * 80} className="h-full">
                      <LatestCard post={p} />
                    </Reveal>
                  ))}
            </div>
          </div>
        )}

        {/* closing call to action */}
        <Reveal className="mt-16">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-brand-navy p-8 md:flex-row md:items-center md:p-10">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-white">Need research on a specific question?</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">
                Talk to our team about briefings, institutional access and partnerships.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-navy hover:bg-brand-mist"
            >
              Contact us <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
