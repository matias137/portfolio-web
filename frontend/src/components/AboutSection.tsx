export function AboutSection() {
  return (
    <section
      id="sobre-mi"
      className="about-section"
      data-surface="pearl"
      aria-labelledby="sobre-mi-heading"
    >
      <div className="container">
        <div className="about-grid">
          <div>
            <span className="eyebrow">Sobre mí</span>
            <h2 id="sobre-mi-heading" className="section-title" style={{ marginBottom: 20 }}>
              Product Design desde la observación hasta la producción.
            </h2>
            <div className="about-paragraphs">
              <p>
                Soy <strong>Matías Rodríguez</strong>, Licenciado en Diseño Multimedial (UNLP) con
                especialización en UX/UI, dedicado a la creación de interfaces. Antes de definir una
                pantalla observo cómo trabaja quien la va a usar: qué consulta en segundos, qué
                fricciones tolera y qué información necesita tener a mano.
              </p>
              <p>
                Con un stack que integra Google Antigravity, React, Vite, Node.js, PostgreSQL, n8n,
                Python y Rust, llevo esas decisiones desde el prototipo hasta productos digitales en
                uso continuo.
              </p>
            </div>
          </div>

          <div className="principles-list">
            <article className="principle-card">
              <h3>01 · Contexto antes que pantalla</h3>
              <p>
                Si la operación vive entre Google Sheets y teléfonos en taller, el producto se
                adapta a ese entorno físico en lugar de imponer fricción.
              </p>
            </article>
            <article className="principle-card">
              <h3>02 · Claridad estructural</h3>
              <p>
                Jerarquía estable, accesibilidad WCAG 2.2, controles táctiles reales y datos
                depurados para decidir sin ruido visual.
              </p>
            </article>
            <article className="principle-card">
              <h3>03 · Productos preparados para cambiar</h3>
              <p>
                Arquitectura modular y liviana que permite iterar pantallas, reglas y modelos de
                datos al ritmo del negocio.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
