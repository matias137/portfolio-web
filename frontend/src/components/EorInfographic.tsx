import { useState } from 'react';
import {
  IconArrowRight,
  IconFuzzy,
  IconLayers,
  IconPostgres,
  IconSheets,
  IconWorkflow,
} from './FlatIcons';

interface FlowStep {
  id: string;
  label: string;
  role: string;
  why: string;
  detail: string;
}

const EOR_STEPS: FlowStep[] = [
  {
    id: 'sheets',
    label: 'Google Sheets',
    role: 'Origen cotidiano',
    why: 'El equipo ya carga su día a día en planillas. Pedirles cambiar de hábito hubiera generado resistencia y pérdida de datos.',
    detail: 'Múltiples hojas editadas en paralelo con nombres y códigos que cambian según quién carga.',
  },
  {
    id: 'fuzzy',
    label: 'Fuzzy & Cruce',
    role: 'Refinamiento del círculo de datos',
    why: 'Las coincidencias exactas se rompen con un espacio o un error de tipeo. El cruce difuso contra planillas de referencia absorbe la imperfección humana.',
    detail: 'Normaliza identificadores, detecta discrepancias y cierra el círculo de consistencia antes de persistir.',
  },
  {
    id: 'orchestration',
    label: 'n8n Local + Render',
    role: 'Orquestación en paralelo',
    why: 'Correr flujos locales en paralelo con servicios en la nube evita puntos únicos de falla y permite iterar reglas sin detener la jornada.',
    detail: 'Webhooks, validaciones programadas y ejecución continua para acompañar cambios del entorno.',
  },
  {
    id: 'postgres',
    label: 'PostgreSQL',
    role: 'Vistas relacionales + RPC O(1)',
    why: 'Separa el dato depurado de la edición manual diaria y pre-agrega diagramas, kilómetros por día y seguridad vial (ICM/ISP) para consultas de bajo egress.',
    detail: 'Persistencia en Supabase con vistas por módulo (view_diaria_operativa, view_individual_chofer, view_calendario_diagrama_km < 3 KB en 90 días) y cola eor_sync_queue.',
  },
  {
    id: 'output',
    label: 'Producto Final',
    role: 'Lectura accionable (Individual, Diaria, Flota)',
    why: 'El operador trabaja en menos de 16 ms con UI optimista: calendario trimestral/anual con puntos de KM, fatiga 18/22+, EasyCopy y alertas unificadas sin ver la complejidad ETL.',
    detail: 'Tres módulos conectados (Diaria, Individual y Flota) con BFF Node.js, caché Hot RAM y sincronización en tiempo real.',
  },
];

function StepIcon({ id }: { id: string }) {
  switch (id) {
    case 'sheets':
      return <IconSheets size={18} />;
    case 'fuzzy':
      return <IconFuzzy size={18} />;
    case 'orchestration':
      return <IconWorkflow size={18} />;
    case 'postgres':
      return <IconPostgres size={18} />;
    default:
      return <IconLayers size={18} />;
  }
}

export function EorInfographic() {
  const [selectedId, setSelectedId] = useState<string>(EOR_STEPS[0].id);
  const current = EOR_STEPS.find((s) => s.id === selectedId) ?? EOR_STEPS[0];

  return (
    <div className="interactive-stage">
      <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 14 }}>
        Tocá cada nodo para ver la decisión de diseño en ese punto del circuito:
      </p>

      <div className="flow-track" role="tablist" aria-label="Flujo de datos EOR">
        {EOR_STEPS.map((step, index) => (
          <div key={step.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              role="tab"
              aria-selected={selectedId === step.id}
              className={`flow-node-btn${selectedId === step.id ? ' is-selected' : ''}`}
              onClick={() => setSelectedId(step.id)}
            >
              <StepIcon id={step.id} />
              <span>{step.label}</span>
            </button>
            {index < EOR_STEPS.length - 1 && (
              <span className="flow-arrow" aria-hidden="true">
                <IconArrowRight size={16} />
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="node-detail-box" role="tabpanel">
        <div className="node-detail-label">
          {current.label} · {current.role}
        </div>
        <p style={{ fontSize: 15, color: 'var(--color-text-main)', marginBottom: 8 }}>
          <strong>Por qué se diseñó así:</strong> {current.why}
        </p>
        <p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>{current.detail}</p>
      </div>
    </div>
  );
}
