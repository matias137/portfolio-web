import { STACK_BANNER } from '../data/portfolioData';
import { IconMail, StackIcon } from './FlatIcons';

interface FooterStackBannerProps {
  activeLens: string | null;
}

export function FooterStackBanner({ activeLens }: FooterStackBannerProps) {
  return (
    <footer id="contacto" className="site-footer">
      <div className="container">
        <div className="stack-banner-head">
          <div>
            <span className="eyebrow" style={{ marginBottom: 8 }}>
              Ecosistema técnico
            </span>
            <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
              Stack y herramientas
            </h2>
          </div>
          <p className="section-subtitle" style={{ fontSize: 13 }}>
            De investigación y diseño de producto hasta datos, automatización y despliegue.
          </p>
        </div>

        <div className="stack-grid" role="list" aria-label="Tecnologías utilizadas">
          {STACK_BANNER.map((tech) => {
            const isHighlighted = activeLens ? tech.lenses.includes(activeLens) : false;
            return (
              <div
                key={tech.id}
                role="listitem"
                className={`stack-item${isHighlighted ? ' is-highlighted' : ''}`}
                title={`${tech.label} — ${tech.category}`}
              >
                <StackIcon id={tech.id} size={18} />
                <span>{tech.label}</span>
              </div>
            );
          })}
        </div>

        <div className="contact-strip">
          <div>
            <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: 6 }}>
              Hablemos
            </h2>
            <p className="section-subtitle">
              Disponible para equipos y proyectos de producto en Buenos Aires o remoto.
            </p>
          </div>

          <div className="btn-group">
            <a href="mailto:matiasrzaa@gmail.com" className="btn btn-primary btn-md">
              <IconMail size={18} />
              <span>matiasrzaa@gmail.com</span>
            </a>
            <a
              href="https://github.com/matias137"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-md"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/rodriguezasconiga"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-md"
            >
              LinkedIn
            </a>
          </div>
        </div>

        <div className="footer-meta">
          <span>Matías Rodríguez · Product Design & Sistemas</span>
          <span>Buenos Aires · Remoto</span>
        </div>
      </div>
    </footer>
  );
}
