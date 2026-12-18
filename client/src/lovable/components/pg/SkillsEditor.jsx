import { Code2, Plus, Sparkles, X } from "lucide-react";
import { useState, } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { addSkill, MAX_SKILL_LENGTH } from "@/portfolio/rules";
import { usePortfolio } from "@/portfolio/store";

import { inputBase } from "./Field";

const SUGGESTIONS = ["HTML", "CSS", "JavaScript", "React", "Python", "C++", "Git", "Bootstrap"];

export function SkillsEditor() {
  const { draft, update } = usePortfolio();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  const add = (name) => {
    const result = addSkill(draft.skills, name);
    if (!result.ok) {
      setError(result.error);
      return false;
    }
    update((d) => ({ ...d, skills: result.skills }));
    setError("");
    return true;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (add(input)) {
      toast.success(`${input.trim()} added to your skills`);
      setInput("");
    }
  };

  const remove = (skill) => {
    update((d) => ({ ...d, skills: d.skills.filter((s) => s !== skill) }));
    toast(`${skill} removed`);
  };

  const suggestions = SUGGESTIONS.filter(
    (s) => !draft.skills.some((skill) => skill.toLowerCase() === s.toLowerCase()),
  );

  return (
    <div>
      <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Code2 className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            aria-label="Skill name"
            aria-invalid={Boolean(error)}
            value={input}
            maxLength={MAX_SKILL_LENGTH + 10}
            onChange={(e) => {
              setInput(e.target.value);
              setError("");
            }}
            placeholder="e.g. TypeScript"
            className={cn(
              inputBase,
              "h-11 pl-10",
              error && "border-destructive focus:border-destructive focus:ring-destructive/15",
            )}
          />
        </div>
        <Button type="submit" variant="hero" className="h-11 px-6">
          <Plus /> Add Skill
        </Button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-destructive">
          {error}
        </p>
      )}

      <div className="mt-6">
        {draft.skills.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-input bg-muted/50 px-6 py-10 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Sparkles className="size-6" />
            </span>
            <p className="mt-4 font-bold text-foreground">No skills yet</p>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              Add the languages, frameworks and tools you&apos;re comfortable with.
            </p>
          </div>
        ) : (
          <>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Your skills · {draft.skills.length}
            </p>
            <ul className="flex flex-wrap gap-2">
              {draft.skills.map((skill) => (
                <li
                  key={skill}
                  className="group flex items-center gap-2 rounded-full border border-primary/15 bg-secondary py-1.5 pl-2 pr-1.5 text-sm font-semibold text-secondary-foreground transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft"
                >
                  <span className="flex size-6 items-center justify-center rounded-full bg-card text-[11px] font-extrabold text-primary">
                    {skill.charAt(0).toUpperCase()}
                  </span>
                  {skill}
                  <button
                    type="button"
                    aria-label={`Remove ${skill}`}
                    onClick={() => remove(skill)}
                    className="flex size-6 cursor-pointer items-center justify-center rounded-full text-primary/60 transition-colors hover:bg-destructive hover:text-destructive-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {suggestions.length > 0 && (
        <div className="mt-6 border-t border-border pt-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Quick add
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => add(s)}
                className="flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-input bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <Plus className="size-3" /> {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
