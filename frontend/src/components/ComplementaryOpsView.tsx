import { useState } from 'react';
import { IconBell, IconCheckCircle, IconDevice, IconMapZone, IconShieldCheck } from './FlatIcons';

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
      'Automatizar avisos concretos y breves disparados desde reglas operativas reales, evitando mensajes repetitivos que el equipo termine ignorando.',
    evolution:
      'Los umbrales y formatos de alerta se ajustan junto a coordinación según la dinámica real de la semana.',
  },
  {
    id: 'zonas',
    label: 'Viajes por zona',
    context:
      'Visualizar dónde están concentrados los viajes sin abrir cinco reportes distintos durante una jornada con cambios constantes.',
    decision:
      'Pintado automático de disponibilidad y agrupaciones limpias directamente en Google Sheets, aprovechando la familiaridad de la planilla con jerarquía clara por corredor.',
    evolution:
      'Incorpora nuevas agrupaciones geográficas, webhooks por zona y validaciones automáticas sin romper la operación habitual.',
  },
  {
    id: 'mdm',
    label: 'MDM & BaseQR Android',
    context:
      'Las mejores interfaces web fallan si el dispositivo en campo se traba, pide permisos inesperados o pierde las notificaciones urgentes.',
    decision:
      'Tratar el MDM (ManageEngine) junto con la app nativa BaseQR (WebView + puente JS + FCM v1) como un único producto: modo Kiosk, permisos de cámara preconfigurados y alertas visibles en pantalla bloqueada.',
    evolution:
      'Itera con canal FCM v1 dirigido al usuario asignado, retry automático ante baja señal y despliegue remoto de APKs firmados.',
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
          <span>MDM &amp; BaseQR Android</span>
        </button>
      </div>

      {/* Vista previa operativa minimalista (mismo estándar que los 3 casos principales) */}
      <div className="ops-preview-panel" role="tabpanel">
        {active === 'vacio' && (
          <div className="ops-preview-grid">
            <div className="ops-mini-card">
              <div className="ops-mini-head">
                <span className="ops-pill is-amber">ALERTA ACCIONABLE · VACÍO</span>
                <span className="ops-mono">14:20 ART</span>
              </div>
              <strong className="ops-mini-title">UTE 412 · AE 412 KM disponible en DOCK SUD</strong>
              <p className="ops-mini-sub">
                Ventana abierta sin carga asignada &gt; 25 min · Coincide con corredor Sur activo.
              </p>
            </div>
            <div className="ops-mini-card is-muted">
              <div className="ops-mini-head">
                <span className="ops-pill is-neutral">SUPRESIÓN AUTOMÁTICA</span>
                <span className="ops-mono">0 RUIDO</span>
              </div>
              <strong className="ops-mini-title">Sin alertas duplicadas ni unidades en taller</strong>
              <p className="ops-mini-sub">
                Filtro contra estado de taller (BASE) y retorno de diagrama (EOR) antes de emitir aviso.
              </p>
            </div>
          </div>
        )}

        {active === 'zonas' && (
          <div className="ops-zones-table" aria-label="Matriz resumida de disponibilidad por zona">
            <div className="ops-zone-row is-head">
              <span>Zona / Corredor</span>
              <span>En ruta</span>
              <span>Vacíos</span>
              <span>Estado</span>
            </div>
            <div className="ops-zone-row">
              <strong>Norte · Zárate / Campana</strong>
              <span className="ops-mono">14</span>
              <span className="ops-mono">2</span>
              <span className="ops-pill is-emerald">Balanceado</span>
            </div>
            <div className="ops-zone-row">
              <strong>Sur · Dock Sud / La Plata</strong>
              <span className="ops-mono">19</span>
              <span className="ops-mono">4</span>
              <span className="ops-pill is-amber">Demanda alta</span>
            </div>
            <div className="ops-zone-row">
              <strong>Oeste · Luján / Ruta 7</strong>
              <span className="ops-mono">8</span>
              <span className="ops-mono">1</span>
              <span className="ops-pill is-emerald">Cubierto</span>
            </div>
          </div>
        )}

        {active === 'mdm' && (
          <div className="ops-preview-grid">
            <div className="ops-mini-card">
              <div className="ops-mini-head">
                <span className="ops-pill is-emerald">
                  <IconShieldCheck size={12} />
                  <span>BaseQR v1.1.4 · Kiosk MDM</span>
                </span>
                <span className="ops-mono">FCM v1</span>
              </div>
              <strong className="ops-mini-title">
                Notificación push en pantalla bloqueada → Salto a &quot;Mis asignaciones&quot;
              </strong>
              <p className="ops-mini-sub">
                Puente WebView ↔ Android que registra el token por UUID del encargado y abre directo la card asignada.
              </p>
            </div>
            <div className="ops-mini-card is-muted">
              <div className="ops-mini-head">
                <span className="ops-pill is-neutral">
                  <IconCheckCircle size={12} />
                  <span>ManageEngine MDM</span>
                </span>
                <span className="ops-mono">FLOTA PLAYA</span>
              </div>
              <strong className="ops-mini-title">Cámara QR nativa + cookies persistentes + retry</strong>
              <p className="ops-mini-sub">
                Permisos de cámara preaprobados, captura WebView calibrada y entrega garantizada con red intermitente en playa.
              </p>
            </div>
          </div>
        )}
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
