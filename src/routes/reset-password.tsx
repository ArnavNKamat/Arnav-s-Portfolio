import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { portfolioHead } from "@/lib/portfolio/model";
export const Route = createFileRoute("/reset-password")({
  head: () =>
    portfolioHead("Reset password — Arnav Kamat", "Securely reset your portfolio owner password."),
  component: ResetPassword,
});
function ResetPassword() {
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const type = new URLSearchParams(window.location.hash.slice(1)).get("type");
    setRecovery(type === "recovery");
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setMessage("Passwords do not match.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage("Password updated.");
    await navigate({ to: "/admin" });
  }
  return (
    <main className="shell">
      <div className="max-w-md mx-auto py-24">
        <Link to="/" className="brand mb-12">
          <span className="brand-mark">ak.</span>Arnav Kamat
        </Link>
        <h1 className="text-3xl font-bold mb-8">Set a new password.</h1>
        {recovery ? (
          <form onSubmit={submit} className="space-y-5">
            <label className="form-label">
              New password
              <input
                className="form-input"
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </label>
            <label className="form-label">
              Confirm password
              <input
                className="form-input"
                type="password"
                minLength={8}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                required
              />
            </label>
            <Button disabled={busy} type="submit">
              {busy ? "Saving…" : "Update password"}
            </Button>
            <p role="status" className="text-sm">
              {message}
            </p>
          </form>
        ) : (
          <p className="text-sm text-muted-foreground">
            Open the secure password reset link from your email.{" "}
            <Link to="/auth" className="text-primary">
              Return to sign in
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}
