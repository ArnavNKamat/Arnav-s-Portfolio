import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PublicLayout, ContactLinks } from "@/components/portfolio/public";
import { portfolioQuery } from "@/lib/portfolio/queries";
import { portfolioHead } from "@/lib/portfolio/model";
export const Route = createFileRoute("/contact")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQuery),
  head: () =>
    portfolioHead(
      "Contact — Arnav Kamat",
      "Get in touch with Arnav Kamat about projects, ideas and development.",
    ),
  component: Contact,
});
function Contact() {
  const { data } = useSuspenseQuery(portfolioQuery);
  return (
    <PublicLayout>
      <main>
        <div className="page-heading">
          <p className="eyebrow">SAY HELLO</p>
          <h1>
            Let’s connect<span className="text-primary">.</span>
          </h1>
          <p className="text-muted-foreground max-w-lg leading-relaxed">
            Have an interesting idea, a project to share, or just want to say hello? I’d love to
            hear from you.
          </p>
        </div>
        <div className="page-content">
          <ContactLinks portfolio={data} />
          {data.settings.email && (
            <p className="font-mono text-sm mt-8 text-muted-foreground">{data.settings.email}</p>
          )}
        </div>
      </main>
    </PublicLayout>
  );
}
