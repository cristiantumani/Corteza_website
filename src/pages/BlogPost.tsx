import { Fragment } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Clock, Tag, Calendar } from "lucide-react";
import { getPostBySlug, BlogSection } from "@/data/blog";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import SEO from "@/components/SEO";
import { track } from "@/lib/analytics";

const renderSection = (section: BlogSection, index: number, slug: string) => {
  switch (section.type) {
    case "h2":
      return (
        <h2 key={index} className="text-2xl font-bold text-foreground mt-10 mb-4 tracking-tight">
          {section.text}
        </h2>
      );
    case "h3":
      return (
        <h3 key={index} className="text-lg font-semibold text-foreground mt-7 mb-3">
          {section.text}
        </h3>
      );
    case "p":
      return (
        <p key={index} className="text-muted-foreground leading-relaxed mb-5 text-base">
          {section.text}
        </p>
      );
    case "ul":
      return (
        <ul key={index} className="list-disc list-outside pl-5 mb-5 space-y-2">
          {section.items?.map((item, i) => (
            <li key={i} className="text-muted-foreground leading-relaxed text-base">
              {item}
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={index} className="list-decimal list-outside pl-5 mb-5 space-y-2">
          {section.items?.map((item, i) => (
            <li key={i} className="text-muted-foreground leading-relaxed text-base">
              {item}
            </li>
          ))}
        </ol>
      );
    case "callout":
      return (
        <div
          key={index}
          className="bg-primary/5 border border-primary/20 rounded-xl p-6 my-7"
        >
          {section.label && (
            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-2">
              {section.label}
            </p>
          )}
          <p className="text-foreground text-sm leading-relaxed whitespace-pre-line font-mono">
            {section.text}
          </p>
        </div>
      );
    case "link":
      return (
        <Link
          key={index}
          to={section.href || "/"}
          className="group block bg-card border border-primary/20 rounded-2xl p-6 my-7 hover:border-primary/40 hover:shadow-md transition-all"
        >
          <p className="text-muted-foreground leading-relaxed mb-4">{section.text}</p>
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary group-hover:gap-3 transition-all">
            {section.linkLabel || "Learn more"} <ArrowRight size={15} />
          </span>
        </Link>
      );
    case "cta":
      return (
        <div
          key={index}
          className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-8 my-10 text-center"
        >
          <p className="text-foreground font-medium text-lg mb-6 leading-relaxed">
            {section.text}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/early-access" onClick={() => track("cta_click", { cta: "request_early_access", location: "blog_post", slug })}>
              <Button variant="hero" size="lg">
                Request early access
              </Button>
            </Link>
          </div>
        </div>
      );
    default:
      return null;
  }
};

/** Where the pitch box goes: before the h2 nearest the middle of the article (never the first section) */
const pitchIndex = (content: BlogSection[]): number => {
  let best = -1;
  content.forEach((section, index) => {
    if (section.type !== "h2" || index === 0) return;
    if (best === -1 || Math.abs(index - content.length / 2) < Math.abs(best - content.length / 2)) best = index;
  });
  return best;
};

/** Halfway through the article: how Corteza helps with this post's problem (post.pitch) */
const PitchBox = ({ text, slug }: { text: string; slug: string }) => (
  <aside className="bg-card border border-primary/20 rounded-2xl p-6 my-10" aria-label="About Corteza">
    <p className="text-xs font-semibold uppercase tracking-wide text-primary mb-2">On Google Meet?</p>
    <p className="text-foreground leading-relaxed mb-4">{text}</p>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <Link
        to="/early-access"
        onClick={() => track("cta_click", { cta: "request_early_access", location: "blog_inline", slug })}
      >
        <Button variant="hero" size="sm">
          Request early access
        </Button>
      </Link>
      <span className="text-sm text-muted-foreground">Free during the beta</span>
    </div>
  </aside>
);

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPostBySlug(slug) : undefined;

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  const formattedDate = new Date(post.date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Person", name: post.author },
    publisher: {
      "@type": "Organization",
      name: "Corteza",
      logo: { "@type": "ImageObject", url: "https://corteza.app/favicon-96x96.png" },
    },
    mainEntityOfPage: `https://corteza.app/blog/${post.slug}`,
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={`${post.title} | Corteza Blog`.slice(0, 70)}
        description={post.description}
        path={`/blog/${post.slug}`}
        type="article"
        jsonLd={articleSchema}
      />
      <Header />

      <main className="pt-24 pb-20">
        <div className="container mx-auto px-6 max-w-2xl">

          {/* Back link */}
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-10 group"
          >
            <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
            All articles
          </Link>

          {/* Article header */}
          <header className="mb-10">
            <div className="flex items-center gap-3 mb-5">
              <span className="flex items-center gap-1.5 text-xs font-medium text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                <Tag size={11} />
                {post.category}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock size={11} />
                {post.readTime}
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-5 leading-tight tracking-tight">
              {post.title}
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              {post.description}
            </p>

            <div className="flex items-center gap-2 text-sm text-muted-foreground border-t border-border pt-5">
              <Calendar size={13} />
              <span>{formattedDate}</span>
              <span className="mx-2">·</span>
              <span>By {post.author}</span>
            </div>
          </header>

          {/* Article body */}
          <article>
            {post.content.map((section, index) => (
              <Fragment key={index}>
                {post.pitch && index === pitchIndex(post.content) && <PitchBox text={post.pitch} slug={post.slug} />}
                {renderSection(section, index, post.slug)}
              </Fragment>
            ))}
          </article>

          {/* Bottom nav */}
          <div className="border-t border-border mt-14 pt-8">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline group"
            >
              <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
              Back to all articles
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BlogPost;
