import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PublicLayout, ProjectCollection } from "@/components/portfolio/public";
import { portfolioQuery } from "@/lib/portfolio/queries";
import { portfolioHead } from "@/lib/portfolio/model";
export const Route = createFileRoute("/projects")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQuery),
  head: () =>
    portfolioHead(
      "Projects — Arnav Kamat",
      "Explore PokeCode and published software projects by Arnav Kamat.",
    ),
  component: Projects,
});
function Projects() {
  const { data } = useSuspenseQuery(portfolioQuery);
  return (
    <PublicLayout>
      <main>
        <div className="page-heading">
          <p className="eyebrow">THE PROJECT COLLECTION</p>
          <h1>
            Ideas, made real<span className="text-primary">.</span>
          </h1>
          <p className="text-muted-foreground">
            A collection of things I’ve built, one project at a time.
          </p>
        </div>
        <div className="page-content">
          <ProjectCollection portfolio={data} />
        </div>
      </main>
    </PublicLayout>
  );
}
