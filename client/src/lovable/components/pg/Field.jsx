import { AlertCircle, } from "lucide-react";
import { useId, useState, } from "react";

import { cn } from "@/lib/utils";













export const inputBase =
  "w-full rounded-xl border border-input bg-card px-4 text-sm text-foreground shadow-xs transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:outline-hidden focus:ring-4 focus:ring-primary/15";

export function Field({
  label,
  value,
  onChange,
  icon: Icon,
  error = "",
  forceError = false,
  hint,
  optional = false,
  required,
  className,
  ...rest
}) {
  const id = useId();
  const [touched, setTouched] = useState(false);
  const showError = Boolean(error) && (touched || forceError);
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-foreground">
        {label}
        {required && (
          <span className="text-destructive" aria-hidden>
            *
          </span>
        )}
        {optional && (
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            Optional
          </span>
        )}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            className={cn(
              "pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2",
              showError ? "text-destructive" : "text-muted-foreground",
            )}
          />
        )}
        <input
          id={id}
          value={value}
          required={required}
          aria-invalid={showError}
          aria-describedby={showError ? `${id}-error` : hint ? `${id}-hint` : undefined}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setTouched(true)}
          className={cn(
            inputBase,
            "h-11",
            Icon && "pl-10",
            showError && "border-destructive focus:border-destructive focus:ring-destructive/15",
          )}
          {...rest}
        />
      </div>
      {showError ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-destructive">
          <AlertCircle className="size-3.5 shrink-0" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  hint,
  optional = false,
  maxLength,
}








) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-foreground">
        {label}
        {optional && (
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            Optional
          </span>
        )}
      </label>
      <textarea
        id={id}
        value={value}
        rows={rows}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputBase, "resize-y py-3 leading-relaxed")}
      />
      <div className="mt-1.5 flex justify-between gap-3 text-xs text-muted-foreground">
        <span>{hint}</span>
        {maxLength && (
          <span className="tabular-nums">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}

export function SectionHeading({
  title,
  description,
  badge,
}



) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {badge}
    </div>
  );
}

export function Panel({ children, className }) {
  return (
    <div className={cn("rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7", className)}>
      {children}
    </div>
  );
}
