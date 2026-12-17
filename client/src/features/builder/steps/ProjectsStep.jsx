
import ImageUpload from '../../../components/form/ImageUpload';
import { usePortfolio } from '../../../store/usePortfolio';
import ListEditor from '../../../components/form/ListEditor';
import TagInput from '../../../components/form/TagInput';
import AiAssist from '../../../components/form/AiAssist';
import { optimizeProjectDescription } from '../../../api/ai.js';

const EMPTY_PROJECT = {
  title: '',
  description: '',
  descriptionSource: 'manual',
  role: '',
  techStack: [],
  highlights: [],
  liveUrl: '',
  repoUrl: '',
  imageUrl: '',
  featured: false,
};

export default function ProjectsStep() {
  const { portfolio, addItem, updateItem, removeItem } = usePortfolio();

  const projects = portfolio?.projects ?? [];

  function handleAdd(project) {
    addItem('projects', project);
  }

  function handleUpdate(id, project) {
    updateItem('projects', id, project);
  }

  return (
    <section>
      <h2 className="h4 mb-2">Your Projects</h2>

      <p className="text-muted">
        Add the projects you want to showcase in your portfolio.
      </p>

      <ListEditor
        title="Projects"
        items={projects}
        initialValue={EMPTY_PROJECT}
        onAdd={handleAdd}
        onUpdate={handleUpdate}
        onDelete={(id) => removeItem('projects', id)}
        getItemTitle={(project) => project.title || 'Untitled Project'}
        emptyMessage="No projects added yet. Click Add to create your first project."

        renderItem={(project) => (
          <div>
            <h3 className="h6">{project.title}</h3>

            {project.role && (
              <p className="text-muted mb-1">{project.role}</p>
            )}

            <p className="mb-2">{project.description}</p>

            {project.highlights?.length > 0 && (
              <ul className="small mb-2 ps-3">
                {project.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            )}

            {project.imageUrl && (
              <img
                src={project.imageUrl}
                alt={project.title}
                style={{
                  width: '100%',
                  maxWidth: '250px',
                  height: '150px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  marginBottom: '12px',
                }}
              />
            )}

            {project.techStack?.length > 0 && (
              <div className="d-flex flex-wrap gap-1 mb-2">
                {project.techStack.map((tech) => (
                  <span key={tech} className="badge bg-secondary">
                    {tech}
                  </span>
                ))}
              </div>
            )}

            {project.liveUrl && (
              <p className="small mb-1">
                Live: {project.liveUrl}
              </p>
            )}

            {project.repoUrl && (
              <p className="small mb-1">
                GitHub: {project.repoUrl}
              </p>
            )}

            {project.featured && (
              <span className="badge bg-primary">Featured</span>
            )}
          </div>
        )}

        renderForm={({ value, onChange }) => (
          <div>
            {/* Project Name */}
            <div className="mb-3">
              <label className="form-label">Project Name *</label>

              <input
                className="form-control"
                value={value.title ?? ''}
                onChange={(e) =>
                  onChange({ ...value, title: e.target.value })
                }
                placeholder="Enter project name"
                required
              />
            </div>

            {/* Your Role */}
            <div className="mb-3">
              <label className="form-label">Your Role</label>

              <input
                className="form-control"
                value={value.role ?? ''}
                onChange={(e) =>
                  onChange({ ...value, role: e.target.value })
                }
                placeholder="e.g. Frontend Developer"
              />
            </div>

            {/* Description */}
            <div className="mb-3">
              <label className="form-label">Description *</label>

              <textarea
                className="form-control"
                rows="4"
                value={value.description ?? ''}
                onChange={(e) => {
                  const nextSource =
                    value.descriptionSource === 'ai-optimized' ||
                    value.descriptionSource === 'ai-edited'
                      ? 'ai-edited'
                      : 'manual';
                  onChange({
                    ...value,
                    description: e.target.value,
                    descriptionSource: nextSource,
                  });
                }}
                placeholder="Describe your project"
                required
              />

              <AiAssist
                value={value.description ?? ''}
                generateLabel={
                  value.description?.trim()
                    ? 'Optimize Description'
                    : 'Generate Description with AI'
                }
                compareOriginal
                discardLabel="Reject"
                disabled={
                  !value.title?.trim() ||
                  (!value.description?.trim() &&
                    !(value.highlights ?? []).some((item) => item?.trim()))
                }
                disabledReason="Enter a project title and a short draft description or highlight first."
                onGenerate={async () => {
                  const result = await optimizeProjectDescription({
                    title: value.title,
                    description: value.description,
                    role: value.role,
                    techStack: value.techStack,
                    highlights: value.highlights,
                    tone: portfolio?.about?.tone || 'Professional',
                  });

                  return result.description;
                }}
                onAccept={(description) =>
                  onChange({
                    ...value,
                    description,
                    descriptionSource: 'ai-optimized',
                  })
                }
              />
            </div>

            {/* Tech Stack */}
            <div className="mb-3">
              <TagInput
                label="Tech Stack"
                name="project-tech-stack"
                value={value.techStack ?? []}
                onChange={(techStack) =>
                  onChange({ ...value, techStack })
                }
                placeholder="Type technology and press Enter"
              />
            </div>

            {/* Highlights */}
            <div className="mb-3">
              <TagInput
                label="Highlights"
                name="project-highlights"
                value={value.highlights ?? []}
                onChange={(highlights) =>
                  onChange({ ...value, highlights })
                }
                placeholder="Add a key outcome and press Enter"
              />
            </div>

            {/* Project Cover Image */}
            <div className="mb-3">
              <ImageUpload
                label="Project Cover Image"
                value={value.imageUrl || ''}
                maxWidth={1200}
                onChange={(image) =>
                  onChange({
                    ...value,
                    imageUrl: image,
                  })
                }
              />
            </div>

            {/* Live URL */}
            <div className="mb-3">
              <label className="form-label">Live URL</label>

              <input
                type="url"
                className="form-control"
                value={value.liveUrl ?? ''}
                onChange={(e) =>
                  onChange({ ...value, liveUrl: e.target.value })
                }
                placeholder="https://example.com"
              />
            </div>

            {/* GitHub URL */}
            <div className="mb-3">
              <label className="form-label">GitHub URL</label>

              <input
                type="url"
                className="form-control"
                value={value.repoUrl ?? ''}
                onChange={(e) =>
                  onChange({ ...value, repoUrl: e.target.value })
                }
                placeholder="https://github.com/username/project"
              />
            </div>

            {/* Featured Project */}
            <div className="form-check">
              <input
                id="project-featured"
                type="checkbox"
                className="form-check-input"
                checked={Boolean(value.featured)}
                onChange={(e) =>
                  onChange({
                    ...value,
                    featured: e.target.checked,
                  })
                }
              />

              <label
                htmlFor="project-featured"
                className="form-check-label"
              >
                Featured Project
              </label>
            </div>
          </div>
        )}
      />
    </section>
  );
}
