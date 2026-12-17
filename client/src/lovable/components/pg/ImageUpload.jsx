import { ImagePlus, RefreshCw, Trash2, Upload, User } from "lucide-react";
import { useRef, useState, } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ACCEPT = ["image/png", "image/jpeg", "image/webp"];
const MAX_MB = 2;

export function readImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!ACCEPT.includes(file.type)) {
      reject(new Error("Please choose a PNG, JPG or WebP image."));
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      reject(new Error(`Please choose an image smaller than ${MAX_MB} MB.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("We couldn't read that image. Please try another."));
    reader.readAsDataURL(file);
  });
}

export function ImageUpload({
  value,
  onChange,
  label = "Profile Image",
  shape = "circle",
}




) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file) => {
    if (!file) return;
    try {
      onChange(await readImageFile(file));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div>
      <p className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-foreground">
        {label}
        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          Optional
        </span>
      </p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex flex-col items-center gap-5 rounded-2xl border-2 border-dashed p-5 transition-colors sm:flex-row",
          dragging ? "border-primary bg-secondary" : "border-input bg-muted/50",
        )}
      >
        <div
          className={cn(
            "relative shrink-0 overflow-hidden bg-gradient-brand p-[3px] shadow-glow",
            shape === "circle" ? "size-24 rounded-full" : "h-24 w-36 rounded-2xl",
          )}
        >
          {value ? (
            <img
              src={value}
              alt={`${label} preview`}
              className={cn(
                "size-full object-cover object-top",
                shape === "circle" ? "rounded-full" : "rounded-[13px]",
              )}
            />
          ) : (
            <div
              className={cn(
                "flex size-full items-center justify-center bg-secondary text-primary",
                shape === "circle" ? "rounded-full" : "rounded-[13px]",
              )}
            >
              {shape === "circle" ? (
                <User className="size-10" strokeWidth={1.5} />
              ) : (
                <ImagePlus className="size-8" strokeWidth={1.5} />
              )}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="text-sm font-semibold text-foreground">
            {value ? "Looking good!" : "Drag and drop an image here"}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            PNG, JPG or WebP, up to {MAX_MB} MB.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
            <Button type="button" variant="soft" size="sm" onClick={() => inputRef.current?.click()}>
              {value ? <RefreshCw /> : <Upload />}
              {value ? "Replace image" : "Upload image"}
            </Button>
            {value && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => onChange("")}
              >
                <Trash2 /> Remove
              </Button>
            )}
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT.join(",")}
          className="sr-only"
          aria-label={label}
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
