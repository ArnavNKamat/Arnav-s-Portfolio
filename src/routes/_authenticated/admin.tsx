import { createFileRoute, Link } from "@tanstack/react-router";
import { Dashboard } from "@/components/portfolio/dashboard";
import { ownerQuery } from "@/lib/portfolio/queries";
import { portfolioHead } from "@/lib/portfolio/model";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/_authenticated/admin")({
  loader: ({ context }) => context.queryClient.ensureQueryData(ownerQuery),
  head: () =>
    portfolioHead(
      "Owner workspace — Arnav Kamat",
      "Private portfolio management for the verified owner.",
    ),
  component: Dashboard,
  errorComponent: () => (
    <main className="shell py-24">
      <h1 className="text-3xl font-bold">Owner access required.</h1>
      <p className="my-6 text-muted-foreground">
        This account is not authorized to manage the portfolio.
      </p>
      <Button asChild variant="outline">
        <Link to="/">Back to portfolio</Link>
      </Button>
      <Button
        className="ml-3"
        onClick={async () => {
          await supabase.auth.signOut();
        }}
      >
        Sign out
      </Button>
    </main>
  ),
});
