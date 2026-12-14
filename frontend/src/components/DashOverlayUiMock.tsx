import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DASH_CATEGORIAS_ORDER,
  DASH_DROP_ZONES,
  DASH_SERVICIOS_OPCIONES,
  DASH_TERMINALES,
  DASH_TIPOS_NOVEDAD,
  DASH_USUARIOS,
  INITIAL_DASH_FLOTA,
  INITIAL_DASH_NOVEDADES,
  INITIAL_DASH_RETORNOS,
  formatDashObjetivo,
  formatearPatenteDash,
  getInsigniaDiagramaClass,
  obtenerColorServicioDash,
  type DashFlotaItem,
  type DashNovedad,
  type DashRetornoItem,
  type DashServicioDrop,
  type DashTipoNovedadCode,
  type DashVistaTab,
} from '../data/dashFixture';
import {
  IconArchive,
  IconArrowLeft,
  IconAtSign,
  IconCalendar,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconClose,
  IconCopy,
  IconFolder,
  IconLayoutGrid,
  IconLogOut,
  IconMessageSquare,
  IconMoon,
  IconPencil,
  IconPlus,
  IconSearch,
  IconShieldCheck,
  IconSun,
  IconUser,
} from './FlatIcons';

/* ============================================================================
   1. PatenteMercosur 1:1 de DASH (68x24px, #003399, EasyCopy RAW sin espacios)
   ============================================================================ */
