
import { usePortfolio } from '../../../store/usePortfolio';
import TextArea from '../../../components/form/TextArea';
import AiAssist from '../../../components/form/AiAssist';
import { generateAbout } from '../../../api/ai.js';

const TONES = [
  'Professional',
  'Friendly',
  'Confident',
  'Concise',
];

export default function AboutStep() {
  const { portfolio, updateSection } = usePortfolio();

  const about = portfolio?.about ?? {
    text: '',
    source: 'manual',
    tone: 'Professional',
  };

  function updateAbout(field, value) {
    updateSection('about', {
      [field]: value,
    });
  }

  const hasSkills = (portfolio?.skills ?? []).some((group) =>
    (group.items ?? []).some((item) => item?.name?.trim())
  );

  const hasAboutContext = Boolean(
    portfolio?.profile?.headline?.trim() ||
      hasSkills ||
      (portfolio?.experience ?? []).length > 0 ||
      (portfolio?.projects ?? []).length > 0
  );

  async function handleGenerateAbout() {
    const result = await generateAbout({
      tone: about.tone || 'Professional',
      profile: portfolio?.profile,
      skills: portfolio?.skills,
      experience: portfolio?.experience,
      projects: portfolio?.projects,
    });

    return result.text;
  }

  return (
    <section>
      <h2 className="h4 mb-3">About Me</h2>

      <TextArea
        label="Tell us about yourself"
        name="about"
        value={about.text ?? ''}
        onChange={(event) => {
          const nextSource =
            about.source === 'ai' || about.source === 'ai-edited'
              ? 'ai-edited'
              : 'manual';
          updateSection('about', {
            text: event.target.value,
            source: nextSource,
          });
        }}
        placeholder="Write a short introduction about yourself, your experience, and your goals..."
        rows={7}
        required
      />

      <AiAssist
        value={about.text ?? ''}
        onGenerate={handleGenerateAbout}
        onAccept={(text) =>
          updateSection('about', {
            text,
            source: 'ai',
          })
        }
        discardLabel="Cancel"
        disabled={!hasAboutContext}
        disabledReason="Add your headline and at least one skill or project before generating."
      />

      <div className="mb-3 mt-4">
        <label htmlFor="about-tone" className="form-label">
          Writing Tone
        </label>

        <select
          id="about-tone"
          className="form-select"
          value={about.tone ?? 'Professional'}
          onChange={(event) =>
            updateAbout('tone', event.target.value)
          }
        >
          {TONES.map((tone) => (
            <option key={tone} value={tone}>
              {tone}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
