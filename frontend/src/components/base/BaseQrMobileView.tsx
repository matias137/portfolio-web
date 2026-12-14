import { useMemo, useRef, useState } from 'react';
import {
  normalizeDominio,
  partitionPendientesByUser,
  resolveCardTimestampMeta,
  resolveLocationMeta,
  sanitizeCircuitoNumeroInput,
  splitHourAndDate,
  type BaseEstadoBox,
  type BaseInterventionAccent,
  type BasePlaneacionCard,
  type BaseTallerBoxDef,
  type BaseTallerOperario,
} from '../../data/baseFixture';
import {
  BaseCardInterventionBadge,
  BaseCardTimestamp,
  BaseUnitLicensePlate,
  BaseUnitQrCode,
  GerLogoSvg,
} from './BaseSharedPrimitives';
import {
  IconArrowLeft,
  IconArrowRight,
  IconBell,
  IconCamera,
  IconCheck,
  IconCheckCircle,
  IconChevronsRight,
  IconClock,
  IconClose,
  IconHistory,
  IconKeyboard,
  IconLayoutGrid,
  IconLogIn,
  IconLogOut,
  IconMapPin,
  IconMessageSquare,
  IconMoon,
  IconMoreHorizontal,
  IconPlus,
  IconQrCode,
  IconSend,
  IconSun,
  IconUserMinus,
  IconUserPlus,
  IconUsers,
} from '../FlatIcons';

type QrTab = 'scanner' | 'pendientes' | 'boxes' | 'terminados';

type QrSheet =
  | { kind: 'terminado'; card: BasePlaneacionCard }
  | { kind: 'swipe_finish'; card: BasePlaneacionCard; boxName: string }
  | { kind: 'manage_ops'; box: BaseTallerBoxDef }
  | { kind: 'assign_box'; card: BasePlaneacionCard; presetEstado: BaseEstadoBox }
  | { kind: 'receive_hold'; hold: BasePlaneacionCard }
  | null;

interface BaseQrMobileViewProps {
  cards: BasePlaneacionCard[];
  boxes: BaseTallerBoxDef[];
  operarios: BaseTallerOperario[];
  currentUserId?: string | null;
  onCompleteAsignacion?: (targetId: string) => void;
  onReceiveHoldToReservado: (holdId: string) => void;
  onAssignReservadoToBox: (procesoId: string, boxId: string, estado: BaseEstadoBox) => void;
  onFinishBoxCard: (procesoId: string) => void;
  onConfirmEntrega: (procesoId: string, destinoName: string) => void;
  onMoveOperarioToBox: (operarioId: string, targetBoxId: string | null) => void;
  onQrAltaUnidad: (params: {
    tractorPlate: string;
    semiPlate: string;
    tractorN: string | null;
    semiN: string | null;
    registrarLlegadaZona: boolean;
  }) => void;
}

const SWIPE_THRESHOLD_PX = 84;
const MAX_SWIPE_PX = 132;

