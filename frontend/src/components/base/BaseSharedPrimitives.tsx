import React, { useEffect, useId, useRef, useState } from 'react';
import {
  formatPlateDisplay,
  normalizeDominio,
  sanitizeCircuitoNumeroInput,
  splitHourAndDate,
  type BaseCardTimestampMeta,
  type BaseCircuitoTimelineStep,
  type BaseInterventionAccent,
  type BaseProcesoTimelineStatus,
  type BaseTimestampTone,
} from '../../data/baseFixture';
import { BASE_QR_MATRICES } from '../../data/baseQrMatrices';
import {
  IconCheck,
  IconCheckCircle,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconClose,
  IconGripVertical,
  IconHistory,
  IconMaximize,
  IconNavigation,
} from '../FlatIcons';

// ============================================================================
// 1. UnitLicensePlate 1:1 (FE-Font + #0046B8 + pestaña OT .font-slashed-zero)
// ============================================================================

export interface BaseUnitLicensePlateProps {
  plate: string;
  label: 'Tractor' | 'Semi';
  numberValue?: string | null;
  showEmptyBadge?: boolean;
  editableNumber?: boolean;
  onCommitNumber?: (nextValue: string | null) => void;
  onEditStateChange?: (isEditing: boolean) => void;
  size?: 'xs' | 'sm' | 'md';
}

export function BaseUnitLicensePlate({
  plate,
  label,
  numberValue,
  showEmptyBadge = false,
  editableNumber = false,
  onCommitNumber,
  onEditStateChange,
  size = 'sm',
}: BaseUnitLicensePlateProps) {
  const cleanNumber = sanitizeCircuitoNumeroInput(numberValue ?? '');
  const hasNumber = cleanNumber.length > 0;
  const canEdit = Boolean(editableNumber && onCommitNumber);

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(cleanNumber);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const ignoreBlurCommitRef = useRef(false);
  const onEditStateChangeRef = useRef(onEditStateChange);
  onEditStateChangeRef.current = onEditStateChange;

  useEffect(() => {
    if (!isEditing) setDraft(cleanNumber);
  }, [cleanNumber, isEditing]);

  useEffect(() => {
    if (!isEditing) return;
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
    return () => cancelAnimationFrame(raf);
  }, [isEditing]);

  useEffect(() => {
    return () => {
      onEditStateChangeRef.current?.(false);
    };
  }, []);

  const hasPlate = Boolean(plate && plate.trim() !== '');
  const formattedPlate = hasPlate ? formatPlateDisplay(plate) : '---';
  const shouldShowBadge = hasNumber || isEditing || showEmptyBadge;

  const startEditing = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    if (!canEdit) return;
    ignoreBlurCommitRef.current = false;
    setDraft(cleanNumber);
    setIsEditing(true);
    onEditStateChangeRef.current?.(true);
  };

  const stopEditing = () => {
    setIsEditing(false);
    onEditStateChangeRef.current?.(false);
  };

  const commitDraft = () => {
    if (ignoreBlurCommitRef.current) {
      ignoreBlurCommitRef.current = false;
      return;
    }
    const sanitized = sanitizeCircuitoNumeroInput(draft);
    const nextVal = sanitized.length > 0 ? sanitized : null;
    const prevVal = cleanNumber.length > 0 ? cleanNumber : null;
    stopEditing();
    if (nextVal !== prevVal && onCommitNumber) {
      onCommitNumber(nextVal);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      e.preventDefault();
      commitDraft();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      ignoreBlurCommitRef.current = true;
      setDraft(cleanNumber);
      stopEditing();
    }
  };

  const titleText = hasNumber
    ? `${label}: ${formattedPlate} · OT ${cleanNumber}`
    : `${label}: ${formattedPlate}`;

  return (
    <div className={`base-plate-wrap is-${size}`} title={titleText}>
      <div
        aria-hidden={!shouldShowBadge}
        className={`base-plate-ot-acc${shouldShowBadge ? ' is-open' : ''}`}
      >
        <div className="base-plate-ot-inner">
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={5}
              draggable={false}
              onDragStart={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              value={draft}
              placeholder="00000"
              aria-label={`OT ${label} (${formattedPlate}), máximo 5 dígitos`}
              onChange={(e) => setDraft(sanitizeCircuitoNumeroInput(e.target.value))}
              onKeyDown={handleInputKeyDown}
              onBlur={commitDraft}
              className={`base-plate-ot-input prod-base-slashed is-${size}`}
            />
          ) : canEdit ? (
            <button
              type="button"
              tabIndex={shouldShowBadge ? 0 : -1}
              draggable={false}
              onDragStart={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={startEditing}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  startEditing(e);
                }
              }}
              title={
                hasNumber
                  ? `Editar OT ${label}: ${cleanNumber}`
                  : `Ingresar OT ${label} (máx. 5 dígitos)`
              }
              aria-label={
                hasNumber
                  ? `Editar OT de ${label} ${formattedPlate}: ${cleanNumber}`
                  : `Ingresar OT de ${label} ${formattedPlate}`
              }
              className={`base-plate-ot-btn prod-base-slashed is-${size}${
                hasNumber ? ' has-val' : ' is-empty'
              }`}
            >
              {hasNumber ? cleanNumber : '00000'}
            </button>
          ) : (
            <span
              className={`base-plate-ot-static prod-base-slashed is-${size}${
                hasNumber ? ' has-val' : ' is-empty'
              }`}
            >
              {hasNumber ? cleanNumber : '00000'}
            </span>
          )}
        </div>
      </div>

      <div className="base-plate-box">
        <div className="base-plate-stripe" />
        <div className={`base-plate-text base-font-plate is-${size}${hasPlate ? '' : ' is-placeholder'}`}>
          {formattedPlate}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. CardTimestamp 1:1 (Roboto tabular-nums: hora font-black + fecha WCAG AA)
