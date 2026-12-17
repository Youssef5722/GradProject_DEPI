import { createContext, useCallback, useContext, useMemo, useState, } from "react";

import { EMPTY_DRAFT } from "./empty";
import { SAMPLE_CV_DRAFT, SAMPLE_DRAFT } from "./sample";
import { DEFAULT_VISIBILITY, TEMPLATE_SPECS } from "./specs";


 







export const CV_SECTION_LABELS = {
  summary: "Professional Summary",
  experience: "Work Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
};

const DEFAULT_CV_ORDER = [
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
];

 


























const Ctx = createContext(null);

export function PortfolioProvider({ children }) {
  const [draft, setDraft] = useState(SAMPLE_DRAFT);
  const [source, setSource] = useState("sample");
  const [templateId, setTemplateId] = useState("modern");
  const [templateChosen, setTemplateChosen] = useState(false);
  const [mode, setMode] = useState("light");
  const [visibility, setVisibility] = useState(DEFAULT_VISIBILITY);
  const [cvOrder, setCvOrder] = useState(DEFAULT_CV_ORDER);
  const [cvFile, setCvFile] = useState(null);
  const [revision, setRevision] = useState(0);

  const update = useCallback((fn) => {
    setDraft(fn);
    setRevision((r) => r + 1);
  }, []);

  const updatePersonal = useCallback(
    (patch) =>
      update((d) => ({ ...d, personalInfo: { ...d.personalInfo, ...patch } })),
    [update],
  );

  const setTemplate = useCallback((id) => {
    setTemplateId(id);
    setTemplateChosen(true);
  }, []);

  const setVisible = useCallback((key, visible) => {
    setVisibility((v) => ({ ...v, [key]: visible }));
  }, []);

  const moveCvSection = useCallback((key, direction) => {
    setCvOrder((order) => {
      const from = order.indexOf(key);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= order.length) return order;
      const next = [...order];
      next.splice(from, 1);
      next.splice(to, 0, key);
      return next;
    });
  }, []);

  const startFromScratch = useCallback(() => {
    setDraft(EMPTY_DRAFT);
    setSource("scratch");
    setRevision((r) => r + 1);
  }, []);

  const loadCvData = useCallback(() => {
    setDraft(SAMPLE_CV_DRAFT);
    setSource("cv");
    setRevision((r) => r + 1);
  }, []);

  const loadSample = useCallback(() => {
    setDraft(SAMPLE_DRAFT);
    setSource("sample");
    setRevision((r) => r + 1);
  }, []);

  const value = useMemo(
    () => ({
      draft,
      source,
      templateId,
      templateChosen,
      spec: { ...TEMPLATE_SPECS[templateId], visibility, mode },
      mode,
      setMode,
      visibility,
      cvOrder,
      cvFile,
      revision,
      update,
      updatePersonal,
      setTemplate,
      setVisible,
      moveCvSection,
      setCvFile,
      startFromScratch,
      loadCvData,
      loadSample,
    }),
    [
      draft,
      source,
      templateId,
      templateChosen,
      mode,
      visibility,
      cvOrder,
      cvFile,
      revision,
      update,
      updatePersonal,
      setTemplate,
      setVisible,
      moveCvSection,
      startFromScratch,
      loadCvData,
      loadSample,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePortfolio() {
  const store = useContext(Ctx);
  if (!store) throw new Error("usePortfolio must be used inside PortfolioProvider");
  return store;
}
