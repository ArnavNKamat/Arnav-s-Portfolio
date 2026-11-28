import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail } from "lucide-react";
import { portfolioHead } from "@/lib/portfolio/model";
export const Route = createFileRoute("/auth")({
  head: () =>
    portfolioHead(
      "Owner login — Arnav Kamat",
      "Private sign-in for managing Arnav Kamat’s portfolio.",
    ),
  component: Auth,
});
function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/admin" });
    });
  }, [navigate]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (forgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setMessage("If an owner account exists, a reset link will arrive in your email.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: "/admin" });
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="shell">
      <header className="site-header">
        <Link to="/" className="brand">
          <span className="brand-mark">ak.</span>Arnav Kamat
        </Link>
        <Button asChild variant="ghost">
          <Link to="/">
            <ArrowLeft /> Back to portfolio
          </Link>
        </Button>
      </header>
      <main className="max-w-md mx-auto py-20">
        <LockKeyhole className="size-7 text-primary mb-6" />
        <p className="eyebrow">PRIVATE WORKSPACE</p>
        <h1 className="text-4xl font-bold mt-3 mb-4">
          {forgot ? "Reset your password." : "Welcome back, Arnav."}
        </h1>
        <p className="text-sm text-muted-foreground mb-8">
          {forgot
            ? "We’ll email you a secure password reset link."
            : "Sign in to manage your projects and portfolio."}
        </p>
        <form onSubmit={submit} className="space-y-5">
          <label className="form-label">
            Email
            <input
              className="form-input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          {!forgot && (
            <label className="form-label">
              Password
              <input
                className="form-input"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
          )}
          <Button type="submit" disabled={busy} className="w-full h-11">
            {busy ? "Please wait…" : forgot ? "Send reset link" : "Sign in"}
            {forgot ? <Mail /> : <ArrowRight />}
          </Button>
          {message && (
            <p role="status" className="text-sm text-muted-foreground leading-relaxed">
              {message}
            </p>
          )}
          <Button
            type="button"
            variant="link"
            onClick={() => {
              setForgot(!forgot);
              setMessage("");
            }}
            className="px-0"
          >
            {forgot ? "Back to sign in" : "Forgot password?"}
          </Button>
        </form>
        <div className="border-t border-border pt-6 mt-8">
          <p className="eyebrow mb-2">OWNER ACCOUNT SETUP</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Create your owner account in Lovable’s Users panel using your authorized email. Public
            registration is disabled. Only the verified owner can edit this portfolio.
          </p>
        </div>
      </main>
    </div>
  );
}
