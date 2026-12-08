import { IconArrowRight } from './FlatIcons';

interface HeroProps {
  activeLens: string | null;
  onClearLens: () => void;
}

const LENS_LABELS: Record<string, string> = {
  logistica: 'Logística, Operaciones y Datos',
  automatizacion: 'Automatización, Integraciones e IA',
  ux: 'Product Design, UX/UI y Frontend',
  funcional: 'Analista Funcional e Implementaciones',
  soporte: 'Soporte IT y MDM',
  qa: 'QA Funcional y Validación',
};

export function Hero({ activeLens, onClearLens }: HeroProps) {
  return (
    <section id="inicio" className="hero-section">
      <div className="container">
        <span className="eyebrow">Product Design · Sistemas de información · Datos</span>
        <h1 className="hero-title">Productos digitales diseñados desde el uso real.</h1>
        <p className="hero-lead">
          Diseño centrado en el usuario: interfaces, flujos de datos y sistemas operativos —de
          Google Sheets y SQL hasta dispositivos en campo— pensados para la jornada real y
          preparados para evolucionar.
        </p>

        <div className="btn-group">
          <a href="#proyectos" className="btn btn-primary btn-lg">
            <span>Ver casos</span>
            <IconArrowRight size={20} />
          </a>
          <a href="#sobre-mi" className="btn btn-secondary btn-lg">
            Sobre mí
          </a>
        </div>

        {activeLens && (
          <div className="lens-banner" role="status">
            <span>
              Vista priorizada para:{' '}
              <strong>{LENS_LABELS[activeLens] ?? activeLens}</strong>
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClearLens}>
              Ver orden general
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
