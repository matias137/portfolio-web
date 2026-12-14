import { useEffect, useMemo, useState } from 'react';
import {
  EOR_TODAY_ISO,
  INITIAL_EOR_DRIVERS,
  MESES_ABREV,
  MESES_NOMBRES,
  buildUnifiedVencimientos,
  calcularCiclosComparativos,
  clasificarIcm,
  clasificarIsp,
  evaluateDateStatus,
  formatAltaDate,
  formatDateAR,
  getBaseState,
  getDiagramaStatusClasses,
  getNovedadCode,
  type EorDriverFull,
} from '../data/eorFixture';
import {
  IconAlertTriangle,
  IconCalendar,
  IconCalendarRange,
  IconCamera,
  IconCheck,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronUp,
  IconClipboard,
  IconClose,
  IconCopy,
  IconExternalLink,
  IconFileText,
  IconFilter,
  IconLink,
  IconLogIn,
  IconLogOut,
  IconMessageCircle,
  IconMoon,
  IconPanelLeftClose,
  IconPanelLeftOpen,
  IconRefresh,
  IconRoute,
  IconSave,
  IconSearch,
  IconShieldCheck,
  IconSun,
  IconTruck,
  IconUserCheck,
  IconUsers,
  IconZap,
} from './FlatIcons';

type EorTab = 'diaria' | 'individual' | 'flota';

interface SelectedRange {
  startIso: string;
  endIso: string;
}

interface EorPatenteProps {
  patente: string;
  fieldLabel?: string;
  variant?: 'inline' | 'field';
}

function EorPatenteMercosur({ patente, fieldLabel = 'Patente', variant = 'inline' }: EorPatenteProps) {
  const [copied, setCopied] = useState(false);
  const raw = patente.replace(/\s+/g, '').toUpperCase();

  const handleCopy = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    try {
      navigator.clipboard?.writeText(raw).catch(() => {});
    } catch {
      // Fallback silencioso en contextos sin clipboard API
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCopy}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCopy(e);
        }
      }}
      className={`eor-patente-plate${variant === 'field' ? ' is-field' : ''}${copied ? ' is-copied' : ''}`}
      title={`Copiar ${raw} (sin espacios)`}
      aria-label={`Copiar ${fieldLabel} ${raw}`}
    >
      <div className="eor-patente-band" />
      <div className="eor-patente-body">
        {copied ? (
          <span className="eor-patente-copied">
            <IconCheck size={10} />
            <span>COPIADO</span>
          </span>
        ) : (
          <span className="eor-patente-text">{patente}</span>
        )}
      </div>
    </div>
  );
}

const ESTADOS_5X2 = [
  { id: 'F', label: 'F', title: 'Francos (F)' },
  { id: 'FSF', label: 'FSF', title: 'Franco Sin Firmar' },
  { id: 'V', label: 'V', title: 'Vacaciones (V)' },
  { id: 'VSF', label: 'VSF', title: 'Vacaciones Sin Firmar' },
  { id: 'ACT', label: 'ACT', title: 'Activos (Trabajando)' },
  { id: 'E', label: 'E', title: 'Enfermedad' },
  { id: 'ART', label: 'ART', title: 'Accidente Laboral / ART' },
  { id: 'IND', label: 'IND', title: 'Indispuesto' },
  { id: 'S', label: 'S', title: 'Suspensión' },
  { id: 'A', label: 'A', title: 'Ausente' },
];

const SERVICIOS_HEADER = ['TODOS', 'METANOL', 'LIVIANO', 'CAMPO', 'GLP', 'YPF', 'ABASTECEDORES'] as const;
const SERVICIOS_SIDEBAR = ['TODOS', 'METANOL', 'LIVIANO', 'CAMPO', 'GLP', 'YPF', 'GRALES.'] as const;

const ALERTAS_LIST = [
  { id: 'TODAS', label: 'Sin filtro de alerta', dot: null },
  { id: 'DOCS_VENCIDOS', label: 'Documentación Chofer Vencida', dot: 'is-red' },
  { id: 'DOCS_POR_VENCER', label: 'Docs Chofer por Vencer (1 mes)', dot: 'is-amber' },
  { id: 'UNIDAD_VENCIDA', label: 'Unidad (VTV/MASS) Vencida', dot: 'is-truck' },
  { id: 'UNIDAD_POR_VENCER', label: 'Unidad por Vencer (1 mes)', dot: 'is-amber' },
  { id: 'CUALQUIER_ALERTA', label: 'Cualquier Alerta Activa', dot: 'is-warn' },
] as const;

function getTodayStateForDriver(driver: EorDriverFull): string {
  const dic = driver.monthsMap['Dic-26'];
  if (!dic) return '-';
  const arr = dic.tira_dias.split(',');
  return arr[5] || '-'; // Día 6 de diciembre (EOR_TODAY_ISO = 2026-12-06)
}

interface EorIndividualUiMockProps {
  fixture?: Record<string, unknown>;
}

