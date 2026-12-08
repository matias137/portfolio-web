import { Suspense, lazy } from 'react';
import {
  FALLBACK_CASE_DETAILS,
  type ProjectCaseDetail,
  type ProjectItem,
} from '../data/portfolioData';
import { IconArrowLeft, IconArrowRight } from './FlatIcons';
import { EorInfographic } from './EorInfographic';
import { DashHubInteractive } from './DashHubInteractive';

// Grupo G3 (/db-render-arch): Code-splitting lazy por caso para mantener la portada (#inicio) en 0 KB de fixtures
const EorIndividualUiMock = lazy(() =>
  import('./EorIndividualUiMock').then((m) => ({ default: m.EorIndividualUiMock }))
);
const DashOverlayUiMock = lazy(() =>
  import('./DashOverlayUiMock').then((m) => ({ default: m.DashOverlayUiMock }))
);
const BaseWorkshopSandbox = lazy(() =>
  import('./BaseWorkshopSandbox').then((m) => ({ default: m.BaseWorkshopSandbox }))
);
const ComplementaryOpsView = lazy(() =>
  import('./ComplementaryOpsView').then((m) => ({ default: m.ComplementaryOpsView }))
);

function EmbedFallback({ label }: { label: string }) {
  return (
    <div
      className="interactive-stage"
      style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}
      role="status"
      aria-live="polite"
    >
      Cargando {label}...
    </div>
  );
}

interface CaseStudyPageProps {
  project: ProjectItem;
  allProjects: ProjectItem[];
  detail: ProjectCaseDetail | null;
  detailSource: 'postgres' | 'memory-seed' | 'fallback';
  onBack: () => void;
  onNavigateCase: (slug: ProjectItem['slug']) => void;
}

export function CaseStudyPage({
  project,
  allProjects,
  detail,
  onBack,
  onNavigateCase,
}: CaseStudyPageProps) {
  const activeDetail = detail ?? FALLBACK_CASE_DETAILS[project.slug];
  const currentIndex = allProjects.findIndex((p) => p.slug === project.slug);
  const nextProject = allProjects[(currentIndex + 1) % allProjects.length];

  return (
    <article className="case-page">
      <div className="container">
        <div className="case-back-bar">
          <button type="button" className="btn btn-secondary btn-md" onClick={onBack}>
            <IconArrowLeft size={18} />
            <span>Volver</span>
          </button>

          <span className="chip">/caso/{project.slug}</span>
        </div>

        <header className="case-header">
          <span className="project-kicker">{project.kicker}</span>
          <h1 className="case-title">{project.title}</h1>
          <p className="case-lead">{project.subtitle}</p>
        </header>

        {project.slug === 'eor' && (
          <>
            <section className="case-section" aria-labelledby="eor-ui-heading">
              <h2 id="eor-ui-heading" className="case-section-title">
                Interfaz en operación
              </h2>
              <Suspense fallback={<EmbedFallback label="interfaz operativa de EOR" />}>
                <EorIndividualUiMock fixture={activeDetail.mockupFixture} />
              </Suspense>
            </section>

            <section className="case-section" aria-labelledby="eor-flow-heading">
              <h2 id="eor-flow-heading" className="case-section-title">
                Circuito de datos
              </h2>
              <EorInfographic />
            </section>
          </>
        )}

        {project.slug === 'dash' && (
          <>
            <section className="case-section" aria-labelledby="dash-ui-heading">
              <h2 id="dash-ui-heading" className="case-section-title">
                Interfaz en operación
              </h2>
              <Suspense fallback={<EmbedFallback label="tablero DASH" />}>
                <DashOverlayUiMock fixture={activeDetail.mockupFixture} />
              </Suspense>
            </section>

            <section className="case-section" aria-labelledby="dash-hub-heading">
              <h2 id="dash-hub-heading" className="case-section-title">
                De Sheets directo a Tablero
              </h2>
              <DashHubInteractive />
            </section>
          </>
        )}

        {project.slug === 'base' && (
          <section className="case-section" aria-labelledby="base-ui-heading">
            <h2 id="base-ui-heading" className="case-section-title">
              Vistas del sistema en operación
            </h2>
            <Suspense fallback={<EmbedFallback label="vistas de BASE" />}>
              <BaseWorkshopSandbox fixture={activeDetail.mockupFixture} />
            </Suspense>
          </section>
        )}

        {project.slug === 'operativas-mdm' && (
          <section className="case-section" aria-labelledby="ops-ui-heading">
            <h2 id="ops-ui-heading" className="case-section-title">
              Módulos cotidianos y despliegue
            </h2>
            <Suspense fallback={<EmbedFallback label="módulos operativos" />}>
              <ComplementaryOpsView />
            </Suspense>
          </section>
        )}

        <section className="case-section" aria-labelledby="decisions-heading">
          <h2 id="decisions-heading" className="case-section-title">
            Decisiones de producto
          </h2>

          <div className="story-grid">
            <div className="story-card">
              <h4>Contexto de uso</h4>
              <p style={{ fontSize: 15, color: 'var(--color-text-main)' }}>
                {activeDetail.userContext}
              </p>
            </div>

            <div className="story-card">
              <h4>Por qué se diseñó así</h4>
              <ul className="decision-list">
                {activeDetail.designDecisions.map((decision) => (
                  <li key={decision}>{decision}</li>
                ))}
              </ul>
            </div>

            {activeDetail.uiHighlights.length > 0 && (
              <div className="story-card">
                <h4>Detalles de interfaz destacados</h4>
                <div style={{ display: 'grid', gap: 10 }}>
                  {activeDetail.uiHighlights.map((hl) => (
                    <div key={hl.title}>
                      <strong style={{ fontSize: 14 }}>{hl.title}</strong>
                      <p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>
                        {hl.rationale}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="story-card">
              <h4>Evolución del producto</h4>
              <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 12 }}>
                {activeDetail.evolutionNotes}
              </p>
              <div className="chip-row">
                {project.stackTags.map((tag) => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="case-footer-nav">
          <button type="button" className="btn btn-secondary btn-md" onClick={onBack}>
            <IconArrowLeft size={18} />
            <span>Volver a casos</span>
          </button>

          {nextProject && nextProject.slug !== project.slug && (
            <a
              href={`/caso/${nextProject.slug}`}
              className="btn btn-primary btn-md"
              onClick={(e) => {
                e.preventDefault();
                onNavigateCase(nextProject.slug);
              }}
            >
              <span>Siguiente: {nextProject.title}</span>
              <IconArrowRight size={18} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
