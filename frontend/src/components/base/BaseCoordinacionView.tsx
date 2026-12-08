import { useMemo, useRef, useState } from 'react';
import {
  BASE_ZONES,
  resolveCardGeneralStatus,
  resolveCardTimestampMeta,
  resolveLocationMeta,
  splitHourAndDate,
  type BaseCatalogUnit,
  type BaseCircuitoTerminado,
  type BaseCircuitoTimelineStep,
  type BaseIdleDockItem,
  type BaseInterventionAccent,
  type BasePlaneacionCard,
  type BaseProcesoNota,
} from '../../data/baseFixture';
import {
  BaseCardInterventionBadge,
  BaseCardTimestamp,
  BaseProcesoTimelineBar,
  BaseUnitLicensePlate,
} from './BaseSharedPrimitives';
import {
  IconCheckCircle,
  IconChevronDown,
  IconChevronRight,
  IconClose,
  IconGripVertical,
  IconHistory,
  IconLogOut,
  IconMapPin,
  IconNavigation,
  IconPin,
  IconPlus,
  IconSearch,
  IconUser,
} from '../FlatIcons';

type ZoneStageKey = 'TRABAJANDO' | 'EN_ESPERA' | 'FINALIZO';

const DEFAULT_STAGE_OPEN: Record<ZoneStageKey, boolean> = {
  TRABAJANDO: true,
  EN_ESPERA: false,
  FINALIZO: false,
};

interface BaseCoordinacionViewProps {
  cards: BasePlaneacionCard[];
  idleItems: BaseIdleDockItem[];
  terminados: BaseCircuitoTerminado[];
  timelines: Record<string, BaseCircuitoTimelineStep[]>;
  availableCatalog: BaseCatalogUnit[];
  onAddNote: (targetId: string, circuitoId: string, text: string, location: string, author: string | null) => void;
  onUpdateNumbers: (circuitoId: string, patch: { tractorN?: string | null; semiN?: string | null }) => void;
  onReorderTimeline: (circuitoId: string, orderedPreasignadoIds: string[]) => void;
  onUndoCard: (card: BasePlaneacionCard) => void;
  onAddCatalogUnit: (unit: BaseCatalogUnit) => void;
}

interface CoordUnitCardProps {
  card: BasePlaneacionCard;
  isZoneExpanded: boolean;
  isPinned: boolean;
  timelineSteps?: BaseCircuitoTimelineStep[];
  onTogglePin: (cardId: string) => void;
  onAddNote: (text: string) => void;
  onUpdateNumbers: (patch: { tractorN?: string | null; semiN?: string | null }) => void;
  onReorderTimeline: (orderedIds: string[]) => void;
  onRequestUndo: (card: BasePlaneacionCard) => void;
}

