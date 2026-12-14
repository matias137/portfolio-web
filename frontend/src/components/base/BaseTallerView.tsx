import { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatDiffMin,
  formatDurationMin,
  resolveCardGeneralStatus,
  resolveCardTimestampMeta,
  resolveLocationMeta,
  splitHourAndDate,
  type BaseCircuitoTimelineStep,
  type BaseInterventionAccent,
  type BasePlaneacionCard,
  type BaseProcesoNota,
  type BaseTallerBoxDef,
  type BaseTallerOperario,
} from '../../data/baseFixture';
import {
  BaseCardInterventionBadge,
  BaseCardTimestamp,
  BaseProcesoTimelineBar,
  BaseUnitLicensePlate,
  BaseUnitQrCode,
} from './BaseSharedPrimitives';
import {
  IconArrowRight,
  IconCheck,
  IconClose,
  IconGripVertical,
  IconHistory,
  IconLogOut,
  IconMapPin,
  IconNavigation,
  IconPin,
  IconQrCode,
  IconSend,
  IconShieldCheck,
  IconUser,
  IconUserCheck,
} from '../FlatIcons';

type TallerColKind = 'HOLD' | 'LLEGADA' | 'INICIO' | 'SALIDA';

interface BaseTallerViewProps {
  cards: BasePlaneacionCard[];
  boxes: BaseTallerBoxDef[];
  operarios: BaseTallerOperario[];
  timelines: Record<string, BaseCircuitoTimelineStep[]>;
  currentUserId?: string | null;
  onCompleteAsignacion?: (targetId: string) => void;
  onAddNote: (targetId: string, circuitoId: string, text: string, location: string, author: string | null) => void;
  onMoveOperarioToBox: (operarioId: string, targetBoxId: string | null) => void;
  onUndoCard: (card: BasePlaneacionCard) => void;
}

function fmtShortTime(iso?: string | null): string {
  const p = splitHourAndDate(iso);
  return p ? p.hour : '—';
}

interface TallerCardProps {
  card: BasePlaneacionCard;
  colKind: TallerColKind;
  layout?: 'vertical' | 'horizontal';
  isContainerExpanded?: boolean;
  isHighlighted?: boolean;
  currentUserId?: string | null;
  timelineSteps?: BaseCircuitoTimelineStep[];
  onDeployChange?: (id: string, deployed: boolean) => void;
  onCompleteAsignacion?: (targetId: string) => void;
  onAddNote: (text: string) => void;
  onUndoCard?: (card: BasePlaneacionCard) => void;
}

