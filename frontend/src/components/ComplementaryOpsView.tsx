import { useState } from 'react';
import { IconBell, IconDevice, IconMapZone } from './FlatIcons';

interface OpsPillar {
  id: 'vacio' | 'zonas' | 'mdm';
  label: string;
  context: string;
  decision: string;
  evolution: string;
}

const OPS_PILLARS: OpsPillar[] = [
  {
    id: 'vacio',
    label: 'Notificaciones de vacío',
    context:
      'Cuando una unidad queda disponible o sin carga asignada, cada minuto perdido impacta en la coordinación diaria.',
    decision:
      'Automatizar avisos concretos y breves disparados desde las reglas operativas, evitando mensajes redundantes que el equipo termine ignorando.',
    evolution:
      'Los umbrales y formatos de alerta se ajustan junto a coordinación según la dinámica real de la semana.',
  },
  {
    id: 'zonas',
    label: 'Seguimiento de viajes por zona',
    context:
      'Visualizar dónde están concentrados los viajes sin abrir cinco reportes distintos durante una jornada con cambios constantes.',
    decision:
      'Diseñar visualizaciones limpias directamente en Google Sheets, aprovechando la familiaridad de la planilla con jerarquía clara por zona.',
    evolution:
      'Incorpora nuevas agrupaciones geográficas y validaciones automáticas a medida que cambian los corredores activos.',
  },
  {
    id: 'mdm',
    label: 'Gestión MDM (Android)',
    context:
      'Las mejores interfaces web fallan si el dispositivo en campo se traba, pide permisos inesperados o se pierde entre apps personales.',
    decision:
      'Tratar el MDM (ManageEngine) como parte del producto digital: modo Kiosk, permisos preconfigurados y despliegue remoto para encender y usar.',
    evolution:
      'Políticas de actualización y pruebas en paralelo antes de empujar cambios al resto de la flota móvil.',
  },
];

export function ComplementaryOpsView() {
  const [active, setActive] = useState<OpsPillar['id']>('vacio');
  const current = OPS_PILLARS.find((p) => p.id === active) ?? OPS_PILLARS[0];

  return (
    <div className="interactive-stage">
      <div className="tab-bar" role="tablist" aria-label="Operativas diarias y MDM">
        <button
          type="button"
          role="tab"
          aria-selected={active === 'vacio'}
          className="tab-btn"
          onClick={() => setActive('vacio')}
        >
          <IconBell size={16} />
          <span>Notificaciones de vacío</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={active === 'zonas'}
          className="tab-btn"
          onClick={() => setActive('zonas')}
        >
          <IconMapZone size={16} />
          <span>Viajes por zona</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={active === 'mdm'}
          className="tab-btn"
          onClick={() => setActive('mdm')}
        >
          <IconDevice size={16} />
          <span>MDM Android</span>
        </button>
      </div>

      <div className="story-grid" role="tabpanel">
        <div className="story-card">
          <h4>Jornada y contexto</h4>
          <p style={{ fontSize: 15, color: 'var(--color-text-main)' }}>{current.context}</p>
        </div>
        <div className="story-card">
          <h4>Decisión de diseño</h4>
          <p style={{ fontSize: 15, color: 'var(--color-text-main)' }}>{current.decision}</p>
        </div>
        <div className="story-card">
          <h4>Adaptación continua</h4>
          <p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>{current.evolution}</p>
        </div>
      </div>
    </div>
  );
}
