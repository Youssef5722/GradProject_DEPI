import { Briefcase, Github, Globe, Linkedin, Mail, User } from "lucide-react";

import { emailError, requiredError, urlError } from "@/portfolio/rules";
import { usePortfolio } from "@/portfolio/store";

import { Field } from "./Field";
import { ImageUpload } from "./ImageUpload";

export function PersonalForm({ forceErrors = false }) {
  const { draft, updatePersonal } = usePortfolio();
  const p = draft.personalInfo;
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Full Name"
          required
          icon={User}
          placeholder="e.g. Alex Morgan"
          value={p.fullName}
          onChange={(fullName) => updatePersonal({ fullName })}
          error={requiredError(p.fullName, "Full name")}
          forceError={forceErrors}
          autoComplete="name"
        />
        <Field
          label="Professional Title"
          required
          icon={Briefcase}
          placeholder="e.g. Frontend Developer"
          value={p.professionalTitle}
          onChange={(professionalTitle) => updatePersonal({ professionalTitle })}
          error={requiredError(p.professionalTitle, "Professional title")}
          forceError={forceErrors}
        />
      </div>
      <ImageUpload value={p.profileImage} onChange={(profileImage) => updatePersonal({ profileImage })} />
      <Field
        label="Email Address"
        required
        type="email"
        icon={Mail}
        placeholder="you@example.com"
        value={p.email}
        onChange={(email) => updatePersonal({ email })}
        error={emailError(p.email, true)}
        forceError={forceErrors}
        autoComplete="email"
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="GitHub URL"
          optional
          type="url"
          icon={Github}
          placeholder="https://github.com/username"
          value={p.github}
          onChange={(github) => updatePersonal({ github })}
          error={urlError(p.github)}
        />
        <Field
          label="LinkedIn URL"
          optional
          type="url"
          icon={Linkedin}
          placeholder="https://linkedin.com/in/username"
          value={p.linkedin}
          onChange={(linkedin) => updatePersonal({ linkedin })}
          error={urlError(p.linkedin)}
        />
      </div>
      <Field
        label="Personal Website URL"
        optional
        type="url"
        icon={Globe}
        placeholder="https://yourname.dev"
        value={p.website}
        onChange={(website) => updatePersonal({ website })}
        error={urlError(p.website)}
      />
    </div>
  );
}