function TallerCard({
  card,
  colKind,
  layout = 'vertical',
  isContainerExpanded = false,
  isHighlighted = false,
  currentUserId = null,
  timelineSteps,
  onDeployChange,
  onCompleteAsignacion,
  onAddNote,
  onUndoCard,
}: TallerCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [noteText, setNoteText] = useState('');
  const leaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toggleExpand = () => {
    const next = !isExpanded;
    setIsExpanded(next);
    onDeployChange?.(card.proceso_id, next);
  };

  const isHoldCol = colKind === 'HOLD';
  const isReservadoCol = colKind === 'LLEGADA';
  const isMatrixCol = colKind === 'INICIO';
  const isFinalizadoCol = colKind === 'SALIDA';

  const isHoldYellow = isHoldCol && Boolean(card.en_proceso_activo);
  const isHoldFreed = isHoldCol && !isHoldYellow && Boolean(card.liberado_circuito);
  const isEntregaEnCamino = isHoldCol && Boolean(card.entrega_en_camino);
  const holdTone = isHoldYellow ? 'yellow' : isHoldFreed ? 'freed' : 'standard';

  const siguienteDestinoName =
    card.siguiente_destino?.zone_name || card.entregado_destino_zone_name || null;
  const isEntregado = isFinalizadoCol && Boolean(card.entregado_at);

  const originOrCurrentZone = card.ubicacion_actual_zone || card.salida_origen_zone || null;
  const originOrCurrentBox = card.ubicacion_actual_box || card.salida_origen_box || null;

  const locationMeta = resolveLocationMeta({
    isHold: isHoldCol,
    isFinalizado: isFinalizadoCol,
    isReservado: isReservadoCol,
    isTrabajando: isMatrixCol,
    enProcesoActivo: card.en_proceso_activo,
    originZone: originOrCurrentZone,
    currentZone: card.zone_name,
  });

  const generalStatus = resolveCardGeneralStatus({
    isHold: isHoldCol,
    isReservado: isReservadoCol,
    isTrabajando: isMatrixCol,
    isFinalizado: isFinalizadoCol,
    enProcesoActivo: card.en_proceso_activo,
    liberadoCircuito: isHoldFreed,
    entregaEnCamino: isEntregaEnCamino,
    entregadoDesdeZone: card.entregado_desde_zone_name,
    entregadoAt: card.entregado_at,
    siguienteDestinoZone: siguienteDestinoName,
    estadoBox: card.estado,
    originZone: originOrCurrentZone,
  });

  const timestampMeta = resolveCardTimestampMeta({
    isHold: isHoldCol,
    isReservado: isReservadoCol,
    isTrabajando: isMatrixCol,
    isFinalizado: isFinalizadoCol,
    isInterrumpido: Boolean(card.ubicacion_interrumpida),
    enProcesoActivo: card.en_proceso_activo,
    liberadoCircuito: isHoldFreed,
    inicioAt: card.inicio_at,
    llegadaAt: card.llegada_at,
    salidaAt: card.salida_at,
    salidaPreviaAt: card.salida_previa_at,
    ubicacionActualAt: card.ubicacion_actual_at,
    ubicacionActualEstado: card.ubicacion_actual_estado,
    createdAt: card.created_at,
  });

  const displayZone = isReservadoCol
    ? card.zone_name
    : isFinalizadoCol
    ? card.zone_name || originOrCurrentZone || 'Sin Zona'
    : originOrCurrentZone || (isHoldCol ? 'Sin Zona' : card.zone_name);

  const displayBox = isReservadoCol
    ? 'Sin Box'
    : isFinalizadoCol
    ? card.box_name || originOrCurrentBox || 'Sin Box'
    : originOrCurrentBox || (isHoldCol ? 'Sin Box' : card.box_name);

  const hasHoldIntv = isHoldCol && (isHoldYellow || Boolean(originOrCurrentZone || card.salida_previa_at));
  const holdIntvAccent: BaseInterventionAccent = isHoldYellow
    ? 'amber'
    : isEntregaEnCamino
    ? 'sky'
    : card.ubicacion_interrumpida
    ? 'danger'
    : isHoldFreed
    ? 'emerald'
    : 'neutral';

  const hasReservadoPrior =
    isReservadoCol &&
    Boolean(originOrCurrentZone && originOrCurrentZone.toLowerCase() !== card.zone_name.toLowerCase());
  const reservadoPriorTs = hasReservadoPrior
    ? resolveCardTimestampMeta({
        isHold: true,
        isReservado: false,
        isTrabajando: false,
        isFinalizado: false,
        enProcesoActivo: false,
        liberadoCircuito: true,
        salidaPreviaAt: card.salida_previa_at,
      })
    : null;

  const statusToneDark =
    generalStatus.status === 'RESERVADO_EN_ZONA'
      ? 'blue'
      : isEntregaEnCamino || isEntregado
      ? 'sky'
      : generalStatus.status === 'PREASIGNADO_OTRA_ZONA' ||
        generalStatus.status === 'TRABAJANDO_AFUERA' ||
        (isFinalizadoCol && Boolean(siguienteDestinoName))
      ? 'amber'
      : generalStatus.status === 'PREASIGNADO_LIBRE' ||
        generalStatus.status === 'TRABAJANDO_ADENTRO' ||
        isFinalizadoCol
      ? 'emerald'
      : 'zinc';

  const locToneDark =
    locationMeta.mode === 'ACTIVA_OTRA_ZONA'
      ? 'amber'
      : locationMeta.mode === 'ACTUAL_LOCAL'
      ? isReservadoCol
        ? 'blue'
        : 'emerald'
      : isHoldFreed
      ? 'emerald'
      : 'slate';

  const latestNote = card.notes.length > 0 ? card.notes[card.notes.length - 1] : null;
  const previewText = latestNote?.texto || card.nota_planificacion || null;
  const salidaDurationMin = isFinalizadoCol ? formatDiffMin(card.llegada_at, card.salida_at) : null;

  const renderDarkComment = (note: BaseProcesoNota, isPreview = false) => {
    const isCoord = !note.usuario_id || note.location === 'Coordinación';
    const loc = isCoord ? 'Coordinación' : note.location || card.box_name || 'Box';
    const author = isCoord ? null : note.usuario;
    return (
      <div key={note.id} className="taller-note-item">
        <div className="taller-note-head">
          <div className="taller-note-who">
            <span className="taller-note-loc">{loc}</span>
            {author && (
              <span className="taller-note-author">
                <IconUser size={11} strokeWidth={2} />
                <span>{author}</span>
              </span>
            )}
          </div>
          <BaseCardTimestamp iso={note.timestamp} theme="dark" size="xs" />
        </div>
        <p className={`taller-note-body base-font-notes${isPreview ? ' is-preview' : ''}`}>
          {note.texto}
        </p>
      </div>
    );
  };

  // ============================================================================
  // A. LAYOUT HORIZONTAL (Dock PENDIENTE / HOLD)
  // ============================================================================
  if (layout === 'horizontal') {
    const isZoomedOut = !isContainerExpanded && !isExpanded;
    const showHoverPane = isContainerExpanded && !isExpanded;

    return (
      <article
        onClick={toggleExpand}
        className={`taller-hold-card tone-${holdTone}${
          isExpanded ? ' is-pinned' : isContainerExpanded ? ' is-hover' : ' is-zoomout'
        }`}
      >
        {/* Micro-estado en reposo */}
        <div aria-hidden={!isZoomedOut} className={`coord-acc-grid${isZoomedOut ? ' is-open' : ''}`}>
          <div className="coord-acc-inner">
            <div className="taller-micro-row">
              <span className={`taller-dot dot-${statusToneDark}`} aria-hidden="true" />
              <span className={`taller-micro-lbl base-font-mono txt-${statusToneDark}`}>
                {generalStatus.compactLabel}
              </span>
            </div>
          </div>
        </div>

        <div className={`taller-card-header${isZoomedOut ? ' is-center' : ''}`}>
          <div className="taller-plates-grp">
            <IconGripVertical size={isZoomedOut ? 13 : 14} className="taller-grip" />
            <div className="coord-plates-col">
              <BaseUnitLicensePlate
                plate={card.tractor_plate}
                label="Tractor"
                size="sm"
                numberValue={card.tractor_n}
              />
              {card.semi_plate && (
                <BaseUnitLicensePlate
                  plate={card.semi_plate}
                  label="Semi"
                  size="sm"
                  numberValue={card.semi_n}
                />
              )}
            </div>
          </div>

          {!isZoomedOut && (
            <div className="taller-meta-col">
              <div className="taller-meta-row1">
                {hasHoldIntv ? (
                  <span className={`taller-status-pill txt-${statusToneDark} base-font-mono`}>
                    <span className={`taller-dot dot-${statusToneDark}`} aria-hidden="true" />
                    <span className="coord-trunc">{generalStatus.expandedLabel}</span>
                  </span>
                ) : (
                  <span className={`taller-loc-head loc-${locToneDark} base-font-mono`}>
                    <IconHistory size={10} strokeWidth={2} />
                    <span>{locationMeta.shortLabel}</span>
                  </span>
                )}

                <div className="coord-top-controls">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={isExpanded ? `Desfijar ${card.tractor_plate}` : `Fijar detalle de ${card.tractor_plate}`}
                    title={isExpanded ? 'Card fijada (clic para desfijar)' : 'Fijar detalle'}
                    className={`taller-pin-btn${isExpanded ? ' is-pinned' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpand();
                    }}
                  >
                    <IconPin
                      size={12}
                      strokeWidth={2}
                      fill={isExpanded ? 'currentColor' : 'none'}
                      style={{ transform: 'rotate(45deg)' }}
                    />
                  </button>
                  {onUndoCard && (
                    <button
                      type="button"
                      title="Deshacer card"
                      aria-label={`Deshacer card ${card.tractor_plate}`}
                      className="taller-undo-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUndoCard(card);
                      }}
                    >
                      <IconClose size={12} strokeWidth={2.25} />
                    </button>
                  )}
                </div>
              </div>

              {hasHoldIntv ? (
                <BaseCardInterventionBadge
                  theme="dark"
                  accent={holdIntvAccent}
                  locationLabel={locationMeta.shortLabel}
                  locationKind={isHoldYellow ? 'other_zone' : 'last_intervention'}
                  zoneName={displayZone}
                  boxName={displayBox}
                  timestampMeta={timestampMeta}
                />
              ) : (
                <>
                  <div className="taller-zb-row">
                    <span className="taller-zb-pair">
                      <span className="taller-zb-key base-font-mono">ZONA</span>
                      <span className="taller-zb-val">{displayZone}</span>
                    </span>
                    <span className="taller-zb-pair is-shrink0">
                      <span className="taller-zb-key base-font-mono">BOX</span>
                      <span className="taller-zb-box base-font-mono">{displayBox}</span>
                    </span>
                  </div>
                  <BaseCardTimestamp
                    iso={timestampMeta.iso}
                    theme="dark"
                    size="sm"
                    label={timestampMeta.label}
                    labelTone={timestampMeta.tone}
                    icon={timestampMeta.icon}
                  />
                </>
              )}
            </div>
          )}
        </div>

        {/* Preview Hover */}
        {showHoverPane && latestNote && (
          <div className="taller-notes-wrap is-preview">{renderDarkComment(latestNote, true)}</div>
        )}

        {/* Expanded (Pinned) */}
        {isExpanded && (
          <div className="taller-expanded-body" onClick={(e) => e.stopPropagation()}>
            {isEntregaEnCamino && (
              <div className="taller-transit-banner">
                <IconSend size={11} strokeWidth={2} />
                <span>
                  Entregado desde {card.entregado_desde_zone_name || 'zona previa'} ·{' '}
                  {fmtShortTime(card.entregado_at)} ({card.entregado_por_nombre})
                </span>
              </div>
            )}
            <div className="taller-notes-wrap is-all">
              {card.notes.length === 0 ? (
                <p className="taller-notes-empty">Sin comentarios registrados</p>
              ) : (
                card.notes.map((n) => renderDarkComment(n, false))
              )}
            </div>
            <input
              type="text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter' && noteText.trim()) {
                  e.preventDefault();
                  onAddNote(noteText.trim());
                  setNoteText('');
                }
              }}
              placeholder="+ Nota..."
              className="taller-note-input"
            />
          </div>
        )}

        {/* Timeline solo lectura en Taller */}
        {!isZoomedOut && timelineSteps && timelineSteps.length > 0 && (
          <div className="taller-tl-bleed" onClick={(e) => e.stopPropagation()}>
            <BaseProcesoTimelineBar
              steps={timelineSteps}
              theme="dark"
              mode={isExpanded ? 'expanded' : 'compact'}
              canReorder={false}
            />
          </div>
        )}
      </article>
    );
  }

  // ============================================================================
  // B. LAYOUT VERTICAL (EN ZONA, MECÁNICA/INICIO y TERMINADO)
  // ============================================================================
  const isSideCol = isReservadoCol || isFinalizadoCol;
  const isZoomedOut = isSideCol && !isContainerExpanded && !isExpanded;
  const showSideExtra = isSideCol && !isZoomedOut;
  const showAssignedBadges =
    (card.usuarios_nombres.length > 0 || Boolean(card.encargado_nombre)) &&
    (isMatrixCol || isExpanded);
  const showMatrixHoverPreview = isMatrixCol && isHovered && !isExpanded && Boolean(previewText);
  const showSideHoverPreview = isSideCol && !isZoomedOut && !isExpanded && Boolean(latestNote);
  const showVerticalUndo =
    Boolean(onUndoCard) &&
    !isFinalizadoCol &&
    (isMatrixCol ? isHovered || isExpanded : isReservadoCol && !isZoomedOut);
  const showVerticalTimeline =
    Boolean(timelineSteps && timelineSteps.length > 0) &&
    (isMatrixCol ? isHovered || isExpanded : !isZoomedOut);

  return (
    <article
      onClick={toggleExpand}
      onMouseEnter={() => {
        if (!isMatrixCol) return;
        if (leaveRef.current) clearTimeout(leaveRef.current);
        setIsHovered(true);
      }}
      onMouseLeave={() => {
        if (!isMatrixCol) return;
        if (leaveRef.current) clearTimeout(leaveRef.current);
        leaveRef.current = setTimeout(() => setIsHovered(false), 120);
      }}
      className={`taller-unit-card col-${colKind.toLowerCase()}${isExpanded ? ' is-pinned' : ''}${
        isZoomedOut ? ' is-zoomout' : ''
      }${isHighlighted ? ' is-highlighted' : ''}`}
    >
      {/* Micro-indicador zoomed-out para EN ZONA / TERMINADO */}
      {isZoomedOut && (
        <div className="taller-micro-row" style={{ marginBottom: 4 }}>
          {isFinalizadoCol ? (
            <>
              <span
                className={`taller-term-micro-pill base-font-mono ${
                  isEntregado ? 'is-sky' : siguienteDestinoName ? 'is-amber' : 'is-emerald'
                }`}
              >
                {isEntregado ? (
                  <IconSend size={9} strokeWidth={2} />
                ) : siguienteDestinoName ? (
                  <IconArrowRight size={9} strokeWidth={2} />
                ) : (
                  <span className="taller-dot dot-emerald" aria-hidden="true" />
                )}
                <span className="coord-trunc">
                  {siguienteDestinoName
                    ? isEntregado
                      ? `ENV · ${siguienteDestinoName}`
                      : siguienteDestinoName
                    : 'FIN · EGRESO'}
                </span>
              </span>
              <IconQrCode size={10} strokeWidth={2} style={{ color: '#a1a1aa', flexShrink: 0 }} />
            </>
          ) : (
            <>
              <span className={`taller-dot dot-${statusToneDark}`} aria-hidden="true" />
              <span className={`taller-micro-lbl base-font-mono txt-${statusToneDark}`}>
                {generalStatus.compactLabel}
              </span>
            </>
          )}
        </div>
      )}

      {/* Header: Grip + Patentes | Columna derecha 3 filas */}
      <div className={`taller-card-header${isZoomedOut ? ' is-center' : ''}`}>
        <div className={`taller-plates-grp${isZoomedOut ? ' is-tight' : ''}`}>
          <IconGripVertical size={isZoomedOut ? 11 : 14} className="taller-grip" />
          <div className="coord-plates-col">
            <BaseUnitLicensePlate
              plate={card.tractor_plate}
              label="Tractor"
              size={isZoomedOut ? 'xs' : 'sm'}
              numberValue={card.tractor_n}
            />
            {card.semi_plate && (
              <BaseUnitLicensePlate
                plate={card.semi_plate}
                label="Semi"
                size={isZoomedOut ? 'xs' : 'sm'}
                numberValue={card.semi_n}
              />
            )}
          </div>
        </div>

        {!isZoomedOut && (
          <div className="taller-meta-col">
            <div className="taller-meta-row1">
              <span className={`taller-loc-head loc-${locToneDark} base-font-mono`}>
                {locationMeta.mode === 'ACTIVA_OTRA_ZONA' ? (
                  <IconNavigation size={10} strokeWidth={2} />
                ) : locationMeta.mode === 'ACTUAL_LOCAL' ? (
                  <IconMapPin size={10} strokeWidth={2} />
                ) : (
                  <IconHistory size={10} strokeWidth={2} />
                )}
                <span className="coord-trunc">{locationMeta.shortLabel}</span>
              </span>

              <div className="coord-top-controls">
                {isReservadoCol && (
                  <span className={`taller-status-pill txt-${statusToneDark} base-font-mono`}>
                    <span className={`taller-dot dot-${statusToneDark}`} aria-hidden="true" />
                    <span>{generalStatus.expandedLabel}</span>
                  </span>
                )}
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-label={isExpanded ? `Desfijar ${card.tractor_plate}` : `Fijar detalle de ${card.tractor_plate}`}
                  title={isExpanded ? 'Card fijada (clic para desfijar)' : 'Fijar detalle'}
                  className={`taller-pin-btn${isExpanded ? ' is-pinned' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpand();
                  }}
                >
                  <IconPin
                    size={12}
                    strokeWidth={2}
                    fill={isExpanded ? 'currentColor' : 'none'}
                    style={{ transform: 'rotate(45deg)' }}
                  />
                </button>
                {showVerticalUndo && (
                  <button
                    type="button"
                    title="Deshacer card"
                    aria-label={`Deshacer card ${card.tractor_plate}`}
                    className="taller-undo-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUndoCard?.(card);
                    }}
                  >
                    <IconClose size={12} strokeWidth={2.25} />
                  </button>
                )}
              </div>
            </div>

            <div className="taller-zb-row">
              <span className="taller-zb-pair">
                <span className="taller-zb-key base-font-mono">ZONA</span>
                <span className="taller-zb-val">{displayZone}</span>
              </span>
              <span className="taller-zb-pair is-shrink0">
                <span className="taller-zb-key base-font-mono">BOX</span>
                <span
                  className={`taller-zb-box base-font-mono${isReservadoCol ? ' is-blue' : ''}`}
                >
                  {displayBox}
                </span>
              </span>
            </div>

            <BaseCardTimestamp
              iso={timestampMeta.iso}
              theme="dark"
              size="sm"
              label={timestampMeta.label}
              labelTone={timestampMeta.tone}
              icon={timestampMeta.icon}
            />
          </div>
        )}
      </div>

      {/* Info contextual lateral: Última intervención en EN ZONA | Destino + QR en TERMINADO */}
      {showSideExtra && (
        <>
          {hasReservadoPrior && reservadoPriorTs && (
            <BaseCardInterventionBadge
              theme="dark"
              accent="emerald"
              locationLabel="ÚLT. INTERVENCIÓN"
              locationKind="last_intervention"
              zoneName={originOrCurrentZone || 'Zona previa'}
              boxName={originOrCurrentBox}
              timestampMeta={reservadoPriorTs}
              className="taller-mt-badge"
            />
          )}

          {isFinalizadoCol && (
            <div className="taller-term-qr-block" onClick={(e) => e.stopPropagation()}>
              <div className="taller-term-qr-info">
                {siguienteDestinoName ? (
                  <>
                    <span
                      className={`taller-term-dest-pill base-font-mono ${
                        isEntregado ? 'is-sky' : 'is-amber'
                      }`}
                    >
                      {isEntregado ? (
                        <IconSend size={10} strokeWidth={2} />
                      ) : (
                        <IconArrowRight size={10} strokeWidth={2} />
                      )}
                      <span>
                        {isEntregado
                          ? `ENTREGADO A ${siguienteDestinoName.toUpperCase()}`
                          : `DESTINO: ${siguienteDestinoName.toUpperCase()}`}
                      </span>
                    </span>
                    <p className="taller-term-hint">
                      {isEntregado
                        ? `Entregó ${card.entregado_por_nombre} · ${fmtShortTime(
                            card.entregado_at
                          )} · Esperando recibido`
                        : 'Escaneá el QR o confirmá entrega desde /mobile'}
                    </p>
                  </>
                ) : (
                  <>
                    <span className="taller-term-dest-pill base-font-mono is-emerald">
                      {card.salio_con_pendientes
                        ? 'TERMINADO C/ PENDIENTES'
                        : 'ÚLTIMA ETAPA · LISTO EGRESO'}
                    </span>
                    <p className="taller-term-hint">
                      {card.salio_con_pendientes
                        ? 'Faltantes regenerados en Pendiente'
                        : 'Sin siguiente zona en timeline'}
                    </p>
                  </>
                )}
              </div>

              <BaseUnitQrCode
                dominioTractor={card.tractor_plate}
                size={62}
                expandable
                subtitle={
                  siguienteDestinoName
                    ? `Siguiente destino: ${siguienteDestinoName}`
                    : 'Última etapa · Lista para egreso'
                }
              />
            </div>
          )}
        </>
      )}

      {/* Checklist unificado de Asignaciones zona (co-encargados J2) */}
      {!isZoomedOut && card.asignaciones_zona && card.asignaciones_zona.length > 0 && (
        <div className="taller-asig-box" onClick={(e) => e.stopPropagation()}>
          <div className="taller-asig-head">
            <span>Asignaciones zona</span>
            <span className="base-font-numeric">
              {card.asignaciones_zona.filter((a) => a.estado === 'TERMINADO' || a.termino_at).length}/
              {card.asignaciones_zona.length}
            </span>
          </div>
          <ul className="taller-asig-list">
            {card.asignaciones_zona.map((item) => {
              const isDone = item.estado === 'TERMINADO' || Boolean(item.termino_at);
              const isOwn = Boolean(currentUserId && item.encargado_id === currentUserId);
              if (isOwn && !isDone && !isFinalizadoCol && onCompleteAsignacion) {
                return (
                  <li key={item.intervencion_id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={false}
                      className="taller-asig-own-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCompleteAsignacion(item.intervencion_id);
                      }}
                    >
                      <span className="taller-asig-check-box" aria-hidden="true" />
                      <span className="taller-asig-name">{item.encargado_nombre}</span>
                      <span className="taller-asig-tag">Marcar</span>
                    </button>
                  </li>
                );
              }
              return (
                <li key={item.intervencion_id} className={`taller-asig-row${isDone ? ' is-done' : ''}`}>
                  <span className={`taller-asig-dot${isDone ? ' is-done' : ''}`} aria-hidden="true">
                    {isDone && <IconCheck size={10} strokeWidth={2.5} />}
                  </span>
                  <span className="taller-asig-name">{item.encargado_nombre}</span>
                  <span className="taller-asig-state base-font-mono">
                    {isDone ? 'Listo' : item.es_titular_box ? 'En box' : 'Pend.'}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Badges de Operarios y Encargado */}
      {showAssignedBadges && (
        <div className="taller-assigned-row" onClick={(e) => e.stopPropagation()}>
          {card.usuarios_nombres.map((uname) => (
            <span key={uname} className="taller-badge-op" title={`Operario asignado: ${uname}`}>
              <IconUser size={11} strokeWidth={2} className="taller-badge-op-ico" />
              <span>{uname}</span>
            </span>
          ))}
          {card.encargado_nombre && (
            <span className="taller-badge-enc" title="Encargado de zona">
              <IconUserCheck size={11} strokeWidth={2} />
              <span>{card.encargado_nombre}</span>
            </span>
          )}
        </div>
      )}

      {/* Preview de última nota en Hover */}
      {(showMatrixHoverPreview || showSideHoverPreview) && latestNote && (
        <div className="taller-notes-wrap is-preview">{renderDarkComment(latestNote, true)}</div>
      )}

      {/* Estado Fijado: timestamps completos (laterales) + todas las notas + input */}
      {isExpanded && (
        <div className="taller-expanded-body" onClick={(e) => e.stopPropagation()}>
          {!isMatrixCol && (card.llegada_at || card.inicio_at || card.salida_at) && (
            <div className="taller-ts-summary base-font-numeric">
              {card.llegada_at && <span>Llegada: {fmtShortTime(card.llegada_at)}</span>}
              {card.inicio_at && <span>Inicio: {fmtShortTime(card.inicio_at)}</span>}
              {card.salida_at && <span>Salida: {fmtShortTime(card.salida_at)}</span>}
              {salidaDurationMin !== null && (
                <span className="is-dur">Duración: {formatDurationMin(salidaDurationMin)}</span>
              )}
            </div>
          )}

          <div className="taller-notes-wrap is-all">
            {card.notes.length === 0 ? (
              <p className="taller-notes-empty">Sin comentarios registrados</p>
            ) : (
              card.notes.map((n) => renderDarkComment(n, false))
            )}
          </div>

          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter' && noteText.trim()) {
                e.preventDefault();
                onAddNote(noteText.trim());
                setNoteText('');
              }
            }}
            placeholder="+ Nota..."
            className="taller-note-input"
          />
        </div>
      )}

      {/* Timeline de procesos (dark, solo lectura en Taller) */}
      {showVerticalTimeline && timelineSteps && (
        <div className="taller-tl-bleed" onClick={(e) => e.stopPropagation()}>
          <BaseProcesoTimelineBar
            steps={timelineSteps}
            theme="dark"
            mode={isExpanded ? 'expanded' : 'compact'}
            canReorder={false}
          />
        </div>
      )}
    </article>
  );
}