function CoordUnitCard({
  card,
  isZoneExpanded,
  isPinned,
  timelineSteps,
  onTogglePin,
  onAddNote,
  onUpdateNumbers,
  onReorderTimeline,
  onRequestUndo,
}: CoordUnitCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isBadgeEditing, setIsBadgeEditing] = useState(false);
  const [noteText, setNoteText] = useState('');
  const leaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isExpanded = isZoneExpanded || isPinned || isInputFocused || isBadgeEditing;
  const cardState: 'reposo' | 'hover' | 'pinned' = isPinned
    ? 'pinned'
    : (isHovered && isExpanded) || isInputFocused || isBadgeEditing
    ? 'hover'
    : 'reposo';

  const isHold = Boolean(card.hold_id || card.etapa_ciclo === 'PLANIFICADO_HOLD');
  const isFinalizado = !isHold && Boolean(card.salida_at);
  const isTrabajando = !isHold && Boolean(card.inicio_at && !card.salida_at);
  const isReservado = !isHold && Boolean(card.llegada_at && !card.inicio_at && !card.salida_at);
  const isYellow = isHold && Boolean(card.en_proceso_activo);
  const isFreed = isHold && !isYellow && Boolean(card.liberado_circuito);
  const isEntregaEnCamino = isHold && Boolean(card.entrega_en_camino);

  const cardTone = isReservado ? 'reservado' : isYellow ? 'yellow' : isFreed ? 'freed' : 'standard';

  const lastZone = isHold ? card.ubicacion_actual_zone || card.salida_origen_zone || '' : '';
  const lastBox = isHold
    ? card.ubicacion_actual_box ||
      card.salida_origen_box ||
      (card.box_name && card.box_name !== 'Sin Box' ? card.box_name : '')
    : card.box_name || '';

  const locationMeta = resolveLocationMeta({
    isHold,
    isFinalizado,
    isReservado,
    isTrabajando,
    enProcesoActivo: card.en_proceso_activo,
    originZone: lastZone,
    currentZone: card.zone_name,
  });

  const generalStatus = resolveCardGeneralStatus({
    isHold,
    isReservado,
    isTrabajando,
    isFinalizado,
    enProcesoActivo: card.en_proceso_activo,
    liberadoCircuito: isFreed,
    entregaEnCamino: card.entrega_en_camino,
    entregadoDesdeZone: card.entregado_desde_zone_name,
    entregadoAt: card.entregado_at,
    siguienteDestinoZone: card.siguiente_destino?.zone_name ?? card.entregado_destino_zone_name,
    estadoBox: card.estado,
    originZone: lastZone,
  });

  const timestampMeta = resolveCardTimestampMeta({
    isHold,
    isReservado,
    isTrabajando,
    isFinalizado,
    isInterrumpido: Boolean(card.ubicacion_interrumpida),
    enProcesoActivo: card.en_proceso_activo,
    liberadoCircuito: isFreed,
    inicioAt: card.inicio_at,
    llegadaAt: card.llegada_at,
    salidaAt: card.salida_at,
    salidaPreviaAt: card.salida_previa_at,
    ubicacionActualAt: card.ubicacion_actual_at,
    ubicacionActualEstado: card.ubicacion_actual_estado,
    createdAt: card.created_at,
  });

  const hasPriorOrOtherIntervention =
    isHold && (isYellow || Boolean(lastZone || card.salida_previa_at));
  const interventionAccent: BaseInterventionAccent = isYellow
    ? 'amber'
    : isEntregaEnCamino
    ? 'sky'
    : card.ubicacion_interrumpida
    ? 'danger'
    : isFreed
    ? 'emerald'
    : 'neutral';

  const hasReservadoPrior =
    isReservado &&
    Boolean(
      card.salida_origen_zone &&
        card.salida_origen_zone.toLowerCase() !== card.zone_name.toLowerCase() &&
        card.salida_previa_at
    );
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

  const statusToneKey =
    generalStatus.status === 'RESERVADO_EN_ZONA'
      ? 'blue'
      : isEntregaEnCamino
      ? 'sky'
      : generalStatus.status === 'PREASIGNADO_OTRA_ZONA'
      ? 'amber'
      : generalStatus.status === 'TRABAJANDO_AFUERA'
      ? 'amber-soft'
      : generalStatus.status === 'PREASIGNADO_LIBRE' || generalStatus.status === 'TRABAJANDO_ADENTRO'
      ? 'emerald'
      : 'zinc';

  const locToneKey =
    locationMeta.mode === 'ACTIVA_OTRA_ZONA'
      ? 'amber'
      : locationMeta.mode === 'ACTUAL_LOCAL'
      ? isReservado
        ? 'blue'
        : 'emerald'
      : isFreed
      ? 'emerald'
      : 'slate';

  const latestNote = card.notes.length > 0 ? card.notes[card.notes.length - 1] : null;
  const previewText = latestNote?.texto || card.nota_planificacion || null;

  const showEmptyNumberBadge = cardState === 'hover' || cardState === 'pinned';
  const showPreviewNote = isExpanded && cardState === 'hover' && Boolean(previewText);
  const showPinnedComments = isExpanded && cardState === 'pinned';
  const showNoteInput = isExpanded && (cardState === 'hover' || cardState === 'pinned');
  const showUndo = isExpanded && !card.salida_at && (cardState === 'hover' || cardState === 'pinned');
  const showTimeline =
    isExpanded &&
    (cardState === 'hover' || cardState === 'pinned') &&
    Boolean(timelineSteps && timelineSteps.length > 0);

  const renderComment = (note: BaseProcesoNota, isPreview = false) => {
    const isCoord = !note.usuario_id || note.location === 'Coordinación';
    const loc = isCoord ? 'Coordinación' : note.location || card.box_name || 'Box';
    const author = isCoord ? null : note.usuario;
    return (
      <div key={note.id} className="coord-note-item">
        <div className="coord-note-head">
          <div className="coord-note-who">
            <span className="coord-note-loc">{loc}</span>
            {author && (
              <span className="coord-note-author">
                <IconUser size={11} strokeWidth={2} />
                <span>{author}</span>
              </span>
            )}
          </div>
          <BaseCardTimestamp iso={note.timestamp} theme="light" size="xs" />
        </div>
        <p className={`coord-note-body base-font-notes${isPreview ? ' is-preview' : ''}`}>
          {note.texto}
        </p>
      </div>
    );
  };

  return (
    <div
      data-card-state={cardState}
      data-card-tone={cardTone}
      role="button"
      tabIndex={0}
      aria-expanded={isPinned}
      aria-pressed={isPinned}
      onMouseEnter={() => {
        if (leaveRef.current) clearTimeout(leaveRef.current);
        setIsHovered(true);
      }}
      onMouseLeave={() => {
        if (leaveRef.current) clearTimeout(leaveRef.current);
        leaveRef.current = setTimeout(() => setIsHovered(false), 120);
      }}
      onClick={() => onTogglePin(card.proceso_id)}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onTogglePin(card.proceso_id);
        }
      }}
      className={`coord-card tone-${cardTone} st-${cardState}${isExpanded ? ' is-wide' : ' is-narrow'}`}
    >
      {/* Micro-indicador de estado general cuando la columna está colapsada (148px) */}
      <div aria-hidden={isExpanded} className={`coord-acc-grid${!isExpanded ? ' is-open is-mb' : ''}`}>
        <div className="coord-acc-inner">
          <div className="coord-micro-row">
            <span className={`coord-dot dot-${statusToneKey}`} aria-hidden="true" />
            <span className={`coord-micro-lbl base-font-mono txt-${statusToneKey}`}>
              {generalStatus.compactLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Banda Superior 1:1: Patentes izquierda | Columna Derecha 3 filas */}
      <div className="coord-card-top">
        <div className="coord-plates-col">
          <BaseUnitLicensePlate
            plate={card.tractor_plate}
            label="Tractor"
            size="sm"
            numberValue={card.tractor_n}
            showEmptyBadge={showEmptyNumberBadge}
            editableNumber
            onEditStateChange={setIsBadgeEditing}
            onCommitNumber={(val) => onUpdateNumbers({ tractorN: val })}
          />
          {card.semi_plate && (
            <BaseUnitLicensePlate
              plate={card.semi_plate}
              label="Semi"
              size="sm"
              numberValue={card.semi_n}
              showEmptyBadge={showEmptyNumberBadge}
              editableNumber
              onEditStateChange={setIsBadgeEditing}
              onCommitNumber={(val) => onUpdateNumbers({ semiN: val })}
            />
          )}
        </div>

        <div aria-hidden={!isExpanded} className={`coord-meta-col${isExpanded ? ' is-open' : ''}`}>
          <div className="coord-meta-row1">
            {hasPriorOrOtherIntervention ? (
              <span className={`coord-status-pill pill-${statusToneKey} base-font-mono`}>
                <span className={`coord-dot dot-${statusToneKey}`} aria-hidden="true" />
                <span className="coord-trunc">{generalStatus.expandedLabel}</span>
              </span>
            ) : (
              <span className={`coord-loc-head loc-${locToneKey} base-font-mono`}>
                {locationMeta.mode === 'ACTIVA_OTRA_ZONA' ? (
                  <IconNavigation size={11} strokeWidth={2} />
                ) : locationMeta.mode === 'ACTUAL_LOCAL' ? (
                  <IconMapPin size={11} strokeWidth={2} />
                ) : (
                  <IconHistory size={11} strokeWidth={2} />
                )}
                <span className="coord-trunc">{locationMeta.shortLabel}</span>
              </span>
            )}

            <div className="coord-top-controls">
              {!hasPriorOrOtherIntervention && (
                <span className={`coord-status-pill pill-${statusToneKey} base-font-mono is-sm-max`}>
                  <span className={`coord-dot dot-${statusToneKey}`} aria-hidden="true" />
                  <span className="coord-trunc">{generalStatus.expandedLabel}</span>
                </span>
              )}
              {isPinned && (
                <span className="coord-pin-ico" title="Card fijada · Clic para desfijar">
                  <IconPin size={12} strokeWidth={2} fill="currentColor" style={{ transform: 'rotate(45deg)' }} />
                </span>
              )}
              {showUndo && (
                <button
                  type="button"
                  title="Deshacer card"
                  aria-label={`Deshacer card ${card.tractor_plate}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRequestUndo(card);
                  }}
                  className="coord-undo-btn"
                >
                  <IconClose size={12} strokeWidth={2.25} />
                </button>
              )}
            </div>
          </div>

          {hasPriorOrOtherIntervention ? (
            <BaseCardInterventionBadge
              theme="light"
              accent={interventionAccent}
              locationLabel={locationMeta.shortLabel}
              locationKind={isYellow ? 'other_zone' : 'last_intervention'}
              zoneName={lastZone || 'Sin Zona'}
              boxName={lastBox || 'Sin Box'}
              timestampMeta={timestampMeta}
            />
          ) : (
            <>
              <div className="coord-zb-row">
                <span className="coord-zb-pair">
                  <span className="coord-zb-key base-font-mono">ZONA</span>
                  <span className="coord-zb-val">
                    {lastZone || (isHold ? 'Sin Zona' : card.zone_name)}
                  </span>
                </span>
                <span className="coord-zb-pair is-shrink0">
                  <span className="coord-zb-key base-font-mono">BOX</span>
                  <span className="coord-zb-val base-font-mono">
                    {isReservado ? 'Sin Box' : lastBox || 'Sin Box'}
                  </span>
                </span>
              </div>

              <BaseCardTimestamp
                iso={timestampMeta.iso}
                theme="light"
                size="sm"
                label={timestampMeta.label}
                labelTone={timestampMeta.tone}
                icon={timestampMeta.icon}
                title={timestampMeta.tooltip}
              />

              {hasReservadoPrior && reservadoPriorTs && (
                <BaseCardInterventionBadge
                  theme="light"
                  accent="emerald"
                  locationLabel="ÚLT. INTERVENCIÓN"
                  locationKind="last_intervention"
                  zoneName={card.salida_origen_zone || 'Zona previa'}
                  boxName={card.salida_origen_box}
                  timestampMeta={reservadoPriorTs}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Estado 2 (Hover): Preview última nota */}
      <div aria-hidden={!showPreviewNote} className={`coord-acc-grid${showPreviewNote ? ' is-open is-mt' : ''}`}>
        <div className="coord-acc-inner">
          {latestNote && (
            <div className="coord-notes-box is-preview">{renderComment(latestNote, true)}</div>
          )}
        </div>
      </div>

      {/* Estado 3 (Fijada): Cola completa de notas */}
      <div
        aria-hidden={!showPinnedComments}
        className={`coord-acc-grid${showPinnedComments ? ' is-open is-mt' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="coord-acc-inner">
          <div className="coord-notes-box is-all">
            {card.notes.length === 0 ? (
              <p className="coord-notes-empty">Sin notas registradas</p>
            ) : (
              card.notes.map((n) => renderComment(n, false))
            )}
          </div>
        </div>
      </div>

      {/* Estado 2 & 3: Input stroke inferior + Nota... */}
      <div
        aria-hidden={!showNoteInput}
        className={`coord-acc-grid${showNoteInput ? ' is-open is-pt' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="coord-acc-inner">
          <input
            type="text"
            tabIndex={showNoteInput ? 0 : -1}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            onFocus={() => setIsInputFocused(true)}
            onBlur={() => setIsInputFocused(false)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter' && noteText.trim()) {
                e.preventDefault();
                onAddNote(noteText.trim());
                setNoteText('');
              }
            }}
            placeholder="+ Nota..."
            aria-label={`Ingresar nota para unidad ${card.tractor_plate}`}
            className="coord-note-input"
          />
        </div>
      </div>

      {/* Estado 2 & 3: ProcesoTimelineBar (compacto en Hover, expandido reordenable al fijar) */}
      <div
        aria-hidden={!showTimeline}
        className={`coord-acc-grid coord-tl-bleed${showTimeline ? ' is-open is-mt-tl' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="coord-acc-inner">
          {timelineSteps && timelineSteps.length > 0 && (
            <BaseProcesoTimelineBar
              steps={timelineSteps}
              theme="light"
              mode={cardState === 'pinned' ? 'expanded' : 'compact'}
              canReorder
              onReorder={onReorderTimeline}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export function BaseCoordinacionView({
  cards,
  idleItems,
  terminados,
  timelines,
  availableCatalog,
  onAddNote,
  onUpdateNumbers,
  onReorderTimeline,
  onUndoCard,
  onAddCatalogUnit,
}: BaseCoordinacionViewProps) {
  const [search, setSearch] = useState('');
  const [hoveredColId, setHoveredColId] = useState<string | null>(null);
  const [focusedColId, setFocusedColId] = useState<string | null>(null);
  // 1 card fijada en mecánica por defecto (comportamiento nativo hasPinnedInCol del programa real)
  const [pinnedIds, setPinnedIds] = useState<Record<string, boolean>>({ 'p-mec-1': true });
  const [sectionOpen, setSectionOpen] = useState<Record<string, boolean>>({ 'z-mec:EN_ESPERA': true });
  const [pendingUndo, setPendingUndo] = useState<BasePlaneacionCard | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [modalQuery, setModalQuery] = useState('');

  // Estado del Idle Dock inferior (zoom-out -> hover -> pinned)
  const [dockHovered, setDockHovered] = useState(false);
  const [dockPinned, setDockPinned] = useState<Record<string, boolean>>({});
  const [dockNoteDrafts, setDockNoteDrafts] = useState<Record<string, string>>({});

  const colLeaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dockLeaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const normalizedSearch = search.trim().toLowerCase();

  const activosCount = useMemo(
    () => cards.filter((c) => !c.hold_id && !c.salida_at).length,
    [cards]
  );

  const toggleSection = (colId: string, stage: ZoneStageKey) => {
    const key = `${colId}:${stage}`;
    setSectionOpen((prev) => {
      const curr = prev[key] !== undefined ? prev[key] : DEFAULT_STAGE_OPEN[stage];
      return { ...prev, [key]: !curr };
    });
  };

  const isSectionOpen = (colId: string, stage: ZoneStageKey, list: BasePlaneacionCard[]) => {
    if (list.some((c) => Boolean(pinnedIds[c.proceso_id]))) return true;
    if (normalizedSearch && list.length > 0) return true;
    const key = `${colId}:${stage}`;
    return sectionOpen[key] !== undefined ? sectionOpen[key] : DEFAULT_STAGE_OPEN[stage];
  };

  const togglePinCard = (id: string) => {
    setPinnedIds((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  };

  const hasDockPinned = Object.keys(dockPinned).length > 0;
  const dockState: 'zoom-out' | 'hover' | 'pinned' = hasDockPinned
    ? 'pinned'
    : dockHovered
    ? 'hover'
    : 'zoom-out';

  const filteredCatalog = useMemo(() => {
    const q = modalQuery.trim().toLowerCase();
    if (!q) return availableCatalog;
    return availableCatalog.filter(
      (u) =>
        u.tractor_plate.toLowerCase().includes(q) ||
        u.semi_plate.toLowerCase().includes(q) ||
        u.n_ute.toLowerCase().includes(q)
    );
  }, [availableCatalog, modalQuery]);

  return (
    <div className="prod-base-coord">
      {/* Header Coordinación 1:1 (PlaneacionKanbanPage.tsx) */}
      <header className="coord-topbar">
        <div className="coord-topbar-left">
          <div className="coord-search-wrap">
            <IconSearch size={15} strokeWidth={2} className="coord-search-ico" />
            <input
              type="text"
              className="coord-search"
              placeholder="Patente, box o zona..."
              aria-label="Buscar unidad por patente, box o zona"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="coord-dashed-pill base-font-mono" title="Unidades activas en planta">
            {activosCount} activas
          </span>
        </div>

        <div className="coord-topbar-right">
          <button
            type="button"
            className="coord-cta"
            onClick={() => {
              setModalQuery('');
              setIsNewModalOpen(true);
            }}
          >
            <IconPlus size={15} strokeWidth={2.25} />
            <span>Ingresar Unidad</span>
          </button>
          <span className="coord-user-lbl base-font-mono">m.rodriguez</span>
          <button
            type="button"
            className="coord-logout-btn"
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <IconLogOut size={16} strokeWidth={2} />
          </button>
        </div>
      </header>

      {/* Cuerpo Principal: Columnas colapsables 148px <-> 348px + TERMINADOS + Idle Dock */}
      <div className="coord-main">
        <div className="coord-lanes no-scrollbar">
          <div className="coord-lanes-track">
            {BASE_ZONES.map((zone) => {
              const colCards = cards.filter((c) => {
                if (c.zone_id !== zone.id) return false;
                if (!normalizedSearch) return true;
                return (
                  c.tractor_plate.toLowerCase().includes(normalizedSearch) ||
                  c.semi_plate.toLowerCase().includes(normalizedSearch) ||
                  c.box_name.toLowerCase().includes(normalizedSearch) ||
                  zone.title.includes(normalizedSearch)
                );
              });

              const trabajando = colCards.filter((c) => !c.hold_id && Boolean(c.inicio_at && !c.salida_at));
              const reservados = colCards.filter(
                (c) => !c.hold_id && Boolean(c.llegada_at && !c.inicio_at && !c.salida_at)
              );
              const preasignados = colCards.filter((c) => Boolean(c.hold_id || c.etapa_ciclo === 'PLANIFICADO_HOLD'));
              const enEspera = [
                ...reservados,
                ...preasignados.filter((c) => !c.en_proceso_activo),
                ...preasignados.filter((c) => Boolean(c.en_proceso_activo)),
              ];
              const finalizo = colCards.filter((c) => !c.hold_id && Boolean(c.salida_at));

              const hasPinned = colCards.some((c) => Boolean(pinnedIds[c.proceso_id]));
              const isZoneExpanded = hoveredColId === zone.id || focusedColId === zone.id || hasPinned;

              const openTrab = isSectionOpen(zone.id, 'TRABAJANDO', trabajando);
              const openEsp = isSectionOpen(zone.id, 'EN_ESPERA', enEspera);
              const openFin = isSectionOpen(zone.id, 'FINALIZO', finalizo);

              const renderStage = (
                stageKey: ZoneStageKey,
                label: string,
                subtitle: string,
                list: BasePlaneacionCard[],
                isOpen: boolean
              ) => (
                <div className="coord-stage">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleSection(zone.id, stageKey)}
                    className="coord-stage-btn"
                  >
                    <div className="coord-stage-head base-font-mono">
                      <span className="coord-stage-left">
                        {isOpen ? (
                          <IconChevronDown size={12} strokeWidth={2.25} />
                        ) : (
                          <IconChevronRight size={12} strokeWidth={2.25} />
                        )}
                        <span>{label}</span>
                      </span>
                      <span className="coord-stage-cnt">{list.length}</span>
                    </div>
                    <div aria-hidden={!isZoneExpanded} className={`coord-acc-grid${isZoneExpanded ? ' is-open' : ''}`}>
                      <span className="coord-acc-inner coord-stage-sub">{subtitle}</span>
                    </div>
                  </button>

                  <div aria-hidden={!isOpen} className={`coord-acc-grid${isOpen ? ' is-open' : ''}`}>
                    <div className="coord-acc-inner coord-stage-list">
                      {isOpen &&
                        (list.length === 0 ? (
                          <div className="coord-empty-lbl base-font-mono">sin unidades</div>
                        ) : (
                          list.map((card) => (
                            <CoordUnitCard
                              key={card.proceso_id}
                              card={card}
                              isZoneExpanded={isZoneExpanded}
                              isPinned={Boolean(pinnedIds[card.proceso_id])}
                              timelineSteps={timelines[card.circuito_id]}
                              onTogglePin={togglePinCard}
                              onAddNote={(txt) => onAddNote(card.proceso_id, card.circuito_id, txt, 'Coordinación', null)}
                              onUpdateNumbers={(patch) => onUpdateNumbers(card.circuito_id, patch)}
                              onReorderTimeline={(ordered) => onReorderTimeline(card.circuito_id, ordered)}
                              onRequestUndo={setPendingUndo}
                            />
                          ))
                        ))}
                    </div>
                  </div>
                </div>
              );

              return (
                <section
                  key={zone.id}
                  data-zone-expanded={isZoneExpanded ? 'true' : 'false'}
                  onMouseEnter={() => {
                    if (colLeaveRef.current) clearTimeout(colLeaveRef.current);
                    setHoveredColId(zone.id);
                  }}
                  onMouseLeave={() => {
                    if (colLeaveRef.current) clearTimeout(colLeaveRef.current);
                    colLeaveRef.current = setTimeout(() => {
                      setHoveredColId((prev) => (prev === zone.id ? null : prev));
                    }, 120);
                  }}
                  onFocusCapture={() => setFocusedColId(zone.id)}
                  onBlurCapture={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      setFocusedColId((prev) => (prev === zone.id ? null : prev));
                    }
                  }}
                  className={`coord-lane${isZoneExpanded ? ' is-expanded' : ''}`}
                >
                  <div className="coord-lane-head">
                    <h2 className="coord-lane-title base-font-mono">{zone.title}</h2>
                    <span className="coord-count-pill base-font-mono">{colCards.length}</span>
                  </div>

                  <div className="coord-lane-scroll no-scrollbar">
                    {renderStage('TRABAJANDO', 'TRABAJANDO', `En boxes de ${zone.title}`, trabajando, openTrab)}
                    <div className="coord-stage-div" />
                    {renderStage(
                      'EN_ESPERA',
                      'EN ESPERA',
                      `En zona y preasignadas para ${zone.title}`,
                      enEspera,
                      openEsp
                    )}
                    <div className="coord-stage-div" />
                    {renderStage('FINALIZO', 'FINALIZÓ', `Finalizadas en ${zone.title}`, finalizo, openFin)}
                  </div>
                </section>
              );
            })}

            {/* Columna TERMINADOS (egreso de planta con circuitos cerrados reales) */}
            <section className="coord-terminados-col" aria-label="Zona Terminados">
              <div className="coord-term-head">
                <div className="coord-term-title base-font-mono">
                  <IconLogOut size={15} strokeWidth={2} />
                  <span>TERMINADOS</span>
                </div>
                <span className="coord-term-cnt base-font-mono">{terminados.length}</span>
              </div>

              <div className="coord-term-drop base-font-mono">Soltá aquí para finalizar circuito</div>

              <div className="coord-term-list no-scrollbar">
                {terminados.map((circ) => {
                  const dt = splitHourAndDate(circ.egreso_at);
                  return (
                    <article key={circ.circuito_id} className="coord-term-card">
                      <div className="coord-term-plates">
                        <BaseUnitLicensePlate
                          plate={circ.tractor_plate}
                          label="Tractor"
                          size="xs"
                          numberValue={circ.tractor_n}
                        />
                        {circ.semi_plate && (
                          <BaseUnitLicensePlate
                            plate={circ.semi_plate}
                            label="Semi"
                            size="xs"
                            numberValue={circ.semi_n}
                          />
                        )}
                      </div>
                      <div className="coord-term-meta">
                        <IconCheckCircle size={14} strokeWidth={2} className="coord-term-ok" />
                        <div className="coord-term-lines base-font-mono">
                          <strong>Unidad {circ.n_ute}</strong>
                          <span>{dt ? `${dt.date}, ${dt.hour}` : '—'}</span>
                          <span>{circ.baja_coord_nombre}</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        </div>

        {/* Dock Horizontal Inferior de Idles (IdleUnitsHorizontalDock 1:1) */}
        <section
          aria-label="Contenedor horizontal de unidades idle"
          data-dock-state={dockState}
          onMouseEnter={() => {
            if (dockLeaveRef.current) clearTimeout(dockLeaveRef.current);
            setDockHovered(true);
          }}
          onMouseLeave={() => {
            if (dockLeaveRef.current) clearTimeout(dockLeaveRef.current);
            dockLeaveRef.current = setTimeout(() => setDockHovered(false), 140);
          }}
          className={`coord-dock st-${dockState}`}
        >
          <div className="coord-dock-scroll no-scrollbar">
            <div className="coord-dock-cards">
              {idleItems.map((item) => {
                const isPinned = Boolean(dockPinned[item.key]);
                const cardSt: 'zoom-out' | 'hover' | 'pinned' = isPinned
                  ? 'pinned'
                  : dockState !== 'zoom-out'
                  ? 'hover'
                  : 'zoom-out';

                const locMeta = resolveLocationMeta({
                  isSinAsignacion: item.tier === 'SIN_ASIGNACION',
                  isHold: false,
                  isFinalizado: item.tier === 'TERMINADO',
                  isReservado: false,
                  isTrabajando: false,
                  originZone: item.ubicacion_actual_zone,
                  currentZone: item.zone_name,
                });

                const genStatus = resolveCardGeneralStatus({
                  isSinAsignacion: item.tier === 'SIN_ASIGNACION',
                  isInterrumpido: Boolean(item.ultimo_proceso_interrumpido),
                  isHold: false,
                  isReservado: false,
                  isTrabajando: false,
                  isFinalizado: item.tier === 'TERMINADO',
                });

                const tsMeta = resolveCardTimestampMeta({
                  isSinAsignacion: item.tier === 'SIN_ASIGNACION',
                  isInterrumpido: Boolean(item.ultimo_proceso_interrumpido),
                  isHold: false,
                  isReservado: false,
                  isTrabajando: false,
                  isFinalizado: item.tier === 'TERMINADO',
                  salidaAt: item.tier === 'TERMINADO' ? item.timestamp : null,
                  ubicacionActualAt: item.ubicacion_actual_at,
                  ubicacionActualEstado: item.ubicacion_actual_estado,
                  createdAt: item.created_at,
                  fallbackTimestamp: item.timestamp,
                });

                const isInterrupted = genStatus.status === 'INTERRUMPIDO';
                const hasPriorIntv =
                  item.tier === 'SIN_ASIGNACION' && Boolean(item.ubicacion_actual_zone);
                const dotKey = isInterrupted
                  ? 'danger'
                  : item.tier === 'SIN_ASIGNACION'
                  ? 'emerald'
                  : 'zinc';
                const itemTimeline = timelines[item.circuito_id];
                const lastNote = item.notes.length > 0 ? item.notes[item.notes.length - 1] : null;
                const draft = dockNoteDrafts[item.key] ?? '';

                return (
                  <div
                    key={item.key}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isPinned}
                    onClick={() =>
                      setDockPinned((prev) => {
                        const next = { ...prev };
                        if (next[item.key]) delete next[item.key];
                        else next[item.key] = true;
                        return next;
                      })
                    }
                    onKeyDown={(e) => {
                      if (e.target instanceof HTMLInputElement) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setDockPinned((prev) => {
                          const next = { ...prev };
                          if (next[item.key]) delete next[item.key];
                          else next[item.key] = true;
                          return next;
                        });
                      }
                    }}
                    className={`coord-dock-card st-${cardSt}`}
                  >
                    {/* Micro-estado en zoom-out */}
                    <div
                      aria-hidden={cardSt !== 'zoom-out'}
                      className={`coord-acc-grid${cardSt === 'zoom-out' ? ' is-open' : ''}`}
                    >
                      <div className="coord-acc-inner">
                        <div className="coord-micro-row">
                          <span className={`coord-dot dot-${dotKey}`} aria-hidden="true" />
                          <span className={`coord-micro-lbl base-font-mono txt-${dotKey}`}>
                            {genStatus.compactLabel}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className={`coord-dock-head${cardSt !== 'zoom-out' ? ' is-wide' : ''}`}>
                      <div className="coord-dock-plates-grp">
                        {cardSt !== 'zoom-out' && (
                          <IconGripVertical size={13} className="coord-grip" />
                        )}
                        <div className="coord-plates-col">
                          <BaseUnitLicensePlate
                            plate={item.tractor_plate}
                            label="Tractor"
                            size="sm"
                            numberValue={item.tractor_n}
                            showEmptyBadge={cardSt !== 'zoom-out'}
                            editableNumber
                            onCommitNumber={(val) => onUpdateNumbers(item.circuito_id, { tractorN: val })}
                          />
                          {item.semi_plate && (
                            <BaseUnitLicensePlate
                              plate={item.semi_plate}
                              label="Semi"
                              size="sm"
                              numberValue={item.semi_n}
                              showEmptyBadge={cardSt !== 'zoom-out'}
                              editableNumber
                              onCommitNumber={(val) => onUpdateNumbers(item.circuito_id, { semiN: val })}
                            />
                          )}
                        </div>
                      </div>

                      {cardSt !== 'zoom-out' && (
                        <div className="coord-dock-meta">
                          <div className="coord-meta-row1">
                            {hasPriorIntv ? (
                              <span className={`coord-status-pill pill-${dotKey} base-font-mono`}>
                                <span className={`coord-dot dot-${dotKey}`} aria-hidden="true" />
                                <span>{genStatus.expandedLabel}</span>
                              </span>
                            ) : (
                              <span className="coord-loc-head loc-slate base-font-mono">
                                <IconHistory size={10} strokeWidth={2} />
                                <span>{locMeta.shortLabel}</span>
                              </span>
                            )}
                            <div className="coord-top-controls">
                              {!hasPriorIntv && (
                                <span className={`coord-status-pill pill-${dotKey} base-font-mono`}>
                                  <span className={`coord-dot dot-${dotKey}`} aria-hidden="true" />
                                  <span>{genStatus.expandedLabel}</span>
                                </span>
                              )}
                              {isPinned && (
                                <span className="coord-pin-ico" title="Card fijada">
                                  <IconPin
                                    size={12}
                                    strokeWidth={2}
                                    fill="currentColor"
                                    style={{ transform: 'rotate(45deg)' }}
                                  />
                                </span>
                              )}
                            </div>
                          </div>

                          {hasPriorIntv ? (
                            <BaseCardInterventionBadge
                              theme="light"
                              accent={isInterrupted ? 'danger' : 'neutral'}
                              locationLabel={locMeta.shortLabel}
                              locationKind="last_intervention"
                              zoneName={item.ubicacion_actual_zone || 'Sin Zona'}
                              boxName={item.ubicacion_actual_box}
                              timestampMeta={tsMeta}
                            />
                          ) : (
                            <>
                              <div className="coord-zb-row">
                                <span className="coord-zb-pair">
                                  <span className="coord-zb-key base-font-mono">ZONA</span>
                                  <span className="coord-zb-val">{item.zone_name || 'Sin asignar'}</span>
                                </span>
                                <span className="coord-zb-pair is-shrink0">
                                  <span className="coord-zb-key base-font-mono">BOX</span>
                                  <span className="coord-zb-val base-font-mono">
                                    {item.box_name || 'En circuito'}
                                  </span>
                                </span>
                              </div>
                              <BaseCardTimestamp
                                iso={tsMeta.iso}
                                theme="light"
                                size="sm"
                                label={tsMeta.label}
                                labelTone={tsMeta.tone}
                                icon={tsMeta.icon}
                                title={tsMeta.tooltip}
                              />
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Preview de nota en Hover */}
                    {cardSt === 'hover' && lastNote && (
                      <div className="coord-notes-box is-preview" style={{ marginTop: 6 }}>
                        <div className="coord-note-head">
                          <span className="coord-note-loc">{lastNote.location || 'Coordinación'}</span>
                          <BaseCardTimestamp iso={lastNote.timestamp} theme="light" size="xs" />
                        </div>
                        <p className="coord-note-body base-font-notes is-preview">{lastNote.texto}</p>
                      </div>
                    )}

                    {/* Cola completa + input en Pinned */}
                    {cardSt === 'pinned' && (
                      <div onClick={(e) => e.stopPropagation()} style={{ marginTop: 6 }}>
                        <div className="coord-notes-box is-all">
                          {item.notes.map((n) => (
                            <div key={n.id} className="coord-note-item">
                              <div className="coord-note-head">
                                <span className="coord-note-loc">{n.location || 'Coordinación'}</span>
                                <BaseCardTimestamp iso={n.timestamp} theme="light" size="xs" />
                              </div>
                              <p className="coord-note-body base-font-notes">{n.texto}</p>
                            </div>
                          ))}
                        </div>
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) =>
                            setDockNoteDrafts((prev) => ({ ...prev, [item.key]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            e.stopPropagation();
                            if (e.key === 'Enter' && draft.trim()) {
                              e.preventDefault();
                              onAddNote(item.targetId, item.circuito_id, draft.trim(), 'Coordinación', null);
                              setDockNoteDrafts((prev) => ({ ...prev, [item.key]: '' }));
                            }
                          }}
                          placeholder="+ Nota..."
                          className="coord-note-input"
                          style={{ marginTop: 6 }}
                        />
                      </div>
                    )}

                    {/* Timeline al pie del Idle Card en Hover/Pinned */}
                    {cardSt !== 'zoom-out' && itemTimeline && itemTimeline.length > 0 && (
                      <div className="coord-tl-bleed is-dock-tl" onClick={(e) => e.stopPropagation()}>
                        <BaseProcesoTimelineBar
                          steps={itemTimeline}
                          theme="light"
                          mode={cardSt === 'pinned' ? 'expanded' : 'compact'}
                          canReorder
                          onReorder={(ordered) => onReorderTimeline(item.circuito_id, ordered)}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className="coord-dock-footer"
            onClick={(e) => {
              if (e.target === e.currentTarget) setDockHovered((prev) => !prev);
            }}
          >
            <div role="tablist" aria-label="Estados de unidades idle" className="coord-dock-tabs">
              <button type="button" role="tab" aria-selected="true" className="coord-dock-tab is-active base-font-mono">
                <span className="coord-dock-tab-dot" aria-hidden="true" />
                <span>Sin asignar</span>
                <span className="base-font-numeric">({idleItems.length})</span>
                <span className="coord-dock-tab-bar" aria-hidden="true" />
              </button>
            </div>
            <span className="coord-dock-total base-font-numeric" title="Total de unidades idle">
              {idleItems.length}
            </span>
          </div>
        </section>
      </div>

      {/* Modal NewIngresoModal (selector puro de patentes, 2 columnas dashed) */}
      {isNewModalOpen && (
        <div className="coord-overlay" onClick={() => setIsNewModalOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Ingresar unidad al circuito"
            className="coord-new-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="coord-new-head">
              <div className="coord-search-wrap" style={{ flex: 1 }}>
                <IconSearch size={14} strokeWidth={2} className="coord-search-ico" />
                <input
                  type="text"
                  value={modalQuery}
                  onChange={(e) => setModalQuery(e.target.value)}
                  placeholder="Buscar patente..."
                  className="coord-search"
                  style={{ width: '100%' }}
                />
              </div>
              <button
                type="button"
                aria-label="Cerrar selector"
                className="coord-logout-btn"
                onClick={() => setIsNewModalOpen(false)}
              >
                <IconClose size={15} strokeWidth={2} />
              </button>
            </div>
            <div className="coord-new-sub base-font-mono">
              {filteredCatalog.length} conjuntos disponibles · Clic para ingresar al dock
            </div>
            <div className="coord-new-grid">
              {filteredCatalog.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className="coord-new-unit-btn"
                  onClick={() => {
                    onAddCatalogUnit(u);
                    setIsNewModalOpen(false);
                  }}
                >
                  <BaseUnitLicensePlate plate={u.tractor_plate} label="Tractor" size="sm" />
                  <BaseUnitLicensePlate plate={u.semi_plate} label="Semi" size="sm" />
                </button>
              ))}
              {filteredCatalog.length === 0 && (
                <p className="coord-notes-empty" style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
                  Sin unidades disponibles para esta búsqueda.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal CoordinacionConfirmUndoModal minimalista */}
      {pendingUndo && (
        <div className="coord-overlay" onClick={() => setPendingUndo(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirmar anulación de card"
            className="coord-undo-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="base-font-mono">¿Confirmás eliminar esta card?</h3>
            <p>
              Se anulará el paso de <strong>{pendingUndo.tractor_plate}</strong> en{' '}
              <strong>{pendingUndo.zone_name}</strong> sin cerrar el circuito completo.
            </p>
            <div className="coord-undo-actions">
              <button type="button" className="coord-btn-sec" onClick={() => setPendingUndo(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="coord-btn-danger"
                onClick={() => {
                  onUndoCard(pendingUndo);
                  setPendingUndo(null);
                }}
              >
                Eliminar card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
