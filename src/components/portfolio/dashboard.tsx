import { useState, type FormEvent } from "react";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  LogOut,
  LayoutDashboard,
  Home,
  User,
  FolderOpen,
  Braces,
  Mail,
  Image,
  Settings,
  Upload,
  Check,
  Globe,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { ownerQuery } from "@/lib/portfolio/queries";
import { savePortfolio } from "@/lib/portfolio/functions";
import type { PortfolioSettings, Project, Skill } from "@/lib/portfolio/model";
import { uploadImage } from "@/lib/portfolio/upload";

const sections = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "homepage", label: "Homepage", Icon: Home },
  { id: "about", label: "About", Icon: User },
  { id: "projects", label: "Projects", Icon: FolderOpen },
  { id: "skills", label: "Skills", Icon: Braces },
  { id: "contact", label: "Contact links", Icon: Mail },
  { id: "profile", label: "Profile image", Icon: Image },
  { id: "settings", label: "Website settings", Icon: Settings },
] as const;
type Section = (typeof sections)[number]["id"];
type Mutation = Parameters<ReturnType<typeof useServerFn<typeof savePortfolio>>>[0];
export function Dashboard() {
  const { data } = useSuspenseQuery(ownerQuery);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const save = useServerFn(savePortfolio);
  const [section, setSection] = useState<Section>("overview");
  const [busy, setBusy] = useState(false);
  async function mutate(input: Mutation) {
    setBusy(true);
    try {
      await save(input);
      await queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      toast.success("Changes saved.");
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save changes.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="brand mb-7">
          <span className="brand-mark">ak.</span>My workspace
        </Link>
        <p className="eyebrow mb-3 w-full">PORTFOLIO MANAGEMENT</p>
        {sections.map(({ id, label, Icon }) => (
          <Button
            key={id}
            variant={section === id ? "secondary" : "ghost"}
            className="justify-start"
            onClick={() => setSection(id)}
          >
            <Icon />
            {label}
          </Button>
        ))}
        <div className="mt-auto pt-8 flex flex-col gap-3">
          <Button asChild variant="outline">
            <Link to="/">
              View portfolio <ArrowUpRight />
            </Link>
          </Button>
          <Button variant="ghost" onClick={signOut}>
            <LogOut /> Sign out
          </Button>
        </div>
      </aside>
      <main className="admin-content">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-10">
          <div>
            <p className="eyebrow">PRIVATE / OWNER WORKSPACE</p>
            <h1 className="text-3xl font-bold mt-3">
              {sections.find((s) => s.id === section)?.label}
            </h1>
          </div>
          <span className="text-xs text-success flex items-center gap-2">
            <Check className="size-4" /> Owner access verified
          </span>
        </div>
        {section === "overview" ? (
          <>
            <p className="text-muted-foreground mb-8">
              Welcome back. Make this little corner of the internet your own.
            </p>
            <div className="admin-grid mb-10">
              <div className="border border-border rounded-md bg-card p-6">
                <p className="eyebrow">PUBLISHED PROJECTS</p>
                <p className="text-4xl font-semibold mt-4">
                  {data.projects.filter((p) => p.published).length}
                </p>
              </div>
              <div className="border border-border rounded-md bg-card p-6">
                <p className="eyebrow">PRIVATE DRAFTS</p>
                <p className="text-4xl font-semibold mt-4">
                  {data.projects.filter((p) => !p.published).length}
                </p>
              </div>
            </div>
            <div className="admin-section">
              <h2 className="text-xl font-semibold mb-5">Your collection</h2>
              {data.projects.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-4 border-b border-border"
                >
                  <span>{p.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {p.published ? "Published" : "Private draft"}
                  </span>
                </div>
              ))}
              <Button onClick={() => setSection("projects")} className="mt-6">
                <FolderOpen /> Manage projects
              </Button>
            </div>
          </>
        ) : section === "projects" ? (
          <ProjectsManager
            projects={data.projects}
            images={data.images}
            mutate={mutate}
            busy={busy}
          />
        ) : section === "skills" ? (
          <SkillsManager skills={data.skills} mutate={mutate} busy={busy} />
        ) : (
          <SettingsEditor
            key={section}
            section={section}
            settings={data.settings}
            images={data.images}
            mutate={mutate}
            busy={busy}
          />
        )}
      </main>
    </div>
  );
}
function Field({
  label,
  value,
  onChange,
  textarea = false,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  textarea?: boolean;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="form-label">
      {label}
      {textarea ? (
        <textarea
          aria-label={label}
          className="form-input min-h-32 resize-y"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
        />
      ) : (
        <input
          aria-label={label}
          className="form-input"
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
        />
      )}
    </label>
  );
}
function FormActions({ busy, cancel }: { busy: boolean; cancel: () => void }) {
  return (
    <div className="flex gap-3 mt-8 pt-6 border-t border-border">
      <Button type="submit" disabled={busy}>
        <Save />
        {busy ? "Saving…" : "Save changes"}
      </Button>
      <Button type="button" variant="outline" onClick={cancel} disabled={busy}>
        <X />
        Cancel
      </Button>
    </div>
  );
}
function ImageUpload({
  label,
  onUpload,
  busy,
  src,
}: {
  label: string;
  onUpload: (file: File) => Promise<void>;
  busy: boolean;
  src?: string;
}) {
  return (
    <div className="space-y-4">
      {src && (
        <img
          src={src}
          alt={label}
          className="max-h-52 max-w-full rounded-md border border-border object-contain"
        />
      )}
      <label className="form-label">
        {label}
        <span className="text-xs text-muted-foreground font-normal">
          JPG, PNG or WebP · up to 10 MB
        </span>
        <input
          type="file"
          aria-label={label}
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          className="form-input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void onUpload(file);
            e.target.value = "";
          }}
        />
      </label>
    </div>
  );
}
function SettingsEditor({
  section,
  settings,
  images,
  mutate,
  busy,
}: {
  section: Section;
  settings: PortfolioSettings;
  images: Record<string, string>;
  mutate: (input: Mutation) => Promise<boolean>;
  busy: boolean;
}) {
  const [draft, setDraft] = useState(settings);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState("");
  const set = (key: keyof PortfolioSettings, value: string) => setDraft({ ...draft, [key]: value });
  async function upload(file: File) {
    setUploading(true);
    try {
      const result = await uploadImage(file, "profile");
      set("profile_image", result.path);
      setPreview(result.url);
      toast.success("Image uploaded. Save to apply.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    await mutate({ data: { kind: "settings", value: { ...draft, id: 1 } } });
  }
  return (
    <form onSubmit={submit} className="max-w-2xl space-y-6">
      {section === "homepage" && (
        <>
          <Field label="Name" value={draft.name} onChange={(v) => set("name", v)} required />
          <Field label="Role" value={draft.role} onChange={(v) => set("role", v)} />
          <Field
            label="Introduction"
            value={draft.introduction}
            onChange={(v) => set("introduction", v)}
            textarea
          />
          <Field
            label="Supporting text"
            value={draft.supporting_text}
            onChange={(v) => set("supporting_text", v)}
            textarea
          />
        </>
      )}
      {section === "about" && (
        <Field label="About me" value={draft.about} onChange={(v) => set("about", v)} textarea />
      )}
      {section === "contact" && (
        <>
          <Field
            label="Public email"
            type="email"
            value={draft.email}
            onChange={(v) => set("email", v)}
          />
          <Field
            label="GitHub URL"
            type="url"
            value={draft.github}
            onChange={(v) => set("github", v)}
          />
          <Field
            label="LinkedIn URL"
            type="url"
            value={draft.linkedin}
            onChange={(v) => set("linkedin", v)}
          />
        </>
      )}
      {section === "profile" && (
        <>
          <ImageUpload
            label="Profile photo"
            src={preview || images[draft.profile_image] || ""}
            busy={uploading || busy}
            onUpload={upload}
          />
          {draft.profile_image && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                set("profile_image", "");
                setPreview("");
              }}
            >
              <Trash2 /> Remove photo
            </Button>
          )}
        </>
      )}
      {section === "settings" && (
        <>
          <Field
            label="Website title"
            value={draft.site_title}
            onChange={(v) => set("site_title", v)}
            required
          />
          <Field
            label="Website description"
            value={draft.site_description}
            onChange={(v) => set("site_description", v)}
            textarea
          />
        </>
      )}
      <FormActions
        busy={busy || uploading}
        cancel={() => {
          setDraft(settings);
          setPreview("");
        }}
      />
    </form>
  );
}
function ProjectsManager({
  projects,
  images,
  mutate,
  busy,
}: {
  projects: Project[];
  images: Record<string, string>;
  mutate: (input: Mutation) => Promise<boolean>;
  busy: boolean;
}) {
  const [editing, setEditing] = useState<Project | null>(null);
  function add() {
    setEditing({
      id: crypto.randomUUID(),
      name: "",
      description: "",
      details: "",
      category: "",
      technologies: [],
      thumbnail: "",
      gallery: [],
      live_url: "",
      github_url: "",
      marketplace_url: "",
      featured: false,
      published: false,
      sort_order: projects.length,
    });
  }
  async function remove(p: Project) {
    if (window.confirm(`Delete “${p.name}”? This cannot be undone.`))
      await mutate({ data: { kind: "delete-project", id: p.id } });
  }
  async function move(index: number, direction: number) {
    const ids = projects.map((p) => p.id);
    const a = ids[index];
    const b = ids[index + direction];
    if (!a || !b) return;
    ids[index] = b;
    ids[index + direction] = a;
    await mutate({ data: { kind: "reorder", ids } });
  }
  if (editing)
    return (
      <ProjectEditor
        key={editing.id}
        project={editing}
        images={images}
        busy={busy}
        onCancel={() => setEditing(null)}
        onSave={async (p) => {
          if (await mutate({ data: { kind: "project", value: p } })) setEditing(null);
        }}
      />
    );
  return (
    <>
      <div className="flex justify-between items-center mb-7">
        <p className="text-sm text-muted-foreground">Your published work and private drafts.</p>
        <Button onClick={add}>
          <Plus /> Add project
        </Button>
      </div>
      {projects.map((p, index) => (
        <div
          key={p.id}
          className="border-t border-border py-5 flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <h2 className="font-semibold text-lg">{p.name}</h2>
            <p className="text-xs text-muted-foreground mt-2">
              {p.category} · {p.published ? "Published" : "Private draft"}
              {p.featured ? " · Featured" : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Move ${p.name} up`}
              title="Move up"
              onClick={() => move(index, -1)}
              disabled={busy || index === 0}
            >
              <ArrowUp />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Move ${p.name} down`}
              title="Move down"
              onClick={() => move(index, 1)}
              disabled={busy || index === projects.length - 1}
            >
              <ArrowDown />
            </Button>
            <Button variant="outline" onClick={() => setEditing(p)}>
              <Pencil />
              Edit
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                mutate({ data: { kind: "project", value: { ...p, published: !p.published } } })
              }
              disabled={busy}
            >
              {p.published ? <EyeOff /> : <Globe />}
              {p.published ? "Unpublish" : "Publish"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete ${p.name}`}
              title="Delete project"
              onClick={() => remove(p)}
              disabled={busy}
            >
              <Trash2 className="text-destructive" />
            </Button>
          </div>
        </div>
      ))}
    </>
  );
}
function ProjectEditor({
  project,
  images,
  busy,
  onCancel,
  onSave,
}: {
  project: Project;
  images: Record<string, string>;
  busy: boolean;
  onCancel: () => void;
  onSave: (p: Project) => Promise<void>;
}) {
  const [draft, setDraft] = useState(project);
  const [technologies, setTechnologies] = useState(project.technologies.join(", "));
  const [uploading, setUploading] = useState(false);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const set = (key: keyof Project, value: string) => setDraft({ ...draft, [key]: value });
  async function upload(file: File, gallery: boolean) {
    setUploading(true);
    try {
      const result = await uploadImage(file, draft.id);
      setDraft((prev) =>
        gallery
          ? { ...prev, gallery: [...prev.gallery, result.path] }
          : { ...prev, thumbnail: result.path },
      );
      setPreviews((prev) => ({ ...prev, [result.path]: result.url }));
      toast.success("Image uploaded. Save to apply.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void onSave({
          ...draft,
          technologies: technologies
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        });
      }}
    >
      <Button type="button" variant="ghost" className="px-0 mb-6" onClick={onCancel}>
        <ArrowLeft /> Back to projects
      </Button>
      <div className="admin-grid">
        <Field label="Project name" value={draft.name} onChange={(v) => set("name", v)} required />
        <Field label="Category" value={draft.category} onChange={(v) => set("category", v)} />
        <Field
          label="Short description"
          value={draft.description}
          onChange={(v) => set("description", v)}
          textarea
        />
        <Field
          label="Project details"
          value={draft.details}
          onChange={(v) => set("details", v)}
          textarea
        />
        <Field
          label="Technologies (comma separated)"
          value={technologies}
          onChange={setTechnologies}
        />
        <Field
          label="Live website URL"
          value={draft.live_url}
          onChange={(v) => set("live_url", v)}
          type="url"
        />
        <Field
          label="GitHub repository URL"
          value={draft.github_url}
          onChange={(v) => set("github_url", v)}
          type="url"
        />
        <Field
          label="VS Code Marketplace URL"
          value={draft.marketplace_url}
          onChange={(v) => set("marketplace_url", v)}
          type="url"
        />
      </div>
      <div className="admin-section flex flex-wrap gap-7">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={draft.featured}
            onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
          />{" "}
          Featured project
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={draft.published}
            onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
          />{" "}
          Published on portfolio
        </label>
      </div>
      <div className="admin-grid">
        <div>
          <ImageUpload
            label="Project thumbnail"
            src={previews[draft.thumbnail] || images[draft.thumbnail] || ""}
            busy={busy || uploading}
            onUpload={(file) => upload(file, false)}
          />
          {draft.thumbnail && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => set("thumbnail", "")}
              className="mt-3"
            >
              <Trash2 />
              Remove thumbnail
            </Button>
          )}
        </div>
        <div>
          <ImageUpload
            label="Add gallery image"
            busy={busy || uploading || draft.gallery.length >= 20}
            onUpload={(file) => upload(file, true)}
          />
          <div className="grid grid-cols-2 gap-3 mt-4">
            {draft.gallery.map((path) => (
              <div key={path}>
                <img
                  src={previews[path] || images[path]}
                  alt="Gallery preview"
                  className="w-full aspect-video object-cover rounded-md"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setDraft({ ...draft, gallery: draft.gallery.filter((p) => p !== path) })
                  }
                >
                  <X />
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
      <FormActions busy={busy || uploading} cancel={onCancel} />
    </form>
  );
}
function SkillsManager({
  skills,
  mutate,
  busy,
}: {
  skills: Skill[];
  mutate: (input: Mutation) => Promise<boolean>;
  busy: boolean;
}) {
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<Skill | null>(null);
  return (
    <div className="max-w-2xl">
      <form
        className="flex gap-3 items-end mb-8"
        onSubmit={async (e) => {
          e.preventDefault();
          const value = editing
            ? { ...editing, name }
            : { id: crypto.randomUUID(), name, sort_order: skills.length };
          if (await mutate({ data: { kind: "skill", value } })) {
            setName("");
            setEditing(null);
          }
        }}
      >
        <div className="flex-1">
          <Field
            label={editing ? "Edit skill" : "Add skill"}
            value={name}
            onChange={setName}
            required
          />
        </div>
        <Button type="submit" disabled={busy}>
          {editing ? <Save /> : <Plus />}
          {editing ? "Save" : "Add"}
        </Button>
        {editing && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setEditing(null);
              setName("");
            }}
          >
            Cancel
          </Button>
        )}
      </form>
      {skills.map((skill) => (
        <div
          key={skill.id}
          className="flex items-center justify-between border-t border-border py-4"
        >
          <span>{skill.name}</span>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Edit ${skill.name}`}
              title="Edit skill"
              onClick={() => {
                setEditing(skill);
                setName(skill.name);
              }}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete ${skill.name}`}
              title="Delete skill"
              disabled={busy}
              onClick={() => {
                if (window.confirm(`Remove ${skill.name}?`))
                  void mutate({ data: { kind: "delete-skill", id: skill.id } });
              }}
            >
              <Trash2 className="text-destructive" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
