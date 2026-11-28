import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PublicLayout, SkillList } from "@/components/portfolio/public";
import { portfolioQuery } from "@/lib/portfolio/queries";
import { portfolioHead } from "@/lib/portfolio/model";
export const Route = createFileRoute("/about")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQuery),
  head: () =>
    portfolioHead(
      "About — Arnav Kamat",
      "Meet Arnav Kamat, a Computer Engineering student exploring web development and software.",
    ),
  component: About,
});
function About() {
  const { data } = useSuspenseQuery(portfolioQuery);
  return (
    <PublicLayout>
      <main>
        <div className="page-heading">
          <p className="eyebrow">THE PERSON BEHIND THE CODE</p>
          <h1>
            Hi, I’m {data.settings.name}
            <span className="text-primary">.</span>
          </h1>
          <p className="font-mono text-sm text-muted-foreground">{data.settings.role}</p>
        </div>
        <div className="page-content grid md:grid-cols-[1.5fr_1fr] gap-14">
          <div>
            <p className="text-lg leading-loose max-w-xl">{data.settings.about}</p>
            <h2 className="text-2xl font-semibold mt-12 mb-6">My everyday toolkit</h2>
            <SkillList portfolio={data} />
          </div>
          <div>
            {data.settings.profile_image ? (
              <img
                src={data.images[data.settings.profile_image]}
                alt={data.settings.name}
                className="w-full aspect-square object-cover rounded-md border border-border"
              />
            ) : (
              <div className="identity-art border border-border aspect-square">
                <span className="identity-monogram">ak.</span>
              </div>
            )}
            <p className="eyebrow mt-4">
              {data.settings.profile_image ? data.settings.name : "PROFILE PHOTO / COMING SOON"}
            </p>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
