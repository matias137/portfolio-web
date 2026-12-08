import type { ProjectItem, ProjectSlug } from '../data/portfolioData';
import {
  IconArrowRight,
  IconBell,
  IconDevice,
  IconHub,
  IconMapZone,
  IconWorkflow,
  IconWrench,
} from './FlatIcons';

interface ProjectBoxesProps {
  projects: ProjectItem[];
  buildCaseHref: (slug: ProjectSlug) => string;
  onOpenCase: (slug: ProjectSlug) => void;
}

function CoreIcon({ slug }: { slug: ProjectItem['slug'] }) {
  switch (slug) {
    case 'eor':
      return <IconWorkflow size={18} />;
    case 'dash':
      return <IconHub size={18} />;
    case 'base':
      return <IconWrench size={18} />;
    default:
      return <IconWorkflow size={18} />;
  }
}

export function ProjectBoxes({ projects, buildCaseHref, onOpenCase }: ProjectBoxesProps) {
  const coreProjects = projects.filter((p) => p.tier === 'core');
  const complementary = projects.find((p) => p.tier === 'complementary');

  return (
    <section id="proyectos" className="section-block" aria-labelledby="proyectos-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 id="proyectos-heading" className="section-title">
              Casos seleccionados
            </h2>
            <p className="section-subtitle">
              Decisiones de producto, interfaces en operación y evolución continua.
            </p>
          </div>
        </div>

        <div className="boxes-grid">
          {coreProjects.map((project) => (
            <article key={project.slug} className="project-box">
              <div>
                <div className="project-box-top">
                  <span className="project-kicker">{project.kicker}</span>
                  <span className="project-icon-badge" aria-hidden="true">
                    <CoreIcon slug={project.slug} />
                  </span>
                </div>
                <h3 className="project-title">{project.title}</h3>
                <p className="project-subtitle">{project.subtitle}</p>
                <p className="project-summary">{project.summary}</p>
              </div>

              <div className="box-mini-flow" aria-label={`Flujo de ${project.title}`}>
                {project.miniFlow.map((step, index) => (
                  <span key={step}>
                    {index > 0 && <span className="arrow-sep"> → </span>}
                    {step}
                  </span>
                ))}
              </div>

              <div>
                <div className="chip-row" style={{ marginBottom: 16 }}>
                  {project.stackTags.slice(0, 4).map((tag) => (
                    <span key={tag} className="chip">
                      {tag}
                    </span>
                  ))}
                </div>
                <a
                  href={buildCaseHref(project.slug)}
                  className="btn btn-secondary btn-md"
                  style={{ width: '100%' }}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                    e.preventDefault();
                    onOpenCase(project.slug);
                  }}
                >
                  <span>Ver caso</span>
                  <IconArrowRight size={18} />
                </a>
              </div>
            </article>
          ))}
        </div>

        {complementary && (
          <div className="complementary-wrapper">
            <article className="complementary-box">
              <div>
                <span className="project-kicker">{complementary.kicker}</span>
                <h3 className="project-title" style={{ marginTop: 8 }}>
                  {complementary.title}
                </h3>
                <p className="project-summary" style={{ marginBottom: 20 }}>
                  {complementary.summary}
                </p>
                <a
                  href={buildCaseHref(complementary.slug)}
                  className="btn btn-secondary btn-md"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                    e.preventDefault();
                    onOpenCase(complementary.slug);
                  }}
                >
                  <span>Explorar módulos</span>
                  <IconArrowRight size={18} />
                </a>
              </div>

              <div className="complementary-pillars">
                <div className="pillar-mini">
                  <IconBell size={18} />
                  <span>Notificaciones de vacío (alertas sin ruido)</span>
                </div>
                <div className="pillar-mini">
                  <IconMapZone size={18} />
                  <span>Seguimiento de viajes por zona en Sheets</span>
                </div>
                <div className="pillar-mini">
                  <IconDevice size={18} />
                  <span>MDM Android y despliegue en modo Kiosk</span>
                </div>
              </div>
            </article>
          </div>
        )}
      </div>
    </section>
  );
}