export function BaseTallerView({
  cards,
  boxes,
  operarios,
  timelines,
  currentUserId = 'enc-vega',
  onCompleteAsignacion,
  onAddNote,
  onMoveOperarioToBox,
  onUndoCard,
}: BaseTallerViewProps) {
  const [hoveredSide, setHoveredSide] = useState<'LLEGADA' | 'SALIDA' | null>(null);
  const [holdHovered, setHoldHovered] = useState(false);
  const [deployed, setDeployed] = useState<{
    HOLD: Record<string, boolean>;
    LLEGADA: Record<string, boolean>;
    SALIDA: Record<string, boolean>;
  }>({ HOLD: {}, LLEGADA: {}, SALIDA: {} });
  const [openOpMenu, setOpenOpMenu] = useState<{
    operario: BaseTallerOperario;
  } | null>(null);
  const [tasksOpen, setTasksOpen] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const sideLeaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdLeaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!openOpMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenOpMenu(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openOpMenu]);

  // Filtrar cards pertenecientes a Mecánica (z-mec)
  const mecCards = useMemo(() => cards.filter((c) => c.zone_id === 'z-mec'), [cards]);
  const colLlegada = useMemo(
    () => mecCards.filter((c) => !c.hold_id && Boolean(c.llegada_at && !c.inicio_at && !c.salida_at)),
    [mecCards]
  );
  const colInicio = useMemo(
    () => mecCards.filter((c) => !c.hold_id && Boolean(c.inicio_at && !c.salida_at)),
    [mecCards]
  );
  const colSalida = useMemo(
    () => mecCards.filter((c) => !c.hold_id && Boolean(c.salida_at)),
    [mecCards]
  );
  const colHold = useMemo(
    () => mecCards.filter((c) => Boolean(c.hold_id || c.etapa_ciclo === 'PLANIFICADO_HOLD')),
    [mecCards]
  );

  const unassignedOps = useMemo(() => operarios.filter((o) => o.box_id === null), [operarios]);

  const myTasks = useMemo(() => {
    const uid = currentUserId?.trim();
    if (!uid) return [];
    return mecCards
      .filter((c) => !c.salida_at)
      .filter((c) => {
        if (c.asignaciones_zona && c.asignaciones_zona.length > 0) {
          return c.asignaciones_zona.some(
            (a) => a.encargado_id === uid && a.estado !== 'TERMINADO' && !a.termino_at
          );
        }
        return c.encargado_id === uid;
      })
      .map((c) => ({
        id: c.proceso_id,
        tractorPlate: c.tractor_plate,
        semiPlate: c.semi_plate,
        stage: c.hold_id || c.etapa_ciclo === 'PLANIFICADO_HOLD'
          ? ('HOLD' as const)
          : c.inicio_at
          ? ('INICIO' as const)
          : ('LLEGADA' as const),
        locationLabel: c.hold_id
          ? 'Pendiente'
          : c.inicio_at
          ? c.box_name || 'En box'
          : 'En zona',
      }));
  }, [mecCards, currentUserId]);

  const handleDeploy = (col: 'HOLD' | 'LLEGADA' | 'SALIDA', id: string, isDep: boolean) => {
    setDeployed((prev) => {
      const nextCol = { ...prev[col] };
      if (isDep) nextCol[id] = true;
      else delete nextCol[id];
      return { ...prev, [col]: nextCol };
    });
  };

  const isLlegadaExpanded =
    hoveredSide === 'LLEGADA' || Object.keys(deployed.LLEGADA).length > 0;
  const isSalidaExpanded =
    hoveredSide === 'SALIDA' || Object.keys(deployed.SALIDA).length > 0;
  const isHoldExpanded = holdHovered || Object.keys(deployed.HOLD).length > 0;

  const gridColsKey = `${isLlegadaExpanded ? 2 : 1}-${
    9 - (isLlegadaExpanded ? 2 : 1) - (isSalidaExpanded ? 2 : 1)
  }-${isSalidaExpanded ? 2 : 1}`;

  const renderOpChip = (op: BaseTallerOperario) => {
    const isOpen = openOpMenu?.operario.id === op.id;
    return (
      <button
        key={op.id}
        type="button"
        title="Hacé clic para reasignar operario de box"
        onClick={(e) => {
          e.stopPropagation();
          setOpenOpMenu(isOpen ? null : { operario: op });
        }}
        className={`taller-op-chip base-font-mono${isOpen ? ' is-open' : ''}`}
      >
        <IconGripVertical size={10} className="taller-op-grip" />
        <IconUser size={10} strokeWidth={1.75} className="taller-op-usr" />
        <span>{op.nombre_usuario}</span>
      </button>
    );
  };

  return (
    <div className="prod-base-taller" onClick={() => openOpMenu && setOpenOpMenu(null)}>
      {/* Navbar minimalista 1:1 (TallerLoginTerminalPage.tsx) */}
      <nav className="taller-topbar" aria-label="Barra de sesión de Taller">
        <div className="taller-topbar-left">
          <div className="taller-nav-item">
            <IconUser size={15} strokeWidth={2} className="taller-nav-ico" />
            <span className="taller-nav-lbl">USUARIO:</span>
            <strong className="taller-nav-val">c.vega</strong>
            <span className="taller-role-pill">
              <IconShieldCheck size={12} strokeWidth={2} />
              <span>ENCARGADO</span>
            </span>
          </div>

          <span className="taller-nav-sep" aria-hidden="true" />

          <div className="taller-nav-item">
            <IconMapPin size={15} strokeWidth={2} className="taller-nav-ico" />
            <span className="taller-nav-lbl">ZONA:</span>
            <strong className="taller-nav-zone">MECÁNICA</strong>
          </div>
        </div>

        <div className="taller-topbar-right">
          <div className="taller-tasks-wrap">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={tasksOpen}
              onClick={(e) => {
                e.stopPropagation();
                setTasksOpen((p) => !p);
              }}
              className={`taller-tasks-btn${tasksOpen ? ' is-open' : myTasks.length > 0 ? ' has-items' : ''}`}
            >
              <span>Mis tareas</span>
              <span className="taller-tasks-cnt base-font-numeric">{myTasks.length}</span>
            </button>
            {tasksOpen && (
              <div
                role="menu"
                aria-label="Mis tareas pendientes"
                className="taller-tasks-popover"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="taller-tasks-pop-head">
                  <span>MIS TAREAS</span>
                  <span className="base-font-numeric">{myTasks.length}</span>
                </div>
                {myTasks.length === 0 ? (
                  <p className="taller-tasks-empty">Sin tareas pendientes en esta zona.</p>
                ) : (
                  <ul className="taller-tasks-list">
                    {myTasks.map((t) => (
                      <li key={t.id}>
                        <button
                          type="button"
                          role="menuitem"
                          className="taller-tasks-item"
                          onClick={() => {
                            setTasksOpen(false);
                            setHighlightedId(t.id);
                            window.setTimeout(() => setHighlightedId(null), 1800);
                          }}
                        >
                          <span className="base-font-mono">{t.tractorPlate}</span>
                          <span className={`taller-tasks-stage is-${t.stage.toLowerCase()}`}>
                            {t.locationLabel}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <button type="button" className="taller-salir-btn">
            <IconLogOut size={15} strokeWidth={2} />
            <span>Salir</span>
          </button>
        </div>
      </nav>

      {/* Body: Grid x9 interpolable (1-7-1 <-> 2-6-1 / 1-6-2 / 2-5-2) + Dock PENDIENTE */}
      <div className="taller-body">
        <div className={`taller-workspace grid-${gridColsKey}`}>
          {/* 1. EN ZONA (LLEGADA · 1/9 -> 2/9) */}
          <section
            className={`taller-zone is-blue${isLlegadaExpanded ? ' is-expanded' : ''}`}
            onMouseEnter={() => {
              if (sideLeaveRef.current) clearTimeout(sideLeaveRef.current);
              setHoveredSide('LLEGADA');
            }}
            onMouseLeave={() => {
              if (sideLeaveRef.current) clearTimeout(sideLeaveRef.current);
              sideLeaveRef.current = setTimeout(() => {
                setHoveredSide((prev) => (prev === 'LLEGADA' ? null : prev));
              }, 150);
            }}
          >
            <div className="taller-zone-head">
              <div className="taller-zone-title-row">
                <h2 className="taller-zone-h2">EN ZONA</h2>
                <span className="taller-zone-cnt is-blue base-font-numeric">{colLlegada.length}</span>
              </div>
              {isLlegadaExpanded && (
                <span className="taller-zone-sub">Acercadas a Mecánica, sin box asignado</span>
              )}
            </div>

            <div className="taller-zone-scroll no-scrollbar">
              {colLlegada.map((c) => (
                <TallerCard
                  key={c.proceso_id}
                  card={c}
                  colKind="LLEGADA"
                  isContainerExpanded={isLlegadaExpanded}
                  isHighlighted={highlightedId === c.proceso_id}
                  currentUserId={currentUserId}
                  timelineSteps={timelines[c.circuito_id]}
                  onDeployChange={(id, dep) => handleDeploy('LLEGADA', id, dep)}
                  onCompleteAsignacion={onCompleteAsignacion}
                  onAddNote={(txt) => onAddNote(c.proceso_id, c.circuito_id, txt, 'Mecánica', 'c.vega')}
                  onUndoCard={onUndoCard}
                />
              ))}
            </div>
          </section>

          {/* 2. MECÁNICA (ZoneBoxMatrixContainer · 7/9 reposo · 65% ADENTRO / 35% AFUERA) */}
          <section className="taller-zone is-emerald taller-matrix-section">
            <div className="taller-zone-head is-matrix">
              <div className="taller-matrix-head-left">
                <div>
                  <h2 className="taller-zone-h2">MECÁNICA</h2>
                  <span className="taller-zone-sub">Trabajando en boxes de Mecánica</span>
                </div>

                {/* Barra "Sin box:" para gestión de operarios (j1) */}
                <div className="taller-unassigned-bar">
                  <span className="taller-unassigned-lbl base-font-mono">Sin box:</span>
                  {unassignedOps.length === 0 ? (
                    <span className="taller-unassigned-empty">Todos asignados</span>
                  ) : (
                    unassignedOps.map(renderOpChip)
                  )}
                </div>
              </div>
              <span className="taller-zone-cnt is-emerald base-font-numeric">{colInicio.length}</span>
            </div>

            <div className="taller-bays no-scrollbar">
              {boxes.map((box) => {
                const boxOps = operarios.filter((o) => o.box_id === box.box_id);
                const boxCards = colInicio.filter((c) => c.box_id === box.box_id);
                const adentro = boxCards.filter((c) => c.estado !== 'afuera');
                const afuera = boxCards.filter((c) => c.estado === 'afuera');

                return (
                  <div key={box.box_id} className="taller-bay">
                    <div className="taller-bay-head">
                      <h3 className="taller-bay-num base-font-numeric">{box.short_code}</h3>
                      <div className="taller-bay-ops">
                        {boxOps.length === 0 ? (
                          <span className="taller-bay-no-op base-font-mono">Sin operario</span>
                        ) : (
                          boxOps.map(renderOpChip)
                        )}
                      </div>
                    </div>

                    {/* ADENTRO (65%) */}
                    <div className="taller-bay-adentro">
                      <div className="taller-half-head base-font-mono">
                        <span>ADENTRO</span>
                        <span className="base-font-numeric">{adentro.length}</span>
                      </div>
                      <div className="taller-half-scroll no-scrollbar">
                        {adentro.length === 0 ? (
                          <div className="taller-half-empty">Sin unidades</div>
                        ) : (
                          adentro.map((c) => (
                            <TallerCard
                              key={c.proceso_id}
                              card={c}
                              colKind="INICIO"
                              isHighlighted={highlightedId === c.proceso_id}
                              currentUserId={currentUserId}
                              timelineSteps={timelines[c.circuito_id]}
                              onCompleteAsignacion={onCompleteAsignacion}
                              onAddNote={(txt) =>
                                onAddNote(c.proceso_id, c.circuito_id, txt, box.box_name, 'c.vega')
                              }
                              onUndoCard={onUndoCard}
                            />
                          ))
                        )}
                      </div>
                    </div>

                    {/* Divider horizontal amarillo dashed 2px */}
                    <div className="taller-bay-div" />

                    {/* AFUERA (35%) */}
                    <div className="taller-bay-afuera">
                      <div className="taller-half-head base-font-mono">
                        <span>AFUERA</span>
                        <span className="base-font-numeric">{afuera.length}</span>
                      </div>
                      <div className="taller-half-scroll no-scrollbar">
                        {afuera.length === 0 ? (
                          <div className="taller-half-empty">Sin unidades</div>
                        ) : (
                          afuera.map((c) => (
                            <TallerCard
                              key={c.proceso_id}
                              card={c}
                              colKind="INICIO"
                              isHighlighted={highlightedId === c.proceso_id}
                              currentUserId={currentUserId}
                              timelineSteps={timelines[c.circuito_id]}
                              onCompleteAsignacion={onCompleteAsignacion}
                              onAddNote={(txt) =>
                                onAddNote(c.proceso_id, c.circuito_id, txt, box.box_name, 'c.vega')
                              }
                              onUndoCard={onUndoCard}
                            />
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Popover rápido de reasignación de box (j1 encargado_zona) */}
            {openOpMenu && (
              <div
                className="taller-op-popover"
                role="menu"
                aria-label={`Mover operario ${openOpMenu.operario.nombre_usuario}`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="taller-op-pop-head base-font-mono">
                  Mover a box · {openOpMenu.operario.nombre_usuario}
                </div>
                {boxes.map((b) => {
                  const isCurrent = openOpMenu.operario.box_id === b.box_id;
                  return (
                    <button
                      key={b.box_id}
                      type="button"
                      role="menuitem"
                      className={`taller-op-pop-item${isCurrent ? ' is-current' : ''}`}
                      onClick={() => {
                        onMoveOperarioToBox(openOpMenu.operario.id, b.box_id);
                        setOpenOpMenu(null);
                      }}
                    >
                      <span>{b.box_name}</span>
                      {isCurrent && <IconCheck size={13} strokeWidth={2.5} />}
                    </button>
                  );
                })}
                <button
                  type="button"
                  role="menuitem"
                  className={`taller-op-pop-item is-unassign${
                    openOpMenu.operario.box_id === null ? ' is-current' : ''
                  }`}
                  onClick={() => {
                    onMoveOperarioToBox(openOpMenu.operario.id, null);
                    setOpenOpMenu(null);
                  }}
                >
                  <span>Quitar box (Sin box)</span>
                  {openOpMenu.operario.box_id === null && <IconCheck size={13} strokeWidth={2.5} />}
                </button>
              </div>
            )}
          </section>

          {/* 3. TERMINADO (SALIDA · 1/9 -> 2/9 + UnitQrCode) */}
          <section
            className={`taller-zone is-zinc${isSalidaExpanded ? ' is-expanded' : ''}`}
            onMouseEnter={() => {
              if (sideLeaveRef.current) clearTimeout(sideLeaveRef.current);
              setHoveredSide('SALIDA');
            }}
            onMouseLeave={() => {
              if (sideLeaveRef.current) clearTimeout(sideLeaveRef.current);
              sideLeaveRef.current = setTimeout(() => {
                setHoveredSide((prev) => (prev === 'SALIDA' ? null : prev));
              }, 150);
            }}
          >
            <div className="taller-zone-head">
              <div className="taller-zone-title-row">
                <h2 className="taller-zone-h2">TERMINADO</h2>
                <span className="taller-zone-cnt is-zinc base-font-numeric">{colSalida.length}</span>
              </div>
              {isSalidaExpanded && <span className="taller-zone-sub">Finalizadas en Mecánica</span>}
            </div>

            <div className="taller-zone-scroll no-scrollbar">
              {colSalida.map((c) => (
                <TallerCard
                  key={c.proceso_id}
                  card={c}
                  colKind="SALIDA"
                  isContainerExpanded={isSalidaExpanded}
                  currentUserId={currentUserId}
                  timelineSteps={timelines[c.circuito_id]}
                  onDeployChange={(id, dep) => handleDeploy('SALIDA', id, dep)}
                  onAddNote={(txt) => onAddNote(c.proceso_id, c.circuito_id, txt, c.box_name || 'Mecánica', 'c.vega')}
                />
              ))}
            </div>
          </section>
        </div>

        {/* 4. PENDIENTE (Dock Inferior Horizontal · 4 tonos reales) */}
        <section
          className={`taller-hold-dock${isHoldExpanded ? ' is-expanded' : ''}`}
          onMouseEnter={() => {
            if (holdLeaveRef.current) clearTimeout(holdLeaveRef.current);
            setHoldHovered(true);
          }}
          onMouseLeave={() => {
            if (holdLeaveRef.current) clearTimeout(holdLeaveRef.current);
            holdLeaveRef.current = setTimeout(() => setHoldHovered(false), 140);
          }}
        >
          <div
            className="taller-hold-head"
            onClick={() => setHoldHovered((prev) => !prev)}
          >
            <div className="taller-hold-head-left">
              <h2 className="taller-zone-h2">PENDIENTE</h2>
              <span className="taller-zone-sub">Unidades con tareas pendientes para Mecánica</span>
            </div>
            <span className="taller-hold-cnt base-font-numeric">{colHold.length}</span>
          </div>

          <div className="taller-hold-scroll no-scrollbar">
            {colHold.map((c) => (
              <TallerCard
                key={c.proceso_id}
                card={c}
                colKind="HOLD"
                layout="horizontal"
                isContainerExpanded={isHoldExpanded}
                isHighlighted={highlightedId === c.proceso_id}
                currentUserId={currentUserId}
                timelineSteps={timelines[c.circuito_id]}
                onDeployChange={(id, dep) => handleDeploy('HOLD', id, dep)}
                onCompleteAsignacion={onCompleteAsignacion}
                onAddNote={(txt) => onAddNote(c.proceso_id, c.circuito_id, txt, 'Mecánica', 'c.vega')}
                onUndoCard={onUndoCard}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
