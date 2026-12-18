import { ExternalLink, FolderPlus, Github, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, } from "react";
import { toast } from "sonner";

import { ProjectThumb } from "@/components/portfolio/shared";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { newId, requiredError, urlError } from "@/portfolio/rules";
import { usePortfolio } from "@/portfolio/store";


import { Field, TextAreaField } from "./Field";
import { ImageUpload } from "./ImageUpload";










const BLANK = {
  name: "",
  description: "",
  technologies: "",
  image: "",
  liveUrl: "",
  githubUrl: "",
};

function ProjectForm({
  initial,
  onSave,
  onCancel,
}



) {
  const [form, setForm] = useState(
    initial ? { ...initial, technologies: initial.technologies.join(", ") } : BLANK,
  );
  const [submitted, setSubmitted] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const errors = {
    name: requiredError(form.name, "Project name"),
    description: requiredError(form.description, "Project description"),
    technologies: requiredError(form.technologies, "At least one technology"),
    liveUrl: urlError(form.liveUrl),
    githubUrl: urlError(form.githubUrl),
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const submit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (!hasErrors) onSave(form);
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <Field
        label="Project Name"
        required
        placeholder="e.g. TaskFlow"
        value={form.name}
        onChange={(name) => set({ name })}
        error={errors.name}
        forceError={submitted}
      />
      <div>
        <TextAreaField
          label="Project Description"
          placeholder="What does it do, and what was your part in it?"
          rows={3}
          maxLength={280}
          value={form.description}
          onChange={(description) => set({ description })}
        />
        {submitted && errors.description && (
          <p className="-mt-3 text-xs font-medium text-destructive">{errors.description}</p>
        )}
      </div>
      <Field
        label="Technologies Used"
        required
        placeholder="React, CSS, Node.js"
        hint="Separate each technology with a comma."
        value={form.technologies}
        onChange={(technologies) => set({ technologies })}
        error={errors.technologies}
        forceError={submitted}
      />
      <ImageUpload
        label="Project Image"
        shape="wide"
        value={form.image}
        onChange={(image) => set({ image })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Live Demo URL"
          optional
          type="url"
          icon={ExternalLink}
          placeholder="https://"
          value={form.liveUrl}
          onChange={(liveUrl) => set({ liveUrl })}
          error={errors.liveUrl}
          forceError={submitted}
        />
        <Field
          label="GitHub URL"
          optional
          type="url"
          icon={Github}
          placeholder="https://github.com/…"
          value={form.githubUrl}
          onChange={(githubUrl) => set({ githubUrl })}
          error={errors.githubUrl}
          forceError={submitted}
        />
      </div>
      <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="pill" className="h-11 px-6" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="hero" className="h-11 px-6">
          Save Project
        </Button>
      </div>
    </form>
  );
}

export function ProjectsEditor() {
  const { draft, update } = usePortfolio();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const save = (values) => {
    const technologies = values.technologies
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const fields = {
      name: values.name.trim(),
      description: values.description.trim(),
      technologies,
      image: values.image,
      liveUrl: values.liveUrl.trim(),
      githubUrl: values.githubUrl.trim(),
    };
    if (editing && editing !== "new") {
      const id = editing.id;
      update((d) => ({
        ...d,
        projects: d.projects.map((p) => (p.id === id ? { ...p, ...fields } : p)),
      }));
      toast.success("Project updated");
    } else {
      update((d) => ({ ...d, projects: [...d.projects, { id: newId("project"), ...fields }] }));
      toast.success("Project saved successfully");
    }
    setEditing(null);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const { id, name } = deleting;
    update((d) => ({ ...d, projects: d.projects.filter((p) => p.id !== id) }));
    toast(`"${name}" was deleted`);
    setDeleting(null);
  };

  return (
    <div>
      {draft.projects.length === 0 ? (
        <div className="relative flex flex-col items-center overflow-hidden rounded-3xl border border-dashed border-input bg-gradient-soft px-6 py-12 text-center">
          <div className="relative mb-5 h-24 w-40">
            <div className="absolute left-2 top-3 h-20 w-28 -rotate-6 rounded-2xl bg-primary/15" />
            <div className="absolute right-2 top-1 h-20 w-28 rotate-6 rounded-2xl bg-primary-glow/25" />
            <div className="absolute inset-x-5 top-0 flex h-24 items-center justify-center rounded-2xl bg-card shadow-float">
              <FolderPlus className="size-9 text-primary" strokeWidth={1.5} />
            </div>
          </div>
          <p className="text-lg font-extrabold text-ink">No projects yet</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Start showcasing your work by adding your first project.
          </p>
          <Button variant="hero" className="mt-5 h-11 px-6" onClick={() => setEditing("new")}>
            <Plus /> Add Your First Project
          </Button>
        </div>
      ) : (
        <>
          <ul className="grid gap-4">
            {draft.projects.map((project, index) => (
              <li
                key={project.id}
                className="grid gap-4 rounded-2xl border border-border bg-card p-3 shadow-soft transition-shadow hover:shadow-float sm:grid-cols-[9.5rem_minmax(0,1fr)]"
              >
                <ProjectThumb
                  project={project}
                  index={index}
                  className="aspect-[16/10] w-full rounded-xl sm:aspect-auto sm:h-full sm:min-h-28"
                />
                <div className="min-w-0 py-1 pr-1">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                    <h3 className="truncate text-base font-bold text-ink">{project.name}</h3>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 rounded-full text-muted-foreground hover:text-primary"
                        aria-label={`Edit ${project.name}`}
                        onClick={() => setEditing(project)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Delete ${project.name}`}
                        onClick={() => setDeleting(project)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {project.description}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.liveUrl && (
                      <span className="flex items-center gap-1 text-xs font-medium text-success">
                        <ExternalLink className="size-3" /> Live demo
                      </span>
                    )}
                    {project.githubUrl && (
                      <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        <Github className="size-3" /> GitHub
                      </span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/30 bg-secondary/60 py-4 text-sm font-bold text-primary transition-colors hover:border-primary hover:bg-secondary"
          >
            <Plus className="size-4" /> Add New Project
          </button>
        </>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[92dvh] max-w-xl overflow-y-auto rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">
              {editing && editing !== "new" ? "Edit Project" : "Add New Project"}
            </DialogTitle>
            <DialogDescription>
              Share what you built — it appears in your portfolio as soon as you save.
            </DialogDescription>
          </DialogHeader>
          {editing !== null && (
            <ProjectForm
              key={editing === "new" ? "new" : editing.id}
              initial={editing === "new" ? null : editing}
              onSave={save}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &quot;{deleting?.name}&quot;?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the project from your portfolio. You can&apos;t undo this.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Keep project</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={confirmDelete}
            >
              Delete project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