export function EorIndividualUiMock(_props: EorIndividualUiMockProps) {
  const [drivers, setDrivers] = useState<EorDriverFull[]>(() => INITIAL_EOR_DRIVERS);
  const [activeTab, setActiveTab] = useState<EorTab>('individual');
  const [lightMode, setLightMode] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  // Estado Individual
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [sideSearch, setSideSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(INITIAL_EOR_DRIVERS[0].id);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Estado Calendario Trimestral / Anual
  const [zoomLevel, setZoomLevel] = useState<3 | 12>(3);
  const [baseDate, setBaseDate] = useState<Date>(() => new Date(2026, 11, 1)); // Diciembre 2026
  const [selectedRange, setSelectedRange] = useState<SelectedRange | null>(null);

  // Estado Acordeones de Documentación (Vencimientos abierto por defecto como en producción)
  const [openVenc, setOpenVenc] = useState(true);
  const [openObs, setOpenObs] = useState(false);
  const [openApto, setOpenApto] = useState(false);
  const [savedDocField, setSavedDocField] = useState<string | null>(null);
  const [savedAllDocs, setSavedAllDocs] = useState(false);

  // Estado Diaria
  const [diariaSearch, setDiariaSearch] = useState('');
  const [diariaServicio, setDiariaServicio] = useState<string>('TODOS');
  const [diariaEstado, setDiariaEstado] = useState<string>('TODOS');
  const [diariaAlerta, setDiariaAlerta] = useState<string>('TODAS');
  const [diariaRetornan, setDiariaRetornan] = useState(false);
  const [expandedCardIds, setExpandedCardIds] = useState<string[]>(['1']);

  // Estado Flota
  const [flotaSearch, setFlotaSearch] = useState('');

  // Tecla Escape para limpiar rango seleccionado en calendario
  useEffect(() => {
    if (!selectedRange) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedRange(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedRange]);

  const handleCopyText = (text: string, key: string) => {
    try {
      navigator.clipboard?.writeText(text).catch(() => {});
    } catch {
      // ignore
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const navigateToDriver = (driverId: string) => {
    setSelectedId(driverId);
    setSelectedRange(null);
    setActiveTab('individual');
  };

  const selectedDriver = useMemo(
    () => drivers.find((d) => d.id === selectedId) ?? drivers[0],
    [drivers, selectedId]
  );

  const filteredSideDrivers = useMemo(() => {
    const q = sideSearch.trim().toLowerCase();
    if (!q) return drivers;
    return drivers.filter(
      (d) => d.nombre.toLowerCase().includes(q) || d.dni.toLowerCase().includes(q)
    );
  }, [drivers, sideSearch]);

  // Ciclos de liquidación 26 a 25 calculados en vivo desde tripsMap
  const ciclosData = useMemo(
    () => calcularCiclosComparativos(selectedDriver.tripsMap, EOR_TODAY_ISO),
    [selectedDriver.tripsMap]
  );

  const icmAnualClas = clasificarIcm(selectedDriver.seguridad_vial_anual.icm_promedio);
  const ispAnualClas = clasificarIsp(selectedDriver.seguridad_vial_anual.isp_promedio);

  // Meses a renderizar en TrimestralCalendar (90 días = 3 meses o 12 meses = Año)
  const monthsToRender = useMemo(() => {
    const list: Array<{
      year: number;
      monthIndex: number;
      monthName: string;
      tabKey: string;
      tiraDias: string;
      icm: number | null;
      isp: number | null;
      isActiveMonth: boolean;
    }> = [];

    if (zoomLevel === 3) {
      [-1, 0, 1].forEach((offset) => {
        const d = new Date(baseDate.getFullYear(), baseDate.getMonth() + offset, 1);
        const mIdx = d.getMonth();
        const y = d.getFullYear();
        const tabKey = `${MESES_ABREV[mIdx]}-${String(y).slice(-2)}`;
        const mesData = selectedDriver.monthsMap[tabKey];
        list.push({
          year: y,
          monthIndex: mIdx,
          monthName: MESES_NOMBRES[mIdx],
          tabKey,
          tiraDias: mesData?.tira_dias || '',
          icm: mesData?.icm ?? null,
          isp: mesData?.isp ?? null,
          isActiveMonth: offset === 0,
        });
      });
    } else {
      const y = baseDate.getFullYear();
      for (let mIdx = 0; mIdx < 12; mIdx++) {
        const tabKey = `${MESES_ABREV[mIdx]}-${String(y).slice(-2)}`;
        const mesData = selectedDriver.monthsMap[tabKey];
        list.push({
          year: y,
          monthIndex: mIdx,
          monthName: MESES_NOMBRES[mIdx],
          tabKey,
          tiraDias: mesData?.tira_dias || '',
          icm: mesData?.icm ?? null,
          isp: mesData?.isp ?? null,
          isActiveMonth: mIdx === baseDate.getMonth(),
        });
      }
    }
    return list;
  }, [zoomLevel, baseDate, selectedDriver.monthsMap]);

  // Estadísticas reactivas de KM y viajes en el rango seleccionado
  const rangeStats = useMemo(() => {
    if (!selectedRange) return { km: 0, tripsCount: 0, daysCount: 0, minIso: '', maxIso: '' };
    const minIso = selectedRange.startIso <= selectedRange.endIso ? selectedRange.startIso : selectedRange.endIso;
    const maxIso = selectedRange.startIso <= selectedRange.endIso ? selectedRange.endIso : selectedRange.startIso;

    const d1 = new Date(`${minIso}T12:00:00`);
    const d2 = new Date(`${maxIso}T12:00:00`);
    let km = 0;
    let tripsCount = 0;
    let daysCount = 0;

    for (let d = new Date(d1); d <= d2; d.setDate(d.getDate() + 1)) {
      daysCount++;
      const iso = d.toISOString().substring(0, 10);
      const trip = selectedDriver.tripsMap[iso];
      if (trip && trip.km > 0) {
        km += trip.km;
        tripsCount++;
      }
    }

    return {
      km: Math.round(km * 100) / 100,
      tripsCount,
      daysCount,
      minIso,
      maxIso,
    };
  }, [selectedRange, selectedDriver.tripsMap]);

  const handleDayClick = (isoStr: string, e: React.MouseEvent) => {
    if (e.shiftKey && selectedRange?.startIso) {
      setSelectedRange({ startIso: selectedRange.startIso, endIso: isoStr });
    } else {
      setSelectedRange({ startIso: isoStr, endIso: isoStr });
    }
  };

  // Mutación optimista en lote (exacta a TrimestralCalendar.jsx con correlativo 1..35)
  const handleAssignRangeStatus = (nuevoEstado: string) => {
    if (!selectedRange) return;
    const minIso = selectedRange.startIso <= selectedRange.endIso ? selectedRange.startIso : selectedRange.endIso;
    const maxIso = selectedRange.startIso <= selectedRange.endIso ? selectedRange.endIso : selectedRange.startIso;

    const dStart = new Date(`${minIso}T12:00:00`);
    const dEnd = new Date(`${maxIso}T12:00:00`);
    const isActivo = nuevoEstado === 'ACTIVO';

    let correlativo = 1;
    if (isActivo) {
      const fAyer = new Date(dStart);
      fAyer.setDate(fAyer.getDate() - 1);
      const prevTabKey = `${MESES_ABREV[fAyer.getMonth()]}-${String(fAyer.getFullYear()).slice(-2)}`;
      const prevTira = (selectedDriver.monthsMap[prevTabKey]?.tira_dias || '').split(',');
      const numAyer = parseInt(getBaseState(prevTira[fAyer.getDate() - 1]), 10);
      correlativo = !Number.isNaN(numAyer) && numAyer > 0 ? numAyer + 1 : 1;
    }

    const updatesByTab: Record<string, Array<{ dia: number; valor: string }>> = {};
    for (let d = new Date(dStart); d <= dEnd; d.setDate(d.getDate() + 1)) {
      const tabKey = `${MESES_ABREV[d.getMonth()]}-${String(d.getFullYear()).slice(-2)}`;
      if (!updatesByTab[tabKey]) updatesByTab[tabKey] = [];
      updatesByTab[tabKey].push({
        dia: d.getDate(),
        valor: isActivo ? String(correlativo++) : nuevoEstado,
      });
    }

    setDrivers((prev) =>
      prev.map((drv) => {
        if (drv.id !== selectedDriver.id) return drv;
        const nextMonthsMap = { ...drv.monthsMap };
        for (const [tabKey, edits] of Object.entries(updatesByTab)) {
          const existing = nextMonthsMap[tabKey];
          const [mAbbr, yy] = tabKey.split('-');
          const mIdx = MESES_ABREV.indexOf(mAbbr);
          const anio = Number(`20${yy}`);
          const daysInMonth = new Date(anio, mIdx + 1, 0).getDate();
          const arr = existing ? existing.tira_dias.split(',') : Array(daysInMonth).fill('-');
          while (arr.length < daysInMonth) arr.push('-');
          edits.forEach(({ dia, valor }) => {
            if (dia >= 1 && dia <= daysInMonth) arr[dia - 1] = valor;
          });
          nextMonthsMap[tabKey] = {
            mes_tab: tabKey,
            anio,
            mes_numero: mIdx + 1,
            tira_dias: arr.join(','),
            icm: existing?.icm ?? null,
            isp: existing?.isp ?? null,
          };
        }
        return { ...drv, monthsMap: nextMonthsMap };
      })
    );

    setSelectedRange(null);
  };

  // Actualizar fechas de documentación en el sandbox
  const handleUpdateDriverDoc = (
    field:
      | 'venc_periodico'
      | 'venc_licencia_nacional'
      | 'venc_cargas_peligrosas'
      | 'venc_psicofisico'
      | 'apto_medico_venc'
      | 'apto_medico_estado',
    value: string
  ) => {
    setDrivers((prev) =>
      prev.map((drv) => (drv.id === selectedDriver.id ? { ...drv, [field]: value } : drv))
    );
  };

  const handleSaveSingleDoc = (field: string) => {
    setSavedDocField(field);
    window.setTimeout(() => setSavedDocField(null), 1600);
  };

  const handleSaveAllDocs = () => {
    setSavedAllDocs(true);
    window.setTimeout(() => setSavedAllDocs(false), 1800);
  };

  // Filtrado de vista Diaria
  const filteredDiariaDrivers = useMemo(() => {
    const q = diariaSearch.trim().toLowerCase();
    return drivers.filter((drv) => {
      if (diariaServicio !== 'TODOS' && drv.servicio !== diariaServicio) return false;
      if (q) {
        const match =
          drv.nombre.toLowerCase().includes(q) ||
          drv.dni.toLowerCase().includes(q) ||
          drv.tractor.toLowerCase().includes(q) ||
          drv.semi.toLowerCase().includes(q) ||
          drv.n_ute.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (diariaEstado !== 'TODOS') {
        const raw = getTodayStateForDriver(drv);
        const code = getNovedadCode(raw);
        if (diariaEstado === 'ACT' && code !== 'act') return false;
        if (diariaEstado !== 'ACT' && getBaseState(raw) !== diariaEstado) return false;
      }
      if (diariaAlerta !== 'TODAS') {
        const v = buildUnifiedVencimientos(drv, EOR_TODAY_ISO);
        if (diariaAlerta === 'DOCS_VENCIDOS' && v.docVencidos === 0) return false;
        if (diariaAlerta === 'DOCS_POR_VENCER' && v.docPorVencer === 0) return false;
        if (diariaAlerta === 'UNIDAD_VENCIDA' && v.uniVencidos === 0) return false;
        if (diariaAlerta === 'UNIDAD_POR_VENCER' && v.uniPorVencer === 0) return false;
        if (diariaAlerta === 'CUALQUIER_ALERTA' && v.globalStatus === 'vigente') return false;
      }
      if (diariaRetornan && !drv.retorno_info) return false;
      return true;
    });
  }, [drivers, diariaSearch, diariaServicio, diariaEstado, diariaAlerta, diariaRetornan]);

  // Agrupamiento cronológico en Modo Retorno (Fecha Wipe)
  const retornoGroups = useMemo(() => {
    if (!diariaRetornan) return [];
    const map = new Map<string, { key: string; label: string; diffDays: number; list: EorDriverFull[] }>();
    filteredDiariaDrivers.forEach((drv) => {
      if (!drv.retorno_info) return;
      const key = drv.retorno_info.fecha_retorno;
      const parts = key.split('-');
      const ddMm = `${parseInt(parts[2], 10)}/${parseInt(parts[1], 10)}`;
      const label =
        drv.retorno_info.dias_para_retorno === 0
          ? `VUELVE HOY ${ddMm}`
          : drv.retorno_info.dias_para_retorno === 1
            ? `VUELVE MAÑANA ${ddMm}`
            : `VUELVE EL ${ddMm}`;
      if (!map.has(key)) {
        map.set(key, { key, label, diffDays: drv.retorno_info.dias_para_retorno, list: [] });
      }
      map.get(key)!.list.push(drv);
    });
    return Array.from(map.values()).sort((a, b) => a.diffDays - b.diffDays);
  }, [filteredDiariaDrivers, diariaRetornan]);

  // Filtrado Flota
  const filteredFlota = useMemo(() => {
    const q = flotaSearch.trim().toLowerCase();
    if (!q) return drivers;
    return drivers.filter(
      (d) =>
        d.tractor.toLowerCase().includes(q) ||
        d.semi.toLowerCase().includes(q) ||
        d.nombre.toLowerCase().includes(q) ||
        getTodayStateForDriver(d).toLowerCase().includes(q)
    );
  }, [drivers, flotaSearch]);

  const toggleExpandCard = (id: string) => {
    setExpandedCardIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const resetDiariaFilters = () => {
    setDiariaSearch('');
    setDiariaServicio('TODOS');
    setDiariaEstado('TODOS');
    setDiariaAlerta('TODAS');
    setDiariaRetornan(false);
  };

  const renderDriverDailyCard = (drv: EorDriverFull, isRetornoMode: boolean) => {
    const isExpanded = expandedCardIds.includes(drv.id);
    const venc = buildUnifiedVencimientos(drv, EOR_TODAY_ISO);
    const todayRaw = getTodayStateForDriver(drv);
    const badgeCls = getDiagramaStatusClasses(todayRaw);
    const cap = drv.retorno_info?.estado_capacitacion;
    const capCls =
      cap === 'CRÍTICA' ? 'prio-critica' : cap === 'ALTA' ? 'prio-alta' : cap === 'MEDIA' ? 'prio-media' : '';

    return (
      <article key={drv.id} className="eor-driver-card">
        <div className="eor-driver-card-main">
          {/* 1. Avatar + Nombre EasyCopy + Servicio + DNI EasyCopy */}
          <div className="eor-card-driver-info">
            <button
              type="button"
              className="eor-card-avatar"
              style={{ backgroundColor: drv.avatarBg }}
              onClick={() => navigateToDriver(drv.id)}
              title={`Abrir ficha individual de ${drv.nombre}`}
              aria-label={`Ver ficha individual de ${drv.nombre}`}
            >
              {drv.iniciales}
            </button>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
              <button
                type="button"
                className={`eor-easycopy eor-card-name-pill${copiedKey === `dn-${drv.id}` ? ' is-copied' : ''}`}
                onClick={() => handleCopyText(drv.nombre, `dn-${drv.id}`)}
                title={`Copiar nombre: ${drv.nombre}`}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {drv.nombre}
                </span>
                {copiedKey === `dn-${drv.id}` ? (
                  <IconCheck size={12} />
                ) : (
                  <IconCopy size={11} className="eor-easycopy-icon" />
                )}
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                <span className="eor-chip-service">{drv.servicio}</span>
                <button
                  type="button"
                  className={`eor-easycopy${copiedKey === `ddni-${drv.id}` ? ' is-copied' : ''}`}
                  onClick={() => handleCopyText(drv.dni, `ddni-${drv.id}`)}
                  title={`Copiar DNI: ${drv.dni}`}
                >
                  <span>DNI: {drv.dni}</span>
                  {copiedKey === `ddni-${drv.id}` ? (
                    <IconCheck size={10} />
                  ) : (
                    <IconCopy size={10} className="eor-easycopy-icon" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 2. Slot fijo de Comunicación (Chat Corp / Chat Pers) */}
          <div className="eor-chat-slot" aria-label="Canales de comunicación">
            {drv.telef_corp ? (
              <span className="eor-btn-wsp-mini" title={`WhatsApp Corp: ${drv.telef_corp}`}>
                <IconMessageCircle size={10} />
                <span>Chat Corp</span>
              </span>
            ) : (
              <span className="eor-chat-placeholder" aria-hidden="true" />
            )}
            {drv.telefono ? (
              <span className="eor-btn-wsp-mini" title={`WhatsApp Personal: ${drv.telefono}`}>
                <IconMessageCircle size={10} />
                <span>Chat Pers</span>
              </span>
            ) : (
              <span className="eor-chat-placeholder" aria-hidden="true" />
            )}
          </div>

          {/* 3. Bloque Central: Tractor, Semi, Gear y UTE SIEMPRE alineados a la izquierda */}
          <div className="eor-unit-box">
            <EorPatenteMercosur patente={drv.tractor} fieldLabel="Tractor" variant="inline" />
            <EorPatenteMercosur patente={drv.semi} fieldLabel="Semi" variant="inline" />
            <button
              type="button"
              className="eor-btn-gear-mini"
              onClick={() => navigateToDriver(drv.id)}
              title="Ver unidad y reasignación en ficha"
              aria-label={`Inspeccionar unidad de ${drv.nombre}`}
            >
              <IconTruck size={12} />
            </button>
            <button
              type="button"
              className={`eor-easycopy${copiedKey === `dute-${drv.id}` ? ' is-copied' : ''}`}
              style={{ height: 25, fontFamily: 'var(--eor-font-mono)' }}
              onClick={() => handleCopyText(drv.n_ute, `dute-${drv.id}`)}
              title={`Copiar UTE: ${drv.n_ute}`}
            >
              <span style={{ fontSize: 9.5, opacity: 0.75 }}>UTE:</span>
              <span>{drv.n_ute}</span>
              {copiedKey === `dute-${drv.id}` ? (
                <IconCheck size={10} />
              ) : (
                <IconCopy size={10} className="eor-easycopy-icon" />
              )}
            </button>
          </div>

          {/* 4. Bloque Derecho: Alertas + KM hoy + Badge Estado Día + Toggle */}
          <div className="eor-right-box">
            <div className="eor-alerts-col">
              <div className="eor-alerts-row">
                {isRetornoMode && cap && cap !== 'AL DÍA' && (
                  <span className={`eor-cap-badge ${capCls}`} title={`Control Humand: Estado de capacitación ${cap}`}>
                    <span className="eor-cap-label">Estado de capacitación:</span>
                    <strong>{cap}</strong>
                  </span>
                )}
                {!isRetornoMode && drv.retorno_info && (
                  <span className="eor-badge-retorno">
                    <IconRefresh size={11} />
                    <span>
                      {drv.retorno_info.dias_para_retorno === 0
                        ? 'Retorna HOY'
                        : `Vuelve en ${drv.retorno_info.dias_para_retorno}d`}
                    </span>
                  </span>
                )}
                {venc.globalStatus !== 'vigente' && (
                  <span className={`eor-doc-badge badge-${venc.globalStatus}`} style={{ gap: 4 }}>
                    <span className={`eor-status-dot ${venc.globalStatus === 'vencido' ? 'is-red' : 'is-amber'}`} />
                    <span>{venc.badgeLabel}</span>
                  </span>
                )}
                {drv.km_hoy && (
                  <span
                    className="eor-daily-km-badge"
                    title={`Viaje hoy: ${drv.km_hoy.km_totales} km · HR ${drv.km_hoy.hoja_ruta}`}
                  >
                    <IconZap size={11} />
                    <span style={{ fontFamily: 'var(--eor-font-mono)' }}>{drv.km_hoy.km_totales} km</span>
                    <span className="eor-daily-km-hr">HR {drv.km_hoy.hoja_ruta}</span>
                  </span>
                )}
              </div>
            </div>

            <div
              className={`eor-day-badge-sq ${badgeCls}`}
              title={`Estado hoy (${EOR_TODAY_ISO}): ${todayRaw}`}
            >
              <span className="eor-day-badge-val">{todayRaw}</span>
              <span className="eor-day-badge-date">06/12</span>
            </div>

            <button
              type="button"
              className="eor-btn-collapse"
              onClick={() => toggleExpandCard(drv.id)}
              aria-expanded={isExpanded}
              aria-label={`Desplegar vencimientos de ${drv.nombre}`}
            >
              {isExpanded ? <IconChevronUp size={15} /> : <IconChevronDown size={15} />}
            </button>
          </div>
        </div>

        {/* Acordeón Unificado de Control de Vencimientos (Conductor + Unidad) */}
        {isExpanded && (
          <div className="eor-card-expanded">
            <div className="eor-exp-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--eor-border)', paddingBottom: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: 'var(--eor-text-muted)' }}>
                  Control de Vencimientos
                </span>
                <span className={`eor-doc-badge badge-${venc.globalStatus}`} style={{ gap: 4 }}>
                  <span
                    className={`eor-status-dot ${
                      venc.globalStatus === 'vencido'
                        ? 'is-red'
                        : venc.globalStatus === 'por_vencer'
                          ? 'is-amber'
                          : 'is-green'
                    }`}
                  />
                  <span>{venc.badgeLabel}</span>
                </span>
              </div>

              <div className="eor-venc-cols">
                <div>
                  <div style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', color: 'var(--eor-text-muted)', marginBottom: 4 }}>
                    Documentación Conductor
                  </div>
                  {venc.items
                    .filter((i) => i.grupo === 'conductor')
                    .map((it) => (
                      <div key={it.id} className="eor-venc-row">
                        <span>{it.nombre}:</span>
                        <strong className={`eor-doc-date-pill ${it.status}`} title={it.tooltip}>
                          {it.formattedDate}
                        </strong>
                      </div>
                    ))}
                </div>

                <div>
                  <div style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', color: 'var(--eor-text-muted)', marginBottom: 4 }}>
                    Vencimientos Unidad
                  </div>
                  {venc.items
                    .filter((i) => i.grupo === 'unidad')
                    .map((it) => (
                      <div key={it.id} className="eor-venc-row">
                        <span>{it.nombre}:</span>
                        <strong className={`eor-doc-date-pill ${it.status}`} title={it.tooltip}>
                          {it.formattedDate}
                        </strong>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <div className="eor-exp-box" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
              {drv.km_hoy && (
                <div
                  style={{
                    padding: '6px 8px',
                    borderRadius: 6,
                    background: 'var(--eor-nov-s-bg)',
                    border: '1px solid var(--eor-nov-s-border)',
                    fontSize: 11,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700, color: 'var(--eor-nov-s-text)' }}>
                    <IconZap size={11} />
                    <span>Viaje registrado hoy</span>
                  </div>
                  <strong style={{ display: 'block', fontSize: 13, marginTop: 2, fontFamily: 'var(--eor-font-mono)' }}>
                    {drv.km_hoy.km_totales.toLocaleString('es-AR')} km
                  </strong>
                  <span style={{ fontSize: 10.5, color: 'var(--eor-text-muted)' }}>
                    HR: {drv.km_hoy.hoja_ruta} · {drv.km_hoy.dominio}
                  </span>
                </div>
              )}

              <button type="button" className="eor-btn-ver-ficha" onClick={() => navigateToDriver(drv.id)}>
                <IconExternalLink size={13} />
                <span>Ver Ficha Individual</span>
              </button>
            </div>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className={`prod-eor${lightMode ? ' is-light' : ''}`}>
      {/* 1. HEADER NAV EXACTO DE PRODUCCIÓN (HeaderNav.jsx) */}
      <header className="prod-eor-nav">
        <div className="prod-eor-brand">
          <div className="prod-eor-logo" aria-hidden="true">
            <IconTruck size={19} />
          </div>
          <div>
            <span className="prod-eor-brand-title">EOR</span>
            <span className="prod-eor-brand-sub">Logística &amp; Diagramas</span>
          </div>
        </div>

        <nav className="prod-eor-nav-modules" role="tablist" aria-label="Módulos Principales EOR">
          {(
            [
              { id: 'diaria', label: 'Diaria' },
              { id: 'individual', label: 'Individual' },
              { id: 'flota', label: 'Flota' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`prod-eor-nav-btn${activeTab === tab.id ? ' is-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="prod-eor-header-actions">
          <span
            className="eor-sse-pill"
            title="Sincronización reactiva vía Server-Sent Events (0 polling)"
          >
            <span className="eor-sse-dot" aria-hidden="true" />
            <span>SSE en vivo</span>
          </span>
          <span className="prod-eor-clock" aria-label="Hora Argentina">
            17:30
          </span>
          {isLoggedIn ? (
            <div className="prod-eor-session-pill" title="Sesión operativa activa">
              <IconUserCheck size={13} style={{ color: 'var(--eor-primary)' }} />
              <span>OPERADOR</span>
              <span className="prod-eor-session-role">(COORD)</span>
              <button
                type="button"
                className="eor-btn-logout"
                onClick={() => setIsLoggedIn(false)}
                title="Cerrar Sesión"
                aria-label="Cerrar Sesión"
              >
                <IconLogOut size={13} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="eor-btn-login"
              onClick={() => setIsLoggedIn(true)}
              title="Iniciar Sesión Operativa"
            >
              <IconLogIn size={13} />
              <span>Ingresar</span>
            </button>
          )}
          <button
            type="button"
            className="prod-eor-icon-sq"
            onClick={() => setLightMode((prev) => !prev)}
            title={lightMode ? 'Cambiar a Modo Oscuro' : 'Cambiar a Modo Claro'}
            aria-label={lightMode ? 'Cambiar a Modo Oscuro' : 'Cambiar a Modo Claro'}
          >
            {lightMode ? <IconMoon size={17} /> : <IconSun size={17} />}
          </button>
        </div>
      </header>

      {/* 2. CONTENIDO MODULAR */}
      <div className="prod-eor-body">
        {/* ======================== MÓDULO INDIVIDUAL ======================== */}
        {activeTab === 'individual' && (
          <div className={`prod-eor-grid${sidebarHidden ? ' sidebar-hidden' : ''}`}>
            {/* COLUMNA IZQUIERDA: LISTA CHOFERES */}
            {!sidebarHidden && (
              <aside className="prod-eor-sidebar">
                <div className="eor-sidebar-head">
                  <span className="eor-sidebar-title">
                    <IconUsers size={14} style={{ color: 'var(--eor-primary)' }} />
                    <span>Lista Choferes</span>
                  </span>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--eor-text-muted)', whiteSpace: 'nowrap' }}>
                      {filteredSideDrivers.length} conductores
                    </span>
                    <button
                      type="button"
                      className="eor-btn-collapse"
                      onClick={() => setSidebarHidden(true)}
                      title="Ocultar lista a la izquierda"
                      aria-label="Ocultar lista a la izquierda"
                    >
                      <IconPanelLeftClose size={14} />
                    </button>
                  </div>
                </div>

                <div className="eor-search-wrap">
                  <IconSearch size={13} className="eor-search-icon" />
                  <input
                    type="text"
                    className="prod-eor-search"
                    placeholder="Buscar por Nombre o DNI..."
                    value={sideSearch}
                    onChange={(e) => setSideSearch(e.target.value)}
                    aria-label="Buscar conductor por nombre o DNI"
                  />
                </div>

                <div className="prod-eor-scroll" role="listbox" aria-label="Lista Choferes">
                  {filteredSideDrivers.map((drv) => {
                    const isSel = drv.id === selectedDriver.id;
                    return (
                      <button
                        key={drv.id}
                        type="button"
                        role="option"
                        aria-selected={isSel}
                        className={`prod-eor-driver-btn${isSel ? ' is-selected' : ''}`}
                        onClick={() => {
                          setSelectedId(drv.id);
                          setSelectedRange(null);
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                          <strong style={{ fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {drv.nombre}
                          </strong>
                          <span style={{ fontSize: 10.5, opacity: isSel ? 0.92 : 0.78, color: isSel ? '#ffffff' : 'var(--eor-text-muted)' }}>
                            DNI: {drv.dni}
                          </span>
                        </div>
                        <span className="eor-side-srv-tag">{drv.servicio}</span>
                      </button>
                    );
                  })}
                </div>
              </aside>
            )}

            {/* COLUMNA DERECHA: 3 BLOQUES APILADOS EXACTOS */}
            <div className="eor-right-col">
              {sidebarHidden && (
                <div>
                  <button
                    type="button"
                    className="eor-btn-expand"
                    onClick={() => setSidebarHidden(false)}
                    aria-label="Mostrar lista de choferes"
                  >
                    <IconPanelLeftOpen size={14} style={{ color: 'var(--eor-primary)' }} />
                    <span>Mostrar Lista Choferes</span>
                    <span className="eor-badge-count-side">{filteredSideDrivers.length}</span>
                  </button>
                </div>
              )}

              {/* BLOQUE 1: DriverProfileCard */}
              <section className="eor-profile-card" aria-label="Ficha del conductor">
                <div className="eor-avatar-34" style={{ backgroundColor: selectedDriver.avatarBg }}>
                  <span className="eor-avatar-initials">{selectedDriver.iniciales}</span>
                  <div className="eor-avatar-overlay">
                    <span className="eor-avatar-btn-lbl">
                      <IconCamera size={11} />
                      <span>Cambiar</span>
                    </span>
                    <span style={{ fontSize: 9.5, color: '#ffffff', opacity: 0.9 }}>WebP</span>
                  </div>
                  <span className="eor-avatar-badge-34">3:4</span>
                </div>

                <div className="eor-profile-info">
                  {/* Línea 1: Nombre + Link + Ciclos KM 26-25 + Seguridad Vial ICM/ISP */}
                  <div className="eor-profile-row1">
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <h3
                        className="eor-driver-h1"
                        onClick={() => handleCopyText(selectedDriver.nombre, 'prof-name')}
                        title="Clic para copiar nombre"
                      >
                        {selectedDriver.nombre}
                      </h3>
                      <button
                        type="button"
                        className="eor-link-copy-btn"
                        onClick={() =>
                          handleCopyText(`/individual?chofer=${selectedDriver.id}`, 'prof-link')
                        }
                        title="Copiar enlace permanente del conductor"
                        aria-label="Copiar enlace permanente del conductor"
                      >
                        {copiedKey === 'prof-link' ? (
                          <IconCheck size={16} style={{ color: 'var(--eor-nov-v-text)' }} />
                        ) : (
                          <IconLink size={16} />
                        )}
                      </button>
                    </div>

                    <div className="eor-badges-stack">
                      <div className="eor-badges-row">
                        <div
                          className="eor-badge-ciclo"
                          title={`Kilómetros del ciclo anterior de liquidación: ${ciclosData.anterior.label}`}
                        >
                          <span className="eor-badge-ciclo-val">
                            {ciclosData.anterior.km.toLocaleString('es-AR', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{' '}
                            km
                          </span>
                          <span className="eor-badge-ciclo-lbl">· {ciclosData.anterior.label}</span>
                        </div>

                        <div
                          className="eor-badge-ciclo is-actual"
                          title={`Kilómetros acumulados en el ciclo en curso: ${ciclosData.actual.label}`}
                        >
                          <span className="eor-badge-ciclo-val">
                            {ciclosData.actual.km.toLocaleString('es-AR', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{' '}
                            km
                          </span>
                          <span className="eor-badge-ciclo-lbl">· {ciclosData.actual.label}</span>
                        </div>
                      </div>

                      <div className="eor-badges-row">
                        <div
                          className={`eor-badge-ciclo eor-sv-pill eor-sv-${icmAnualClas.nivel}`}
                          title={`Índice de Conducta de Manejo (ICM Anual): ${selectedDriver.seguridad_vial_anual.icm_promedio.toFixed(2)} (${icmAnualClas.label})`}
                        >
                          <span className="eor-badge-ciclo-val">
                            ICM {selectedDriver.seguridad_vial_anual.icm_promedio.toFixed(2)}
                          </span>
                          <span className="eor-badge-ciclo-lbl">
                            · Anual {selectedDriver.seguridad_vial_anual.anio}
                          </span>
                        </div>

                        <div
                          className={`eor-badge-ciclo eor-sv-pill eor-sv-${ispAnualClas.nivel}`}
                          title={`Índice de Seguridad (ISP Anual): ${selectedDriver.seguridad_vial_anual.isp_promedio.toFixed(2)} (${ispAnualClas.label})`}
                        >
                          <span className="eor-badge-ciclo-val">
                            ISP {selectedDriver.seguridad_vial_anual.isp_promedio.toFixed(2)}
                          </span>
                          <span className="eor-badge-ciclo-lbl">
                            · Anual {selectedDriver.seguridad_vial_anual.anio}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Línea 2: ALTA • DNI EasyCopy • Email • TEL + CHAT • CORP + CHAT */}
                  <div className="eor-profile-meta-line">
                    <span>
                      ALTA: <strong>{formatAltaDate(selectedDriver.fecha_alta)}</strong>
                    </span>
                    <span style={{ opacity: 0.4 }}>•</span>
                    <button
                      type="button"
                      className={`eor-easycopy${copiedKey === 'prof-dni' ? ' is-copied' : ''}`}
                      onClick={() => handleCopyText(selectedDriver.dni, 'prof-dni')}
                      title="Clic para copiar DNI"
                    >
                      <span>
                        DNI: <strong>{selectedDriver.dni}</strong>
                      </span>
                      {copiedKey === 'prof-dni' ? (
                        <IconCheck size={11} />
                      ) : (
                        <IconCopy size={11} className="eor-easycopy-icon" />
                      )}
                    </button>
                    <span style={{ opacity: 0.4 }}>•</span>
                    <span style={{ color: 'var(--eor-text-muted)' }}>{selectedDriver.email}</span>
                    {selectedDriver.telefono && (
                      <>
                        <span style={{ opacity: 0.4 }}>•</span>
                        <span className="eor-phone-pair">
                          <button
                            type="button"
                            className={`eor-easycopy${copiedKey === 'prof-tel' ? ' is-copied' : ''}`}
                            onClick={() => handleCopyText(selectedDriver.telefono, 'prof-tel')}
                            title="Clic para copiar TEL"
                          >
                            <span>
                              TEL: <strong>{selectedDriver.telefono}</strong>
                            </span>
                            {copiedKey === 'prof-tel' ? (
                              <IconCheck size={11} />
                            ) : (
                              <IconCopy size={11} className="eor-easycopy-icon" />
                            )}
                          </button>
                          <span className="eor-btn-wsp-chat" title={`WhatsApp Personal ${selectedDriver.telefono}`}>
                            <IconMessageCircle size={12} />
                            <span>CHAT</span>
                          </span>
                        </span>
                      </>
                    )}
                    {selectedDriver.telef_corp && (
                      <>
                        <span style={{ opacity: 0.4 }}>•</span>
                        <span className="eor-phone-pair">
                          <button
                            type="button"
                            className={`eor-easycopy${copiedKey === 'prof-corp' ? ' is-copied' : ''}`}
                            onClick={() => handleCopyText(selectedDriver.telef_corp, 'prof-corp')}
                            title="Clic para copiar CORP"
                          >
                            <span>
                              CORP: <strong>{selectedDriver.telef_corp}</strong>
                            </span>
                            {copiedKey === 'prof-corp' ? (
                              <IconCheck size={11} />
                            ) : (
                              <IconCopy size={11} className="eor-easycopy-icon" />
                            )}
                          </button>
                          <span className="eor-btn-wsp-chat" title={`WhatsApp Corporativo ${selectedDriver.telef_corp}`}>
                            <IconMessageCircle size={12} />
                            <span>CHAT</span>
                          </span>
                        </span>
                      </>
                    )}
                  </div>

                  {/* Línea 3: 4 Columnas de Unidad (N° UTE INTERNO, TRACTOR, SEMI, SERVICIO) */}
                  <div className="eor-unit-grid">
                    <div className="eor-unit-prop">
                      <span className="eor-unit-prop-lbl">N° UTE Interno</span>
                      <button
                        type="button"
                        className={`eor-easycopy eor-unit-prop-box${copiedKey === 'prof-ute' ? ' is-copied' : ''}`}
                        onClick={() => handleCopyText(selectedDriver.n_ute, 'prof-ute')}
                        title={`Copiar UTE: ${selectedDriver.n_ute}`}
                      >
                        <span>{selectedDriver.n_ute}</span>
                        {copiedKey === 'prof-ute' ? (
                          <IconCheck size={12} />
                        ) : (
                          <IconCopy size={11} className="eor-easycopy-icon" />
                        )}
                      </button>
                    </div>

                    <div className="eor-unit-prop">
                      <span className="eor-unit-prop-lbl">Tractor</span>
                      <EorPatenteMercosur patente={selectedDriver.tractor} fieldLabel="Tractor" variant="field" />
                      <span className="eor-unit-sub">{selectedDriver.marca_tr}</span>
                    </div>

                    <div className="eor-unit-prop">
                      <span className="eor-unit-prop-lbl">Semi</span>
                      <EorPatenteMercosur patente={selectedDriver.semi} fieldLabel="Semi" variant="field" />
                      <span className="eor-unit-sub">
                        {selectedDriver.marca_semi} ({selectedDriver.cisternado})
                      </span>
                    </div>

                    <div className="eor-unit-prop">
                      <span className="eor-unit-prop-lbl">Servicio</span>
                      <span className="eor-unit-service-badge">{selectedDriver.servicio}</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* BLOQUE 2: TrimestralCalendar (Calendario Diagrama KMs + Puntos KM + Shift+Clic) */}
              <section className="eor-cal-section" aria-label="Calendario Diagrama KMs">
                <div className="eor-cal-top-bar">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <h4 className="eor-cal-title">
                      <IconCalendar size={16} style={{ color: 'var(--eor-primary)' }} />
                      <span>{zoomLevel === 12 ? `Año ${baseDate.getFullYear()}` : 'Diagrama KMs (90 Días)'}</span>
                    </h4>

                    <div className="eor-cal-scale-toggle" role="group" aria-label="Escala del calendario">
                      <button
                        type="button"
                        className={`eor-scale-btn${zoomLevel === 3 ? ' is-active' : ''}`}
                        onClick={() => setZoomLevel(3)}
                        title="Vista de 90 días en 3 meses (Egress ultra-bajo: ~2.99 KB)"
                      >
                        90 Días (3 Meses)
                      </button>
                      <button
                        type="button"
                        className={`eor-scale-btn${zoomLevel === 12 ? ' is-active' : ''}`}
                        onClick={() => setZoomLevel(12)}
                        title="Consulta ampliada de 12 meses (Egress: ~10.60 KB)"
                      >
                        12 Meses (Anual)
                      </button>
                      <button
                        type="button"
                        className={`eor-scale-btn${
                          zoomLevel === 3 && baseDate.getFullYear() === 2027 && baseDate.getMonth() === 0
                            ? ' is-active'
                            : ''
                        }`}
                        onClick={() => {
                          setZoomLevel(3);
                          setBaseDate(new Date(2027, 0, 1));
                        }}
                        title="Integración dual continua entre hojas 2026 y 2027"
                      >
                        2026 → 2027
                      </button>
                    </div>

                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <button
                        type="button"
                        className="prod-eor-icon-sq"
                        style={{ width: 28, height: 28, borderRadius: 8 }}
                        onClick={() =>
                          setBaseDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
                        }
                        title="Mes Anterior"
                        aria-label="Mes Anterior"
                      >
                        <IconChevronLeft size={15} />
                      </button>
                      <button
                        type="button"
                        className="prod-eor-icon-sq"
                        style={{ width: 28, height: 28, borderRadius: 8 }}
                        onClick={() =>
                          setBaseDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
                        }
                        title="Mes Siguiente"
                        aria-label="Mes Siguiente"
                      >
                        <IconChevronRight size={15} />
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    {selectedRange && (
                      <div className="eor-badge-km-rango">
                        <span style={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Km Rango:
                        </span>
                        <span className="eor-badge-km-rango-val">
                          {rangeStats.km.toLocaleString('es-AR')} km
                        </span>
                      </div>
                    )}

                    <div className="eor-badge-shift">
                      <kbd>Shift</kbd>
                      <span>+ Clic para seleccionar rangos</span>
                    </div>
                  </div>
                </div>

                {/* Cuadrícula de Meses */}
                <div className={`eor-cal-months-grid zoom-${zoomLevel}`}>
                  {monthsToRender.map((m) => {
                    const daysInMonth = new Date(m.year, m.monthIndex + 1, 0).getDate();
                    const firstDay = new Date(m.year, m.monthIndex, 1).getDay();
                    const startOffset = firstDay === 0 ? 6 : firstDay - 1; // Lunes = 0
                    const diasArr = m.tiraDias ? m.tiraDias.split(',') : [];
                    const icmM = clasificarIcm(m.icm);
                    const ispM = clasificarIsp(m.isp);

                    return (
                      <div
                        key={m.tabKey}
                        className={`eor-cal-month-card${m.isActiveMonth ? ' is-active-month' : ''}`}
                      >
                        <div className="eor-month-header">
                          <span className="eor-month-name">
                            {m.monthName} {m.year}
                          </span>
                          <div className="eor-month-sv-badges">
                            {m.icm !== null && (
                              <span
                                className={`eor-badge-month-sv eor-sv-${icmM.nivel}`}
                                title={`ICM ${m.monthName}: ${m.icm.toFixed(2)} (${icmM.label})`}
                              >
                                ICM {m.icm.toFixed(2)}
                              </span>
                            )}
                            {m.isp !== null && (
                              <span
                                className={`eor-badge-month-sv eor-sv-${ispM.nivel}`}
                                title={`ISP ${m.monthName}: ${m.isp.toFixed(2)} (${ispM.label})`}
                              >
                                ISP {m.isp.toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="eor-days-table">
                          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((h) => (
                            <div key={h} className="eor-day-col-head">
                              {h}
                            </div>
                          ))}

                          {Array.from({ length: startOffset }, (_, i) => (
                            <div key={`empty-${i}`} className="eor-day-placeholder" />
                          ))}

                          {Array.from({ length: daysInMonth }, (_, i) => {
                            const dayNum = i + 1;
                            const isoStr = `${m.year}-${String(m.monthIndex + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                            const rawStatus = diasArr[i] || '';
                            const statusCls = getDiagramaStatusClasses(rawStatus);
                            const isToday = isoStr === EOR_TODAY_ISO;
                            const trip = selectedDriver.tripsMap[isoStr];
                            const hasKm = Boolean(trip && trip.km > 0);

                            const isSelected = Boolean(
                              selectedRange &&
                                isoStr >=
                                  (selectedRange.startIso <= selectedRange.endIso
                                    ? selectedRange.startIso
                                    : selectedRange.endIso) &&
                                isoStr <=
                                  (selectedRange.startIso <= selectedRange.endIso
                                    ? selectedRange.endIso
                                    : selectedRange.startIso)
                            );

                            const kmTip = hasKm
                              ? ` | Viaje: ${trip.km} km (HR: ${trip.hr}) · ${trip.tractor} (UTE ${trip.n_ute})`
                              : '';

                            return (
                              <button
                                key={isoStr}
                                type="button"
                                onClick={(e) => handleDayClick(isoStr, e)}
                                className={`eor-day-cell ${statusCls}${isToday ? ' is-today' : ''}${isSelected ? ' is-selected' : ''}`}
                                title={`Fecha: ${isoStr} | Estado: ${rawStatus || 'Sin registro'}${kmTip}`}
                                aria-label={`${dayNum} de ${m.monthName}: estado ${rawStatus || 'sin registro'}${hasKm ? `, ${trip.km} kilómetros` : ''}`}
                              >
                                <span className="eor-day-corner">{dayNum}</span>
                                <span className="eor-day-val">{rawStatus === '-' ? '' : rawStatus}</span>
                                {hasKm && (
                                  <span
                                    className="eor-day-dot-km"
                                    title={`${trip.km} km (HR: ${trip.hr}) · ${trip.tractor} (UTE ${trip.n_ute})`}
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Barra de Acciones de Rango (RangeActionBar exacta) */}
                {selectedRange && (
                  <div className="eor-range-bar" role="region" aria-label="Acciones sobre rango seleccionado">
                    <div className="eor-range-info">
                      <IconCalendarRange size={16} style={{ color: 'var(--eor-primary)' }} />
                      <span>
                        {rangeStats.daysCount}{' '}
                        {rangeStats.daysCount === 1 ? 'día seleccionado' : 'días seleccionados'} (
                        {rangeStats.minIso.slice(8, 10)}/{rangeStats.minIso.slice(5, 7)}
                        {rangeStats.daysCount > 1
                          ? ` al ${rangeStats.maxIso.slice(8, 10)}/${rangeStats.maxIso.slice(5, 7)}`
                          : ''}
                        )
                      </span>
                      <span className="eor-range-km-pill">
                        <IconRoute size={13} />
                        <strong>{rangeStats.km.toLocaleString('es-AR')}</strong>
                        <span>km en rango</span>
                        {rangeStats.tripsCount > 0 && (
                          <span style={{ opacity: 0.8 }}>
                            ({rangeStats.tripsCount} {rangeStats.tripsCount === 1 ? 'viaje' : 'viajes'})
                          </span>
                        )}
                      </span>
                    </div>

                    <div className="eor-range-btns">
                      <button
                        type="button"
                        className="eor-btn-range is-activo"
                        onClick={() => handleAssignRangeStatus('ACTIVO')}
                      >
                        Día Activo
                      </button>
                      <button
                        type="button"
                        className="eor-btn-range is-franco"
                        onClick={() => handleAssignRangeStatus('F')}
                      >
                        Franco (F)
                      </button>
                      <button
                        type="button"
                        className="eor-btn-range is-fsf"
                        onClick={() => handleAssignRangeStatus('FSF')}
                      >
                        Franco (FSF)
                      </button>
                      <button
                        type="button"
                        className="eor-btn-range is-vac"
                        onClick={() => handleAssignRangeStatus('V')}
                      >
                        Vacaciones (V)
                      </button>
                      <button
                        type="button"
                        className="eor-btn-range is-vsf"
                        onClick={() => handleAssignRangeStatus('VSF')}
                      >
                        Vacaciones (VSF)
                      </button>
                      <button
                        type="button"
                        className="eor-btn-range is-lic"
                        onClick={() => handleAssignRangeStatus('E')}
                      >
                        Licencia (E)
                      </button>
                      <button
                        type="button"
                        className="eor-btn-range is-limpiar"
                        onClick={() => handleAssignRangeStatus('-')}
                      >
                        Limpiar (-)
                      </button>
                      <button
                        type="button"
                        className="eor-btn-range is-close"
                        onClick={() => setSelectedRange(null)}
                        title="Deseleccionar rango (Esc)"
                        aria-label="Deseleccionar rango"
                      >
                        <IconClose size={13} />
                      </button>
                    </div>
                  </div>
                )}
              </section>

              {/* BLOQUE 3: DriverDocAccordion (Vencimientos abierto por defecto + Observaciones + Avalados) */}
              <div className="eor-accordions-stack">
                {/* 1. Vencimientos Chofer */}
                <div className="eor-doc-card">
                  <button
                    type="button"
                    className="eor-doc-header"
                    onClick={() => setOpenVenc((p) => !p)}
                    aria-expanded={openVenc}
                  >
                    <span className="eor-doc-title-row">
                      <IconFileText size={15} style={{ color: 'var(--eor-primary)' }} />
                      <span className="eor-doc-title">Vencimientos Chofer (VENC.)</span>
                      <span style={{ fontSize: 11, color: 'var(--eor-text-muted)' }}>
                        (Periódico, Licencia, Cargas Peligrosas, Psicofísico)
                      </span>
                    </span>
                    {openVenc ? <IconChevronUp size={15} /> : <IconChevronDown size={15} />}
                  </button>

                  {openVenc && (
                    <div className="eor-doc-body">
                      <div className="eor-doc-grid-4">
                        {(
                          [
                            { key: 'venc_periodico', label: 'Periódico' },
                            { key: 'venc_licencia_nacional', label: 'Licencia' },
                            { key: 'venc_cargas_peligrosas', label: 'Cargas Pel.' },
                            { key: 'venc_psicofisico', label: 'Psicofísico' },
                          ] as const
                        ).map((docItem) => {
                          const val = selectedDriver[docItem.key];
                          const st = evaluateDateStatus(val, 30, EOR_TODAY_ISO);
                          return (
                            <div key={docItem.key} className="eor-doc-item-box">
                              <div className="eor-doc-item-head">
                                <span className="eor-doc-item-name">{docItem.label}</span>
                                <span className={`eor-doc-badge badge-${st.status}`}>{st.label}</span>
                              </div>
                              <div className="eor-doc-input-row">
                                <input
                                  type="date"
                                  value={val}
                                  onChange={(e) => handleUpdateDriverDoc(docItem.key, e.target.value)}
                                  className="eor-doc-date-input"
                                  aria-label={`Fecha de vencimiento ${docItem.label}`}
                                />
                                <button
                                  type="button"
                                  className={`eor-btn-save-ind${savedDocField === docItem.key ? ' is-saved' : ''}`}
                                  onClick={() => handleSaveSingleDoc(docItem.key)}
                                  title={`Guardar ${docItem.label}`}
                                  aria-label={`Guardar ${docItem.label}`}
                                >
                                  {savedDocField === docItem.key ? <IconCheck size={13} /> : <IconSave size={13} />}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                        <button type="button" className="eor-btn-save-all" onClick={handleSaveAllDocs}>
                          {savedAllDocs ? <IconCheck size={13} /> : <IconSave size={13} />}
                          <span>{savedAllDocs ? '¡Guardado!' : 'Guardar Todos'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Observaciones */}
                <div className="eor-doc-card">
                  <button
                    type="button"
                    className="eor-doc-header"
                    onClick={() => setOpenObs((p) => !p)}
                    aria-expanded={openObs}
                  >
                    <span className="eor-doc-title-row">
                      <IconClipboard size={15} style={{ color: 'var(--eor-primary)' }} />
                      <span className="eor-doc-title">Observaciones</span>
                      <span className="eor-badge-count-side">
                        {selectedDriver.observaciones.length} registradas
                      </span>
                    </span>
                    {openObs ? <IconChevronUp size={15} /> : <IconChevronDown size={15} />}
                  </button>

                  {openObs && (
                    <div className="eor-doc-body">
                      {selectedDriver.observaciones.length === 0 ? (
                        <div style={{ padding: 14, textAlign: 'center', fontSize: 12, color: 'var(--eor-text-muted)', border: '1px dashed var(--eor-border-strong)', borderRadius: 8 }}>
                          Sin observaciones registradas.
                        </div>
                      ) : (
                        <div className="eor-table-wrap">
                          <table className="eor-data-table">
                            <thead>
                              <tr>
                                <th>Fecha</th>
                                <th>Unidad</th>
                                <th>Evento</th>
                                <th>Detalle</th>
                              </tr>
                            </thead>
                            <tbody>
                              {selectedDriver.observaciones.map((obs) => (
                                <tr key={obs.id}>
                                  <td style={{ fontWeight: 800 }}>{obs.fecha}</td>
                                  <td style={{ fontFamily: 'var(--eor-font-mono)' }}>{obs.unidad_dominio}</td>
                                  <td style={{ fontWeight: 700 }}>{obs.evento}</td>
                                  <td style={{ whiteSpace: 'normal' }}>{obs.detalle}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 3. Avalados y Aptos */}
                <div className="eor-doc-card">
                  <button
                    type="button"
                    className="eor-doc-header"
                    onClick={() => setOpenApto((p) => !p)}
                    aria-expanded={openApto}
                  >
                    <span className="eor-doc-title-row">
                      <IconShieldCheck size={15} style={{ color: 'var(--eor-primary)' }} />
                      <span className="eor-doc-title">Avalados y Aptos</span>
                      <span
                        className={`eor-doc-badge ${
                          selectedDriver.apto_medico_estado === 'Activo' ? 'badge-vigente' : 'badge-vencido'
                        }`}
                      >
                        {selectedDriver.apto_medico_estado === 'Activo' ? 'AVALADO' : 'NO AVALADO'}
                      </span>
                    </span>
                    {openApto ? <IconChevronUp size={15} /> : <IconChevronDown size={15} />}
                  </button>

                  {openApto && (
                    <div className="eor-doc-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div>
                        <span className="eor-unit-prop-lbl" style={{ display: 'block', marginBottom: 5 }}>
                          Contratos Habilitados (Avalados)
                        </span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {selectedDriver.avalado_contratos
                            .split('-')
                            .map((c) => c.trim())
                            .filter(Boolean)
                            .map((ct) => (
                              <span key={ct} className="eor-avalado-chip">
                                <IconShieldCheck size={11} />
                                <span>{ct}</span>
                              </span>
                            ))}
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
                        <div className="eor-doc-item-box">
                          <span className="eor-doc-item-name">Estado Apto</span>
                          <select
                            className="eor-daily-select"
                            value={selectedDriver.apto_medico_estado}
                            onChange={(e) => handleUpdateDriverDoc('apto_medico_estado', e.target.value)}
                          >
                            <option value="Activo">Activo (Avalado)</option>
                            <option value="Observado">Observado</option>
                            <option value="Vencido">Vencido (No Avalado)</option>
                            <option value="Pendiente">Pendiente</option>
                          </select>
                        </div>

                        <div className="eor-doc-item-box">
                          <div className="eor-doc-item-head">
                            <span className="eor-doc-item-name">Venc. Apto</span>
                            <span
                              className={`eor-doc-badge badge-${
                                evaluateDateStatus(selectedDriver.apto_medico_venc, 30, EOR_TODAY_ISO).status
                              }`}
                            >
                              {evaluateDateStatus(selectedDriver.apto_medico_venc, 30, EOR_TODAY_ISO).label}
                            </span>
                          </div>
                          <div className="eor-doc-input-row">
                            <input
                              type="date"
                              className="eor-doc-date-input"
                              value={selectedDriver.apto_medico_venc}
                              onChange={(e) => handleUpdateDriverDoc('apto_medico_venc', e.target.value)}
                              aria-label="Fecha de vencimiento de apto médico"
                            />
                            <button
                              type="button"
                              className={`eor-btn-save-ind${savedDocField === 'apto_medico_venc' ? ' is-saved' : ''}`}
                              onClick={() => handleSaveSingleDoc('apto_medico_venc')}
                              title="Guardar vencimiento de apto"
                              aria-label="Guardar vencimiento de apto"
                            >
                              {savedDocField === 'apto_medico_venc' ? <IconCheck size={13} /> : <IconSave size={13} />}
                            </button>
                          </div>
                        </div>
                      </div>

                      {selectedDriver.obs_documentacion && (
                        <div style={{ padding: '6px 10px', borderRadius: 6, background: 'var(--eor-bg-muted)', border: '1px solid var(--eor-border)', fontSize: 11.5, color: 'var(--eor-text-sec)' }}>
                          <strong>Nota:</strong> {selectedDriver.obs_documentacion}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================== MÓDULO DIARIA ======================== */}
        {activeTab === 'diaria' && (
          <div>
            {/* Barra Superior DailyHeaderControls */}
            <div className="eor-daily-controls">
              <div className="eor-search-wrap" style={{ flex: 1, minWidth: 200, maxWidth: 340 }}>
                <IconSearch size={14} className="eor-search-icon" />
                <input
                  type="text"
                  className="prod-eor-search"
                  placeholder="Buscar chofer, tractor, semi, UTE..."
                  value={diariaSearch}
                  onChange={(e) => setDiariaSearch(e.target.value)}
                />
              </div>

              <select
                className="eor-daily-select"
                value={diariaServicio}
                onChange={(e) => setDiariaServicio(e.target.value)}
                aria-label="Filtrar por servicio"
              >
                {SERVICIOS_HEADER.map((s) => (
                  <option key={s} value={s}>
                    {s === 'TODOS' ? 'Todos los Servicios' : s}
                  </option>
                ))}
              </select>

              <span className="eor-daily-count">{filteredDiariaDrivers.length} Conductores</span>
            </div>

            {/* Grid 2 Columnas: Feed + FiltersSidebar */}
            <div className="eor-diaria-layout">
              <div className="eor-daily-feed">
                {filteredDiariaDrivers.length === 0 ? (
                  <div
                    style={{
                      padding: 28,
                      textAlign: 'center',
                      borderRadius: 14,
                      background: 'var(--eor-bg-surface)',
                      border: '1px dashed var(--eor-border-strong)',
                      fontSize: 13,
                      color: 'var(--eor-text-muted)',
                    }}
                  >
                    No se encontraron conductores con los filtros seleccionados.
                  </div>
                ) : diariaRetornan ? (
                  retornoGroups.map((grp, idx) => (
                    <section key={grp.key} style={{ marginTop: idx === 0 ? 0 : 18 }}>
                      <h4 className="eor-retorno-h1">{grp.label}</h4>
                      <div className="eor-daily-feed">
                        {grp.list.map((drv) => renderDriverDailyCard(drv, true))}
                      </div>
                    </section>
                  ))
                ) : (
                  filteredDiariaDrivers.map((drv) => renderDriverDailyCard(drv, false))
                )}
              </div>

              {/* FiltersSidebar 1:1 (Personal que Retorna + Grilla 5x2 + Alertas + Servicio) */}
              <aside className="eor-filters-col" aria-label="Filtros Operativos">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--eor-border)', paddingBottom: 8 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, textTransform: 'uppercase' }}>
                    <IconFilter size={14} style={{ color: 'var(--eor-primary)' }} />
                    <span>Filtros Operativos</span>
                  </span>
                  <button
                    type="button"
                    onClick={resetDiariaFilters}
                    style={{ background: 'none', border: 'none', color: 'var(--eor-primary)', fontSize: 11, fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                  >
                    Limpiar
                  </button>
                </div>

                {/* Buscador interno de FiltersSidebar.jsx */}
                <div className="eor-search-wrap">
                  <IconSearch size={13} className="eor-search-icon" />
                  <input
                    type="text"
                    className="prod-eor-search"
                    style={{ paddingRight: diariaSearch ? 26 : 10 }}
                    placeholder="Buscar chofer, tractor, semi, UTE..."
                    value={diariaSearch}
                    onChange={(e) => setDiariaSearch(e.target.value)}
                    aria-label="Buscar en filtros operativos"
                  />
                  {diariaSearch && (
                    <button
                      type="button"
                      className="eor-search-clear-btn"
                      onClick={() => setDiariaSearch('')}
                      title="Limpiar búsqueda"
                      aria-label="Limpiar búsqueda"
                    >
                      <IconClose size={12} />
                    </button>
                  )}
                </div>

                {/* Personal que Retorna */}
                <div className="eor-filter-sec">
                  <button
                    type="button"
                    className={`eor-btn-retorno-filter${diariaRetornan ? ' is-active' : ''}`}
                    onClick={() => setDiariaRetornan((p) => !p)}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <IconRefresh size={13} />
                      <span>Personal que Retorna</span>
                    </span>
                    {diariaRetornan && <IconCheck size={13} />}
                  </button>
                </div>

                {/* Estado del Día: Grilla 5x2 */}
                <div className="eor-filter-sec">
                  <span className="eor-filter-lbl">Estado del Día</span>
                  <button
                    type="button"
                    className={`eor-filter-chip${diariaEstado === 'TODOS' ? ' is-active' : ''}`}
                    onClick={() => setDiariaEstado('TODOS')}
                  >
                    Todos los estados
                  </button>
                  <div className="eor-states-grid-5x2">
                    {ESTADOS_5X2.map((st) => {
                      const active = diariaEstado === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          className={`eor-state-chip chip-${st.id}${active ? ' is-active' : ''}`}
                          onClick={() => setDiariaEstado(active ? 'TODOS' : st.id)}
                          title={st.title}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Alertas de Vencimiento */}
                <div className="eor-filter-sec">
                  <span className="eor-filter-lbl">Alertas de Vencimiento</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {ALERTAS_LIST.map((al) => (
                      <button
                        key={al.id}
                        type="button"
                        className={`eor-filter-chip eor-alert-chip${diariaAlerta === al.id ? ' is-active' : ''}`}
                        onClick={() => setDiariaAlerta(al.id)}
                      >
                        {al.dot === 'is-red' && <span className="eor-status-dot is-red" aria-hidden="true" />}
                        {al.dot === 'is-amber' && <span className="eor-status-dot is-amber" aria-hidden="true" />}
                        {al.dot === 'is-truck' && <IconTruck size={11} style={{ flexShrink: 0 }} />}
                        {al.dot === 'is-warn' && <IconAlertTriangle size={11} style={{ flexShrink: 0 }} />}
                        <span>{al.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Servicio */}
                <div className="eor-filter-sec">
                  <span className="eor-filter-lbl">Servicio</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    {SERVICIOS_SIDEBAR.map((srv) => (
                      <button
                        key={srv}
                        type="button"
                        className={`eor-filter-chip${diariaServicio === srv ? ' is-active' : ''}`}
                        onClick={() => setDiariaServicio(srv)}
                      >
                        {srv}
                      </button>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}

        {/* ======================== MÓDULO FLOTA ======================== */}
        {activeTab === 'flota' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Control de Flota y Vencimientos</h3>
                <p style={{ fontSize: 12, color: 'var(--eor-text-muted)', marginTop: 2 }}>
                  Equipos, día de diagrama con acceso a ficha individual y control de vencimientos (VTV y MAS)
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="eor-search-wrap" style={{ width: 240 }}>
                  <IconSearch size={13} className="eor-search-icon" />
                  <input
                    type="text"
                    className="prod-eor-search"
                    placeholder="Buscar tractor, semi, día o chofer..."
                    value={flotaSearch}
                    onChange={(e) => setFlotaSearch(e.target.value)}
                  />
                </div>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--eor-text-muted)' }}>
                  {filteredFlota.length} unidades
                </span>
              </div>
            </div>

            <div className="eor-table-wrap">
              <table className="eor-data-table">
                <thead>
                  <tr>
                    <th>Tractor</th>
                    <th>Semi</th>
                    <th style={{ textAlign: 'center' }}>Día Diagrama</th>
                    <th>VTV Tractor</th>
                    <th>MAS Tractor</th>
                    <th>VTV Semi</th>
                    <th>MAS Semi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFlota.map((u) => {
                    const dia = getTodayStateForDriver(u);
                    const renderCell = (iso: string) => {
                      const ev = evaluateDateStatus(iso, 30, EOR_TODAY_ISO);
                      return (
                        <span className={`eor-badge-vtv ${ev.status}`} title={ev.label}>
                          {formatDateAR(iso)}
                        </span>
                      );
                    };
                    return (
                      <tr key={u.id}>
                        <td style={{ fontWeight: 700, fontFamily: 'var(--eor-font-mono)' }}>{u.tractor}</td>
                        <td style={{ fontFamily: 'var(--eor-font-mono)' }}>{u.semi}</td>
                        <td style={{ textAlign: 'center' }}>
                          <button
                            type="button"
                            className="eor-badge-flota-diag"
                            onClick={() => navigateToDriver(u.id)}
                            title={`Abrir ficha individual de ${u.nombre}`}
                          >
                            <span>{dia}</span>
                            <IconExternalLink size={11} />
                          </button>
                        </td>
                        <td>{renderCell(u.vtv_tr)}</td>
                        <td>{renderCell(u.mas_tr)}</td>
                        <td>{renderCell(u.vtv_semi)}</td>
                        <td>{renderCell(u.mas_semi)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
