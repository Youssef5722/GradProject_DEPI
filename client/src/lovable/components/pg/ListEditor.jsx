import { Plus, Trash2, } from "lucide-react";

import { Button } from "@/components/ui/button";
import { newId } from "@/portfolio/rules";
import { usePortfolio } from "@/portfolio/store";


import { Field, TextAreaField } from "./Field";











function ListEditor({
  items,
  onChange,
  fields,
  noun,
  icon: Icon,
  emptyText,
}






) {
  const add = () => {
    const blank = { id: newId(noun) };
    for (const f of fields) blank[f.key] = "";
    onChange([...items, blank]);
  };
  const patch = (id, key, value) =>
    onChange(items.map((item) => (item.id === id ? { ...item, [key]: value } : item)));

  return (
    <div className="grid gap-3">
      {items.length === 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-input bg-muted/50 p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
            <Icon className="size-5" />
          </span>
          <p className="text-sm text-muted-foreground">{emptyText}</p>
        </div>
      )}
      {items.map((item, index) => (
        <div key={item.id} className="rounded-2xl border border-border bg-background p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              {noun} {index + 1}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              onClick={() => onChange(items.filter((i) => i.id !== item.id))}
            >
              <Trash2 /> Remove
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((f) =>
              f.multiline ? (
                <div key={f.key} className="sm:col-span-2">
                  <TextAreaField
                    label={f.label}
                    placeholder={f.placeholder}
                    rows={2}
                    value={item[f.key] ?? ""}
                    onChange={(v) => patch(item.id, f.key, v)}
                  />
                </div>
              ) : (
                <Field
                  key={f.key}
                  className={f.wide ? "sm:col-span-2" : ""}
                  label={f.label}
                  placeholder={f.placeholder}
                  value={item[f.key] ?? ""}
                  onChange={(v) => patch(item.id, f.key, v)}
                />
              ),
            )}
          </div>
        </div>
      ))}
      <Button type="button" variant="soft" className="h-10 justify-self-start px-5" onClick={add}>
        <Plus /> Add {noun.toLowerCase()}
      </Button>
    </div>
  );
}

// The item types are plain string records, so they pass through the generic editor unchanged.
const asItems = (list) => list ;

export function ExperienceEditor({ icon }) {
  const { draft, update } = usePortfolio();
  return (
    <ListEditor
      noun="Role"
      icon={icon}
      emptyText="No work experience added yet. Internships, part-time jobs and volunteering all count."
      items={asItems(draft.experience)}
      onChange={(items) => update((d) => ({ ...d, experience: items  }))}
      fields={[
        { key: "role", label: "Job title", placeholder: "Frontend Developer Intern" },
        { key: "company", label: "Company", placeholder: "Brightside Studio" },
        { key: "period", label: "Dates", placeholder: "Jun 2025 – Sep 2025", wide: true },
        {
          key: "description",
          label: "What you did",
          placeholder: "A sentence or two about your work.",
          multiline: true,
        },
      ]}
    />
  );
}

export function EducationEditor({ icon }) {
  const { draft, update } = usePortfolio();
  return (
    <ListEditor
      noun="School"
      icon={icon}
      emptyText="No education added yet. Add your degree, bootcamp or courses."
      items={asItems(draft.education)}
      onChange={(items) => update((d) => ({ ...d, education: items  }))}
      fields={[
        { key: "degree", label: "Degree or course", placeholder: "BSc Computer Science" },
        { key: "school", label: "School", placeholder: "Example University" },
        { key: "period", label: "Dates", placeholder: "2022 – 2026", wide: true },
      ]}
    />
  );
}

export function CertificationsEditor({ icon }) {
  const { draft, update } = usePortfolio();
  return (
    <ListEditor
      noun="Certificate"
      icon={icon}
      emptyText="No certifications added yet."
      items={asItems(draft.certifications)}
      onChange={(items) =>
        update((d) => ({ ...d, certifications: items  }))
      }
      fields={[
        { key: "name", label: "Certificate name", placeholder: "Responsive Web Design" },
        { key: "issuer", label: "Issued by", placeholder: "freeCodeCamp" },
        { key: "year", label: "Year", placeholder: "2024", wide: true },
      ]}
    />
  );
}
