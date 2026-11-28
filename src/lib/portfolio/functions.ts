import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { z } from "zod";
import type { Portfolio } from "./model";
import { isSafeUrl } from "./model";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Portfolio storage is unavailable.");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (headers.get("Authorization") === `Bearer ${key}` && key.startsWith("sb_"))
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}
async function readPortfolio(client: ReturnType<typeof publicClient>, owner: boolean) {
  let projectsQuery = client.from("projects").select("*").order("sort_order");
  if (!owner) projectsQuery = projectsQuery.eq("published", true);
  const [settings, projects, skills] = await Promise.all([
    client.from("portfolio_settings").select("*").eq("id", 1).single(),
    projectsQuery,
    client.from("skills").select("*").order("sort_order"),
  ]);
  if (settings.error || projects.error || skills.error)
    throw new Error("Portfolio content could not be loaded. Please try again.");
  const portfolio: Portfolio = {
    settings: settings.data,
    projects: projects.data,
    skills: skills.data,
  };
  const paths = [
    portfolio.settings.profile_image,
    ...portfolio.projects.flatMap((p) => [p.thumbnail, ...p.gallery]),
  ].filter(Boolean);
  const images: Record<string, string> = {};
  if (paths.length) {
    const { data } = await client.storage.from("portfolio-images").createSignedUrls(paths, 3600);
    for (const item of data ?? [])
      if (item.path && item.signedUrl)
        images[item.path] = item.signedUrl.replace(
          process.env["SUPABASE_URL"] ?? "",
          import.meta.env['VITE_SUPABASE_URL'],
        );
  }
  return { ...portfolio, images };
}
export const getPublicPortfolio = createServerFn({ method: "GET" }).handler(() =>
  readPortfolio(publicClient(), false),
);
export const getOwnerPortfolio = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error || !data) throw new Error("This account does not have owner access.");
    return readPortfolio(context.supabase, true);
  });
const url = z.string().max(2048).refine(isSafeUrl, "Use an http or https URL.");
const settingsSchema = z.object({
  id: z.literal(1),
  name: z.string().trim().min(1).max(100),
  role: z.string().max(200),
  introduction: z.string().max(2000),
  supporting_text: z.string().max(2000),
  about: z.string().max(10000),
  profile_image: z.string().max(500),
  email: z.union([z.literal(""), z.email()]),
  github: url,
  linkedin: url,
  site_title: z.string().min(1).max(200),
  site_description: z.string().max(500),
});
export const projectSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(200),
  description: z.string().max(2000),
  details: z.string().max(10000),
  category: z.string().max(100),
  technologies: z.array(z.string().max(100)).max(30),
  thumbnail: z.string().max(500),
  gallery: z.array(z.string().max(500)).max(20),
  live_url: url,
  github_url: url,
  marketplace_url: url,
  featured: z.boolean(),
  published: z.boolean(),
  sort_order: z.number().int(),
});
const mutationSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("settings"), value: settingsSchema }),
  z.object({ kind: z.literal("project"), value: projectSchema }),
  z.object({ kind: z.literal("delete-project"), id: z.uuid() }),
  z.object({
    kind: z.literal("skill"),
    value: z.object({
      id: z.uuid(),
      name: z.string().trim().min(1).max(100),
      sort_order: z.number().int(),
    }),
  }),
  z.object({ kind: z.literal("delete-skill"), id: z.uuid() }),
  z.object({ kind: z.literal("reorder"), ids: z.array(z.uuid()).max(100) }),
]);
export const savePortfolio = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(mutationSchema)
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Owner access required.");
    let error;
    if (data.kind === "settings")
      ({ error } = await context.supabase.from("portfolio_settings").upsert(data.value));
    if (data.kind === "project")
      ({ error } = await context.supabase.from("projects").upsert(data.value));
    if (data.kind === "delete-project")
      ({ error } = await context.supabase.from("projects").delete().eq("id", data.id));
    if (data.kind === "skill")
      ({ error } = await context.supabase.from("skills").upsert(data.value));
    if (data.kind === "delete-skill")
      ({ error } = await context.supabase.from("skills").delete().eq("id", data.id));
    if (data.kind === "reorder")
      for (const [sort_order, id] of data.ids.entries()) {
        const result = await context.supabase.from("projects").update({ sort_order }).eq("id", id);
        if (result.error) {
          error = result.error;
          break;
        }
      }
    if (error) throw new Error("Your changes could not be saved. Please try again.");
    return { success: true };
  });