// ============================================================================

export interface BaseCardTimestampProps {
  iso: string | null | undefined;
  theme: 'light' | 'dark';
  size?: 'sm' | 'xs';
  label?: string;
  labelTone?: BaseTimestampTone;
  icon?: 'clock' | 'check' | 'none';
  title?: string;
  className?: string;
}

export function BaseCardTimestamp({
  iso,
  theme,
  size = 'sm',
  label,
  labelTone = 'neutral',
  icon = 'none',
  title,
  className = '',
}: BaseCardTimestampProps) {
  const parts = splitHourAndDate(iso);
  if (!parts) return null;

  const iconPx = size === 'xs' ? 10 : 11;

  return (
    <span
      title={title}
      className={`base-ts is-${theme} is-${size}${className ? ` ${className}` : ''}`}
    >
      {label && (
        <span className={`base-ts-label base-font-mono tone-${labelTone}`}>
          {icon === 'clock' && <IconClock size={iconPx} strokeWidth={2} />}
          {icon === 'check' && <IconCheckCircle size={iconPx} strokeWidth={2} />}
          <span>{label}</span>
        </span>
      )}
      <span className="base-ts-vals">
        <span className="base-ts-hour">{parts.hour}</span>
        <span className="base-ts-date">{parts.date}</span>
      </span>
    </span>
  );
}

// ============================================================================
// 3. CardInterventionBadge 1:1 (5 Accents WCAG 2.2 AA · Light & Dark)
// ============================================================================

export interface BaseCardInterventionBadgeProps {
  theme: 'light' | 'dark';
  accent: BaseInterventionAccent;
  locationLabel: string;
  locationKind: 'other_zone' | 'last_intervention';
  zoneName: string;
  boxName?: string | null;
  timestampMeta: BaseCardTimestampMeta;
  density?: 'compact' | 'comfortable';
  title?: string;
  className?: string;
}

