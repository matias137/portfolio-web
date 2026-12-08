import { useState } from 'react';
import { IconArrowRight, IconHub, IconPostgres, IconSheets } from './FlatIcons';

export function DashHubInteractive() {
  const [stage, setStage] = useState<'hub' | 'origin'>('hub');

  return (
    <div className="interactive-stage">
      <div className="sandbox-controls">
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
          Evolución de la arquitectura de información:
        </p>
        <div className="btn-group">
          <button
            type="button"
            className={`btn btn-sm ${stage === 'origin' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStage('origin')}
          >
            Origen (Sheets directo)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${stage === 'hub' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStage('hub')}
          >
            Actual (Tablero)
          </button>
        </div>
      </div>

      {stage === 'origin' ? (
        <div className="hub-diagram">
          <div className="hub-box">
            <div className="node-detail-label" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <IconSheets size={16} />
              <span>Google Sheets</span>
            </div>
            <p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>
              Lectura directa desde la planilla operativa. Rápido para validar la interfaz inicial,
              pero acoplado a cada cambio de columna.
            </p>
          </div>
          <div className="flow-arrow" style={{ justifyContent: 'center' }} aria-hidden="true">
            <IconArrowRight size={20} />
          </div>
          <div className="hub-box">
            <div className="node-detail-label">Interfaz inicial</div>
            <p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>
              Resolvía visualización puntual, pero no podía distribuir información confiable hacia
              otras áreas ni consolidar históricos.
            </p>
          </div>
        </div>
      ) : (
        <div className="hub-diagram">
          <div className="hub-box">
            <div className="node-detail-label" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <IconPostgres size={16} />
              <span>Base SQL Central</span>
            </div>
            <p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>
              Recibe datos depurados del flujo continuo y mantiene consistencia estructural aunque
              las planillas de entrada cambien.
            </p>
          </div>

          <div className="hub-box is-center">
            <div className="node-detail-label" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <IconHub size={16} />
              <span>DASH · Hub</span>
            </div>
            <p style={{ fontSize: 14, color: 'var(--color-text-main)' }}>
              Punto único de verdad pensado para las preguntas reales de la jornada.
            </p>
          </div>

          <div className="hub-box">
            <div className="node-detail-label">Doble salida diseñada</div>
            <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 6 }}>
              <strong>1. Conocimiento humano directo:</strong> lectura clara por estado y prioridad.
            </p>
            <p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>
              <strong>2. Surtir otros Sheets:</strong> alimenta planillas de otras áreas sin copiar
              y pegar a mano.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