function DashPatenteMercosur({ patente }: { patente?: string | null }) {
  const [copied, setCopied] = useState(false);
  const clean = (patente || '').trim().toUpperCase();
  if (!clean || clean === 'S/D' || clean === '-') {
    return <span className="dash-patente-empty">Sin datos</span>;
  }

  const visible = formatearPatenteDash(clean);
  const raw = clean.replace(/[\s\-_.]/g, '');

  const handleCopy = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    try {
      navigator.clipboard?.writeText(raw).catch(() => {});
    } catch {
      // ignore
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
      title={`Copiar ${raw} (sin espacios)`}
      aria-label={`Copiar patente ${raw}`}
      className={`dash-patente${copied ? ' is-copied' : ''}`}
    >
      <div className="dash-patente-band" />
      <div className="dash-patente-body">
        {copied ? (
          <span className="dash-patente-copied">
            <IconCheck size={9} />
            <span>COPIADO</span>
          </span>
        ) : (
          <span className="dash-patente-text">{visible}</span>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   2. DriverNameBadge 1:1 de DASH (border-dashed, EasyCopy con feedback)
   ============================================================================ */
function DashDriverNameBadge({
  nombre,
  onCyan = false,
  fullWidth = false,
}: {
  nombre?: string | null;
  onCyan?: boolean;
  fullWidth?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const clean = String(nombre || '').trim().toUpperCase();

  if (!clean || clean === '-' || clean === 'S/D') {
    return <span className="dash-driver-empty">—</span>;
  }
  if (clean === 'SIN CONDUCTOR') {
    return <span className="dash-driver-none">SIN CONDUCTOR</span>;
  }

  const handleCopy = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      navigator.clipboard?.writeText(clean).catch(() => {});
    } catch {
      // ignore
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
        if (e.key === 'Enter' || e.key === ' ') handleCopy(e);
      }}
      title="Clic para copiar nombre completo"
      className={`dash-name-badge${onCyan ? ' is-on-cyan' : ''}${fullWidth ? ' is-full' : ''}${copied ? ' is-copied' : ''}`}
    >
      <span className="dash-name-text">{clean}</span>
      {copied ? (
        <span className="dash-name-copied">
          <IconCheck size={10} />
          <span>COPIADO</span>
        </span>
      ) : (
        <IconCopy size={10} className="dash-name-copy-ico" />
      )}
    </div>
  );
}

/* ============================================================================
   3. Helpers de formato y capacitación Humand (ReturnColumn.tsx 1:1)
   ============================================================================ */
function getCapacitacionMeta(val?: string) {
  if (!val) return null;
  const raw = val.trim().toUpperCase();
  if (raw === 'AL DÍA' || raw === 'AL DIA' || raw === 'SIN PENDIENTES') return null;
  const cls =
    raw === 'CRÍTICA' || raw === 'CRITICA'
      ? 'cap-critica'
      : raw === 'ALTA'
        ? 'cap-alta'
        : raw === 'MEDIA'
          ? 'cap-media'
          : 'cap-default';
  return { raw, cls };
}

function getNowDashTimestamp(): string {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('es-AR', {
      timeZone: 'America/Argentina/Buenos_Aires',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const get = (t: string) => (parts.find((p) => p.type === t)?.value || '00').padStart(2, '0');
    return `${get('hour')}:${get('minute')} ${get('day')}/${get('month')}`;
  } catch {
    return '17:30 06/12';
  }
}

/* ============================================================================
   4. Componente Principal: DashOverlayUiMock (Réplica 1:1 de apps/dash-frontend)
   ============================================================================ */
interface DashOverlayUiMockProps {
  fixture?: Record<string, unknown>;
}

const NOMBRES_MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export function DashOverlayUiMock(_props: DashOverlayUiMockProps) {
  const [novedades, setNovedades] = useState<DashNovedad[]>(() => INITIAL_DASH_NOVEDADES);
  const [retornos] = useState<DashRetornoItem[]>(() => INITIAL_DASH_RETORNOS);
  const [vistaActual, setVistaActual] = useState<DashVistaTab>('todas');
  const [modoCartelera, setModoCartelera] = useState(false);
  const [autoCarteleraC0, setAutoCarteleraC0] = useState(true);
  const [lightMode, setLightMode] = useState(false);
  const [horaArgentina, setHoraArgentina] = useState('17:30');

  // Estados de interacción en tarjetas Libres (comportamiento exacto: todas colapsadas inicialmente)
  const [hoveredLibreId, setHoveredLibreId] = useState<string | null>(null);
  const [pinnedLibreId, setPinnedLibreId] = useState<string | null>(null);
  const [fadingIds, setFadingIds] = useState<string[]>([]);

  // Menú flotante de terminales desacoplado del scroll horizontal (0 clipping)
  const libresWrapperRef = useRef<HTMLDivElement>(null);
  const libresScrollRef = useRef<HTMLDivElement>(null);
  const [terminalMenu, setTerminalMenu] = useState<{
    novedad: DashNovedad;
    top: number;
    left: number;
  } | null>(null);

  // QuickAddLibre popover
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddSearch, setQuickAddSearch] = useState('');
  const quickAddRef = useRef<HTMLDivElement>(null);

  // Drag & Drop -> ServiceDropOverlay
  const [activeDragCardId, setActiveDragCardId] = useState<string | null>(null);
  const [dragOverZone, setDragOverZone] = useState<DashServicioDrop | null>(null);

  // Dropdowns en tarjetas (Servicio y Menciones)
  const [openSrvCardId, setOpenSrvCardId] = useState<string | null>(null);
  const [mentionInputs, setMentionInputs] = useState<Record<string, string>>({});
  const [openMentionCardId, setOpenMentionCardId] = useState<string | null>(null);

  // Filtro día en ReturnColumn (VUELVE)
  const [filtroRetorno, setFiltroRetorno] = useState<'TODOS' | 'AYER' | 'HOY' | 'MANANA'>('TODOS');

  // Pesos de columnas redimensionables con ColumnSplitter
  const [colWeights, setColWeights] = useState<Record<string, number>>({
    VUELVE: 1.18,
    BAJA_DIAGRAMA: 1,
    REPARACION: 1,
    CERTIFICACION_UNIDAD: 1,
    EXAMEN_CHOFER: 1,
    ESTADO_DEMORA: 1,
  });
  const kanbanWrapperRef = useRef<HTMLDivElement>(null);

  // Modal de 2 pasos (NoveltyModal.tsx 1:1)
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<1 | 2>(1);
  const [editingNov, setEditingNov] = useState<DashNovedad | null>(null);
  const [formTipo, setFormTipo] = useState<DashTipoNovedadCode>('LIBRES');
  const [formNom, setFormNom] = useState('');
  const [formTractor, setFormTractor] = useState('');
  const [formSrv, setFormSrv] = useState('S/A');
  const [formUte, setFormUte] = useState('S/D');
  const [formCisternado, setFormCisternado] = useState('');
  const [formTerminal, setFormTerminal] = useState('');
  const [formFechaObj, setFormFechaObj] = useState<string | null>(null);
  const [formDetalle, setFormDetalle] = useState('');
  const [formCheckVtv, setFormCheckVtv] = useState(false);
  const [formCheckMass, setFormCheckMass] = useState(false);
  const [formFlotaDrop, setFormFlotaDrop] = useState(false);
  const [formCalMonth, setFormCalMonth] = useState<Date>(() => new Date(2026, 11, 1));

  // Toast sutil inline (feedback no intrusivo)
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2200);
  };

  // Reloj Argentina 24h en tiempo real
  useEffect(() => {
    const updateClock = () => {
      try {
        const fmt = new Intl.DateTimeFormat('es-AR', {
          timeZone: 'America/Argentina/Buenos_Aires',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        });
        setHoraArgentina(fmt.format(new Date()));
      } catch {
        setHoraArgentina('17:30');
      }
    };
    updateClock();
    const timer = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(timer);
  }, []);

  // Limpiar popovers al activar Modo Cartelera
  useEffect(() => {
    if (modoCartelera) {
      setHoveredLibreId(null);
      setPinnedLibreId(null);
      setTerminalMenu(null);
      setQuickAddOpen(false);
      setOpenSrvCardId(null);
      setOpenMentionCardId(null);
      setActiveDragCardId(null);
      setFiltroRetorno('TODOS');
    }
  }, [modoCartelera]);

  // Tecla Escape para cancelar Overlay / menús / modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeDragCardId) {
          setActiveDragCardId(null);
          setDragOverZone(null);
        } else if (modalOpen) {
          setModalOpen(false);
        } else {
          setTerminalMenu(null);
          setQuickAddOpen(false);
          setOpenSrvCardId(null);
          setOpenMentionCardId(null);
          setPinnedLibreId(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDragCardId, modalOpen]);

  // Cierre de dropdowns por clic exterior
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (terminalMenu && !target.closest('.dash-term-popover') && !target.closest('.dash-term-trigger')) {
        setTerminalMenu(null);
      }
      if (quickAddOpen && quickAddRef.current && !quickAddRef.current.contains(target)) {
        setQuickAddOpen(false);
      }
      if (openSrvCardId && !target.closest('.dash-srv-dropdown-wrap')) {
        setOpenSrvCardId(null);
      }
      if (openMentionCardId && !target.closest('.dash-mention-wrap')) {
        setOpenMentionCardId(null);
      }
      if (pinnedLibreId && !target.closest('.dash-libre-cyan') && !target.closest('.dash-term-popover')) {
        setPinnedLibreId(null);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [terminalMenu, quickAddOpen, openSrvCardId, openMentionCardId, pinnedLibreId]);

  // Auto-scroll accesible de columnas en Modo Cartelera (WCAG 2.2.2)
  useEffect(() => {
    if (!modoCartelera) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const lists = kanbanWrapperRef.current?.querySelectorAll<HTMLElement>('.dash-col-scroll');
    if (!lists || lists.length === 0) return;

    const dirMap = new WeakMap<HTMLElement, number>();
    const pausedSet = new WeakSet<HTMLElement>();

    const onEnter = (el: HTMLElement) => () => pausedSet.add(el);
    const onLeave = (el: HTMLElement) => () => pausedSet.delete(el);
    const cleanups: Array<() => void> = [];

    lists.forEach((el) => {
      dirMap.set(el, 1);
      const enterFn = onEnter(el);
      const leaveFn = onLeave(el);
      el.addEventListener('mouseenter', enterFn);
      el.addEventListener('mouseleave', leaveFn);
      cleanups.push(() => {
        el.removeEventListener('mouseenter', enterFn);
        el.removeEventListener('mouseleave', leaveFn);
      });
    });

    const id = window.setInterval(() => {
      lists.forEach((el) => {
        if (pausedSet.has(el)) return;
        const max = el.scrollHeight - el.clientHeight;
        if (max <= 4) return;
        let dir = dirMap.get(el) ?? 1;
        el.scrollTop += dir * 0.65;
        if (el.scrollTop >= max - 1) dir = -1;
        if (el.scrollTop <= 0) dir = 1;
        dirMap.set(el, dir);
      });
    }, 32);

    return () => {
      window.clearInterval(id);
      cleanups.forEach((fn) => fn());
    };
  }, [modoCartelera]);

  // Particiones derivadas de novedades
  const { activas, resueltas, libres } = useMemo(() => {
    const act: DashNovedad[] = [];
    const res: DashNovedad[] = [];
    const lib: DashNovedad[] = [];
    for (const n of novedades) {
      if (n.resuelto) {
        res.push(n);
      } else {
        act.push(n);
        if (n.tipo_novedad === 'LIBRES') lib.push(n);
      }
    }
    return { activas: act, resueltas: res, libres: lib };
  }, [novedades]);

  const misNovedades = useMemo(
    () => activas.filter((n) => n.creador.toUpperCase() === 'OPERADOR'),
    [activas]
  );

  const mencionesList = useMemo(
    () => activas.filter((n) => n.menciones.includes('OPERADOR')),
    [activas]
  );

  const retornosAgrupados = useMemo(
    () => ({
      ayer: retornos.filter((r) => r.retorna_cuando === 'AYER'),
      hoy: retornos.filter((r) => r.retorna_cuando === 'HOY'),
      manana: retornos.filter((r) => r.retorna_cuando === 'MANANA'),
    }),
    [retornos]
  );

  // Ancho fijo uniforme para nombres en ReturnColumn (copyAreaWidth 1:1)
  const returnCopyWidth = useMemo(() => {
    let maxChars = 0;
    for (const r of retornos) {
      if (r.nom.length > maxChars) maxChars = r.nom.length;
    }
    return `${Math.max(178, Math.min(220, Math.ceil(maxChars * 8.2 + 44)))}px`;
  }, [retornos]);

  // Acciones sobre novedades
  const handleResolver = (id: string, nuevoServicio?: string) => {
    if (modoCartelera) return;
    setFadingIds((prev) => [...prev, id]);
    window.setTimeout(() => {
      setNovedades((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, resuelto: true, srv: nuevoServicio || n.srv } : n
        )
      );
      setFadingIds((prev) => prev.filter((x) => x !== id));
      if (pinnedLibreId === id) setPinnedLibreId(null);
      showToast(
        nuevoServicio
          ? `Unidad despachada con servicio ${nuevoServicio} (enviada a Archivo)`
          : 'Novedad marcada como resuelta (movida a Archivo)'
      );
    }, 160);
  };

  const handleCambiarTerminal = (id: string, terminal: string) => {
    setNovedades((prev) => prev.map((n) => (n.id === id ? { ...n, terminal } : n)));
    setTerminalMenu(null);
    showToast(terminal ? `Terminal actualizada: ${terminal}` : 'Terminal quitada');
  };

  const handleCambiarServicio = (id: string, srv: string) => {
    setNovedades((prev) => prev.map((n) => (n.id === id ? { ...n, srv } : n)));
    setOpenSrvCardId(null);
    showToast(`Servicio actualizado: ${srv}`);
  };

  const handleAgregarMencion = (id: string, user: string) => {
    setNovedades((prev) =>
      prev.map((n) =>
        n.id === id && !n.menciones.includes(user)
          ? { ...n, menciones: [...n.menciones, user] }
          : n
      )
    );
    setMentionInputs((prev) => ({ ...prev, [id]: '' }));
    setOpenMentionCardId(null);
  };

  const handleQuitarMencion = (id: string, user: string) => {
    setNovedades((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, menciones: n.menciones.filter((m) => m !== user) } : n
      )
    );
  };

  const handleQuickLiberar = (item: DashFlotaItem) => {
    const nueva: DashNovedad = {
      id: `lib-${Date.now()}`,
      tipo_novedad: 'LIBRES',
      nom: item.nom,
      tractor: item.tractor,
      n_ute: item.n_ute,
      srv: item.srv,
      cisternado: item.cisternado,
      terminal: '',
      fecha_objetivo: null,
      detalle: '',
      resuelto: false,
      creador: 'OPERADOR',
      timestamp: getNowDashTimestamp(),
      menciones: [],
    };
    setNovedades((prev) => [nueva, ...prev]);
    setQuickAddOpen(false);
    setQuickAddSearch('');
    showToast(`Unidad ${item.n_ute} liberada`);
  };

  const handleOpenTerminalMenu = (nov: DashNovedad, anchorEl: HTMLElement) => {
    if (terminalMenu && terminalMenu.novedad.id === nov.id) {
      setTerminalMenu(null);
      return;
    }
    const wrapperRect = libresWrapperRef.current?.getBoundingClientRect();
    const anchorRect = anchorEl.getBoundingClientRect();
    if (!wrapperRect) return;

    const menuWidth = 152;
    let left = anchorRect.left - wrapperRect.left;
    const maxLeft = wrapperRect.width - menuWidth - 8;
    if (left > maxLeft) left = Math.max(8, maxLeft);
    if (left < 8) left = 8;

    setTerminalMenu({
      novedad: nov,
      top: anchorRect.bottom - wrapperRect.top + 6,
      left,
    });
  };

  // Drag de ColumnSplitter entre columnas adyacentes (ColumnSplitter.tsx 1:1)
  const handleStartSplit = (leftKey: string, rightKey: string, e: React.MouseEvent) => {
    if (modoCartelera) return;
    e.preventDefault();
    const startX = e.clientX;
    const startLeft = colWeights[leftKey] ?? 1;
    const startRight = colWeights[rightKey] ?? 1;
    const combined = startLeft + startRight;

    const onMove = (ev: MouseEvent) => {
      const deltaUnits = (ev.clientX - startX) / 220;
      const nextLeft = Math.max(0.65, Math.min(combined - 0.65, startLeft + deltaUnits));
      const nextRight = combined - nextLeft;
      setColWeights((prev) => ({
        ...prev,
        [leftKey]: Number(nextLeft.toFixed(2)),
        [rightKey]: Number(nextRight.toFixed(2)),
      }));
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
    };

    document.body.style.cursor = 'col-resize';
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // Abrir NoveltyModal (Nueva o Editar)
  const openNewModal = () => {
    setEditingNov(null);
    setModalStep(1);
    setFormTipo('LIBRES');
    setFormNom('');
    setFormTractor('');
    setFormSrv('S/A');
    setFormUte('S/D');
    setFormCisternado('');
    setFormTerminal('');
    setFormFechaObj(null);
    setFormDetalle('');
    setFormCheckVtv(false);
    setFormCheckMass(false);
    setFormFlotaDrop(false);
    setFormCalMonth(new Date(2026, 11, 1));
    setModalOpen(true);
  };

  const openEditModal = (nov: DashNovedad) => {
    setEditingNov(nov);
    setModalStep(2);
    setFormTipo(nov.tipo_novedad);
    setFormNom(nov.nom);
    setFormTractor(nov.tractor);
    setFormSrv(nov.srv || 'S/A');
    setFormUte(nov.n_ute || 'S/D');
    setFormCisternado(nov.cisternado || '');
    setFormTerminal(nov.tipo_novedad === 'LIBRES' ? nov.terminal : '');
    setFormFechaObj(nov.fecha_objetivo);
    setFormDetalle(nov.detalle);
    setFormCheckVtv(false);
    setFormCheckMass(false);
    setFormFlotaDrop(false);
    setModalOpen(true);
  };

  const handleSubmitModal = (e: React.FormEvent) => {
    e.preventDefault();
    const tipoMeta = DASH_TIPOS_NOVEDAD.find((t) => t.codigo === formTipo);
    if (tipoMeta?.requiereFecha && !formFechaObj) {
      showToast(`Seleccione Fecha Objetivo para ${tipoMeta.titulo}`);
      return;
    }

    let finalDetalle = formDetalle.trim();
    if (formTipo === 'CERTIFICACION_UNIDAD') {
      const checks: string[] = [];
      if (formCheckVtv) checks.push('VTV');
      if (formCheckMass) checks.push('MASS');
      if (checks.length > 0) {
        finalDetalle = `[${checks.join(' / ')}]\n\n${finalDetalle}`.trim();
      }
    }

    if (editingNov) {
      setNovedades((prev) =>
        prev.map((n) =>
          n.id === editingNov.id
            ? {
                ...n,
                nom: formNom.trim().toUpperCase(),
                tractor: formTractor.trim().toUpperCase(),
                srv: formSrv,
                n_ute: formUte,
                terminal: formTipo === 'LIBRES' ? formTerminal : '',
                fecha_objetivo: formFechaObj,
                detalle: finalDetalle,
              }
            : n
        )
      );
      showToast('Novedad modificada correctamente');
    } else {
      const created: DashNovedad = {
        id: `nov-${Date.now()}`,
        tipo_novedad: formTipo,
        nom: formNom.trim().toUpperCase(),
        tractor: formTractor.trim().toUpperCase(),
        n_ute: formUte,
        srv: formSrv,
        cisternado: formTipo === 'LIBRES' ? formCisternado || '37.000 L' : undefined,
        terminal: formTipo === 'LIBRES' ? formTerminal : '',
        fecha_objetivo: formFechaObj,
        detalle: finalDetalle,
        resuelto: false,
        creador: 'OPERADOR',
        timestamp: getNowDashTimestamp(),
        menciones: [],
      };
      setNovedades((prev) => [created, ...prev]);
      showToast('Nueva novedad publicada');
    }

    setModalOpen(false);
    setEditingNov(null);
  };

  const quickAddFiltered = useMemo(() => {
    const q = quickAddSearch.trim().toLowerCase();
    const activeLibresUtes = new Set(libres.map((l) => l.n_ute));
    return INITIAL_DASH_FLOTA.filter((f) => {
      if (activeLibresUtes.has(f.n_ute)) return false;
      if (!q) return true;
      return (
        f.nom.toLowerCase().includes(q) ||
        f.tractor.toLowerCase().includes(q) ||
        f.n_ute.toLowerCase().includes(q)
      );
    });
  }, [quickAddSearch, libres]);

  const modalFlotaFiltered = useMemo(() => {
    const q = formNom.trim().toLowerCase();
    return INITIAL_DASH_FLOTA.filter((f) => {
      if (!q) return true;
      return (
        f.nom.toLowerCase().includes(q) ||
        f.tractor.toLowerCase().includes(q) ||
        f.n_ute.toLowerCase().includes(q)
      );
    }).slice(0, 8);
  }, [formNom]);

  // Render de Tarjeta Kanban Estándar (NoveltyCard.tsx líneas 536-783 1:1)
  const renderStandardCard = (nov: DashNovedad) => {
    const srvColor = obtenerColorServicioDash(nov.srv);
    const catCls =
      nov.tipo_novedad === 'BAJA_DIAGRAMA'
        ? 'cat-baja'
        : nov.tipo_novedad === 'REPARACION'
          ? 'cat-rep'
          : nov.tipo_novedad === 'CERTIFICACION_UNIDAD'
            ? 'cat-cert'
            : nov.tipo_novedad === 'EXAMEN_CHOFER'
              ? 'cat-exam'
              : nov.tipo_novedad === 'ESTADO_DEMORA'
                ? 'cat-demora'
                : 'cat-default';
    const isFading = fadingIds.includes(nov.id);
    const mentionQuery = mentionInputs[nov.id] || '';
    const mentionSuggestions = DASH_USUARIOS.filter(
      (u) => u.includes(mentionQuery.toUpperCase()) && !nov.menciones.includes(u)
    );

    return (
      <article
        key={nov.id}
        className={`dash-std-card ${catCls}${nov.resuelto ? ' is-resolved' : ''}${isFading ? ' is-fading' : ''}`}
      >
        {/* Header: Conductor + Botones Check / Pencil */}
        <div className="dash-std-head">
          <h4 className="dash-std-name">{nov.nom || 'SIN CONDUCTOR'}</h4>

          <div
            aria-hidden={modoCartelera}
            className={`dash-std-actions${modoCartelera ? ' is-hidden' : ''}`}
          >
            <button
              type="button"
              disabled={nov.resuelto || modoCartelera}
              tabIndex={modoCartelera ? -1 : 0}
              onClick={() => handleResolver(nov.id)}
              className={`dash-card-act-btn is-resolve${nov.resuelto ? ' is-done' : ''}`}
              title={nov.resuelto ? 'Resuelto' : 'Marcar como resuelto'}
              aria-label={nov.resuelto ? 'Resuelto' : `Resolver novedad de ${nov.nom}`}
            >
              <IconCheck size={13} />
            </button>
            <button
              type="button"
              disabled={modoCartelera}
              tabIndex={modoCartelera ? -1 : 0}
              onClick={() => openEditModal(nov)}
              className="dash-card-act-btn is-edit"
              title="Editar detalle"
              aria-label={`Editar novedad de ${nov.nom}`}
            >
              <IconPencil size={13} />
            </button>
          </div>
        </div>

        {/* Fila 2: Servicio clickable + UTE + PatenteMercosur + Fecha Objetivo */}
        <div className="dash-std-badges">
          <div className="dash-srv-dropdown-wrap">
            {!modoCartelera ? (
              <button
                type="button"
                onClick={() => setOpenSrvCardId(openSrvCardId === nov.id ? null : nov.id)}
                className="dash-srv-pill"
                style={{ backgroundColor: srvColor.bg, color: srvColor.text }}
                title="Cambiar Servicio de Chofer"
              >
                {nov.srv || 'S/A'}
              </button>
            ) : (
              <span
                className="dash-srv-pill"
                style={{ backgroundColor: srvColor.bg, color: srvColor.text }}
              >
                {nov.srv || 'S/A'}
              </span>
            )}

            {openSrvCardId === nov.id && !modoCartelera && (
              <div className="dash-srv-popover" role="menu">
                <div className="dash-popover-kicker">Servicio Chofer</div>
                {DASH_SERVICIOS_OPCIONES.map((opt) => {
                  const c = obtenerColorServicioDash(opt);
                  const active = nov.srv.toUpperCase() === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={`dash-srv-opt${active ? ' is-active' : ''}`}
                      style={{ backgroundColor: c.bg, color: c.text }}
                      onClick={() => handleCambiarServicio(nov.id, opt)}
                    >
                      <span>{opt}</span>
                      {active && <IconCheck size={10} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {nov.n_ute && nov.n_ute !== 'S/D' && (
            <span className="dash-ute-pill">{nov.n_ute}</span>
          )}

          <DashPatenteMercosur patente={nov.tractor} />

          {nov.fecha_objetivo && (
            <span className={`dash-fecha-pill ${catCls}`} title={`Fecha Objetivo: ${formatDashObjetivo(nov.fecha_objetivo)}`}>
              {formatDashObjetivo(nov.fecha_objetivo)}
            </span>
          )}
        </div>

        {/* Detalle en Zilla Slab tintado por categoría */}
        {nov.detalle.trim() && (
          <div className={`dash-detail-box ${catCls}`}>
            <p className="dash-detail-text">{nov.detalle}</p>
          </div>
        )}

        {/* Footer: Creador, @ input + Menciones, Clock Timestamp */}
        <div className="dash-std-footer">
          <span className="dash-creator-tag" title="Creador">
            <IconUser size={10} />
            <span>{nov.creador}</span>
          </span>

          <div
            aria-hidden={modoCartelera}
            className={`dash-mention-wrap${modoCartelera ? ' is-hidden' : ''}`}
          >
            <input
              type="text"
              value={mentionQuery}
              disabled={modoCartelera}
              tabIndex={modoCartelera ? -1 : 0}
              onFocus={() => setOpenMentionCardId(nov.id)}
              onChange={(e) => {
                setMentionInputs((prev) => ({ ...prev, [nov.id]: e.target.value }));
                setOpenMentionCardId(nov.id);
              }}
              placeholder="@"
              aria-label="Mencionar usuario"
              className="dash-mention-input"
            />
            {openMentionCardId === nov.id && !modoCartelera && mentionSuggestions.length > 0 && (
              <div className="dash-mention-popover">
                {mentionSuggestions.map((u) => (
                  <button
                    key={u}
                    type="button"
                    className="dash-mention-opt"
                    onClick={() => handleAgregarMencion(nov.id, u)}
                  >
                    @{u}
                  </button>
                ))}
              </div>
            )}
          </div>

          {nov.menciones.map((m) => (
            <span key={m} className="dash-mention-chip">
              <span>@{m}</span>
              <button
                type="button"
                disabled={modoCartelera}
                tabIndex={modoCartelera ? -1 : 0}
                aria-hidden={modoCartelera}
                className={`dash-mention-rm${modoCartelera ? ' is-hidden' : ''}`}
                onClick={() => handleQuitarMencion(nov.id, m)}
                title="Quitar mención"
                aria-label={`Quitar mención ${m}`}
              >
                <IconClose size={9} />
              </button>
            </span>
          ))}

          <span className="dash-time-tag">
            <IconClock size={11} />
            <span>{nov.timestamp}</span>
          </span>
        </div>
      </article>
    );
  };

  // Render de Tarjeta de Retorno dentro de ReturnColumn (ReturnColumn.tsx 1:1)
  const renderReturnCard = (ch: DashRetornoItem, highlightDay: 'AYER' | 'HOY' | 'MANANA') => {
    const cap = getCapacitacionMeta(ch.estado_capacitacion);
    const renderSq = (code: string, highlighted: boolean) => (
      <div
        className={`dash-ret-sq ${getInsigniaDiagramaClass(code)}${highlighted ? ' is-highlighted' : ''}`}
        title={`Estado diagrama: ${code}`}
      >
        {code || '-'}
      </div>
    );

    return (
      <article key={ch.id} className="dash-ret-card">
        <div className="dash-ret-left" style={{ width: returnCopyWidth, maxWidth: 'calc(100% - 96px)' }}>
          <DashDriverNameBadge nombre={ch.nom} fullWidth />
          <div className="dash-ret-sub">
            <DashPatenteMercosur patente={ch.tractor} />
            {cap && (
              <div
                className={`dash-ret-cap ${cap.cls}`}
                title={`Control Humand: Estado de capacitación ${cap.raw}`}
              >
                <span className="dash-ret-cap-lbl">Estado de capacitación:</span>
                <span className="dash-ret-cap-val">{cap.raw}</span>
              </div>
            )}
          </div>
        </div>

        <div className="dash-ret-days">
          {renderSq(ch.codigo_ayer, highlightDay === 'AYER')}
          {renderSq(ch.codigo_hoy, highlightDay === 'HOY')}
          {renderSq(ch.codigo_manana, highlightDay === 'MANANA')}
        </div>
      </article>
    );
  };

  // Datos calendario del NoveltyModal (Paso 2)
  const calYear = formCalMonth.getFullYear();
  const calMonth = formCalMonth.getMonth();
  const calFirst = (() => {
    const d = new Date(calYear, calMonth, 1).getDay();
    return d === 0 ? 6 : d - 1;
  })();
  const calDays = new Date(calYear, calMonth + 1, 0).getDate();
  const activeTipoMeta =
    DASH_TIPOS_NOVEDAD.find((t) => t.codigo === formTipo) ?? DASH_TIPOS_NOVEDAD[0];

  const filtroRetornoEfectivo = modoCartelera ? 'TODOS' : filtroRetorno;
  const showAyer = filtroRetornoEfectivo === 'TODOS' || filtroRetornoEfectivo === 'AYER';
  const showHoy = filtroRetornoEfectivo === 'TODOS' || filtroRetornoEfectivo === 'HOY';
  const showManana = filtroRetornoEfectivo === 'TODOS' || filtroRetornoEfectivo === 'MANANA';

  const visibleColumns: Array<{ key: string; kind: 'VUELVE' | 'CAT'; cat?: (typeof DASH_CATEGORIAS_ORDER)[number] }> = [
    { key: 'VUELVE', kind: 'VUELVE' },
    ...DASH_CATEGORIAS_ORDER.map((cat) => ({ key: cat.key, kind: 'CAT' as const, cat })),
  ];

  const activeDragCard = activeDragCardId
    ? novedades.find((n) => n.id === activeDragCardId) ?? null
    : null;

  return (
    <div className={`prod-dash${lightMode ? ' is-light' : ''}${modoCartelera ? ' is-cartelera' : ''}`}>
      {/* ====================================================================
          1. HEADER 1:1 (Header.tsx + AuthDropdown.tsx)
         ==================================================================== */}
      <header className="dash-header">
        <div className="dash-header-inner">
          {/* Izquierda: 4 Vistas + Botón + Nueva */}
          <div
            aria-hidden={modoCartelera}
            className={`dash-header-left${modoCartelera ? ' is-collapsed' : ''}`}
          >
            <div className="dash-tabs-pill" role="tablist" aria-label="Vistas DASH">
              {(
                [
                  { id: 'todas', label: 'Todas', icon: IconLayoutGrid },
                  { id: 'archivo', label: 'Archivo', icon: IconArchive },
                  { id: 'mis_novedades', label: 'Mis Novedades', icon: IconUser },
                  { id: 'menciones', label: '', icon: IconAtSign },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = vistaActual === tab.id;
                const ariaLbl = tab.id === 'menciones' ? 'Menciones' : tab.label;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={ariaLbl}
                    title={ariaLbl}
                    tabIndex={modoCartelera ? -1 : 0}
                    onClick={() => setVistaActual(tab.id)}
                    className={`dash-tab-btn${active ? ' is-active' : ''}`}
                  >
                    <Icon size={14} />
                    {tab.label && <span>{tab.label}</span>}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              tabIndex={modoCartelera ? -1 : 0}
              onClick={openNewModal}
              className="dash-btn-nueva"
              title="Reportar nueva novedad"
              aria-label="Reportar nueva novedad"
            >
              <IconPlus size={15} className="dash-btn-nueva-ico" />
              <span>Nueva</span>
            </button>
          </div>

          {/* Centro: Reloj Digital 24H Argentina (Roboto Mono) */}
          <div
            role={modoCartelera ? 'button' : undefined}
            tabIndex={modoCartelera ? 0 : undefined}
            onClick={() => {
              if (modoCartelera) setModoCartelera(false);
            }}
            onKeyDown={(e) => {
              if (modoCartelera && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                setModoCartelera(false);
              }
            }}
            className={`dash-clock-center${modoCartelera ? ' is-cartelera' : ''}`}
            title={modoCartelera ? 'Modo Cartelera activo: Clic para salir' : 'Reloj Argentina 24h'}
          >
            <IconClock size={20} className="dash-clock-ico" />
            <span>{horaArgentina}</span>
          </div>

          {/* Derecha: Auto 60s C0 + Cartelera + Dark/Light + AuthDropdown */}
          <div className="dash-header-right">
            <button
              type="button"
              onClick={() => {
                setAutoCarteleraC0((p) => {
                  const next = !p;
                  showToast(
                    next
                      ? 'Auto-Cartelera 60s activa (Capa C0 · 0 queries DB)'
                      : 'Auto-Cartelera 60s pausada'
                  );
                  return next;
                });
              }}
              aria-pressed={autoCarteleraC0}
              className={`dash-btn-auto60${autoCarteleraC0 ? ' is-armed' : ''}`}
              title="Transición automática tras 60s sin interacción (Capa C0 en memoria, retorno por clic/tecla)"
            >
              <span>Idle 60s · C0</span>
            </button>

            <button
              type="button"
              onClick={() => setModoCartelera((p) => !p)}
              className={`dash-btn-cartelera${modoCartelera ? ' is-active' : ''}`}
              title={
                modoCartelera
                  ? 'Modo Cartelera activo (clic para volver a edición)'
                  : 'Alternar Modo Cartelera'
              }
              aria-pressed={modoCartelera}
            >
              <span className={`dash-cartelera-dot${modoCartelera ? ' is-active' : ''}`} aria-hidden="true" />
              <span>Cartelera</span>
            </button>

            <button
              type="button"
              onClick={() => setLightMode((p) => !p)}
              className="dash-btn-theme"
              title={lightMode ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
              aria-label={lightMode ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
            >
              {lightMode ? <IconMoon size={16} /> : <IconSun size={16} />}
            </button>

            <div
              aria-hidden={modoCartelera}
              className={`dash-auth-wrap${modoCartelera ? ' is-collapsed' : ''}`}
            >
              <div className="dash-auth-pill">
                <span className="dash-auth-user">
                  <IconUser size={13} />
                  <span>OPERADOR</span>
                </span>
                <span className="dash-auth-role" title="Rol de edición activo">
                  <IconShieldCheck size={10} />
                  <span>COORD</span>
                </span>
                <button
                  type="button"
                  tabIndex={modoCartelera ? -1 : 0}
                  onClick={() => showToast('Sesión demo activa (OPERADOR · COORD)')}
                  className="dash-auth-logout"
                  title="Cerrar Sesión"
                >
                  <IconLogOut size={12} />
                  <span>Salir</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ====================================================================
          2. CUERPO PRINCIPAL (4 Vistas Reales de KanbanBoard.tsx)
         ==================================================================== */}
      <div className="dash-main-body">
        {vistaActual === 'todas' && (
          <>
            {/* FILA LIBRES (QuickAddLibre + Tarjetas Cyan 124px <-> 428px + Terminal sin clipping) */}
            <section
              ref={libresWrapperRef}
              className="dash-libres-section"
              aria-label="Unidades libres disponibles"
            >
              <div className="dash-libres-row">
                {/* QuickAddLibre 65x65px (QuickAddLibre.tsx 1:1) */}
                <div
                  ref={quickAddRef}
                  aria-hidden={modoCartelera}
                  className={`dash-quickadd-wrap${modoCartelera ? ' is-collapsed' : ''}`}
                >
                  <button
                    type="button"
                    tabIndex={modoCartelera ? -1 : 0}
                    onClick={() => setQuickAddOpen((p) => !p)}
                    className={`dash-quickadd-btn${quickAddOpen ? ' is-open' : ''}`}
                    title="Liberar unidad rápidamente"
                    aria-label="Liberar unidad rápidamente"
                  >
                    <IconPlus size={24} />
                  </button>

                  {quickAddOpen && !modoCartelera && (
                    <div className="dash-quickadd-popover">
                      <div className="dash-quickadd-search-row">
                        <IconSearch size={13} className="dash-quickadd-search-ico" />
                        <input
                          type="text"
                          value={quickAddSearch}
                          onChange={(e) => setQuickAddSearch(e.target.value)}
                          placeholder="BUSCAR PARA LIBERAR..."
                          className="dash-quickadd-input"
                          autoFocus
                        />
                      </div>
                      <div className="dash-quickadd-list">
                        {quickAddFiltered.length === 0 ? (
                          <div className="dash-quickadd-empty">Sin unidades disponibles</div>
                        ) : (
                          quickAddFiltered.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              className="dash-quickadd-item"
                              onClick={() => handleQuickLiberar(item)}
                            >
                              <div className="dash-quickadd-meta">
                                <span className="dash-quickadd-name">{item.nom}</span>
                                <span className="dash-quickadd-ute">
                                  UTE: {item.n_ute} · {item.cisternado}
                                </span>
                              </div>
                              <div className="dash-quickadd-right">
                                <DashPatenteMercosur patente={item.tractor} />
                                <span className="dash-quickadd-srv">{item.srv}</span>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Carrusel horizontal de tarjetas Cyan #00FFFF */}
                <div
                  ref={libresScrollRef}
                  className="dash-libres-scroll"
                  onScroll={() => {
                    if (terminalMenu) setTerminalMenu(null);
                  }}
                >
                  {libres.length === 0 ? (
                    <div className="dash-libres-empty">Sin unidades libres</div>
                  ) : (
                    libres.map((nov) => {
                      const isExpanded =
                        !modoCartelera &&
                        (hoveredLibreId === nov.id ||
                          pinnedLibreId === nov.id ||
                          terminalMenu?.novedad.id === nov.id ||
                          openMentionCardId === nov.id);
                      const srvColor = obtenerColorServicioDash(nov.srv);
                      const termObj = DASH_TERMINALES.find(
                        (t) => t.codigo.toUpperCase() === nov.terminal.toUpperCase()
                      );
                      const isFading = fadingIds.includes(nov.id);
                      const mentionQ = mentionInputs[nov.id] || '';
                      const mentionOpts = DASH_USUARIOS.filter(
                        (u) => u.includes(mentionQ.toUpperCase()) && !nov.menciones.includes(u)
                      );

                      return (
                        <article
                          key={nov.id}
                          draggable={!modoCartelera}
                          onDragStart={(e) => {
                            if (modoCartelera) return;
                            e.dataTransfer.setData('text/plain', nov.id);
                            e.dataTransfer.effectAllowed = 'move';
                            setTerminalMenu(null);
                            window.setTimeout(() => setActiveDragCardId(nov.id), 25);
                          }}
                          onDragEnd={() => {
                            setActiveDragCardId(null);
                            setDragOverZone(null);
                          }}
                          onMouseEnter={() => !modoCartelera && setHoveredLibreId(nov.id)}
                          onMouseLeave={() => !modoCartelera && setHoveredLibreId((cur) => (cur === nov.id ? null : cur))}
                          onClick={(e) => {
                            if (modoCartelera) return;
                            const target = e.target as HTMLElement;
                            if (
                              target.closest('button') ||
                              target.closest('input') ||
                              target.closest('.dash-name-badge') ||
                              target.closest('.dash-patente')
                            ) {
                              return;
                            }
                            setPinnedLibreId((cur) => (cur === nov.id ? null : nov.id));
                          }}
                          onKeyDown={(e) => {
                            if (modoCartelera) return;
                            if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                              e.preventDefault();
                              setPinnedLibreId((cur) => (cur === nov.id ? null : nov.id));
                            }
                          }}
                          tabIndex={modoCartelera ? -1 : 0}
                          role="button"
                          aria-expanded={isExpanded}
                          aria-label={`Unidad libre ${nov.n_ute}, ${nov.nom}, servicio ${nov.srv}. Arrastrar para asignar servicio.`}
                          className={`dash-libre-cyan${isExpanded ? ' is-expanded' : ''}${nov.detalle.trim() && isExpanded ? ' has-detail' : ''}${isFading ? ' is-fading' : ''}`}
                        >
                          {/* UTE Izquierda (46px colapsado -> 48px expandido, sin recuadro) */}
                          <div className="dash-libre-ute-col">
                            <span className="dash-libre-ute">{nov.n_ute}</span>
                          </div>

                          {/* Contenido Expandido */}
                          <div className="dash-libre-content">
                            {/* Fila 1: DriverNameBadge + Acciones Pencil / Check */}
                            <div className="dash-libre-row1">
                              <div className="dash-libre-driver-wrap">
                                <DashDriverNameBadge nombre={nov.nom} onCyan />
                              </div>

                              {!modoCartelera && (
                                <div className="dash-libre-actions">
                                  <button
                                    type="button"
                                    className="dash-libre-act-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openEditModal(nov);
                                    }}
                                    title="Editar detalle"
                                    aria-label={`Editar unidad ${nov.n_ute}`}
                                  >
                                    <IconPencil size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    className="dash-libre-act-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleResolver(nov.id);
                                    }}
                                    title="Asignar / Ocupar"
                                    aria-label={`Ocupar unidad ${nov.n_ute}`}
                                  >
                                    <IconCheck size={14} />
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Fila 2: Servicio + PatenteMercosur + Cisternado + Terminal */}
                            <div className="dash-libre-row2">
                              <span
                                className="dash-srv-pill is-static"
                                style={{ backgroundColor: srvColor.bg, color: srvColor.text }}
                                title={`Servicio: ${nov.srv}`}
                              >
                                {nov.srv || 'S/A'}
                              </span>

                              <DashPatenteMercosur patente={nov.tractor} />

                              {nov.cisternado && (
                                <span className="dash-libre-cisternado">{nov.cisternado}</span>
                              )}

                              {nov.terminal ? (
                                !modoCartelera ? (
                                  <button
                                    type="button"
                                    className="dash-term-pill dash-term-trigger"
                                    style={{
                                      backgroundColor: termObj?.bg || '#DD7E6B',
                                      color: termObj?.text || '#000000',
                                    }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenTerminalMenu(nov, e.currentTarget);
                                    }}
                                    title="Cambiar terminal asignada"
                                  >
                                    {nov.terminal}
                                  </button>
                                ) : (
                                  <span
                                    className="dash-term-pill"
                                    style={{
                                      backgroundColor: termObj?.bg || '#DD7E6B',
                                      color: termObj?.text || '#000000',
                                    }}
                                  >
                                    {nov.terminal}
                                  </span>
                                )
                              ) : (
                                !modoCartelera && (
                                  <button
                                    type="button"
                                    className="dash-term-add dash-term-trigger"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenTerminalMenu(nov, e.currentTarget);
                                    }}
                                    title="Asignar terminal a unidad libre"
                                  >
                                    + TERMINAL
                                  </button>
                                )
                              )}
                            </div>

                            {/* Detalle opcional en Zilla Slab */}
                            {nov.detalle.trim() && (
                              <div className="dash-libre-detail">
                                <p>{nov.detalle}</p>
                              </div>
                            )}

                            {/* Fila 3 / Footer: Creador, Menciones inline, Timestamp */}
                            <div className="dash-libre-footer">
                              <span className="dash-libre-creator">
                                <IconUser size={11} />
                                <span>{nov.creador}</span>
                              </span>

                              {!modoCartelera && (
                                <div
                                  className="dash-mention-wrap"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <input
                                    type="text"
                                    value={mentionQ}
                                    onFocus={() => setOpenMentionCardId(nov.id)}
                                    onChange={(e) => {
                                      setMentionInputs((prev) => ({ ...prev, [nov.id]: e.target.value }));
                                      setOpenMentionCardId(nov.id);
                                    }}
                                    placeholder="@"
                                    aria-label="Mencionar usuario en unidad libre"
                                    className="dash-mention-input is-on-cyan"
                                  />
                                  {openMentionCardId === nov.id && mentionOpts.length > 0 && (
                                    <div className="dash-mention-popover">
                                      {mentionOpts.map((u) => (
                                        <button
                                          key={u}
                                          type="button"
                                          className="dash-mention-opt"
                                          onClick={() => handleAgregarMencion(nov.id, u)}
                                        >
                                          @{u}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}

                              {nov.menciones.map((m) => (
                                <span key={m} className="dash-libre-mention-chip">
                                  <span>@{m}</span>
                                  {!modoCartelera && (
                                    <button
                                      type="button"
                                      className="dash-libre-mention-rm"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleQuitarMencion(nov.id, m);
                                      }}
                                      title="Quitar mención"
                                      aria-label={`Quitar mención ${m}`}
                                    >
                                      <IconClose size={9} />
                                    </button>
                                  )}
                                </span>
                              ))}

                              <span className="dash-libre-time">
                                <IconClock size={11} />
                                <span>{nov.timestamp}</span>
                              </span>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Menú flotante de terminales renderizado FUERA del scroll overflow-x:auto (cero clipping) */}
              {terminalMenu && !modoCartelera && (
                <div
                  className="dash-term-popover"
                  style={{ top: terminalMenu.top, left: terminalMenu.left }}
                  role="menu"
                  aria-label={`Terminal para unidad ${terminalMenu.novedad.n_ute}`}
                >
                  <div className="dash-popover-kicker">
                    Terminal · Unidad {terminalMenu.novedad.n_ute}
                  </div>
                  {DASH_TERMINALES.map((t) => {
                    const isActive =
                      terminalMenu.novedad.terminal.toUpperCase() === t.codigo.toUpperCase();
                    return (
                      <button
                        key={t.codigo}
                        type="button"
                        className={`dash-term-opt${isActive ? ' is-active' : ''}`}
                        style={{ backgroundColor: t.bg, color: t.text }}
                        onClick={() => handleCambiarTerminal(terminalMenu.novedad.id, t.codigo)}
                      >
                        <span>{t.codigo}</span>
                        {isActive && <IconCheck size={10} />}
                      </button>
                    );
                  })}
                  {terminalMenu.novedad.terminal && (
                    <button
                      type="button"
                      className="dash-term-remove"
                      onClick={() => handleCambiarTerminal(terminalMenu.novedad.id, '')}
                    >
                      <IconClose size={10} />
                      <span>Quitar terminal</span>
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* COLUMNAS KANBAN: VUELVE + 5 CATEGORÍAS + ColumnSplitter + SCROLL VERTICAL Y HORIZONTAL */}
            <div className="dash-kanban-viewport">
              <div ref={kanbanWrapperRef} className="dash-kanban-row">
                {visibleColumns.map((col, idx) => {
                  const nextCol = visibleColumns[idx + 1];

                  return (
                    <div key={col.key} className="dash-col-unit" style={{ flex: `${colWeights[col.key] ?? 1} 1 0%` }}>
                      {col.kind === 'VUELVE' ? (
                        /* COLUMNA 1: VUELVE (ReturnColumn.tsx 1:1) */
                        <section className="dash-col col-vuelve" aria-label="Personal que vuelve">
                          <div className="dash-col-head is-vuelve">
                            <h3 className="dash-col-title">VUELVE</h3>
                            {!modoCartelera && filtroRetornoEfectivo !== 'TODOS' && (
                              <button
                                type="button"
                                className="dash-vuelve-reset"
                                onClick={() => setFiltroRetorno('TODOS')}
                              >
                                Ver todos
                              </button>
                            )}
                          </div>

                          {/* Cabecera Conductor | Ayer | Hoy | Mañana */}
                          <div className="dash-vuelve-subhead">
                            <span className="dash-vuelve-col-lbl">Conductor</span>
                            {modoCartelera ? (
                              <div className="dash-vuelve-day-hdrs">
                                <span>Ayer</span>
                                <span className="is-hoy">Hoy</span>
                                <span>Mañana</span>
                              </div>
                            ) : (
                              <div className="dash-vuelve-day-hdrs">
                                {(
                                  [
                                    { id: 'AYER', lbl: 'Ayer' },
                                    { id: 'HOY', lbl: 'Hoy' },
                                    { id: 'MANANA', lbl: 'Mañana' },
                                  ] as const
                                ).map((d) => {
                                  const active = filtroRetornoEfectivo === d.id;
                                  const defaultHoy = filtroRetornoEfectivo === 'TODOS' && d.id === 'HOY';
                                  return (
                                    <button
                                      key={d.id}
                                      type="button"
                                      onClick={() =>
                                        setFiltroRetorno((prev) => (prev === d.id ? 'TODOS' : d.id))
                                      }
                                      className={`dash-vuelve-day-btn${active ? ' is-active' : ''}${defaultHoy ? ' is-hoy' : ''}`}
                                      title={
                                        active
                                          ? `Filtro ${d.lbl} activo (clic para ver todos)`
                                          : `Filtrar por ${d.lbl}`
                                      }
                                    >
                                      {d.lbl}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          <div className="dash-col-scroll">
                            {showAyer && retornosAgrupados.ayer.length > 0 && (
                              <>
                                <div className="dash-vuelve-group-bar">
                                  <span>VOLVIERON AYER</span>
                                  <span className="dash-vuelve-count">{retornosAgrupados.ayer.length}</span>
                                </div>
                                {retornosAgrupados.ayer.map((ch) => renderReturnCard(ch, 'AYER'))}
                              </>
                            )}

                            {showHoy && retornosAgrupados.hoy.length > 0 && (
                              <>
                                <div className="dash-vuelve-group-bar">
                                  <span>VUELVEN HOY</span>
                                  <span className="dash-vuelve-count">{retornosAgrupados.hoy.length}</span>
                                </div>
                                {retornosAgrupados.hoy.map((ch) => renderReturnCard(ch, 'HOY'))}
                              </>
                            )}

                            {showManana && retornosAgrupados.manana.length > 0 && (
                              <>
                                <div className="dash-vuelve-group-bar">
                                  <span>VUELVEN MAÑANA</span>
                                  <span className="dash-vuelve-count">{retornosAgrupados.manana.length}</span>
                                </div>
                                {retornosAgrupados.manana.map((ch) => renderReturnCard(ch, 'MANANA'))}
                              </>
                            )}
                          </div>
                        </section>
                      ) : (
                        /* COLUMNAS 2..6: CATEGORÍAS KANBAN */
                        (() => {
                          const cat = col.cat!;
                          const colItems = activas.filter((n) => n.tipo_novedad === cat.key);
                          return (
                            <section className={`dash-col ${cat.cls}`} aria-label={cat.titulo}>
                              <div className="dash-col-head">
                                <h3 className="dash-col-title" style={{ color: cat.accent }}>
                                  {cat.titulo}
                                </h3>
                              </div>

                              <div className="dash-col-scroll">
                                {colItems.length === 0 ? (
                                  <div className="dash-col-empty">Sin novedades cargadas</div>
                                ) : (
                                  colItems.map((nov) => renderStandardCard(nov))
                                )}
                              </div>
                            </section>
                          );
                        })()
                      )}

                      {/* ColumnSplitter arrastrable entre columnas adyacentes */}
                      {nextCol && (
                        <div
                          onMouseDown={(e) => handleStartSplit(col.key, nextCol.key, e)}
                          aria-hidden={modoCartelera}
                          className={`dash-col-splitter${modoCartelera ? ' is-hidden' : ''}`}
                          title="Arrastrar para ajustar proporción de columnas"
                        >
                          <div className="dash-splitter-bar" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* VISTA ARCHIVO */}
        {vistaActual === 'archivo' && (
          <div className="dash-subview-wrap">
            {resueltas.length === 0 ? (
              <div className="dash-empty-state">
                <IconFolder size={36} />
                <p>No hay novedades resueltas en el archivo</p>
              </div>
            ) : (
              <div className="dash-subview-grid">{resueltas.map((nov) => renderStandardCard(nov))}</div>
            )}
          </div>
        )}

        {/* VISTA MIS NOVEDADES */}
        {vistaActual === 'mis_novedades' && (
          <div className="dash-subview-wrap">
            {misNovedades.length === 0 ? (
              <div className="dash-empty-state">
                <IconUser size={36} />
                <p>No has creado novedades activas todavía</p>
              </div>
            ) : (
              <div className="dash-subview-grid">
                {misNovedades.map((nov) => renderStandardCard(nov))}
              </div>
            )}
          </div>
        )}

        {/* VISTA MENCIONES (@) */}
        {vistaActual === 'menciones' && (
          <div className="dash-subview-wrap">
            {mencionesList.length === 0 ? (
              <div className="dash-empty-state">
                <IconMessageSquare size={36} />
                <p>No tienes menciones activas con @OPERADOR</p>
              </div>
            ) : (
              <div className="dash-subview-grid">
                {mencionesList.map((nov) => renderStandardCard(nov))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ====================================================================
          3. SERVICE DROP OVERLAY 1:1 (ServiceDropOverlay.tsx — 6 zonas dashed)
         ==================================================================== */}
      {activeDragCard && (
        <div
          className="dash-drop-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Asignar servicio a unidad libre"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            setActiveDragCardId(null);
            setDragOverZone(null);
          }}
        >
          <div className="dash-drop-head">
            <div>
              <h3 className="dash-drop-title">
                Asignar servicio a Unidad {activeDragCard.n_ute} ({activeDragCard.nom})
              </h3>
              <p className="dash-drop-sub">
                Suelta la tarjeta en el servicio correspondiente para despachar
              </p>
            </div>
            <button
              type="button"
              className="dash-drop-cancel"
              onClick={() => {
                setActiveDragCardId(null);
                setDragOverZone(null);
              }}
            >
              <IconClose size={14} />
              <span>Cancelar (Esc)</span>
            </button>
          </div>

          <div className="dash-drop-grid">
            {DASH_DROP_ZONES.map((z) => {
              const over = dragOverZone === z.id;
              return (
                <div
                  key={z.id}
                  role="button"
                  tabIndex={0}
                  onDragEnter={(e) => {
                    e.preventDefault();
                    setDragOverZone(z.id);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (dragOverZone !== z.id) setDragOverZone(z.id);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      setDragOverZone(null);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const id = activeDragCard.id;
                    setActiveDragCardId(null);
                    setDragOverZone(null);
                    handleResolver(id, z.id);
                  }}
                  onClick={() => {
                    const id = activeDragCard.id;
                    setActiveDragCardId(null);
                    setDragOverZone(null);
                    handleResolver(id, z.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      const id = activeDragCard.id;
                      setActiveDragCardId(null);
                      setDragOverZone(null);
                      handleResolver(id, z.id);
                    }
                  }}
                  className={`dash-drop-zone ${z.cls}${over ? ' is-over' : ''}`}
                >
                  <div className="dash-drop-zone-code">
                    <span className="dash-drop-zone-dot" />
                    <span>{z.id}</span>
                  </div>
                  <span className="dash-drop-zone-label">{z.label}</span>
                  <span className="dash-drop-zone-desc">{z.desc}</span>
                  {over && <span className="dash-drop-zone-hint">Soltar para asignar</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ====================================================================
          4. NOVELTY MODAL 2 PASOS (NoveltyModal.tsx 1:1)
         ==================================================================== */}
      {modalOpen && (
        <div
          className="dash-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={editingNov ? 'Editar novedad' : 'Reportar novedad'}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="dash-modal-card">
            {modalStep === 1 ? (
              <>
                <div className="dash-modal-head">
                  <div>
                    <h4>Reportar novedad</h4>
                    <p>Seleccione la clasificación principal para comenzar.</p>
                  </div>
                  <button
                    type="button"
                    className="dash-modal-close"
                    onClick={() => setModalOpen(false)}
                    aria-label="Cerrar modal"
                  >
                    <IconClose size={15} />
                  </button>
                </div>

                <div className="dash-modal-step1-grid">
                  {DASH_TIPOS_NOVEDAD.map((t) => (
                    <button
                      key={t.codigo}
                      type="button"
                      className="dash-modal-type-btn"
                      style={{ backgroundColor: t.bgHex, color: t.textHex }}
                      onClick={() => {
                        setFormTipo(t.codigo);
                        if (t.codigo !== 'LIBRES') setFormTerminal('');
                        setModalStep(2);
                      }}
                    >
                      {t.titulo}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div
                  className="dash-modal-step2-head"
                  style={{ backgroundColor: activeTipoMeta.bgHex, color: activeTipoMeta.textHex }}
                >
                  {!editingNov ? (
                    <button
                      type="button"
                      className="dash-modal-back"
                      onClick={() => setModalStep(1)}
                    >
                      <IconArrowLeft size={14} />
                      <span>Volver</span>
                    </button>
                  ) : (
                    <span style={{ width: 64 }} />
                  )}
                  <h4>{editingNov ? `EDITAR: ${formNom || 'NOVEDAD'}` : activeTipoMeta.titulo}</h4>
                  <button
                    type="button"
                    className="dash-modal-step2-x"
                    onClick={() => setModalOpen(false)}
                    aria-label="Cerrar modal"
                  >
                    <IconClose size={15} />
                  </button>
                </div>

                <form className="dash-modal-form" onSubmit={handleSubmitModal}>
                  <div className="dash-field-rel">
                    <label className="dash-field-lbl">Buscar Conductor / Patente</label>
                    <input
                      type="text"
                      required
                      value={formNom}
                      onFocus={() => setFormFlotaDrop(true)}
                      onChange={(e) => {
                        setFormNom(e.target.value);
                        setFormFlotaDrop(true);
                      }}
                      placeholder="Escriba nombre o tractor..."
                      className="dash-field-input"
                    />
                    {formFlotaDrop && modalFlotaFiltered.length > 0 && (
                      <div className="dash-flota-drop">
                        {modalFlotaFiltered.map((it) => (
                          <button
                            key={it.id}
                            type="button"
                            className="dash-flota-opt"
                            onClick={() => {
                              setFormNom(it.nom);
                              setFormTractor(it.tractor);
                              setFormSrv(it.srv);
                              setFormUte(it.n_ute);
                              setFormCisternado(it.cisternado);
                              setFormFlotaDrop(false);
                            }}
                          >
                            <div>
                              <strong>{it.nom}</strong>
                              <span>UTE: {it.n_ute}</span>
                            </div>
                            <div className="dash-flota-opt-r">
                              <DashPatenteMercosur patente={it.tractor} />
                              <span>{it.srv}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="dash-modal-grid2">
                    <div>
                      <label className="dash-field-lbl">Tractor</label>
                      <input
                        type="text"
                        value={formTractor}
                        onChange={(e) => setFormTractor(e.target.value)}
                        placeholder="Dominio"
                        className="dash-field-input"
                      />
                    </div>
                    <div>
                      <label className="dash-field-lbl">Servicio</label>
                      <input
                        type="text"
                        readOnly
                        value={formSrv}
                        className="dash-field-input is-readonly"
                      />
                    </div>
                  </div>

                  {formTipo === 'LIBRES' && (
                    <div>
                      <label className="dash-field-lbl">Terminal</label>
                      <div className="dash-radio-row">
                        {DASH_TERMINALES.map((t) => {
                          const checked = formTerminal === t.codigo;
                          return (
                            <button
                              key={t.codigo}
                              type="button"
                              className={`dash-radio-opt${checked ? ' is-checked' : ''}`}
                              onClick={() => setFormTerminal(checked ? '' : t.codigo)}
                            >
                              <span className="dash-radio-circle">
                                {checked && <span className="dash-radio-dot" />}
                              </span>
                              <span>{t.codigo}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Mini-calendario Fecha Objetivo */}
                  <div>
                    <div className="dash-field-lbl-row">
                      <label className="dash-field-lbl">Fecha Objetivo / Vencimiento</label>
                      {activeTipoMeta.requiereFecha && (
                        <span className="dash-field-req">REQUERIDO</span>
                      )}
                    </div>
                    <div className="dash-mini-cal">
                      <div className="dash-mini-cal-head">
                        <button
                          type="button"
                          onClick={() => setFormCalMonth(new Date(calYear, calMonth - 1, 1))}
                          aria-label="Mes anterior"
                        >
                          <IconChevronLeft size={14} />
                        </button>
                        <span className="dash-mini-cal-title">
                          <IconCalendar size={13} />
                          <span>
                            {NOMBRES_MESES[calMonth]} {calYear}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setFormCalMonth(new Date(calYear, calMonth + 1, 1))}
                          aria-label="Mes siguiente"
                        >
                          <IconChevronRight size={14} />
                        </button>
                      </div>
                      <div className="dash-mini-cal-grid is-hdr">
                        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
                          <span key={i}>{d}</span>
                        ))}
                      </div>
                      <div className="dash-mini-cal-grid">
                        {Array.from({ length: calFirst }, (_, i) => (
                          <span key={`e-${i}`} />
                        ))}
                        {Array.from({ length: calDays }, (_, i) => {
                          const day = i + 1;
                          const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                          const sel = formFechaObj === iso;
                          const isHoy = iso === '2026-12-06';
                          return (
                            <button
                              key={iso}
                              type="button"
                              className={`dash-mini-day${sel ? ' is-selected' : ''}${isHoy ? ' is-today' : ''}`}
                              onClick={() => setFormFechaObj(sel ? null : iso)}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {formTipo === 'CERTIFICACION_UNIDAD' && (
                    <div className="dash-check-row">
                      <label className="dash-check-lbl">
                        <input
                          type="checkbox"
                          checked={formCheckVtv}
                          onChange={(e) => setFormCheckVtv(e.target.checked)}
                        />
                        <span>VTV</span>
                      </label>
                      <label className="dash-check-lbl">
                        <input
                          type="checkbox"
                          checked={formCheckMass}
                          onChange={(e) => setFormCheckMass(e.target.checked)}
                        />
                        <span>MASS</span>
                      </label>
                    </div>
                  )}

                  <div>
                    <label className="dash-field-lbl">Detalle / Notas</label>
                    <textarea
                      rows={2}
                      value={formDetalle}
                      onChange={(e) => setFormDetalle(e.target.value)}
                      placeholder="Describa el requerimiento..."
                      className="dash-field-textarea"
                    />
                  </div>

                  <button type="submit" className="dash-modal-submit">
                    {editingNov ? 'Guardar Cambios' : 'Publicar Novedad'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* Toast inline inferior izquierda (como Sonner bottom-left en App.tsx) */}
      {toastMsg && (
        <div className="dash-toast" role="status" aria-live="polite">
          <IconCheck size={13} />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
