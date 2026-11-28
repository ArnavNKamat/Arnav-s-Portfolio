import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ArrowRight,
  Github,
  Mail,
  Linkedin,
  Code2,
  Terminal,
  Braces,
  GitBranch,
  FileCode2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Portfolio, Project } from "@/lib/portfolio/model";
import { useState, type ReactNode } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { portfolioQuery } from "@/lib/portfolio/queries";
import { useOwnerSession } from "@/lib/owner-session";

export function PublicLayout({ children }: { children: ReactNode }) {
  const signedIn = useOwnerSession();
  return (
    <div className="shell">
      <header className="site-header">
        <Link to="/" className="brand">
          <span className="brand-mark">ak.</span>
          <span>
            Arnav Kamat<span className="text-primary">.</span>
          </span>
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-5 sm:gap-8">
          {(
            [
              { to: "/", label: "Home" },
              { to: "/projects", label: "Projects" },
              { to: "/about", label: "About" },
              { to: "/contact", label: "Contact" },
            ] as const
          ).map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="nav-link"
              activeProps={{ className: "nav-link active" }}
              activeOptions={{ exact: true }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
      <footer className="site-footer">
        <span>© {new Date().getFullYear()} Arnav Kamat</span>
        <span className="font-mono">Built with curiosity & a little caffeine.</span>
        <Link to={signedIn ? "/admin" : "/auth"} className="hover:text-primary">
          {signedIn ? "Owner dashboard" : "Owner login"} <ArrowUpRight className="inline size-3" />
        </Link>
      </footer>
    </div>
  );
}
export function ProjectFeature({
  project,
  images = {},
}: {
  project: Project;
  images?: Record<string, string>;
}) {
  return (
    <article className="project-feature">
      <div className="project-visual">
        <img
          src={images[project.thumbnail] || "/images/pokecode-placeholder.svg"}
          alt={
            project.thumbnail
              ? `${project.name} screenshot`
              : `${project.name} image placeholder — screenshot coming soon`
          }
          loading="lazy"
        />
      </div>
      <div className="project-information">
        <div className="flex items-center gap-3">
          <span className="eyebrow">{project.category}</span>
          {project.featured && (
            <span className="flex items-center gap-1 text-primary text-[10px] font-mono">
              <Sparkles className="size-3" /> FEATURED
            </span>
          )}
        </div>
        <h3>
          {project.name}
          <span className="text-primary">.</span>
        </h3>
        <p className="project-description">{project.description}</p>
        <p className="project-detail">{project.details}</p>
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((t) => (
            <span className="tag" key={t}>
              {t}
            </span>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          {project.marketplace_url && (
            <Button asChild variant="link" className="px-0">
              <a href={project.marketplace_url} target="_blank" rel="noopener noreferrer">
                VS Code Marketplace <ArrowUpRight />
              </a>
            </Button>
          )}
          {project.live_url && (
            <Button asChild variant="link" className="px-0">
              <a href={project.live_url} target="_blank" rel="noopener noreferrer">
                Visit project <ArrowUpRight />
              </a>
            </Button>
          )}
          {project.github_url && (
            <Button asChild variant="ghost">
              <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                <Github /> Source code
              </a>
            </Button>
          )}
          {!project.marketplace_url && !project.live_url && !project.github_url && (
            <span className="text-xs text-muted-foreground flex items-center gap-2">
              <ArrowUpRight className="size-3" /> Project links coming soon
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
export function ProjectCollection({
  portfolio,
}: {
  portfolio: Portfolio & { images?: Record<string, string> };
}) {
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(portfolio.projects.map((p) => p.category))];
  return (
    <>
      {portfolio.projects.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Button
              key={c}
              variant={category === c ? "default" : "outline"}
              onClick={() => setCategory(c)}
            >
              {c}
            </Button>
          ))}
        </div>
      )}
      <div className="space-y-8">
        {portfolio.projects
          .filter((p) => category === "All" || p.category === category)
          .map((p) => (
            <div key={p.id}>
              <ProjectFeature project={p} images={portfolio.images ?? {}} />
              {p.gallery.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-4">
                  {p.gallery.map((path) => (
                    <img
                      key={path}
                      src={portfolio.images?.[path]}
                      alt={`${p.name} gallery screenshot`}
                      className="w-full rounded-md border border-border"
                      loading="lazy"
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
      </div>
      {portfolio.projects.length === 0 && (
        <p className="py-12 text-muted-foreground">New projects are on the way.</p>
      )}
    </>
  );
}
export function SkillList({ portfolio }: { portfolio: Portfolio }) {
  const icons = [FileCode2, Braces, Code2, Terminal, Terminal, GitBranch, Code2];
  return (
    <div className="flex flex-wrap gap-2">
      {portfolio.skills.map((s, i) => {
        const Icon = icons[i % icons.length] ?? Code2;
        return (
          <span key={s.id} className="skill-label">
            <Icon className="size-3.5 text-muted-foreground" />
            {s.name}
          </span>
        );
      })}
    </div>
  );
}
export function ContactLinks({ portfolio }: { portfolio: Portfolio }) {
  const { settings: s } = portfolio;
  return (
    <div className="flex flex-wrap gap-3">
      {[
        { name: "Email", href: s.email ? `mailto:${s.email}` : "", Icon: Mail },
        { name: "GitHub", href: s.github, Icon: Github },
        { name: "LinkedIn", href: s.linkedin, Icon: Linkedin },
      ].map(({ name, href, Icon }) =>
        href ? (
          <Button key={name} asChild variant="outline">
            <a
              href={href}
              target={name === "Email" ? undefined : "_blank"}
              rel="noopener noreferrer"
            >
              <Icon />
              {name}
              <ArrowUpRight />
            </a>
          </Button>
        ) : (
          <span
            key={name}
            className="flex items-center gap-2 text-xs text-muted-foreground border border-border rounded-md px-3 py-2"
          >
            <Icon className="size-4" />
            {name}
            <span className="text-[10px]">Coming soon</span>
          </span>
        ),
      )}
    </div>
  );
}
export function HomePage() {
  const { data: portfolio } = useSuspenseQuery(portfolioQuery);
  const s = portfolio.settings;
  const first = portfolio.projects.find((p) => p.featured) ?? portfolio.projects[0];
  return (
    <PublicLayout>
      <main>
        <section className="home-hero">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-primary" /> A PERSONAL SPACE ON THE INTERNET
            </p>
            <h1 className="hero-title">
              {s.name.split(" ").slice(0, -1).join(" ")}
              <br />
              {s.name.split(" ").at(-1)}
              <span className="hero-dot">.</span>
            </h1>
            <p className="text-xs font-mono text-muted-foreground mb-5">{s.role}</p>
            <p className="hero-intro">{s.introduction}</p>
            <p className="hero-support">{s.supporting_text}</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild className="h-11 px-5">
                <Link to="/projects">
                  Explore projects <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-11 px-5">
                <Link to="/contact">
                  Get in touch <ArrowUpRight />
                </Link>
              </Button>
            </div>
          </div>
          <div className="identity-sheet">
            <div className="flex justify-between">
              <span className="eyebrow">DEVELOPER NOTES</span>
              <Code2 className="size-4 text-primary" />
            </div>
            <div className="identity-art">
              {s.profile_image && portfolio.images[s.profile_image] ? (
                <img
                  src={portfolio.images[s.profile_image]}
                  alt={s.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="identity-monogram">{"<ak />"}</span>
              )}
            </div>
            <p className="font-mono text-sm">
              Always a work in progress<span className="text-primary">_</span>
            </p>
            <div className="identity-bottom">
              <span className="eyebrow">LEARNING. BUILDING. REPEATING.</span>
              <ArrowUpRight className="size-5 text-primary" />
            </div>
          </div>
        </section>
        <section className="work-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">01 / SELECTED WORK</p>
              <h2>A little code. A real project.</h2>
            </div>
            <Button asChild variant="link" className="px-0 text-xs">
              <Link to="/projects">
                All projects <ArrowUpRight />
              </Link>
            </Button>
          </div>
          {first && <ProjectFeature project={first} images={portfolio.images} />}
        </section>
        <section className="about-band">
          <div>
            <p className="eyebrow">02 / THE PERSON BEHIND THE CODE</p>
            <h2>Curious by default.</h2>
            <p className="about-copy">{s.about}</p>
            <Button asChild variant="link" className="px-0 mt-3 text-xs">
              <Link to="/about">
                A bit more about me <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <div>
            <p className="eyebrow">MY EVERYDAY TOOLKIT</p>
            <h2>Things I build with.</h2>
            <SkillList portfolio={portfolio} />
          </div>
        </section>
        <section className="contact-band">
          <div>
            <p className="eyebrow mb-2">03 / SAY HELLO</p>
            <h2>
              Good things start with a conversation<span className="text-primary">.</span>
            </h2>
          </div>
          <Button asChild variant="outline">
            <Link to="/contact">
              Let’s connect <ArrowUpRight />
            </Link>
          </Button>
        </section>
      </main>
    </PublicLayout>
  );
}