function QrSwipeRow({
  card,
  estado,
  theme,
  onSwipeFinish,
}: {
  card: BasePlaneacionCard;
  estado: BaseEstadoBox;
  theme: 'light' | 'dark';
  onSwipeFinish: () => void;
}) {
  const [offsetX, setOffsetX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const startY = useRef(0);
  const axis = useRef<'none' | 'x' | 'y'>('none');
  const activePtr = useRef<number | null>(null);

  const locMeta = resolveLocationMeta({
    isHold: false,
    isFinalizado: false,
    isReservado: false,
    isTrabajando: true,
    currentZone: card.zone_name,
  });
  const tsMeta = resolveCardTimestampMeta({
    isHold: false,
    isReservado: false,
    isTrabajando: true,
    isFinalizado: false,
    inicioAt: card.inicio_at,
    llegadaAt: card.llegada_at,
  });

  const reached = Math.abs(offsetX) >= SWIPE_THRESHOLD_PX;

  return (
    <div className="qr-swipe-wrap">
      <div
        aria-hidden="true"
        className={`qr-swipe-bg${offsetX >= 0 ? ' is-left' : ' is-right'}${
          reached ? ' is-armed' : ''
        }`}
      >
        <IconCheckCircle size={18} strokeWidth={2} />
        <span>{reached ? 'Soltar → Terminados' : 'Pasar a Terminados'}</span>
      </div>

      <div
        role="button"
        tabIndex={0}
        onPointerDown={(e) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          startX.current = e.clientX;
          startY.current = e.clientY;
          axis.current = 'none';
          activePtr.current = e.pointerId;
        }}
        onPointerMove={(e) => {
          if (activePtr.current !== e.pointerId) return;
          const dx = e.clientX - startX.current;
          const dy = e.clientY - startY.current;
          if (axis.current === 'none') {
            if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
            if (Math.abs(dy) > Math.abs(dx)) {
              axis.current = 'y';
              return;
            }
            axis.current = 'x';
            setDragging(true);
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // noop
            }
          }
          if (axis.current !== 'x') return;
          setOffsetX(Math.max(-MAX_SWIPE_PX, Math.min(MAX_SWIPE_PX, dx)));
        }}
        onPointerUp={(e) => {
          if (activePtr.current !== e.pointerId) return;
          const ok = Math.abs(offsetX) >= SWIPE_THRESHOLD_PX;
          activePtr.current = null;
          axis.current = 'none';
          setDragging(false);
          setOffsetX(0);
          try {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          } catch {
            // noop
          }
          if (ok) onSwipeFinish();
        }}
        onPointerCancel={() => {
          activePtr.current = null;
          axis.current = 'none';
          setDragging(false);
          setOffsetX(0);
        }}
        style={{
          transform: `translate3d(${offsetX}px, 0, 0)`,
          transition: dragging ? 'none' : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="qr-swipe-fg"
      >
        <div className="qr-plates-row">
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

        <div className="qr-loc-line is-emerald">
          <IconMapPin size={11} strokeWidth={2} />
          <span className="qr-loc-k base-font-mono">{locMeta.shortLabel}</span>
          <span className="qr-loc-v">
            {card.zone_name} · {card.box_name}
          </span>
        </div>

        <div className="qr-swipe-foot">
          <div className="qr-swipe-meta">
            <span className={`qr-estado-pill is-${estado}`}>{estado}</span>
            <BaseCardTimestamp
              iso={tsMeta.iso}
              theme={theme}
              size="xs"
              label={tsMeta.label}
              labelTone={tsMeta.tone}
              icon={tsMeta.icon}
            />
            {card.notes_count > 0 && (
              <span className="qr-notes-pill base-font-numeric">
                <IconMessageSquare size={12} strokeWidth={2} />
                <span>{card.notes_count}</span>
              </span>
            )}
          </div>
          <span className="qr-swipe-hint">
            <IconChevronsRight size={13} strokeWidth={2} />
            <span>Deslizar</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export function BaseQrMobileView({
  cards,
  boxes,
  operarios,
  currentUserId = 'enc-vega',
  onCompleteAsignacion,
  onReceiveHoldToReservado,
  onAssignReservadoToBox,
  onFinishBoxCard,
  onConfirmEntrega,
  onMoveOperarioToBox,
  onQrAltaUnidad,
}: BaseQrMobileViewProps) {
  const [qrDark, setQrDark] = useState(false);
  const [activeTab, setActiveTab] = useState<QrTab>('pendientes');
  const [tasksOpen, setTasksOpen] = useState(false);
  const [scanMode, setScanMode] = useState<'camera' | 'manual'>('camera');
  const [manualInput, setManualInput] = useState('');
  const [scannedPlate, setScannedPlate] = useState<string | null>(null);
  const [postStep, setPostStep] = useState<'choose' | 'ot_form' | 'done'>('choose');
  const [registrarLlegada, setRegistrarLlegada] = useState(true);
  const [otTractor, setOtTractor] = useState('');
  const [otSemi, setOtSemi] = useState('');
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  const [estadoDrafts, setEstadoDrafts] = useState<Record<string, BaseEstadoBox>>({});
  const [sheet, setSheet] = useState<QrSheet>(null);
  const [assignBoxId, setAssignBoxId] = useState<string>('b-44');
  const [assignEstado, setAssignEstado] = useState<BaseEstadoBox>('adentro');

  const qrTheme: 'light' | 'dark' = qrDark ? 'dark' : 'light';

  const mecCards = useMemo(() => cards.filter((c) => c.zone_id === 'z-mec'), [cards]);
  const reservados = useMemo(
    () => mecCards.filter((c) => !c.hold_id && Boolean(c.llegada_at && !c.inicio_at && !c.salida_at)),
    [mecCards]
  );
  const pendientes = useMemo(
    () => mecCards.filter((c) => Boolean(c.hold_id || c.etapa_ciclo === 'PLANIFICADO_HOLD')),
    [mecCards]
  );
  const trabajando = useMemo(
    () => mecCards.filter((c) => !c.hold_id && Boolean(c.inicio_at && !c.salida_at)),
    [mecCards]
  );
  const terminados = useMemo(
    () => mecCards.filter((c) => !c.hold_id && Boolean(c.salida_at)),
    [mecCards]
  );

  const occupiedBoxesCount = useMemo(
    () => boxes.filter((b) => trabajando.some((c) => c.box_id === b.box_id)).length,
    [boxes, trabajando]
  );
  const unassignedOps = useMemo(() => operarios.filter((o) => o.box_id === null), [operarios]);

  const { mine: misAsignaciones, zone: zonaPendientes } = useMemo(
    () => partitionPendientesByUser(pendientes, currentUserId),
    [pendientes, currentUserId]
  );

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
      });
  }, [mecCards, currentUserId]);

  const titleByTab: Record<QrTab, string> = {
    scanner: 'Escáner QR',
    pendientes: 'Pendientes y Reservados',
    boxes: 'Boxes',
    terminados: 'Terminados',
  };

  const scannedCard = useMemo(() => {
    if (!scannedPlate) return null;
    const norm = normalizeDominio(scannedPlate);
    return mecCards.find((c) => normalizeDominio(c.tractor_plate) === norm) ?? null;
  }, [scannedPlate, mecCards]);

  const startScanPlate = (plate: string) => {
    setScannedPlate(plate);
    setPostStep('choose');
    setRegistrarLlegada(true);
    setOtTractor('');
    setOtSemi('');
    setDoneMsg(null);
  };

  const resetScan = () => {
    setScannedPlate(null);
    setPostStep('choose');
    setDoneMsg(null);
  };

  return (
    <div className="prod-base-qr-wrap">
      <div className={`prod-base-qr${qrDark ? ' is-dark' : ''}`}>
        {/* Header Sticky 56px con GerLogoSvg + Moon/Sun 44x44 + Salir */}
        <header className="qr-header">
          <div className="qr-head-left">
            <div className="qr-logo-box">
              <GerLogoSvg size={26} />
            </div>
            <div className="qr-head-titles">
              <strong className="qr-head-title">{titleByTab[activeTab]}</strong>
              <span className="qr-head-sub">
                Mecánica · c.vega{' '}
                <span className="qr-fcm-chip" title="BaseQR Android WebView + FCM v1 activo">
                  <IconBell size={10} strokeWidth={2.2} />
                  <span>FCM</span>
                </span>
              </span>
            </div>
          </div>

          <div className="qr-head-actions">
            <div className="qr-tasks-wrap">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={tasksOpen}
                onClick={() => setTasksOpen((p) => !p)}
                className={`qr-tasks-btn${myTasks.length > 0 ? ' has-items' : ''}`}
              >
                <span>Mis tareas</span>
                <span className="qr-tasks-cnt base-font-numeric">{myTasks.length}</span>
              </button>
              {tasksOpen && (
                <div role="menu" aria-label="Mis tareas pendientes" className="qr-tasks-popover">
                  <div className="qr-tasks-pop-head">
                    <span>Mis tareas</span>
                    <span className="base-font-numeric">{myTasks.length}</span>
                  </div>
                  {myTasks.length === 0 ? (
                    <p className="qr-tasks-empty">Sin tareas pendientes en esta zona.</p>
                  ) : (
                    <ul className="qr-tasks-list">
                      {myTasks.map((t) => (
                        <li key={t.proceso_id}>
                          <button
                            type="button"
                            role="menuitem"
                            className="qr-tasks-item"
                            onClick={() => {
                              setTasksOpen(false);
                              setActiveTab(t.inicio_at ? 'boxes' : 'pendientes');
                            }}
                          >
                            <span className="base-font-mono">{t.tractor_plate}</span>
                            <span className="qr-tasks-loc">
                              {t.hold_id ? 'Preasignado' : t.box_name || 'En zona'}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setQrDark((p) => !p)}
              aria-label={qrDark ? 'Activar modo claro' : 'Activar modo oscuro'}
              title={qrDark ? 'Modo claro' : 'Modo oscuro'}
              className="qr-icon-btn"
            >
              {qrDark ? <IconSun size={19} strokeWidth={2} /> : <IconMoon size={19} strokeWidth={2} />}
            </button>
            <button type="button" className="qr-salir-btn" aria-label="Cerrar sesión">
              <IconLogOut size={15} strokeWidth={2} />
              <span>Salir</span>
            </button>
          </div>
        </header>

        {/* Cuerpo Scrollable */}
        <div className="qr-body no-scrollbar">
          {/* ============ TAB 1: ESCÁNER + QrPostScanView ============ */}
          {activeTab === 'scanner' && (
            <div className="qr-stack">
              {!scannedPlate ? (
                <>
                  <div className="qr-segment" role="tablist" aria-label="Modo de lectura">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={scanMode === 'camera'}
                      className={`qr-seg-btn${scanMode === 'camera' ? ' is-active' : ''}`}
                      onClick={() => setScanMode('camera')}
                    >
                      <IconCamera size={16} strokeWidth={2} />
                      <span>Cámara</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={scanMode === 'manual'}
                      className={`qr-seg-btn${scanMode === 'manual' ? ' is-active' : ''}`}
                      onClick={() => setScanMode('manual')}
                    >
                      <IconKeyboard size={16} strokeWidth={2} />
                      <span>Manual</span>
                    </button>
                  </div>

                  {scanMode === 'camera' ? (
                    <div className="qr-camera-card">
                      <div className="qr-reticle-box">
                        <div className="qr-reticle" />
                      </div>
                      <p className="qr-cam-help">
                        Apuntá al QR de la unidad o simulá un escaneo real de campo:
                      </p>
                      <div className="qr-sim-btns">
                        <button
                          type="button"
                          className="qr-primary-btn"
                          onClick={() => startScanPlate('AG 088 KS')}
                        >
                          <IconLogIn size={16} strokeWidth={2} />
                          <span>Escanear fuera de Base (AG 088 KS)</span>
                        </button>
                        <button
                          type="button"
                          className="qr-sec-btn"
                          onClick={() => startScanPlate('AE 718 HR')}
                        >
                          <IconSend size={15} strokeWidth={2} />
                          <span>Recibir en tránsito (AE 718 HR)</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form
                      className="qr-manual-card"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const norm = normalizeDominio(manualInput || 'AG088KS');
                        if (norm.length >= 3) startScanPlate(norm);
                      }}
                    >
                      <label htmlFor="qr-manual-inp" className="qr-field-lbl">
                        Dominio del tractor
                      </label>
                      <input
                        id="qr-manual-inp"
                        type="text"
                        value={manualInput}
                        onChange={(e) => setManualInput(e.target.value.toUpperCase())}
                        placeholder="Ej: AG088KS"
                        className="qr-text-input base-font-mono"
                      />
                      <button type="submit" className="qr-emerald-btn">
                        Buscar tractor
                      </button>
                    </form>
                  )}
                </>
              ) : postStep === 'done' ? (
                <div className="qr-post-card is-center">
                  <div className="qr-done-circle">
                    <IconCheckCircle size={28} strokeWidth={2} />
                  </div>
                  <strong className="qr-post-title">{doneMsg}</strong>
                  <div className="qr-plates-row is-center">
                    <BaseUnitLicensePlate
                      plate={scannedPlate}
                      label="Tractor"
                      size="md"
                      numberValue={otTractor || scannedCard?.tractor_n}
                    />
                    <BaseUnitLicensePlate
                      plate={scannedCard?.semi_plate || 'AG 512 LR'}
                      label="Semi"
                      size="md"
                      numberValue={otSemi || scannedCard?.semi_n}
                    />
                  </div>
                  <button type="button" className="qr-primary-btn" onClick={resetScan}>
                    Escanear otra unidad
                  </button>
                  <button
                    type="button"
                    className="qr-sec-btn"
                    onClick={() => {
                      resetScan();
                      setActiveTab('pendientes');
                    }}
                  >
                    Ver en Pendientes
                  </button>
                </div>
              ) : !scannedCard ? (
                /* Caso A: Unidad FUERA DE BASE -> Paso 1 Elegir acción -> Paso 2 OT opcional */
                postStep === 'ot_form' ? (
                  <div className="qr-post-card">
                    <p className="qr-post-kicker is-emerald">
                      {registrarLlegada ? 'Ingreso a Base + Llegada a Mecánica' : 'Solo Ingreso a Base'}
                    </p>
                    <div className="qr-plates-row is-center">
                      <BaseUnitLicensePlate
                        plate={scannedPlate}
                        label="Tractor"
                        size="md"
                        numberValue={otTractor || null}
                        showEmptyBadge
                      />
                      <BaseUnitLicensePlate
                        plate="AG 512 LR"
                        label="Semi"
                        size="md"
                        numberValue={otSemi || null}
                        showEmptyBadge
                      />
                    </div>
                    <div className="qr-ot-grid">
                      <div>
                        <label htmlFor="qr-ot-t" className="qr-ot-lbl base-font-mono">
                          OT Tractor <span>(opcional)</span>
                        </label>
                        <input
                          id="qr-ot-t"
                          type="text"
                          inputMode="numeric"
                          maxLength={5}
                          placeholder="00000"
                          value={otTractor}
                          onChange={(e) => setOtTractor(sanitizeCircuitoNumeroInput(e.target.value))}
                          className="qr-ot-input prod-base-slashed"
                        />
                      </div>
                      <div>
                        <label htmlFor="qr-ot-s" className="qr-ot-lbl base-font-mono">
                          OT Semi <span>(opcional)</span>
                        </label>
                        <input
                          id="qr-ot-s"
                          type="text"
                          inputMode="numeric"
                          maxLength={5}
                          placeholder="00000"
                          value={otSemi}
                          onChange={(e) => setOtSemi(sanitizeCircuitoNumeroInput(e.target.value))}
                          className="qr-ot-input prod-base-slashed"
                        />
                      </div>
                    </div>
                    <p className="qr-post-help">
                      Si aún no tenés el número de OT, dejalo vacío: Coordinación podrá cargarlo después.
                    </p>
                    <button
                      type="button"
                      className="qr-emerald-btn"
                      onClick={() => {
                        onQrAltaUnidad({
                          tractorPlate: scannedPlate,
                          semiPlate: 'AG 512 LR',
                          tractorN: otTractor || null,
                          semiN: otSemi || null,
                          registrarLlegadaZona: registrarLlegada,
                        });
                        setDoneMsg(
                          registrarLlegada
                            ? 'Ingreso y Llegada a Mecánica confirmados'
                            : 'Ingreso a Base confirmado'
                        );
                        setPostStep('done');
                      }}
                    >
                      <IconCheckCircle size={18} strokeWidth={2} />
                      <span>Confirmar</span>
                    </button>
                    <button type="button" className="qr-sec-btn" onClick={() => setPostStep('choose')}>
                      <IconArrowLeft size={15} strokeWidth={2} />
                      <span>Volver</span>
                    </button>
                  </div>
                ) : (
                  <div className="qr-post-card">
                    <p className="qr-post-kicker">Unidad fuera de Base</p>
                    <div className="qr-plates-row is-center">
                      <BaseUnitLicensePlate plate={scannedPlate} label="Tractor" size="md" />
                      <BaseUnitLicensePlate plate="AG 512 LR" label="Semi" size="md" />
                    </div>
                    <div className="qr-info-box">
                      Esta unidad todavía no tiene circuito abierto en planta.
                    </div>
                    <button
                      type="button"
                      className="qr-emerald-btn"
                      onClick={() => {
                        setRegistrarLlegada(true);
                        setPostStep('ot_form');
                      }}
                    >
                      <IconMapPin size={17} strokeWidth={2} />
                      <span>Ingreso a Base + Llegada a Mecánica</span>
                    </button>
                    <button
                      type="button"
                      className="qr-sec-btn"
                      onClick={() => {
                        setRegistrarLlegada(false);
                        setPostStep('ot_form');
                      }}
                    >
                      <IconLogIn size={16} strokeWidth={2} />
                      <span>Solo Ingreso a Base</span>
                    </button>
                    <button type="button" className="qr-ghost-btn" onClick={resetScan}>
                      Cancelar y re-escanear
                    </button>
                  </div>
                )
              ) : (
                /* Caso B: Unidad YA EN BASE (en tránsito / preasignada) */
                <div className="qr-post-card">
                  <p className="qr-post-kicker is-emerald">Unidad en Base</p>
                  <div className="qr-plates-row is-center">
                    <BaseUnitLicensePlate
                      plate={scannedCard.tractor_plate}
                      label="Tractor"
                      size="md"
                      numberValue={scannedCard.tractor_n}
                    />
                    {scannedCard.semi_plate && (
                      <BaseUnitLicensePlate
                        plate={scannedCard.semi_plate}
                        label="Semi"
                        size="md"
                        numberValue={scannedCard.semi_n}
                      />
                    )}
                  </div>
                  <div className={`qr-info-box${scannedCard.entrega_en_camino ? ' is-sky' : ''}`}>
                    {scannedCard.entrega_en_camino ? (
                      <>
                        <strong>Entregada desde {scannedCard.entregado_desde_zone_name}</strong>
                        <span>
                          Remitente: {scannedCard.entregado_por_nombre}. Confirmá recibido para pasarla a
                          Reservado en Mecánica.
                        </span>
                      </>
                    ) : (
                      <span>Estado actual en Mecánica: {scannedCard.box_name || 'Preasignada'}</span>
                    )}
                  </div>
                  {scannedCard.hold_id && (
                    <button
                      type="button"
                      className="qr-emerald-btn"
                      onClick={() => {
                        onReceiveHoldToReservado(scannedCard.hold_id!);
                        setDoneMsg('Recibido confirmado · Unidad en Zona');
                        setPostStep('done');
                      }}
                    >
                      <IconCheckCircle size={17} strokeWidth={2} />
                      <span>Confirmar recibido en Mecánica</span>
                    </button>
                  )}
                  <button type="button" className="qr-sec-btn" onClick={resetScan}>
                    Cancelar y re-escanear
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ============ TAB 2: PENDIENTES Y RESERVADOS ============ */}
          {activeTab === 'pendientes' && (
            <div className="qr-stack">
              {/* Grupo 1: En zona (Reservados) */}
              {reservados.length > 0 && (
                <section className="qr-group" aria-label="Unidades reservadas en zona">
                  <div className="qr-group-head">
                    <h2>En zona ({reservados.length})</h2>
                    <span>Tocá ___ para asignar Box</span>
                  </div>
                  {reservados.map((card) => {
                    const draftEst = estadoDrafts[card.proceso_id] ?? 'adentro';
                    const tz = resolveCardTimestampMeta({
                      isHold: false,
                      isReservado: true,
                      isTrabajando: false,
                      isFinalizado: false,
                      llegadaAt: card.llegada_at,
                    });
                    const hasPrior = Boolean(
                      card.salida_origen_zone &&
                        card.salida_origen_zone.toLowerCase() !== card.zone_name.toLowerCase() &&
                        card.salida_previa_at
                    );
                    return (
                      <article key={card.proceso_id} className="qr-unit-card">
                        <button
                          type="button"
                          className="qr-box-dash-btn base-font-numeric"
                          title="Asignar Box"
                          aria-label={`Asignar box a ${card.tractor_plate}`}
                          onClick={() => {
                            setAssignBoxId('b-44');
                            setAssignEstado(draftEst);
                            setSheet({ kind: 'assign_box', card, presetEstado: draftEst });
                          }}
                        >
                          ___
                        </button>

                        <div className="qr-unit-body">
                          <div className="qr-plates-row">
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

                          <div className="qr-meta-split">
                            <span className="qr-loc-line is-blue">
                              <IconMapPin size={11} strokeWidth={2} />
                              <span className="qr-loc-k base-font-mono">UBIC. ACTUAL</span>
                              <span className="qr-loc-v">{card.zone_name}</span>
                            </span>
                            <BaseCardTimestamp
                              iso={tz.iso}
                              theme={qrTheme}
                              size="xs"
                              label={tz.label}
                              labelTone={tz.tone}
                              icon={tz.icon}
                            />
                          </div>

                          {hasPrior && (
                            <BaseCardInterventionBadge
                              theme={qrTheme}
                              accent="emerald"
                              density="compact"
                              locationLabel="ÚLT. INTERVENCIÓN"
                              locationKind="last_intervention"
                              zoneName={card.salida_origen_zone!}
                              boxName={card.salida_origen_box}
                              timestampMeta={{
                                iso: card.salida_previa_at || null,
                                label: 'FINALIZÓ',
                                tone: 'success',
                                icon: 'check',
                                tooltip: `Finalizó en ${card.salida_origen_zone}`,
                              }}
                            />
                          )}

                          {card.asignaciones_zona && card.asignaciones_zona.length > 0 && (
                            <div className="qr-asig-box">
                              <div className="qr-asig-head">
                                <span>Asignaciones zona</span>
                                <span className="base-font-numeric">
                                  {
                                    card.asignaciones_zona.filter(
                                      (a) => a.estado === 'TERMINADO' || a.termino_at
                                    ).length
                                  }
                                  /{card.asignaciones_zona.length}
                                </span>
                              </div>
                              <ul className="qr-asig-list">
                                {card.asignaciones_zona.map((a) => {
                                  const isDone = a.estado === 'TERMINADO' || Boolean(a.termino_at);
                                  const isOwn = Boolean(
                                    currentUserId && a.encargado_id === currentUserId
                                  );
                                  if (isOwn && !isDone && onCompleteAsignacion) {
                                    return (
                                      <li key={a.intervencion_id}>
                                        <button
                                          type="button"
                                          role="checkbox"
                                          aria-checked={false}
                                          className="qr-asig-own-btn"
                                          onClick={() => onCompleteAsignacion(a.intervencion_id)}
                                        >
                                          <span className="qr-asig-box-chk" aria-hidden="true" />
                                          <span>{a.encargado_nombre}</span>
                                          <span className="qr-asig-tag">Marcar</span>
                                        </button>
                                      </li>
                                    );
                                  }
                                  return (
                                    <li
                                      key={a.intervencion_id}
                                      className={`qr-asig-row${isDone ? ' is-done' : ''}`}
                                    >
                                      <span className={`qr-asig-dot${isDone ? ' is-done' : ''}`}>
                                        {isDone && <IconCheck size={10} strokeWidth={2.5} />}
                                      </span>
                                      <span>{a.encargado_nombre}</span>
                                      <span className="qr-asig-st base-font-mono">
                                        {isDone ? 'Listo' : a.es_titular_box ? 'En box' : 'Pend.'}
                                      </span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          )}

                          <div className="qr-res-controls">
                            <div className="qr-pill-toggle" role="group" aria-label="Ubicación inicial">
                              <button
                                type="button"
                                aria-pressed={draftEst === 'adentro'}
                                className={draftEst === 'adentro' ? 'is-active' : ''}
                                onClick={() =>
                                  setEstadoDrafts((p) => ({ ...p, [card.proceso_id]: 'adentro' }))
                                }
                              >
                                Adentro
                              </button>
                              <button
                                type="button"
                                aria-pressed={draftEst === 'afuera'}
                                className={draftEst === 'afuera' ? 'is-active' : ''}
                                onClick={() =>
                                  setEstadoDrafts((p) => ({ ...p, [card.proceso_id]: 'afuera' }))
                                }
                              >
                                Afuera
                              </button>
                            </div>

                            <button
                              type="button"
                              aria-label="Más acciones"
                              className="qr-more-btn"
                              onClick={() => {
                                setAssignBoxId('b-44');
                                setAssignEstado(draftEst);
                                setSheet({ kind: 'assign_box', card, presetEstado: draftEst });
                              }}
                            >
                              <IconMoreHorizontal size={18} strokeWidth={2} />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </section>
              )}

              {/* Grupo 2: Pendientes (Partición disjunta C0: Mis asignaciones + Mecánica) */}
              {pendientes.length > 0 && (() => {
                const renderHoldItem = (hold: BasePlaneacionCard) => {
                  const isEnCamino = Boolean(hold.entrega_en_camino);
                  const isOtraZona = Boolean(hold.en_proceso_activo);
                  const isFreed = !isOtraZona && Boolean(hold.liberado_circuito);
                  const originZone = hold.ubicacion_actual_zone || hold.salida_origen_zone || null;
                  const originBox = hold.ubicacion_actual_box || hold.salida_origen_box || null;

                  const locMeta = resolveLocationMeta({
                    isHold: true,
                    isFinalizado: false,
                    isReservado: false,
                    isTrabajando: false,
                    enProcesoActivo: isOtraZona,
                    originZone,
                    currentZone: hold.zone_name,
                  });
                  const tzMeta = resolveCardTimestampMeta({
                    isHold: true,
                    isReservado: false,
                    isTrabajando: false,
                    isFinalizado: false,
                    enProcesoActivo: isOtraZona,
                    liberadoCircuito: isFreed,
                    salidaPreviaAt: hold.salida_previa_at,
                    ubicacionActualAt: hold.ubicacion_actual_at,
                    ubicacionActualEstado: hold.ubicacion_actual_estado,
                    createdAt: hold.created_at,
                  });
                  const accent: BaseInterventionAccent = isOtraZona
                    ? 'amber'
                    : isEnCamino
                    ? 'sky'
                    : isFreed
                    ? 'emerald'
                    : 'neutral';
                  const handTime = splitHourAndDate(hold.entregado_at)?.hour;

                  return (
                    <article
                      key={hold.proceso_id}
                      className={`qr-unit-card ${isEnCamino ? 'is-sky-border' : 'is-amber-border'}`}
                    >
                      <button
                        type="button"
                        className={`qr-box-dash-btn base-font-numeric ${
                          isEnCamino ? 'is-sky' : 'is-amber'
                        }`}
                        aria-label={`Gestionar pendiente ${hold.tractor_plate}`}
                        onClick={() => setSheet({ kind: 'receive_hold', hold })}
                      >
                        ___
                      </button>

                      <button
                        type="button"
                        className="qr-unit-body is-tap-area"
                        onClick={() => setSheet({ kind: 'receive_hold', hold })}
                      >
                        <div className="qr-plates-row">
                          <BaseUnitLicensePlate
                            plate={hold.tractor_plate}
                            label="Tractor"
                            size="sm"
                            numberValue={hold.tractor_n}
                          />
                          {hold.semi_plate && (
                            <BaseUnitLicensePlate
                              plate={hold.semi_plate}
                              label="Semi"
                              size="sm"
                              numberValue={hold.semi_n}
                            />
                          )}
                        </div>

                        <BaseCardInterventionBadge
                          theme={qrTheme}
                          accent={accent}
                          density="comfortable"
                          locationLabel={locMeta.shortLabel}
                          locationKind={isOtraZona ? 'other_zone' : 'last_intervention'}
                          zoneName={originZone || hold.zone_name}
                          boxName={originBox}
                          timestampMeta={tzMeta}
                        />

                        <div>
                          {isEnCamino ? (
                            <span className="qr-hold-pill is-sky">
                              <IconSend size={11} strokeWidth={2} />
                              <span>
                                En camino desde {hold.entregado_desde_zone_name}
                                {handTime ? ` · ${handTime}` : ''} · Tocar para recibir
                              </span>
                            </span>
                          ) : (
                            <span className="qr-hold-pill is-amber">
                              Preasignado · Tocar para recibir
                            </span>
                          )}
                        </div>

                        {hold.nota_planificacion && (
                          <p className="qr-hold-note">{hold.nota_planificacion}</p>
                        )}
                      </button>
                    </article>
                  );
                };

                return (
                  <div className="qr-partition-wrap">
                    <section className="qr-group" aria-label="Mis asignaciones pendientes">
                      <div className="qr-group-head is-emerald">
                        <h2>Mis asignaciones ({misAsignaciones.length})</h2>
                        <span>Partición C0</span>
                      </div>
                      {misAsignaciones.length === 0 ? (
                        <div className="qr-empty-partition">Sin preasignaciones asignadas a tu usuario.</div>
                      ) : (
                        misAsignaciones.map(renderHoldItem)
                      )}
                    </section>

                    <section className="qr-group" aria-label="Unidades pendientes en Mecánica">
                      <div className="qr-group-head is-amber">
                        <h2>Mecánica ({zonaPendientes.length})</h2>
                      </div>
                      {zonaPendientes.length === 0 ? (
                        <div className="qr-empty-partition">Sin otras preasignaciones en Mecánica.</div>
                      ) : (
                        zonaPendientes.map(renderHoldItem)
                      )}
                    </section>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ============ TAB 3: BOXES (Operarios + Swipe a Terminados) ============ */}
          {activeTab === 'boxes' && (
            <div className="qr-stack">
              {unassignedOps.length > 0 && (
                <section className="qr-unassigned-card">
                  <div className="qr-unassigned-head">
                    <IconUsers size={13} strokeWidth={2} />
                    <span>Disponibles sin box ({unassignedOps.length})</span>
                  </div>
                  <div className="qr-chip-wrap">
                    {unassignedOps.map((op) => (
                      <span key={op.id} className="qr-op-pill">
                        {op.nombre_usuario}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {boxes.map((box) => {
                const boxOps = operarios.filter((o) => o.box_id === box.box_id);
                const items = trabajando.filter((c) => c.box_id === box.box_id);
                const isOccupied = items.length > 0;

                return (
                  <article key={box.box_id} className="qr-box-card">
                    <div className="qr-box-head">
                      <div className="qr-box-head-top">
                        <span className="qr-box-code base-font-numeric">{box.short_code}</span>
                        <div className="qr-box-head-btns">
                          <button
                            type="button"
                            className="qr-box-op-btn"
                            onClick={() => setSheet({ kind: 'manage_ops', box })}
                          >
                            <IconUserPlus size={13} strokeWidth={2} />
                            <span>Operarios</span>
                          </button>
                          {isOccupied && reservados[0] && (
                            <button
                              type="button"
                              aria-label={`Agregar otra unidad a ${box.box_name}`}
                              className="qr-box-plus-btn"
                              onClick={() => {
                                setAssignBoxId(box.box_id);
                                setAssignEstado('adentro');
                                setSheet({
                                  kind: 'assign_box',
                                  card: reservados[0],
                                  presetEstado: 'adentro',
                                });
                              }}
                            >
                              <IconPlus size={15} strokeWidth={2} />
                            </button>
                          )}
                        </div>
                      </div>

                      {boxOps.length > 0 && (
                        <div className="qr-chip-wrap">
                          {boxOps.map((op) => (
                            <button
                              key={op.id}
                              type="button"
                              className="qr-box-op-chip"
                              onClick={() => setSheet({ kind: 'manage_ops', box })}
                            >
                              {op.nombre_usuario}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {isOccupied ? (
                      <div className="qr-box-rows">
                        {items.map((c) => (
                          <QrSwipeRow
                            key={c.proceso_id}
                            card={c}
                            estado={c.estado === 'afuera' ? 'afuera' : 'adentro'}
                            theme={qrTheme}
                            onSwipeFinish={() =>
                              setSheet({ kind: 'swipe_finish', card: c, boxName: box.box_name })
                            }
                          />
                        ))}
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="qr-box-free-btn"
                        onClick={() => {
                          if (reservados[0]) {
                            setAssignBoxId(box.box_id);
                            setAssignEstado('adentro');
                            setSheet({
                              kind: 'assign_box',
                              card: reservados[0],
                              presetEstado: 'adentro',
                            });
                          } else {
                            setActiveTab('pendientes');
                          }
                        }}
                      >
                        <span>Box libre · Tocar para asignar unidad</span>
                        <IconPlus size={15} strokeWidth={2} />
                      </button>
                    )}
                  </article>
                );
              })}

              <button
                type="button"
                className="qr-quick-add-btn"
                onClick={() => setActiveTab('pendientes')}
              >
                <IconPlus size={18} strokeWidth={2} />
                <span>Asignar unidad a Box</span>
              </button>
            </div>
          )}

          {/* ============ TAB 4: TERMINADOS + QR Mobile × Mobile ============ */}
          {activeTab === 'terminados' && (
            <div className="qr-stack">
              {terminados.map((card) => {
                const nextDest =
                  card.siguiente_destino?.zone_name || card.entregado_destino_zone_name || null;
                const isEntregado = Boolean(card.entregado_at);
                const tz = resolveCardTimestampMeta({
                  isHold: false,
                  isReservado: false,
                  isTrabajando: false,
                  isFinalizado: true,
                  salidaAt: card.salida_at,
                });
                const entTime = splitHourAndDate(card.entregado_at);

                return (
                  <button
                    key={card.proceso_id}
                    type="button"
                    className={`qr-term-card ${
                      isEntregado ? 'is-sky' : nextDest ? 'is-amber' : ''
                    }`}
                    onClick={() => setSheet({ kind: 'terminado', card })}
                  >
                    <div className="qr-term-top">
                      <div className="qr-term-pills">
                        <span className="qr-term-box-pill">
                          <IconCheckCircle size={12} strokeWidth={2} />
                          <span>{card.box_name || 'Terminado'}</span>
                        </span>
                        {card.salio_con_pendientes && (
                          <span className="qr-term-dest is-amber">Salida c/ pendientes</span>
                        )}
                        {isEntregado && nextDest ? (
                          <span className="qr-term-dest is-sky">
                            <IconSend size={11} strokeWidth={2} />
                            <span>
                              Entregado → {nextDest}
                              {entTime ? ` · ${entTime.hour}` : ''}
                            </span>
                          </span>
                        ) : nextDest ? (
                          <span className="qr-term-dest is-amber">
                            <IconArrowRight size={11} strokeWidth={2} />
                            <span>Siguiente: {nextDest}</span>
                          </span>
                        ) : (
                          <span className="qr-term-dest is-slate">Última etapa</span>
                        )}
                      </div>
                      <BaseCardTimestamp
                        iso={tz.iso}
                        theme={qrTheme}
                        size="xs"
                        label={tz.label}
                        labelTone={tz.tone}
                        icon={tz.icon}
                      />
                    </div>

                    <div className="qr-loc-line is-slate">
                      <IconHistory size={11} strokeWidth={2} />
                      <span className="qr-loc-k base-font-mono">ÚLT. UBICACIÓN</span>
                      <span className="qr-loc-v">
                        {card.zone_name} · {card.box_name}
                      </span>
                    </div>

                    <div className="qr-term-mid">
                      <div className="qr-plates-row">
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

                      <div className="qr-mini-badge" aria-hidden="true">
                        <IconQrCode size={22} strokeWidth={2} />
                        <span className="base-font-mono">QR</span>
                      </div>
                    </div>

                    <div className="qr-term-foot">
                      <span className="qr-term-who">
                        {isEntregado ? (
                          <span className="is-sky-txt">
                            Entregó {card.entregado_por_nombre} · Esperando recibido
                          </span>
                        ) : (
                          <>
                            <IconUsers size={13} strokeWidth={2} />
                            <span>{card.usuarios_nombres.join(', ') || 'Mecánica'}</span>
                          </>
                        )}
                      </span>
                      {card.notes_count > 0 && (
                        <span className="qr-notes-pill base-font-numeric">
                          <IconMessageSquare size={12} strokeWidth={2} />
                          <span>{card.notes_count}</span>
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Navigation Bar 64px (4 tabs con iconos planos + badges contadores) */}
        <nav className="qr-bottom-nav" aria-label="Navegación principal de campo">
          {(
            [
              { id: 'scanner', label: 'Escáner', Icon: IconQrCode, badge: null },
              {
                id: 'pendientes',
                label: 'Pendientes',
                Icon: IconClock,
                badge: reservados.length + pendientes.length > 0
                  ? String(reservados.length + pendientes.length)
                  : null,
              },
              {
                id: 'boxes',
                label: 'Boxes',
                Icon: IconLayoutGrid,
                badge: `${occupiedBoxesCount}/${boxes.length}`,
              },
              {
                id: 'terminados',
                label: 'Terminados',
                Icon: IconCheckCircle,
                badge: terminados.length > 0 ? String(terminados.length) : null,
              },
            ] as const
          ).map(({ id, label, Icon, badge }) => {
            const isAct = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={isAct ? 'page' : undefined}
                className={`qr-tab-btn${isAct ? ' is-active' : ''}`}
                onClick={() => setActiveTab(id)}
              >
                <span className="qr-tab-top">
                  <Icon size={17} strokeWidth={2} />
                  {badge && <span className="qr-tab-badge base-font-numeric">{badge}</span>}
                </span>
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Sheet in-frame (QrActionBottomSheet 1:1) */}
        {sheet && (
          <div className="qr-sheet-backdrop" onClick={() => setSheet(null)}>
            <div
              role="dialog"
              aria-modal="true"
              className="qr-sheet-panel no-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              {sheet.kind === 'terminado' && (
                <>
                  <div className="qr-sheet-head">
                    <div className="qr-term-pills">
                      <span className="qr-term-box-pill">Terminado · {sheet.card.box_name}</span>
                      {(sheet.card.siguiente_destino?.zone_name ||
                        sheet.card.entregado_destino_zone_name) && (
                        <span
                          className={`qr-term-dest ${
                            sheet.card.entregado_at ? 'is-sky' : 'is-amber'
                          }`}
                        >
                          {sheet.card.siguiente_destino?.zone_name ||
                            sheet.card.entregado_destino_zone_name}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="qr-sheet-close"
                      aria-label="Cerrar"
                      onClick={() => setSheet(null)}
                    >
                      <IconClose size={18} strokeWidth={2} />
                    </button>
                  </div>

                  <div className="qr-plates-row is-center">
                    <BaseUnitLicensePlate
                      plate={sheet.card.tractor_plate}
                      label="Tractor"
                      size="md"
                      numberValue={sheet.card.tractor_n}
                    />
                    {sheet.card.semi_plate && (
                      <BaseUnitLicensePlate
                        plate={sheet.card.semi_plate}
                        label="Semi"
                        size="md"
                        numberValue={sheet.card.semi_n}
                      />
                    )}
                  </div>

                  <div className="qr-sheet-qr-box">
                    <BaseUnitQrCode dominioTractor={sheet.card.tractor_plate} size={156} />
                    <strong>QR de traspaso (Mobile × Mobile)</strong>
                    <p>
                      {sheet.card.siguiente_destino
                        ? `El encargado de ${sheet.card.siguiente_destino.zone_name} puede escanear este QR para confirmar recibido.`
                        : 'Escaneable por la zona receptora para confirmar recepción.'}
                    </p>
                  </div>

                  {!sheet.card.entregado_at && sheet.card.siguiente_destino && (
                    <button
                      type="button"
                      className="qr-emerald-btn"
                      onClick={() => {
                        onConfirmEntrega(
                          sheet.card.proceso_id,
                          sheet.card.siguiente_destino!.zone_name
                        );
                        setSheet(null);
                      }}
                    >
                      <IconSend size={16} strokeWidth={2} />
                      <span>Confirmar entrega a {sheet.card.siguiente_destino.zone_name}</span>
                    </button>
                  )}
                </>
              )}

              {sheet.kind === 'swipe_finish' && (
                <>
                  <div className="qr-sheet-head">
                    <strong>Sacar de {sheet.boxName} y pasar a Terminados</strong>
                    <button
                      type="button"
                      className="qr-sheet-close"
                      aria-label="Cerrar"
                      onClick={() => setSheet(null)}
                    >
                      <IconClose size={18} strokeWidth={2} />
                    </button>
                  </div>
                  <div className="qr-plates-row is-center">
                    <BaseUnitLicensePlate
                      plate={sheet.card.tractor_plate}
                      label="Tractor"
                      size="md"
                      numberValue={sheet.card.tractor_n}
                    />
                  </div>
                  <button
                    type="button"
                    className="qr-emerald-btn"
                    onClick={() => {
                      onFinishBoxCard(sheet.card.proceso_id);
                      setSheet(null);
                      setActiveTab('terminados');
                    }}
                  >
                    <IconCheckCircle size={17} strokeWidth={2} />
                    <span>Confirmar paso a Terminados</span>
                  </button>
                  <button type="button" className="qr-sec-btn" onClick={() => setSheet(null)}>
                    Cancelar
                  </button>
                </>
              )}

              {sheet.kind === 'receive_hold' && (
                <>
                  <div className="qr-sheet-head">
                    <strong>Recibir unidad en Mecánica</strong>
                    <button
                      type="button"
                      className="qr-sheet-close"
                      aria-label="Cerrar"
                      onClick={() => setSheet(null)}
                    >
                      <IconClose size={18} strokeWidth={2} />
                    </button>
                  </div>
                  <div className="qr-plates-row is-center">
                    <BaseUnitLicensePlate
                      plate={sheet.hold.tractor_plate}
                      label="Tractor"
                      size="md"
                      numberValue={sheet.hold.tractor_n}
                    />
                  </div>
                  <button
                    type="button"
                    className="qr-emerald-btn"
                    onClick={() => {
                      onReceiveHoldToReservado(sheet.hold.proceso_id);
                      setSheet(null);
                    }}
                  >
                    <IconCheckCircle size={17} strokeWidth={2} />
                    <span>Pasar a En Zona (Reservado)</span>
                  </button>
                  <button type="button" className="qr-sec-btn" onClick={() => setSheet(null)}>
                    Cancelar
                  </button>
                </>
              )}

              {sheet.kind === 'assign_box' && (
                <>
                  <div className="qr-sheet-head">
                    <strong>Asignar Box · {sheet.card.tractor_plate}</strong>
                    <button
                      type="button"
                      className="qr-sheet-close"
                      aria-label="Cerrar"
                      onClick={() => setSheet(null)}
                    >
                      <IconClose size={18} strokeWidth={2} />
                    </button>
                  </div>
                  <div className="qr-ot-grid">
                    {(['adentro', 'afuera'] as const).map((est) => (
                      <button
                        key={est}
                        type="button"
                        className={`qr-pick-pill${assignEstado === est ? ' is-active' : ''}`}
                        onClick={() => setAssignEstado(est)}
                      >
                        {est}
                      </button>
                    ))}
                  </div>
                  <div className="qr-box-pick-grid">
                    {boxes.map((b) => (
                      <button
                        key={b.box_id}
                        type="button"
                        className={`qr-pick-pill base-font-numeric${
                          assignBoxId === b.box_id ? ' is-active' : ''
                        }`}
                        onClick={() => setAssignBoxId(b.box_id)}
                      >
                        {b.short_code}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="qr-emerald-btn"
                    onClick={() => {
                      onAssignReservadoToBox(sheet.card.proceso_id, assignBoxId, assignEstado);
                      setSheet(null);
                      setActiveTab('boxes');
                    }}
                  >
                    <span>Confirmar ingreso a Box</span>
                  </button>
                </>
              )}

              {sheet.kind === 'manage_ops' && (
                <>
                  <div className="qr-sheet-head">
                    <div>
                      <strong>Operarios · {sheet.box.box_name}</strong>
                      <p className="qr-sheet-sub">Sincronizado en vivo con el tablero de Taller</p>
                    </div>
                    <button
                      type="button"
                      className="qr-sheet-close"
                      aria-label="Cerrar"
                      onClick={() => setSheet(null)}
                    >
                      <IconClose size={18} strokeWidth={2} />
                    </button>
                  </div>

                  <div className="qr-op-list">
                    {operarios.map((op) => {
                      const isHere = op.box_id === sheet.box.box_id;
                      return (
                        <div key={op.id} className="qr-op-row">
                          <span>{op.nombre_usuario}</span>
                          {isHere ? (
                            <button
                              type="button"
                              className="qr-op-act-btn"
                              onClick={() => onMoveOperarioToBox(op.id, null)}
                            >
                              <IconUserMinus size={14} strokeWidth={2} />
                              <span>Quitar</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="qr-op-act-btn is-add"
                              onClick={() => onMoveOperarioToBox(op.id, sheet.box.box_id)}
                            >
                              <IconUserPlus size={14} strokeWidth={2} />
                              <span>Asignar</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <button type="button" className="qr-sec-btn" onClick={() => setSheet(null)}>
                    Listo
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