export function BaseCardInterventionBadge({
  theme,
  accent,
  locationLabel,
  locationKind,
  zoneName,
  boxName,
  timestampMeta,
  density = 'compact',
  title,
  className = '',
}: BaseCardInterventionBadgeProps) {
  const cleanZone = zoneName?.trim() || 'Sin Zona';
  const cleanBox = boxName?.trim() || '';
  const iconPx = density === 'comfortable' ? 11 : 10;

  return (
    <div
      title={title}
      className={`base-intv is-${theme} accent-${accent} density-${density}${
        className ? ` ${className}` : ''
      }`}
    >
      <div className="base-intv-head">
        {locationKind === 'other_zone' ? (
          <IconNavigation size={iconPx} strokeWidth={2} className="base-intv-ico" />
        ) : (
          <IconHistory size={iconPx} strokeWidth={2} className="base-intv-ico" />
        )}
        <span className="base-intv-loc base-font-mono">{locationLabel}</span>
      </div>

      <div className="base-intv-row">
        <span className="base-intv-pair">
          <span className="base-intv-key base-font-mono">ZONA</span>
          <span className="base-intv-zone" title={cleanZone}>
            {cleanZone}
          </span>
        </span>
        {cleanBox && (
          <span className="base-intv-pair is-shrink0">
            <span className="base-intv-key base-font-mono">BOX</span>
            <span className="base-intv-box base-font-mono" title={cleanBox}>
              {cleanBox}
            </span>
          </span>
        )}
      </div>

      {timestampMeta.iso && (
        <div className="base-intv-ts">
          <BaseCardTimestamp
            iso={timestampMeta.iso}
            theme={theme}
            size={density === 'comfortable' ? 'sm' : 'xs'}
            label={timestampMeta.label}
            labelTone={timestampMeta.tone}
            icon={timestampMeta.icon}
            title={timestampMeta.tooltip}
          />
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. ProcesoTimelineBar 1:1 (Dual compact/expanded + ✓ ×N + Reordenamiento)
// ============================================================================

const TIMELINE_DRAG_MIME = 'application/x-proceso-timeline-step';
const MAX_COMPACT_SLOTS = 5;

const STATUS_LABEL: Record<BaseProcesoTimelineStatus, string> = {
  TERMINADO: 'Terminado',
  INTERRUMPIDO: 'Interrumpido',
  EN_CURSO: 'En curso',
  PREASIGNADO: 'Preasignado',
};

function buildStepMeta(step: BaseCircuitoTimelineStep, isStepDraggable: boolean) {
  const interruptedDetails =
    step.status === 'INTERRUMPIDO'
      ? [
          step.cerrado_por_coordinacion ? 'Cerrado por Coordinación' : null,
          step.box_name ? `Box ${step.box_name}` : null,
          step.encargado_nombre ? `Resp.: ${step.encargado_nombre}` : null,
        ]
          .filter(Boolean)
          .join(' · ')
      : '';

  const zoneLabel = step.zone_name || 'Zona';
  const stepTitle = isStepDraggable
    ? `${zoneLabel} · ${STATUS_LABEL[step.status]} (Arrastrar o ←/→ para reordenar)`
    : interruptedDetails
    ? `${zoneLabel} · ${STATUS_LABEL[step.status]} (${interruptedDetails})`
    : `${zoneLabel} · ${STATUS_LABEL[step.status]}`;

  return { zoneLabel, stepTitle };
}

export interface BaseProcesoTimelineBarProps {
  steps: BaseCircuitoTimelineStep[];
  theme: 'light' | 'dark';
  mode?: 'compact' | 'expanded';
  canReorder?: boolean;
  onReorder?: (orderedPreasignadoIds: string[]) => void;
}

export function BaseProcesoTimelineBar({
  steps,
  theme,
  mode = 'compact',
  canReorder = false,
  onReorder,
}: BaseProcesoTimelineBarProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  if (!steps || steps.length === 0) return null;

  const preasignadoSteps = steps.filter((s) => s.status === 'PREASIGNADO');
  const preasignadoIds = preasignadoSteps.map((s) => s.proceso_id);
  const canDragPreasignados = canReorder && Boolean(onReorder) && preasignadoSteps.length > 1;

  const commitMove = (fromId: string, toId: string) => {
    if (!onReorder || fromId === toId) return;
    const fromIdx = preasignadoIds.indexOf(fromId);
    const toIdx = preasignadoIds.indexOf(toId);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;
    const next = [...preasignadoIds];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onReorder(next);
  };

  const shiftPreasignado = (procesoId: string, delta: -1 | 1) => {
    const idx = preasignadoIds.indexOf(procesoId);
    if (idx === -1) return;
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= preasignadoIds.length) return;
    commitMove(procesoId, preasignadoIds[targetIdx]);
  };

  const handleKeyShift = (e: React.KeyboardEvent<HTMLDivElement>, step: BaseCircuitoTimelineStep) => {
    if (!canDragPreasignados || step.status !== 'PREASIGNADO') return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    e.stopPropagation();
    shiftPreasignado(step.proceso_id, e.key === 'ArrowLeft' ? -1 : 1);
  };

  if (mode === 'expanded') {
    return (
      <div
        role="list"
        aria-label="Timeline completo de procesos del circuito"
        data-timeline-mode="expanded"
        onClick={(e) => e.stopPropagation()}
        className={`base-tl is-${theme} is-expanded`}
      >
        <div className="base-tl-wrap">
          {steps.map((step, idx) => {
            const isPreasignado = step.status === 'PREASIGNADO';
            const isDraggable = canDragPreasignados && isPreasignado;
            const isBeingDragged = draggingId === step.proceso_id;
            const isDropTarget = dragOverId === step.proceso_id && draggingId !== step.proceso_id;
            const preIdx = isPreasignado ? preasignadoIds.indexOf(step.proceso_id) : -1;
            const canMoveLeft = isDraggable && preIdx > 0;
            const canMoveRight = isDraggable && preIdx !== -1 && preIdx < preasignadoIds.length - 1;
            const { zoneLabel, stepTitle } = buildStepMeta(step, isDraggable);

            return (
              <React.Fragment key={step.proceso_id}>
                {idx > 0 && <IconChevronRight size={11} strokeWidth={2.25} className="base-tl-sep" />}
                <div
                  role="listitem"
                  tabIndex={isDraggable ? 0 : undefined}
                  draggable={isDraggable}
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => handleKeyShift(e, step)}
                  onDragStart={(e) => {
                    if (!isDraggable) {
                      e.preventDefault();
                      return;
                    }
                    e.stopPropagation();
                    setDraggingId(step.proceso_id);
                    try {
                      e.dataTransfer.setData(TIMELINE_DRAG_MIME, step.proceso_id);
                      e.dataTransfer.effectAllowed = 'move';
                    } catch {
                      // noop
                    }
                  }}
                  onDragOver={(e) => {
                    if (!isDraggable || !draggingId) return;
                    e.preventDefault();
                    e.stopPropagation();
                    if (dragOverId !== step.proceso_id) setDragOverId(step.proceso_id);
                  }}
                  onDragLeave={(e) => {
                    e.stopPropagation();
                    if (dragOverId === step.proceso_id) setDragOverId(null);
                  }}
                  onDrop={(e) => {
                    if (!isDraggable) return;
                    e.preventDefault();
                    e.stopPropagation();
                    const droppedId = e.dataTransfer.getData(TIMELINE_DRAG_MIME) || draggingId;
                    setDraggingId(null);
                    setDragOverId(null);
                    if (droppedId) commitMove(droppedId, step.proceso_id);
                  }}
                  onDragEnd={(e) => {
                    e.stopPropagation();
                    setDraggingId(null);
                    setDragOverId(null);
                  }}
                  title={stepTitle}
                  className={`base-tl-pill st-${step.status.toLowerCase()}${
                    isDraggable ? ' is-draggable' : ''
                  }${isBeingDragged ? ' is-dragging' : ''}${isDropTarget ? ' is-target' : ''}`}
                >
                  {isDraggable && <IconGripVertical size={11} className="base-tl-grip" />}
                  <span className="base-tl-idx base-font-mono" aria-hidden="true">
                    {idx + 1}
                  </span>
                  <span className="base-tl-lbl">{zoneLabel}</span>
                  {isDraggable && (
                    <span className="base-tl-arrows">
                      <button
                        type="button"
                        draggable={false}
                        disabled={!canMoveLeft}
                        onClick={(e) => {
                          e.stopPropagation();
                          shiftPreasignado(step.proceso_id, -1);
                        }}
                        aria-label={`Mover ${zoneLabel} antes en el circuito`}
                        title="Mover antes"
                        className="base-tl-arrow-btn"
                      >
                        <IconChevronLeft size={12} strokeWidth={2.25} />
                      </button>
                      <button
                        type="button"
                        draggable={false}
                        disabled={!canMoveRight}
                        onClick={(e) => {
                          e.stopPropagation();
                          shiftPreasignado(step.proceso_id, 1);
                        }}
                        aria-label={`Mover ${zoneLabel} después en el circuito`}
                        title="Mover después"
                        className="base-tl-arrow-btn"
                      >
                        <IconChevronRight size={12} strokeWidth={2.25} />
                      </button>
                    </span>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    );
  }

  // Modo COMPACT (Hover): comprime TERMINADO iniciales en ✓ ×N si supera 5 pasos
  let collapsedTerminados: BaseCircuitoTimelineStep[] = [];
  let visibleCompactSteps = steps;

  if (steps.length > MAX_COMPACT_SLOTS) {
    let leadingTerminados = 0;
    while (leadingTerminados < steps.length && steps[leadingTerminados].status === 'TERMINADO') {
      leadingTerminados++;
    }
    const excess = steps.length - (MAX_COMPACT_SLOTS - 1);
    if (leadingTerminados >= 2 && excess > 0) {
      const safeCollapseCount = Math.min(leadingTerminados, Math.max(2, excess), steps.length - 1);
      collapsedTerminados = steps.slice(0, safeCollapseCount);
      visibleCompactSteps = steps.slice(safeCollapseCount);
    }
  }

  const hasCollapsedSummary = collapsedTerminados.length > 0;
  const collapsedOffset = collapsedTerminados.length;

  return (
    <div
      role="list"
      aria-label="Timeline de procesos del circuito"
      data-timeline-mode="compact"
      onClick={(e) => e.stopPropagation()}
      className={`base-tl is-${theme} is-compact`}
    >
      <div className="base-tl-row">
        {hasCollapsedSummary && (
          <div
            role="listitem"
            title={`${collapsedTerminados.length} terminados: ${collapsedTerminados
              .map((s) => s.zone_name)
              .join(' → ')} (Clic en la card para ver completo)`}
            className="base-tl-pill st-terminado is-summary"
          >
            <IconCheck size={10} strokeWidth={2.5} />
            <span className="base-font-mono">×{collapsedTerminados.length}</span>
          </div>
        )}

        {visibleCompactSteps.map((step, idx) => {
          const showLeadingChevron = hasCollapsedSummary || idx > 0;
          const realStepNumber = collapsedOffset + idx + 1;
          const isDraggable = canDragPreasignados && step.status === 'PREASIGNADO';
          const { zoneLabel, stepTitle } = buildStepMeta(step, isDraggable);

          return (
            <React.Fragment key={step.proceso_id}>
              {showLeadingChevron && (
                <IconChevronRight size={10} strokeWidth={2.25} className="base-tl-sep" />
              )}
              <div
                role="listitem"
                title={stepTitle}
                className={`base-tl-pill st-${step.status.toLowerCase()} is-compact-pill`}
              >
                <span className="base-tl-idx base-font-mono" aria-hidden="true">
                  {realStepNumber}
                </span>
                <span className="base-tl-lbl-trunc">{zoneLabel}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 5. GerLogoSvg 1:1 (Logo vectorial flat de GER · currentColor)
// ============================================================================

export function GerLogoSvg({ size = 28 }: { size?: number }) {
  const maskId = useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <mask id={maskId}>
          <rect width="128" height="128" fill="white" />
          <path d="M22 76 L64 46 L106 76 L106 112 L22 112 Z" fill="black" />
        </mask>
      </defs>
      <g fill="currentColor" fillOpacity="0.72">
        <path d="M10.9 78.2 A55 55 0 0 1 64 9 L64 3 L114 24 L82.3 24 A44 44 0 0 0 21.5 75.4 Z" />
        <path d="M117.1 49.8 A55 55 0 0 1 64 119 L64 125 L14 104 L45.7 104 A44 44 0 0 0 106.5 52.6 Z" />
      </g>
      <circle cx="64" cy="64" r="38" fill="currentColor" fillOpacity="0.72" mask={`url(#${maskId})`} />
      <g fill="currentColor">
        <rect x="61.5" y="31" width="5" height="41" rx="1" />
        <path d="M51 31 Q64 24 77 31 Q64 34.5 51 31 Z" />
        <path d="M45 34.5 Q64 40 83 34.5 Q80 38.5 64 41 Q48 38.5 45 34.5 Z" />
        <path d="M46.5 39.5 Q64 45 81.5 39.5 Q79 43 64 45.5 Q49 43 46.5 39.5 Z" />
        <path d="M49.5 44.5 Q64 49 78.5 44.5 Q76 47.5 64 49.5 Q52 47.5 49.5 44.5 Z" />
        <rect x="65" y="51" width="4" height="2" rx="1" />
        <rect x="59" y="57" width="3.5" height="2" rx="1" />
      </g>
      <text
        x="64"
        y="99"
        textAnchor="middle"
        fill="currentColor"
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
        fontWeight="900"
        fontSize="33"
        letterSpacing="1"
      >
        GER
      </text>
    </svg>
  );
}

// ============================================================================
// 6. BaseUnitQrCode 1:1 (SVG ISO/IEC 18004 real + Zoom modal ampliable)
// ============================================================================

export interface BaseUnitQrCodeProps {
  dominioTractor: string | null | undefined;
  size?: number;
  expandable?: boolean;
  subtitle?: string | null;
}

export function BaseUnitQrCode({
  dominioTractor,
  size = 74,
  expandable = false,
  subtitle = null,
}: BaseUnitQrCodeProps) {
  const [zoomOpen, setZoomOpen] = useState(false);
  const norm = normalizeDominio(dominioTractor ?? '');
  const matrix = BASE_QR_MATRICES[norm] ?? BASE_QR_MATRICES.AE412KM;

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomOpen]);

  if (!norm || !matrix) return null;

  const renderSvg = (px: number) => (
    <svg
      width={px}
      height={px}
      viewBox={`0 0 ${matrix.size} ${matrix.size}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`Código QR de unidad ${norm}`}
      style={{ display: 'block', flexShrink: 0 }}
    >
      <rect width={matrix.size} height={matrix.size} fill="#FFFFFF" />
      <path d={matrix.pathData} fill="#000000" />
    </svg>
  );

  if (!expandable) {
    return <div className="base-qr-static">{renderSvg(size)}</div>;
  }

  return (
    <>
      <button
        type="button"
        draggable={false}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          setZoomOpen(true);
        }}
        aria-label={`Ampliar QR de ${norm} para escanear`}
        title="Clic para ampliar QR y escanear con el celular"
        className="base-qr-trigger"
      >
        {renderSvg(size)}
        <span className="base-qr-trigger-lbl base-font-mono">
          <IconMaximize size={9} strokeWidth={2.2} />
          <span>QR</span>
        </span>
      </button>

      {zoomOpen && (
        <div
          className="base-qr-zoom-backdrop"
          onClick={(e) => {
            e.stopPropagation();
            setZoomOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`QR para traspaso de ${norm}`}
            onClick={(e) => e.stopPropagation()}
            className="base-qr-zoom-modal"
          >
            <div className="base-qr-zoom-head">
              <div>
                <p className="base-qr-zoom-kicker base-font-mono">QR Traspaso de Unidad</p>
                <p className="base-qr-zoom-plate base-font-mono">{norm}</p>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label="Cerrar QR ampliado"
                className="base-qr-zoom-close"
              >
                <IconClose size={18} strokeWidth={2} />
              </button>
            </div>
            <div className="base-qr-zoom-frame">{renderSvg(216)}</div>
            {subtitle && <p className="base-qr-zoom-sub">{subtitle}</p>}
          </div>
        </div>
      )}
    </>
  );
}
