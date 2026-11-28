import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/portfolio/public";
import { portfolioQuery } from "@/lib/portfolio/queries";
import { portfolioHead } from "@/lib/portfolio/model";
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQuery),
  head: ({ loaderData }) =>
    portfolioHead(
      loaderData?.settings.site_title ?? "Arnav Kamat — Developer Portfolio",
      loaderData?.settings.site_description ??
        "Projects and experiments by Arnav Kamat, a Computer Engineering student and developer.",
    ),
  component: HomePage,
});
